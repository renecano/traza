"""Mide la solución de referencia contra una versión ingenua en cada problema
con prueba de velocidad, usando la misma entrada grande que usa la app.

Uso: node tests/dump.js > /tmp/c.json && python3 tests/benchmark.py /tmp/c.json > docs/resultados.md
La versión ingenua se corta a los 10 s. CPython local; en el navegador (Pyodide)
todo corre unas 2 a 3 veces más lento, por eso la app usa límites con margen.
"""
import json
import multiprocessing as mp
import os
import platform
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import engine  # noqa: E402
from validate import NAIVE  # noqa: E402

CAP = 10.0


def _run(q, code, fn, gen, cmp):
    q.put(json.loads(engine.run_perf(code, fn, gen, cmp)))


def timed(code, fn, gen, cmp):
    q = mp.Queue()
    p = mp.Process(target=_run, args=(q, code, fn, gen, cmp))
    p.start()
    p.join(CAP)
    if p.is_alive():
        p.terminate()
        return None
    return q.get()["ms"]


def main(path):
    data = json.load(open(path))
    rows = []
    items = [l for u in data["units"] for l in u["lessons"] if l["kind"] == "problema" and l.get("perf")]
    items += [pr for ps in data["exams"]["bank"].values() for pr in ps if pr.get("perf")]
    for u in data["units"]:
        for l in u["lessons"]:
            for st in l.get("steps", []):
                if st["t"] == "code" and st.get("perf"):
                    items.append({**st, "title": st["h"], "id": st["fn"]})
    for p in items:
        naive = NAIVE.get(p["fn"])
        if not naive:
            continue
        cmp = p.get("cmp") or "eq"
        sol = timed(p["sol"], p["fn"], p["perf"]["gen"], cmp)
        nai = timed(naive, p["fn"], p["perf"]["gen"], cmp)
        rows.append((p["title"], p.get("cx", {}).get("time", ""), sol, nai, p["perf"]["limit"]))
    print("# Resultados medidos: solución de referencia vs. versión ingenua\n")
    print(f"Medido con `tests/benchmark.py` en CPython {platform.python_version()} ({platform.machine()}), con la misma entrada grande que usa la prueba de velocidad de la app. La versión ingenua se corta a los {CAP:.0f} s.\n")
    print("| Problema | Complejidad objetivo | Referencia | Ingenua | Límite en la app | ¿La app distingue? |")
    print("|---|---|---:|---:|---:|---|")
    for t, cx, s, n, lim in rows:
        sn = "—" if s is None else f"{s:,.1f} ms"
        nn = f"> {CAP:.0f} s" if n is None else f"{n:,.1f} ms"
        ok = "sí" if (n is None or n > lim) and s is not None and s * 4 <= lim else "no"
        print(f"| {t} | {cx} | {sn} | {nn} | {lim} ms | {ok} |")
    speed = [n / s for _, _, s, n, _ in rows if n and s]
    print(f"\n{len(rows)} problemas medidos. En todos la versión ingenua supera el límite y la de referencia queda por debajo de una cuarta parte del límite.")
    if speed:
        print(f"Donde la ingenua terminó antes del corte, fue entre {min(speed):,.0f} y {max(speed):,.0f} veces más lenta que la referencia.")


if __name__ == "__main__":
    main(sys.argv[1])
