"""Motor mínimo del arnés: corre el loop de una orquestación (nivel 2 del arnés).

Qué hace:
  - ejecuta los pasos del grafo en orden, con grupos en paralelo (solo donde el grafo lo dice);
  - loops de corrección: si un paso de revisión devuelve hallazgos que bloquean, vuelve solo
    al agente responsable, hasta `vueltas_maximas` (3), y después escala;
  - topes de tokens por llamada y por trabajo;
  - interruptor de pausa (un archivo);
  - puertas de aprobación humana, antes de un paso o como paso propio;
  - una traza por cada evento.

Qué NO hace: llamar a Claude (lo hace el ejecutor), decidir la ruta ni escribir los documentos
de los agentes. Cada ejecución del motor es de un solo piso, con su propio estado.
"""
from __future__ import annotations

import json
import threading
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path

from aprobacion import Aprobador
from ejecutor import Ejecutor, Resultado
from perfil import Perfil
from topes import Presupuesto, TopeExcedido, tope_por_trabajo
from trazas import Trazas

ESTADOS_FINALES = ("aprobada", "rechazada", "escalada", "pausada", "tope")


class GrafoInvalido(ValueError):
    pass


@dataclass
class Corrida:
    estado: str
    corrida: str
    vueltas: int
    tokens: int
    detalle: str = ""


def cargar_grafo(ruta: Path) -> dict:
    return json.loads(Path(ruta).read_text(encoding="utf-8"))


def validar_grafo(grafo: dict, perfiles: dict[str, Perfil]) -> None:
    ids = [p["id"] for p in grafo["pasos"]]
    if len(set(ids)) != len(ids):
        raise GrafoInvalido("hay pasos con el mismo id")
    for paso in grafo["pasos"]:
        agente = paso.get("agente")
        if agente is None and "aprobacion" not in paso:
            raise GrafoInvalido(f"el paso {paso['id']} no tiene agente ni aprobación")
        if agente is not None and agente not in perfiles:
            raise GrafoInvalido(f"el paso {paso['id']} usa el agente '{agente}', que no tiene perfil")
        corrige = paso.get("corrige")
        if corrige:
            destinos = list(corrige.get("vuelve", {}).values()) + [corrige.get("por_defecto")]
            for d in destinos:
                if d is not None and d not in ids:
                    raise GrafoInvalido(f"el paso {paso['id']} vuelve a '{d}', que no existe")
            if corrige.get("max", 3) > 3:
                raise GrafoInvalido("el máximo de vueltas no puede pasar de 3 (decisión A15)")


class Motor:
    def __init__(self, grafo: dict, perfiles: dict[str, Perfil], ejecutor: Ejecutor, trazas: Trazas,
                 aprobador: Aprobador, archivo_pausa: Path | None = None, presupuesto: Presupuesto | None = None):
        validar_grafo(grafo, perfiles)
        if (trazas.piso, trazas.orquestacion) != (grafo["piso"], grafo["id"]):
            raise ValueError(f"la traza es de {trazas.piso}/{trazas.orquestacion} y este grafo es de {grafo['piso']}/{grafo['id']}: las trazas no se mezclan")
        self.grafo, self.perfiles, self.ejecutor = grafo, perfiles, ejecutor
        self.trazas, self.aprobador = trazas, aprobador
        self.archivo_pausa = Path(archivo_pausa) if archivo_pausa else None
        agentes_del_piso = {p["agente"] for p in grafo["pasos"] if p.get("agente")}
        self.presupuesto = presupuesto or Presupuesto(tope_por_trabajo(len(agentes_del_piso)))
        self.vueltas = 0
        self._intentos: dict[str, int] = {}
        self._lock = threading.Lock()

    # ---------- utilidades ----------
    def _ev(self, tipo: str, **campos) -> None:
        self.trazas.emitir(tipo, piso=self.grafo["piso"], orquestacion=self.grafo["id"], **campos)

    def _pausada(self) -> bool:
        return bool(self.archivo_pausa and self.archivo_pausa.exists())

    def _terminar(self, estado: str, detalle: str = "") -> Corrida:
        self._ev("corrida_terminada", estado=estado, tokens=self.presupuesto.usado, vueltas=self.vueltas, resumen=detalle)
        self.trazas.cerrar()
        return Corrida(estado, self.trazas.corrida, self.vueltas, self.presupuesto.usado, detalle)

    def _aprobar(self, etiqueta: str, detalle: str = "") -> bool:
        self._ev("aprobacion_pedida", etiqueta=etiqueta)
        ok = self.aprobador.pedir(etiqueta, detalle)
        self._ev("aprobacion_respondida", etiqueta=etiqueta, aprobada=ok, desde=getattr(self.aprobador, "desde", None))
        return ok

    def _ejecutar_paso(self, paso: dict) -> Resultado:
        perfil = self.perfiles[paso["agente"]]
        with self._lock:
            intento = self._intentos.get(paso["id"], 0) + 1
            self._intentos[paso["id"]] = intento
        self._ev("paso_iniciado", paso=paso["id"], agente=perfil.id, modelo=perfil.modelo, intento=intento, vuelta=self.vueltas)
        res = self.ejecutor.ejecutar(perfil, paso, intento)
        with self._lock:
            try:
                self.presupuesto.registrar(perfil.id, res.tokens, perfil.tope_tokens_por_llamada)
            finally:
                self._ev("paso_terminado", paso=paso["id"], agente=perfil.id, modelo=perfil.modelo, intento=intento,
                         tokens_entrada=res.tokens_entrada, tokens_salida=res.tokens_salida,
                         resumen=res.resumen, documento=res.documento, vuelta=self.vueltas)
        return res

    def _ejecutar_grupo(self, pasos: list[dict]) -> list[Resultado]:
        if len(pasos) == 1:
            return [self._ejecutar_paso(pasos[0])]
        with ThreadPoolExecutor(max_workers=len(pasos)) as pool:
            return [f.result() for f in [pool.submit(self._ejecutar_paso, p) for p in pasos]]

    def _agrupar(self, pasos: list[dict]) -> list[list[dict]]:
        grupos: list[list[dict]] = []
        for p in pasos:
            g = p.get("grupo_paralelo")
            if g and grupos and grupos[-1][0].get("grupo_paralelo") == g:
                grupos[-1].append(p)
            else:
                grupos.append([p])
        return grupos

    # ---------- corrida ----------
    def correr(self, repo: str = "") -> Corrida:
        self._ev("corrida_iniciada", repositorio=repo, vueltas_maximas=self.grafo.get("vueltas_maximas", 3),
                 tope_trabajo=self.presupuesto.tope_trabajo)
        pasos = self.grafo["pasos"]
        indice = {p["id"]: i for i, p in enumerate(pasos)}
        cola_de_pasos = list(pasos)  # lo que falta por correr, en orden
        while cola_de_pasos:
            grupo = self._agrupar(cola_de_pasos)[0]
            for p in grupo:
                cola_de_pasos.remove(p)
            if self._pausada():
                self._ev("pausa", paso=grupo[0]["id"])
                return self._terminar("pausada", "interruptor de pausa activo")
            for p in grupo:
                etiqueta = p.get("aprobacion_antes")
                if etiqueta and not self._aprobar(etiqueta, f"Antes del paso {p['id']}"):
                    return self._terminar("rechazada", etiqueta)
                if "aprobacion" in p and "agente" not in p and not self._aprobar(p["aprobacion"], p.get("detalle", "")):
                    return self._terminar("rechazada", p["aprobacion"])
            ejecutables = [p for p in grupo if p.get("agente")]
            if not ejecutables:
                continue
            try:
                resultados = self._ejecutar_grupo(ejecutables)
            except TopeExcedido as e:
                self._ev("tope_excedido", tipo_tope=e.tipo, usado=e.usado, tope=e.tope)
                return self._terminar("tope", str(e))
            # Revisores del mismo grupo (por ejemplo Tester y Revisor en paralelo): se juntan los hallazgos que
            # bloquean de TODOS, no solo del primero. Es una sola vuelta de corrección.
            bloqueos = []
            for p, res in zip(ejecutables, resultados):
                corrige = p.get("corrige")
                if not corrige:
                    continue
                bloquean = [h for h in res.hallazgos if h.get("gravedad") == "bloquea"]
                if bloquean:
                    bloqueos.append((p, corrige, bloquean))
            if bloqueos:
                self.vueltas += 1
                revisores = [p["id"] for p in ejecutables if p.get("corrige")]
                maximo = min(min(c.get("max", 3) for _, c, _ in bloqueos), self.grafo.get("vueltas_maximas", 3))
                responsables = sorted({h.get("responsable", "") for _, _, bl in bloqueos for h in bl})
                ids = "+".join(p["id"] for p, _, _ in bloqueos)
                if self.vueltas > maximo:
                    self._ev("escalado", paso=ids, vueltas=self.vueltas, responsables=responsables)
                    return self._terminar("escalada", f"{maximo} vueltas sin resolver en {ids}")
                destinos = {c.get("vuelve", {}).get(h.get("responsable", ""), c.get("por_defecto")) for _, c, bl in bloqueos for h in bl}
                destinos.discard(None)
                self._ev("correccion", paso=ids, vuelta=self.vueltas, responsables=responsables, vuelve_a=sorted(destinos))
                # vuelven a trabajar los responsables, y después se vuelve a correr a TODOS los revisores del grupo:
                # la corrección pudo romper algo que otro revisor ya había dado por bueno
                repetir = sorted(destinos, key=lambda d: indice[d]) + sorted(revisores, key=lambda d: indice[d])
                pendientes = [pasos[indice[d]] for d in repetir]
                resto = [x for x in cola_de_pasos if x["id"] not in repetir]
                cola_de_pasos = pendientes + resto
        return self._terminar("aprobada", "todos los pasos terminaron")
