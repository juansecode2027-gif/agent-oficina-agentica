"""Motor mínimo del arnés: corre el loop de una orquestación (nivel 2 del arnés).

Qué hace:
  - ejecuta los pasos del grafo en orden, con grupos en paralelo (solo donde el grafo lo dice);
  - loops de corrección: si un paso de revisión devuelve hallazgos que bloquean, vuelve solo
    al agente responsable, hasta `vueltas_maximas` (3), y después escala;
  - topes de tokens por llamada y por trabajo;
  - interruptor de pausa (un archivo);
  - puertas de aprobación humana, antes de un paso o como paso propio;
  - una traza por cada evento;
  - puntos de control después de cada grupo y cada aprobación, para retomar una corrida cortada (A68).

Qué NO hace: llamar a Claude (lo hace el ejecutor), decidir la ruta ni escribir los documentos
de los agentes. Cada ejecución del motor es de un solo piso, con su propio estado.
"""
from __future__ import annotations

import json
import threading
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, replace
from pathlib import Path

from aprobacion import Aprobador
from ejecutor import Ejecutor, EjecutorFallo, Resultado
from solicitudes import registrar as registrar_solicitudes
from solicitudes import texto_aprobacion
from perfil import Perfil
from puntos_control import PuntosDeControl, Reanudacion, ReanudacionDesviada, resultado_de_dict
from router import Router
from topes import Presupuesto, TopeExcedido, tope_por_trabajo
from trazas import Trazas

ESTADOS_FINALES = ("aprobada", "rechazada", "escalada", "pausada", "tope", "fallida")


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
        rechazo = paso.get("si_rechaza")
        if rechazo:
            if agente is not None:
                raise GrafoInvalido(f"el paso {paso['id']}: «si_rechaza» solo va en las puertas de aprobación")
            destino = rechazo.get("vuelve")
            if destino not in ids or ids.index(destino) >= ids.index(paso["id"]):
                raise GrafoInvalido(f"la puerta {paso['id']} reabre en '{destino}', que no es un paso anterior")
            if rechazo.get("max", 3) > 3:
                raise GrafoInvalido("el máximo de vueltas no puede pasar de 3 (decisión A15)")
        if paso.get("si_preguntas") and agente is not None:
            raise GrafoInvalido(f"el paso {paso['id']}: «si_preguntas» solo va en las puertas de aprobación")
        if paso.get("opcional") and agente is None:
            raise GrafoInvalido(f"el paso {paso['id']}: «opcional» solo va en pasos con agente")
        if paso.get("mide_tamano") and (agente is None or paso.get("opcional") or paso.get("corrige")):
            raise GrafoInvalido(f"el paso {paso['id']}: «mide_tamano» va en un paso de trabajo fijo (no opcional ni de revisión)")
    if sum(1 for p in grafo["pasos"] if p.get("mide_tamano")) > 1:
        raise GrafoInvalido("solo un paso puede medir el tamaño del encargo")


class Motor:
    def __init__(self, grafo: dict, perfiles: dict[str, Perfil], ejecutor: Ejecutor, trazas: Trazas,
                 aprobador: Aprobador, archivo_pausa: Path | None = None, presupuesto: Presupuesto | None = None,
                 carpeta_solicitudes: Path | None = None, router: Router | None = None,
                 puntos: PuntosDeControl | None = None, reanudacion: Reanudacion | None = None):
        validar_grafo(grafo, perfiles)
        if trazas is None:
            raise ValueError("las trazas siempre están encendidas: el motor no corre sin una traza (decisión A37)")
        if (trazas.piso, trazas.orquestacion) != (grafo["piso"], grafo["id"]):
            raise ValueError(f"la traza es de {trazas.piso}/{trazas.orquestacion} y este grafo es de {grafo['piso']}/{grafo['id']}: las trazas no se mezclan")
        self.grafo, self.perfiles, self.ejecutor = grafo, perfiles, ejecutor
        self.trazas, self.aprobador = trazas, aprobador
        self.archivo_pausa = Path(archivo_pausa) if archivo_pausa else None
        agentes_del_piso = {p["agente"] for p in grafo["pasos"] if p.get("agente")}
        self.presupuesto = presupuesto or Presupuesto(tope_por_trabajo(len(agentes_del_piso)))
        self.vueltas = 0
        self._intentos: dict[str, int] = {}
        self._activados: set[str] = set()   # pasos opcionales que algún resultado activó
        self._preguntas: list[str] = []     # preguntas pendientes para Juanse
        self._solicitudes: list[dict] = []  # lo que los agentes necesitaron y no tenían (no frena la corrida)
        self.carpeta_solicitudes = Path(carpeta_solicitudes) if carpeta_solicitudes else None
        self.router = router                # decide modelo y opcionales por tamaño; en modo sombra solo anota (A50)
        self._omitidos_por_router: set[str] = set()
        self._lock = threading.Lock()
        # Reanudar (A68): mientras quedan puntos guardados, el motor recorre el grafo con ellos, sin llamar a nadie y sin
        # escribir en la traza (esos eventos ya están en el tramo anterior). Al primer pedido sin punto, sigue en vivo.
        self.puntos = puntos
        self._reanudacion = reanudacion
        self._por_recuperar: list[dict] = list(reanudacion.puntos) if reanudacion else []
        self._reproduciendo = reanudacion is not None
        self._recuperados = {"pasos": 0, "aprobaciones": 0}

    # ---------- utilidades ----------
    def _ev(self, tipo: str, **campos) -> None:
        if self._reproduciendo:   # recorriendo lo ya guardado: esos eventos ya están en la traza
            return
        self.trazas.emitir(tipo, piso=self.grafo["piso"], orquestacion=self.grafo["id"], **campos)

    def _pausada(self) -> bool:
        if self._reproduciendo:   # la pausa se mira de nuevo cuando la corrida sigue en vivo
            return False
        return bool(self.archivo_pausa and self.archivo_pausa.exists())

    # ---------- reanudar (A68) ----------
    def _desviada(self, pedido: str) -> ReanudacionDesviada:
        guardado = self._por_recuperar[0] if self._por_recuperar else None
        que = ("nada" if guardado is None else f"la aprobación «{guardado['etiqueta']}»" if guardado["tipo"] == "aprobacion"
               else "el grupo " + "+".join(f"{x['paso']}#{x['intento']}" for x in guardado["pasos"]))
        return ReanudacionDesviada(f"al reanudar, el motor pidió {pedido} y lo guardado sigue con {que}. Algo cambió entre el corte y la "
                                   "reanudación (el grafo, una ficha o las reglas del router): no se mezclan dos corridas distintas")

    def _en_vivo(self) -> None:
        """Se acabó lo guardado: desde aquí la corrida sigue de verdad, y queda dicho en la traza desde dónde se retomó."""
        if not self._reproduciendo:
            return
        if self._por_recuperar:
            raise self._desviada("seguir en vivo")
        self._reproduciendo = False
        r = self._reanudacion
        self._ev("corrida_reanudada", desde_estado=r.desde_estado, resumen=r.motivo or None, pasos_recuperados=self._recuperados["pasos"],
                 aprobaciones_recuperadas=self._recuperados["aprobaciones"], tokens_recuperados=self.presupuesto.usado, vueltas=self.vueltas,
                 pasos_cortados=r.pasos_cortados)
        if r.al_pasar_a_vivo:
            r.al_pasar_a_vivo()

    def _recuperar_grupo(self, pasos: list[dict]) -> list[Resultado] | None:
        """Los resultados guardados de este grupo, o None si ya no queda nada guardado."""
        if not self._por_recuperar:
            return None
        esperado = sorted((p["id"], self._intentos.get(p["id"], 0) + 1) for p in pasos)
        punto = self._por_recuperar[0]
        if punto["tipo"] != "grupo" or sorted((x["paso"], x["intento"]) for x in punto["pasos"]) != esperado:
            raise self._desviada("el grupo " + "+".join(f"{p}#{i}" for p, i in esperado))
        self._por_recuperar.pop(0)
        por_id = {x["paso"]: resultado_de_dict(x["resultado"]) for x in punto["pasos"]}
        self._recuperados["pasos"] += len(pasos)
        return [self._ejecutar_paso(p, recuperado=por_id[p["id"]]) for p in pasos]

    def _terminar(self, estado: str, detalle: str = "") -> Corrida:
        if self._preguntas:  # preguntas que nadie llegó a mostrarle a Juanse: no se pierden en silencio
            self._ev("preguntas_sin_mostrar", cantidad=len(self._preguntas))
        if self._solicitudes and self.carpeta_solicitudes:
            archivos = registrar_solicitudes(self._solicitudes, self.carpeta_solicitudes, self.trazas.corrida)
            self._ev("solicitudes_registradas", cantidad=len(self._solicitudes), archivos=[a.name for a in archivos])
        self._en_vivo()   # si todo lo guardado se recorrió y la corrida termina ya, igual queda dicho que se reanudó
        self._ev("corrida_terminada", estado=estado, tokens=self.presupuesto.usado, vueltas=self.vueltas, resumen=detalle)
        self.trazas.cerrar()
        return Corrida(estado, self.trazas.corrida, self.vueltas, self.presupuesto.usado, detalle)

    def _aprobar(self, etiqueta: str, detalle: str = "") -> bool:
        if self._reproduciendo:
            if self._por_recuperar:   # Juanse ya respondió esta antes del corte: no se le vuelve a preguntar
                punto = self._por_recuperar[0]
                if punto["tipo"] != "aprobacion" or punto["etiqueta"] != etiqueta:
                    raise self._desviada(f"la aprobación «{etiqueta}»")
                self._por_recuperar.pop(0)
                self._recuperados["aprobaciones"] += 1
                return bool(punto["aprobada"])
            self._en_vivo()
        self._ev("aprobacion_pedida", etiqueta=etiqueta)
        ok = self.aprobador.pedir(etiqueta, detalle)
        self._ev("aprobacion_respondida", etiqueta=etiqueta, aprobada=ok, desde=getattr(self.aprobador, "desde", None))
        if self.puntos:
            self.puntos.guardar_aprobacion(etiqueta, ok, getattr(self.aprobador, "motivo", None), getattr(self.aprobador, "desde", None))
        return ok

    def _pendientes_para_decidir(self, es_final: bool) -> str:
        """Lo que los agentes preguntaron o pidieron después de la puerta de preguntas. Se le muestra a Juanse en la
        siguiente aprobación (las solicitudes, solo en la final) para que nada se pierda y nada frene el trabajo."""
        partes = []
        if self._preguntas:
            partes.append("Preguntas de los agentes que quedaron sin responder (decide si cambian algo):\n" + "\n".join(f"- {q}" for q in self._preguntas))
            self._ev("preguntas_en_aprobacion", cantidad=len(self._preguntas))
            self._preguntas = []
        if es_final and self._solicitudes:
            partes.append(texto_aprobacion(self._solicitudes))
            self._ev("solicitudes_en_aprobacion", cantidad=len(self._solicitudes))
        return "\n\n".join(partes)

    def _ejecutar_paso(self, paso: dict, recuperado: Resultado | None = None) -> Resultado:
        perfil = self.perfiles[paso["agente"]]
        with self._lock:
            intento = self._intentos.get(paso["id"], 0) + 1
            self._intentos[paso["id"]] = intento
        if self.router:
            dec = self.router.decidir_modelo(paso, perfil.id, perfil.modelo)
            self._ev("ruta_modelo", paso=paso["id"], agente=perfil.id, modelo_ficha=dec.modelo_ficha, modelo_router=dec.modelo_router,
                     cambia=dec.cambia, aplicada=dec.aplicada, modo=self.router.modo, tamano=self.router.tamano, motivo=dec.motivo, intento=intento)
            if dec.aplicada:
                perfil = replace(perfil, modelo=dec.modelo_router)
        self._ev("paso_iniciado", paso=paso["id"], agente=perfil.id, modelo=perfil.modelo, intento=intento, vuelta=self.vueltas)
        if recuperado is None:
            res = self.ejecutor.ejecutar(perfil, paso, intento)
        else:   # resultado guardado antes del corte: el ejecutor solo rehace su memoria (lo que ya hicieron los pasos anteriores)
            res = recuperado
            if hasattr(self.ejecutor, "recuperar"):
                self.ejecutor.recuperar(perfil, paso, intento, res)
        with self._lock:
            try:
                self.presupuesto.registrar(perfil.id, res.tokens, perfil.tope_tokens_por_llamada)
            finally:
                self._ev("paso_terminado", paso=paso["id"], agente=perfil.id, modelo=perfil.modelo, intento=intento,
                         tokens_entrada=res.tokens_entrada, tokens_salida=res.tokens_salida,
                         resumen=res.resumen, documento=res.documento, vuelta=self.vueltas)
                for e in res.eventos:  # lo que el ejecutor vio: permisos negados, cambios deshechos, etc.
                    campos = dict(e)
                    self._ev(campos.pop("tipo"), paso=paso["id"], agente=perfil.id, **campos)
        return res

    def _ejecutar_grupo(self, pasos: list[dict]) -> list[Resultado]:
        if self._reproduciendo:
            recuperados = self._recuperar_grupo(pasos)
            if recuperados is not None:
                return recuperados
            self._en_vivo()
        if len(pasos) == 1:
            resultados = [self._ejecutar_paso(pasos[0])]
        else:
            with ThreadPoolExecutor(max_workers=len(pasos)) as pool:
                resultados = [f.result() for f in [pool.submit(self._ejecutar_paso, p) for p in pasos]]
        if self.puntos:   # el grupo entero terminó: su resultado ya no se vuelve a pagar si la corrida se corta después
            self.puntos.guardar_grupo([(p["id"], p["agente"], self._intentos[p["id"]], r) for p, r in zip(pasos, resultados)], self.presupuesto.usado)
        return resultados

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
    def correr(self, repo: str = "", caso: str | None = None) -> Corrida:
        """Corre el grafo. Con `reanudacion`, recorre primero lo guardado (sin gastar) y sigue en vivo desde el corte.
        `caso`: el id del caso de prueba que se corre (por ejemplo f01), para comparar versiones sobre lo mismo (pruebas de regresión, A67)."""
        extra = {"caso": caso} if caso else {}
        self._ev("corrida_iniciada", repositorio=repo, vueltas_maximas=self.grafo.get("vueltas_maximas", 3),
                 tope_trabajo=self.presupuesto.tope_trabajo, **extra)
        if self.router and self.router.freno_motivo:   # el freno apagó el router: queda dicho en la traza, con su porqué
            self._ev("router_freno", resumen=self.router.freno_motivo)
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
            reabierto = False
            for p in grupo:
                etiqueta = p.get("aprobacion_antes")
                if p.get("opcional") and p["id"] not in self._activados:
                    etiqueta = None  # un paso opcional que nadie activó no pide su aprobación previa
                if etiqueta and not self._aprobar(etiqueta, f"Antes del paso {p['id']}"):
                    return self._terminar("rechazada", etiqueta)
                if "aprobacion" in p and "agente" not in p:
                    if p.get("si_preguntas") and not self._preguntas:
                        self._ev("puerta_omitida", paso=p["id"], motivo="sin preguntas")
                        continue
                    detalle = p.get("detalle", "")
                    if p.get("si_preguntas"):
                        detalle += "\nPreguntas: " + " | ".join(self._preguntas)
                    else:  # una aprobación cualquiera: Juanse ve también lo que quedó pendiente de decidir
                        pendientes = self._pendientes_para_decidir(es_final=p["id"] == pasos[-1]["id"])
                        if pendientes:
                            detalle += "\n\n" + pendientes
                    ok = self._aprobar(p["aprobacion"], detalle)
                    if p.get("si_preguntas"):
                        self._preguntas = []
                    if not ok:
                        rechazo = p.get("si_rechaza")
                        if not rechazo:
                            return self._terminar("rechazada", p["aprobacion"])
                        # el rechazo reabre el trabajo desde el paso indicado y cuenta como una vuelta
                        self.vueltas += 1
                        maximo = min(rechazo.get("max", 3), self.grafo.get("vueltas_maximas", 3))
                        if self.vueltas > maximo:
                            self._ev("escalado", paso=p["id"], vueltas=self.vueltas, responsables=[])
                            return self._terminar("escalada", f"{maximo} rechazos en {p['id']}")
                        self._ev("rechazo_reabre", paso=p["id"], vuelta=self.vueltas, vuelve_a=[rechazo["vuelve"]],
                                 motivo=getattr(self.aprobador, "motivo", None))
                        cola_de_pasos = list(pasos[indice[rechazo["vuelve"]]:])
                        reabierto = True
                        break
            if reabierto:
                continue
            ejecutables = [p for p in grupo if p.get("agente")]
            omitidos = [p for p in ejecutables if p.get("opcional") and p["id"] not in self._activados]
            for p in omitidos:
                motivo = (f"el router: encargo {self.router.tamano}" if p["id"] in self._omitidos_por_router else "opcional: el líder no lo activó")
                self._ev("paso_omitido", paso=p["id"], agente=p["agente"], motivo=motivo)
            ejecutables = [p for p in ejecutables if p not in omitidos]
            if not ejecutables:
                continue
            try:
                resultados = self._ejecutar_grupo(ejecutables)
            except TopeExcedido as e:
                self._ev("tope_excedido", tipo_tope=e.tipo, usado=e.usado, tope=e.tope)
                return self._terminar("tope", str(e))
            except EjecutorFallo as e:
                self._ev("paso_fallido", paso="+".join(p["id"] for p in ejecutables), resumen=str(e))
                return self._terminar("fallida", str(e))
            for p, res in zip(ejecutables, resultados):
                if self.router and p.get("mide_tamano") and self.router.registrar_tamano(res.tamano):
                    self._ev("tamano_medido", paso=p["id"], agente=p["agente"], tamano=res.tamano)
                activar = list(res.activar)
                if self.router and activar:
                    quedan, sobran, maximo = self.router.filtrar_opcionales(activar)
                    if sobran:
                        aplicada = self.router.pasos_activos()
                        self._ev("ruta_pasos", paso=p["id"], tamano=self.router.tamano, maximo=maximo, quedan=quedan, sobran=sobran,
                                 aplicada=aplicada, modo=self.router.modo)
                        if aplicada:
                            activar = quedan
                            self._omitidos_por_router.update(sobran)
                self._activados.update(activar)
                self._preguntas.extend(res.preguntas)
                for s in res.solicitudes:
                    self._solicitudes.append({"paso": p["id"], "agente": p["agente"], **s})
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
                if self.router:   # escalar si falla: lo que vuelve a trabajar, vuelve con el modelo de su ficha
                    self.router.escalar(destinos)
                self._omitidos_por_router -= destinos
                self._activados.update(destinos)  # si un revisor pide el trabajo de un opcional, ese opcional ya hace falta
                self._ev("correccion", paso=ids, vuelta=self.vueltas, responsables=responsables, vuelve_a=sorted(destinos))
                # vuelven a trabajar los responsables, y después se vuelve a correr a TODOS los revisores del grupo:
                # la corrección pudo romper algo que otro revisor ya había dado por bueno
                if any(c.get("repite_desde_destino") for _, c, _ in bloqueos) and destinos:
                    # reabrir todo desde el destino más temprano (por ejemplo, un cambio de diseño en Datos obliga a
                    # repetir la prueba en la copia y la aprobación antes de tocar datos reales)
                    cola_de_pasos = list(pasos[min(indice[d] for d in destinos):])
                    continue
                # sin repetidos: si el destino es el mismo paso del revisor (el Tester corrige sus propias pruebas), corre una sola vez
                repetir = list(dict.fromkeys(sorted(destinos, key=lambda d: indice[d]) + sorted(revisores, key=lambda d: indice[d])))
                pendientes = [pasos[indice[d]] for d in repetir]
                resto = [x for x in cola_de_pasos if x["id"] not in repetir]
                cola_de_pasos = pendientes + resto
        return self._terminar("aprobada", "todos los pasos terminaron")
