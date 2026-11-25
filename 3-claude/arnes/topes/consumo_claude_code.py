"""Suma los tokens que Claude Code registró en sus transcripciones locales y los pasa a USD equivalentes de API.
Solo lee los contadores de uso (nunca el texto de las conversaciones). Uso: python -I medir_consumo.py AAAA-MM"""
import json
import sys
from collections import defaultdict
from pathlib import Path

MES = sys.argv[1]
# precios por millón (entrada, salida, lectura de caché); escritura de caché: 1,25x (5 min) y 2x (1 h) la entrada
PRECIOS = {"opus": (4.0, 20.0, 0.20), "sonnet": (2.0, 10.0, 0.10), "haiku": (0.10, 0.50, 0.01), "fable": (8.0, 40.0, 0.20)}
DE_ESTE = "OFICINA-AGENTICA"

vistos = set()
tot = defaultdict(lambda: defaultdict(float))
otros_modelos = defaultdict(int)
for cuenta in (".claude", ".claude-2"):
    base = Path.home() / cuenta / "projects"
    if not base.is_dir():
        continue
    for proyecto in base.iterdir():
        if not proyecto.is_dir():
            continue
        for f in proyecto.rglob("*.jsonl"):
            try:
                lineas = f.open(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            with lineas:
                for linea in lineas:
                    if '"usage"' not in linea:
                        continue
                    try:
                        d = json.loads(linea)
                    except ValueError:
                        continue
                    m = d.get("message") or {}
                    u = m.get("usage")
                    if not u or not str(d.get("timestamp", "")).startswith(MES):
                        continue
                    clave = (m.get("id"), d.get("requestId"))
                    if clave[0] and clave in vistos:
                        continue
                    vistos.add(clave)
                    modelo = str(m.get("model", ""))
                    fam = next((k for k in PRECIOS if k in modelo), None)
                    if not fam:
                        otros_modelos[modelo] += 1
                        continue
                    pe, ps, pl = PRECIOS[fam]
                    ent = u.get("input_tokens") or 0
                    sal = u.get("output_tokens") or 0
                    lec = u.get("cache_read_input_tokens") or 0
                    esc = u.get("cache_creation_input_tokens") or 0
                    det = u.get("cache_creation") or {}
                    e1h = det.get("ephemeral_1h_input_tokens") or 0
                    e5 = esc - e1h
                    usd = {"entrada": ent * pe, "salida": sal * ps, "lectura": lec * pl, "escritura": e5 * pe * 1.25 + e1h * pe * 2}
                    ambito = ["todo"] + (["proyecto"] if DE_ESTE in proyecto.name else [])
                    for a in ambito:
                        t = tot[(a, fam)]
                        t["llamadas"] += 1
                        t["entrada"] += ent
                        t["salida"] += sal
                        t["lectura"] += lec
                        t["escritura"] += esc
                        for k, v in usd.items():
                            t["usd_" + k] += v / 1e6

for a in ("proyecto", "todo"):
    print("==", a)
    suma = 0
    partes = defaultdict(float)
    for (amb, fam), t in sorted(tot.items()):
        if amb != a:
            continue
        usd = sum(v for k, v in t.items() if k.startswith("usd_"))
        suma += usd
        for k in ("entrada", "salida", "lectura", "escritura"):
            partes[k] += t["usd_" + k]
        print(f"  {fam:7} llamadas {int(t['llamadas']):6}  tokens: entrada {t['entrada']/1e6:8.2f}M  salida {t['salida']/1e6:7.2f}M  "
              f"caché leída {t['lectura']/1e6:9.2f}M  caché escrita {t['escritura']/1e6:7.2f}M  → {usd:9.2f} USD")
    print(f"  TOTAL {suma:.2f} USD  |  por tipo: " + "  ".join(f"{k} {v:.2f}" for k, v in partes.items()))
if otros_modelos:
    print("modelos sin precio (no sumados):", dict(otros_modelos))
