"""Motor de Traza: corre código del estudiante, lo traza paso a paso y lo prueba.

Se ejecuta dentro de Pyodide (en un Web Worker) y también en CPython para los
tests locales. Todas las funciones públicas regresan JSON (str).
"""
import sys
import io
import json
import copy
import time
import traceback
import collections
import ast
import re

FILE = "<traza>"
MAX_ITEMS = 40
MAX_STR = 300
POINTERS = {"i", "j", "k", "l", "r", "left", "right", "lo", "hi", "mid",
            "start", "end", "slow", "fast", "idx", "izq", "der", "ini", "fin",
            "leer", "escribir"}


LOOP_GUARD = 200000


class StepLimit(Exception):
    pass


def ser(v, depth=0, seen=None):
    """Convierte un valor de Python en algo que el visualizador sabe dibujar."""
    if seen is None:
        seen = set()
    if v is None or isinstance(v, bool):
        return {"k": "prim", "v": repr(v)}
    if isinstance(v, (int, float)):
        return {"k": "num", "v": repr(v)}
    if isinstance(v, str):
        return {"k": "str", "v": v[:MAX_STR], "n": len(v)}
    if depth > 3:
        return {"k": "obj", "v": "…"}
    if id(v) in seen:
        return {"k": "obj", "v": "(ciclo)"}
    seen = seen | {id(v)}
    if isinstance(v, collections.deque):
        return {"k": "deque", "v": [ser(x, depth + 1, seen) for x in list(v)[:MAX_ITEMS]], "n": len(v)}
    if isinstance(v, list):
        return {"k": "list", "v": [ser(x, depth + 1, seen) for x in v[:MAX_ITEMS]], "n": len(v)}
    if isinstance(v, tuple):
        return {"k": "tuple", "v": [ser(x, depth + 1, seen) for x in v[:MAX_ITEMS]], "n": len(v)}
    if isinstance(v, dict):
        items = list(v.items())[:MAX_ITEMS]
        return {"k": "dict", "v": [[ser(a, depth + 1, seen), ser(b, depth + 1, seen)] for a, b in items], "n": len(v)}
    if isinstance(v, (set, frozenset)):
        try:
            items = sorted(v)
        except TypeError:
            items = sorted(v, key=repr)
        return {"k": "set", "v": [ser(x, depth + 1, seen) for x in items[:MAX_ITEMS]], "n": len(v)}
    if isinstance(v, range):
        return {"k": "prim", "v": repr(v)}
    return {"k": "obj", "v": type(v).__name__}


def _visible(name, value):
    if name.startswith("__") or name in ("_resultado",):
        return False
    t = type(value).__name__
    if t in ("function", "module", "type", "builtin_function_or_method", "method"):
        return False
    return True


def _frames(frame):
    out = []
    f = frame
    while f is not None and f.f_code.co_filename == FILE:
        name = f.f_code.co_name
        local = {k: ser(v) for k, v in list(f.f_locals.items()) if _visible(k, v)}
        out.append({"fn": "global" if name == "<module>" else name, "vars": local})
        f = f.f_back
    out.reverse()
    return out


def _clean_tb(exc):
    """Mensaje de error corto, solo con líneas del código del estudiante."""
    tb = traceback.extract_tb(exc.__traceback__)
    line = None
    for fr in tb:
        if fr.filename == FILE:
            line = fr.lineno
    return {"type": type(exc).__name__, "msg": str(exc), "line": line}


def trace(code, call="", max_steps=800):
    """Ejecuta el código línea por línea y guarda el estado en cada paso."""
    src = code.rstrip("\n")
    call_line = None
    if call:
        src += "\n\n_resultado = " + call
        call_line = src.count("\n") + 1
    steps = []
    buf = io.StringIO()

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != FILE:
            return None
        if event in ("line", "return", "exception"):
            if len(steps) >= max_steps:
                raise StepLimit()
            if event == "exception" and isinstance(arg[1], StepLimit):
                return tracer
            st = {"line": frame.f_lineno, "ev": event, "frames": _frames(frame), "out": buf.getvalue()[-2000:]}
            if event == "return":
                st["ret"] = ser(arg)
            if event == "exception":
                st["exc"] = type(arg[1]).__name__
            steps.append(st)
        return tracer

    error = None
    result = None
    try:
        compiled = compile(src, FILE, "exec")
    except SyntaxError as e:
        return json.dumps({"ok": False, "src": src, "steps": [], "error": {
            "type": "SyntaxError", "msg": e.msg, "line": e.lineno}, "callLine": call_line})
    ns = {"__name__": "__traza__"}
    old_out = sys.stdout
    sys.stdout = buf
    sys.settrace(tracer)
    try:
        exec(compiled, ns)
        if call:
            result = ser(ns.get("_resultado"))
    except StepLimit:
        error = {"type": "Límite", "msg": "Se alcanzó el máximo de %d pasos. ¿Hay un ciclo infinito o una entrada muy grande?" % max_steps, "line": None}
    except Exception as e:  # noqa: BLE001 — se reporta al estudiante
        error = _clean_tb(e)
    finally:
        sys.settrace(None)
        sys.stdout = old_out
    return json.dumps({"ok": error is None, "src": src, "steps": steps, "error": error,
                       "result": result, "callLine": call_line, "out": buf.getvalue()[-4000:]})


def _got(f, args, cmp):
    got = f(*args)
    if cmp == "inplace0":
        return args[0]
    if cmp == "prefixk":  # regresa k y los primeros k de args[0] son la respuesta
        return args[0][:got] if isinstance(got, int) and not isinstance(got, bool) else ("k inválido", got)
    return got


def _norm(v, cmp):
    if cmp == "sorted" and isinstance(v, (list, tuple)):
        try:
            return sorted(v)
        except TypeError:
            return sorted(v, key=repr)
    if cmp == "groups" and isinstance(v, (list, tuple)):
        inner = [sorted(g) if isinstance(g, (list, tuple)) else g for g in v]
        return sorted(inner, key=repr)
    return v


def _equal(got, expect, cmp):
    if cmp == "float":
        try:
            return abs(float(got) - float(expect)) < 1e-5
        except (TypeError, ValueError):
            return False
    return _norm(got, cmp) == _norm(expect, cmp)


def _load(code):
    ns = {"__name__": "__traza__"}
    exec(compile(code, FILE, "exec"), ns)
    return ns


def run_tests(code, fn, cases, cmp="eq"):
    """Corre la función del estudiante contra cada caso. cases: [{args, expect}]."""
    if isinstance(cases, str):
        cases = json.loads(cases)
    out_buf = io.StringIO()
    old_out = sys.stdout
    sys.stdout = out_buf
    try:
        ns = _load(code)
    except SyntaxError as e:
        sys.stdout = old_out
        return json.dumps({"ok": False, "fatal": {"type": "SyntaxError", "msg": e.msg, "line": e.lineno}, "cases": []})
    except Exception as e:  # noqa: BLE001
        sys.stdout = old_out
        return json.dumps({"ok": False, "fatal": _clean_tb(e), "cases": []})
    finally:
        sys.stdout = old_out
    f = ns.get(fn)
    if not callable(f):
        return json.dumps({"ok": False, "fatal": {"type": "NameError", "msg": "No encontré la función %s(). Revisa el nombre." % fn, "line": None}, "cases": []})
    results = []
    for c in cases:
        if "expectPy" in c:
            c = dict(c, expect=ast.literal_eval(c["expectPy"]))
        args = copy.deepcopy(c["args"])
        shown = repr(c["args"])[:200]
        buf = io.StringIO()
        sys.stdout = buf
        err = None
        got = None
        budget = [LOOP_GUARD]

        def guard(frame, event, arg):
            if frame.f_code.co_filename != FILE:
                return None
            if event == "line":
                budget[0] -= 1
                if budget[0] < 0:
                    raise StepLimit()
            return guard

        sys.settrace(guard)
        try:
            got = _got(f, args, cmp)
        except StepLimit:
            err = {"type": "CicloInfinito", "msg": "Con una entrada pequeña tu código dio más de %d pasos: probablemente hay un ciclo que nunca termina." % LOOP_GUARD, "line": None}
        except Exception as e:  # noqa: BLE001
            err = _clean_tb(e)
        finally:
            sys.settrace(None)
            sys.stdout = old_out
        ok = err is None and _equal(got, c["expect"], "eq" if cmp in ("inplace0", "prefixk") else cmp)
        results.append({"ok": ok, "args": shown, "expect": repr(c["expect"])[:200],
                        "got": None if err else repr(got)[:200], "err": err, "out": buf.getvalue()[-500:]})
    return json.dumps({"ok": all(r["ok"] for r in results), "cases": results})


def run_perf(code, fn, gen, cmp="eq"):
    """Mide el tiempo con una entrada grande. gen es código que define args y expect."""
    gns = {}
    exec(gen, gns)
    ns = _load(code)
    f = ns[fn]
    c = "eq" if cmp in ("inplace0", "prefixk") else cmp
    old_out = sys.stdout
    sys.stdout = io.StringIO()
    ok = True
    try:
        if "calls" in gns:  # muchas llamadas pequeñas (p. ej. búsqueda binaria)
            calls, expects = gns["calls"], gns.get("expects")
            t0 = time.perf_counter()
            got = [_got(f, a, cmp) for a in calls]
            ms = (time.perf_counter() - t0) * 1000
            if expects is not None:
                ok = all(_equal(g, e, c) for g, e in zip(got, expects))
        else:
            args, expect = gns["args"], gns.get("expect")
            t0 = time.perf_counter()
            got = _got(f, args, cmp)
            ms = (time.perf_counter() - t0) * 1000
            if expect is not None:
                ok = _equal(got, expect, c)
    finally:
        sys.stdout = old_out
    return json.dumps({"ms": round(ms, 1), "ok": ok, "n": gns.get("n")})


def race(setup, a, b, reps=1):
    """Compara el tiempo de dos fragmentos que comparten un setup."""
    res = []
    for snippet in (a, b):
        ns = {}
        exec(setup, ns)
        t0 = time.perf_counter()
        for _ in range(reps):
            exec(snippet, ns)
        res.append(round((time.perf_counter() - t0) * 1000, 1))
    return json.dumps({"a": res[0], "b": res[1]})


# ───────────────────────── Detector de errores ─────────────────────────
# Reconoce errores típicos de quien aprende, a partir del código (AST) y de
# cómo se comportó con los tests. Cada hallazgo es {id, line, detail}.

VALUE_NAMES = {"n", "num", "x", "v", "val", "valor", "c", "w", "p", "t", "elem", "item"}
INDEX_NAMES = {"i", "j", "k", "idx", "indice", "index", "pos"}
MUTATORS = {"remove", "pop", "insert", "append", "extend", "clear"}


def _dump(node):
    return ast.dump(node, annotate_fields=False)


def _names(node):
    return {n.id for n in ast.walk(node) if isinstance(n, ast.Name)}


def _loops(tree):
    return [n for n in ast.walk(tree) if isinstance(n, (ast.For, ast.While))]


def _func(tree, fn):
    for n in ast.walk(tree):
        if isinstance(n, ast.FunctionDef) and n.name == fn:
            return n
    return None


def _static(code, fn, cmp):
    found = []
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return found
    f = _func(tree, fn) or tree
    params = {a.arg for a in f.args.args} if isinstance(f, ast.FunctionDef) else set()
    # Valores iniciales: x = "" / 0 / [] / {} / set() / list()
    init = {}
    for st in ast.walk(f):
        if isinstance(st, ast.Assign) and len(st.targets) == 1 and isinstance(st.targets[0], ast.Name):
            v = st.value
            kind = None
            if isinstance(v, ast.Constant) and v.value in ("", 0):
                kind = "vacío"
            elif isinstance(v, ast.List) and not v.elts:
                kind = "lista"
            elif isinstance(v, ast.Call) and isinstance(v.func, ast.Name) and v.func.id == "list" and not v.args:
                kind = "lista"
            if kind and st.targets[0].id not in init:
                init[st.targets[0].id] = (kind, st.lineno)

    for loop in _loops(f):
        loop_vars = _names(loop.target) if isinstance(loop, ast.For) else set()
        body_nodes = [n for st in loop.body for n in ast.walk(st)]
        # Reemplazar en vez de acumular: x = algo_con_la_variable_del_ciclo, sin usar x
        # (solo asignaciones directas del ciclo: dentro de un if suele ser "guardar el mejor")
        for n in loop.body:
            if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name):
                name = n.targets[0].id
                if name in init and init[name][1] < loop.lineno and name not in _names(n.value) and (_names(n.value) & loop_vars):
                    found.append({"id": "ACCUM", "line": n.lineno, "detail": name})
        if isinstance(loop, ast.For):
            it = loop.iter
            # Índice vs valor: for x in lista: ... lista[x]
            if isinstance(it, ast.Name) and isinstance(loop.target, ast.Name):
                for n in body_nodes:
                    if isinstance(n, ast.Subscript) and isinstance(n.value, ast.Name) and n.value.id == it.id \
                            and isinstance(n.slice, ast.Name) and n.slice.id == loop.target.id:
                        found.append({"id": "IDX_VAL", "line": n.lineno, "detail": f"{it.id}[{loop.target.id}]"})
                        break
            # enumerate con los nombres al revés: for n, i in enumerate(...)
            if isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == "enumerate" \
                    and isinstance(loop.target, ast.Tuple) and len(loop.target.elts) == 2 \
                    and all(isinstance(x, ast.Name) for x in loop.target.elts):
                a, b = loop.target.elts[0].id, loop.target.elts[1].id
                if a in VALUE_NAMES and b in INDEX_NAMES:
                    found.append({"id": "IDX_VAL", "line": loop.lineno, "detail": "enumerate regresa (índice, valor)"})
            # Modificar la lista que recorres
            target_list = None
            if isinstance(it, ast.Name):
                target_list = it.id
            elif isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == "range" and it.args:
                for a in ast.walk(it.args[-1]):
                    if isinstance(a, ast.Call) and isinstance(a.func, ast.Name) and a.func.id == "len" and a.args and isinstance(a.args[0], ast.Name):
                        target_list = a.args[0].id
            if target_list:
                for n in body_nodes:
                    if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr in MUTATORS \
                            and isinstance(n.func.value, ast.Name) and n.func.value.id == target_list:
                        found.append({"id": "MUTATE_ITER", "line": n.lineno, "detail": target_list})
                        break
        # return en la primera vuelta
        for st in loop.body:
            if isinstance(st, ast.Return):
                found.append({"id": "EARLY_RETURN", "line": st.lineno, "detail": ""})
            if isinstance(st, ast.If) and st.orelse and any(isinstance(x, ast.Return) for x in st.body) \
                    and any(isinstance(x, ast.Return) for x in st.orelse):
                found.append({"id": "EARLY_RETURN", "line": st.orelse[-1].lineno, "detail": ""})
        # Preguntar con una llave y guardar con la misma (fuera del if)
        for k, st in enumerate(loop.body):
            if isinstance(st, ast.If) and isinstance(st.test, ast.Compare) and len(st.test.ops) == 1 \
                    and isinstance(st.test.ops[0], ast.In) and isinstance(st.test.comparators[0], ast.Name):
                key, d = _dump(st.test.left), st.test.comparators[0].id
                for later in loop.body[k + 1:]:
                    if isinstance(later, ast.Assign) and len(later.targets) == 1 and isinstance(later.targets[0], ast.Subscript) \
                            and isinstance(later.targets[0].value, ast.Name) and later.targets[0].value.id == d \
                            and _dump(later.targets[0].slice) == key:
                        found.append({"id": "KEY", "line": later.lineno, "detail": d})
        # Búsquedas O(n) escondidas dentro del ciclo
        for n in body_nodes:
            if isinstance(n, ast.Compare) and any(isinstance(o, (ast.In, ast.NotIn)) for o in n.ops):
                r = n.comparators[0]
                listy = (isinstance(r, ast.Name) and (r.id in params or init.get(r.id, ("",))[0] == "lista")) or \
                        (isinstance(r, ast.Subscript) and isinstance(r.value, ast.Name) and r.value.id in params)
                if listy:
                    found.append({"id": "HIDDEN_ON", "line": n.lineno, "detail": "in"})
                    break
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr in ("index", "count") \
                    and isinstance(n.func.value, ast.Name) and (n.func.value.id in params or n.func.value.id in init):
                found.append({"id": "HIDDEN_ON", "line": n.lineno, "detail": n.func.attr})
                break
    for n in ast.walk(f):
        # x = lista.sort()
        if isinstance(n, (ast.Assign, ast.Return)) and isinstance(getattr(n, "value", None), ast.Call) \
                and isinstance(n.value.func, ast.Attribute) and n.value.func.attr == "sort":
            found.append({"id": "SORT_NONE", "line": n.lineno, "detail": ""})
        # range(len(x) + 1)
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "range" and n.args:
            last = n.args[-1]
            if isinstance(last, ast.BinOp) and isinstance(last.op, ast.Add) and isinstance(last.right, ast.Constant) \
                    and last.right.value == 1 and isinstance(last.left, ast.Call) and getattr(last.left.func, "id", "") == "len":
                found.append({"id": "OFF_BY_ONE", "line": n.lineno, "detail": "range(len(...) + 1)"})
    if isinstance(f, ast.FunctionDef) and cmp not in ("inplace0",):
        has_ret = any(isinstance(n, ast.Return) and n.value is not None for n in ast.walk(f))
        if not has_ret:
            line = next((n.lineno for n in ast.walk(f) if isinstance(n, ast.Call) and getattr(n.func, "id", "") == "print"), f.lineno)
            found.append({"id": "NO_RETURN", "line": line, "detail": ""})
    return found


def _branches(code, fn, cases):
    """Cuenta, para cada if con return adentro, cuántas veces se cumplió y cuántas no."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []
    ifs = {}
    for n in ast.walk(tree):
        if isinstance(n, ast.If) and any(isinstance(x, ast.Return) for x in n.body):
            ifs[n.lineno] = n.body[0].lineno
    if not ifs:
        return []
    count = {ln: [0, 0] for ln in ifs}
    try:
        ns = _load(code)
    except Exception:  # noqa: BLE001
        return []
    f = ns.get(fn)
    if not callable(f):
        return []
    pending = {}
    steps = [0]

    def tr(frame, event, arg):
        if frame.f_code.co_filename != FILE:
            return None
        if event == "line":
            steps[0] += 1
            if steps[0] > 50000:
                raise StepLimit()
            key = id(frame)
            if key in pending:
                ln = pending.pop(key)
                count[ln][0 if frame.f_lineno == ifs[ln] else 1] += 1
            if frame.f_lineno in ifs:
                pending[key] = frame.f_lineno
        elif event == "return":
            key = id(frame)
            if key in pending:
                ln = pending.pop(key)
                count[ln][1] += 1
        return tr

    old = sys.stdout
    for c in cases[:6]:
        steps[0] = 0
        sys.stdout = io.StringIO()
        sys.settrace(tr)
        try:
            f(*copy.deepcopy(c["args"]))
        except BaseException:  # noqa: BLE001
            pass
        finally:
            sys.settrace(None)
            sys.stdout = old
    out = []
    for ln, (yes, no) in count.items():
        if yes >= 2 and no == 0:
            out.append({"id": "ALWAYS", "line": ln, "detail": str(yes)})
    return out


def diagnose(code, fn, cases, cmp="eq", tests="{}"):
    """Errores típicos detectados en un intento que falla (o que es lento)."""
    if isinstance(cases, str):
        cases = json.loads(cases)
    if isinstance(tests, str):
        tests = json.loads(tests or "{}")
    found = []
    fatal = tests.get("fatal") or {}
    if fatal.get("type") == "SyntaxError":
        ln = fatal.get("line")
        src = code.split("\n")[ln - 1].strip() if ln and ln <= code.count("\n") + 1 else ""
        if "Maybe you meant '=='" in (fatal.get("msg") or "") or \
                re.match(r"^(if|elif|while|return)\b.*[^=!<>:]=[^=]", src):
            found.append({"id": "ASSIGN_CMP", "line": ln, "detail": ""})
        return json.dumps(found[:3])
    errs = [c.get("err") or {} for c in tests.get("cases", [])]
    if fatal:
        errs.append(fatal)
    for e in errs:
        t, m = e.get("type"), e.get("msg") or ""
        if t == "KeyError":
            found.append({"id": "KEY", "line": e.get("line"), "detail": m})
        elif t == "IndexError":
            found.append({"id": "OFF_BY_ONE", "line": e.get("line"), "detail": m})
        elif t == "TypeError" and any(s in m for s in ("indices must be integers", "not subscriptable", "is not iterable")):
            found.append({"id": "IDX_VAL", "line": e.get("line"), "detail": m})
        elif t in ("NameError", "UnboundLocalError"):
            found.append({"id": "NAME", "line": e.get("line"), "detail": m})
        elif t == "CicloInfinito":
            found.append({"id": "INF_LOOP", "line": None, "detail": ""})
    failing = not tests.get("ok", False)
    found += _static(code, fn, cmp)
    if failing and not any(x["id"] == "INF_LOOP" for x in found):
        found += _branches(code, fn, cases)
    rank = ["INF_LOOP", "ASSIGN_CMP", "KEY", "IDX_VAL", "ALWAYS", "ACCUM", "EARLY_RETURN", "OFF_BY_ONE",
            "NO_RETURN", "SORT_NONE", "MUTATE_ITER", "NAME", "HIDDEN_ON"]
    if not failing:  # pasa los tests pero es lento: lo importante es el costo escondido
        rank = ["HIDDEN_ON"] + rank[:-1]
    found.sort(key=lambda x: rank.index(x["id"]) if x["id"] in rank else 99)
    seen, out = set(), []
    for x in found:
        if x["id"] not in seen:
            seen.add(x["id"])
            out.append(x)
    return json.dumps(out[:3])
