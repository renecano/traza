"""Valida todo el contenido de Traza contra el motor real (engine.py).

- Cada solución pasa sus casos.
- Cada ejercicio de huecos, rellenado con la primera alternativa, pasa los casos
  y coincide con la solución.
- La prueba de rendimiento corre la solución con margen (CPython ≤ límite/4,
  porque Pyodide es 2-3 veces más lento).
- Una versión ingenua O(n²) (cuando existe) se pasa del límite: la prueba sí
  distingue soluciones lentas.
- Cada traza corre sin error y cabe en el máximo de pasos.
- Quizzes y notas bien formados.

Uso: node tests/dump.js > /tmp/c.json && python3 tests/validate.py /tmp/c.json
"""
import json
import re
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import engine  # noqa: E402

BLANK = re.compile(r"⟦([^⟧]*)⟧")
errors = []
checked = {"solutions": 0, "blanks": 0, "perf": 0, "slow": 0, "traces": 0, "quizzes": 0}


def fail(where, msg):
    errors.append(f"{where}: {msg}")


def fill(code):
    return BLANK.sub(lambda m: m.group(1).split("|")[0], code)


def tests(where, code, fn, cases, cmp):
    r = json.loads(engine.run_tests(code, fn, cases, cmp or "eq"))
    if not r["ok"]:
        bad = r.get("fatal") or [c for c in r["cases"] if not c["ok"]][:2]
        fail(where, f"no pasa los tests: {bad}")
    return r["ok"]


def perf(where, code, fn, p, cmp):
    r = json.loads(engine.run_perf(code, fn, p["gen"], cmp or "eq"))
    checked["perf"] += 1
    if not r["ok"]:
        fail(where, "rendimiento: resultado incorrecto con entrada grande")
    if r["ms"] > p["limit"] / 4:
        fail(where, f"rendimiento: {r['ms']} ms en CPython, límite {p['limit']} ms (sin margen para Pyodide)")
    return r["ms"]


# Versiones ingenuas (O(n²) u O(n·k)) para comprobar que la prueba de rendimiento las atrapa.
NAIVE = {
    "twoSum": "def twoSum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]",
    "containsDuplicate": "def containsDuplicate(nums):\n    for i in range(len(nums)):\n        if nums[i] in nums[i+1:]:\n            return True\n    return False",
    "maxProfit": "def maxProfit(prices):\n    m = 0\n    for i in range(len(prices)):\n        for j in range(i + 1, len(prices)):\n            m = max(m, prices[j] - prices[i])\n    return m",
    "runningSum": "def runningSum(nums):\n    return [sum(nums[:i + 1]) for i in range(len(nums))]",
    "search": "def search(nums, target):\n    return nums.index(target) if target in nums else -1",
    "searchInsert": "def searchInsert(nums, target):\n    for i, x in enumerate(nums):\n        if x >= target:\n            return i\n    return len(nums)",
    "dailyTemperatures": "def dailyTemperatures(t):\n    r = [0] * len(t)\n    for i in range(len(t)):\n        for j in range(i + 1, len(t)):\n            if t[j] > t[i]:\n                r[i] = j - i\n                break\n    return r",
    "isValid": "def isValid(s):\n    while '()' in s or '[]' in s or '{}' in s:\n        s = s.replace('()', '').replace('[]', '').replace('{}', '')\n    return s == ''",
    "findMaxAverage": "def findMaxAverage(nums, k):\n    return max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1)) / k",
    "moveZeroes": "def moveZeroes(nums):\n    c = nums.count(0)\n    for _ in range(c):\n        nums.remove(0)\n        nums.append(0)",
    "subarraySum": "def subarraySum(nums, k):\n    t = 0\n    for i in range(len(nums)):\n        s = 0\n        for j in range(i, len(nums)):\n            s += nums[j]\n            if s == k:\n                t += 1\n    return t",
    "maxArea": "def maxArea(h):\n    m = 0\n    for i in range(len(h)):\n        for j in range(i + 1, len(h)):\n            m = max(m, min(h[i], h[j]) * (j - i))\n    return m",
    "lengthOfLongestSubstring": "def lengthOfLongestSubstring(s):\n    m = 0\n    for i in range(len(s)):\n        v = set()\n        for j in range(i, len(s)):\n            if s[j] in v:\n                break\n            v.add(s[j])\n        m = max(m, len(v))\n    return m",
    "isAnagram": "def isAnagram(s, t):\n    if len(s) != len(t):\n        return False\n    t = list(t)\n    for c in s:\n        if c not in t:\n            return False\n        t.remove(c)\n    return True",
    "twoSumII": "def twoSumII(numbers, target):\n    for i in range(len(numbers)):\n        for j in range(i + 1, len(numbers)):\n            if numbers[i] + numbers[j] == target:\n                return [i + 1, j + 1]",
    "groupAnagrams": "def groupAnagrams(strs):\n    g = []\n    for w in strs:\n        for grp in g:\n            if sorted(grp[0]) == sorted(w):\n                grp.append(w)\n                break\n        else:\n            g.append([w])\n    return g",
    "majorityElement": "def majorityElement(nums):\n    for x in nums:\n        if nums.count(x) > len(nums) // 2:\n            return x",
    "removeDuplicates": "def removeDuplicates(nums):\n    i = 1\n    while i < len(nums):\n        if nums[i] == nums[i - 1]:\n            nums.pop(i)\n        else:\n            i += 1\n    return len(nums)",
    "containsNearbyDuplicate": "def containsNearbyDuplicate(nums, k):\n    for i in range(len(nums)):\n        for j in range(i + 1, min(len(nums), i + k + 1)):\n            if nums[i] == nums[j]:\n                return True\n    return False",
    "findMin": "def findMin(nums):\n    return min(nums)",
    "pivotIndex": "def pivotIndex(nums):\n    for i in range(len(nums)):\n        if sum(nums[:i]) == sum(nums[i + 1:]):\n            return i\n    return -1",
    "numIdenticalPairs": "def numIdenticalPairs(nums):\n    t = 0\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] == nums[j]:\n                t += 1\n    return t",
    "canConstruct": "def canConstruct(r, m):\n    m = list(m)\n    for c in r:\n        if c not in m:\n            return False\n        m.remove(c)\n    return True",
    "longestConsecutive": "def longestConsecutive(nums):\n    best = 0\n    for x in nums:\n        y = x\n        while y + 1 in nums:\n            y += 1\n        best = max(best, y - x + 1)\n    return best",
    "minSubArrayLen": "def minSubArrayLen(target, nums):\n    best = 0\n    for i in range(len(nums)):\n        s = 0\n        for j in range(i, len(nums)):\n            s += nums[j]\n            if s >= target:\n                if best == 0 or j - i + 1 < best:\n                    best = j - i + 1\n                break\n    return best",
    "maxVowels": "def maxVowels(s, k):\n    return max(sum(c in 'aeiou' for c in s[i:i + k]) for i in range(len(s) - k + 1))",
    "makeGood": "def makeGood(s):\n    i = 0\n    while i < len(s) - 1:\n        if s[i] != s[i + 1] and s[i].lower() == s[i + 1].lower():\n            s = s[:i] + s[i + 2:]\n            i = max(i - 1, 0)\n        else:\n            i += 1\n    return s",
    "searchMatrix": "def searchMatrix(matrix, target):\n    return any(target in row for row in matrix)",
    "peakIndexInMountainArray": "def peakIndexInMountainArray(arr):\n    return arr.index(max(arr))",
    "productExceptSelf": "def productExceptSelf(nums):\n    r = []\n    for i in range(len(nums)):\n        p = 1\n        for j in range(len(nums)):\n            if j != i:\n                p *= nums[j]\n        r.append(p)\n    return r",
    "findMaxLength": "def findMaxLength(nums):\n    best = 0\n    for i in range(len(nums)):\n        b = 0\n        for j in range(i, len(nums)):\n            b += 1 if nums[j] else -1\n            if b == 0:\n                best = max(best, j - i + 1)\n    return best",
    "en_ambas": "def en_ambas(a, b):\n    r = []\n    for x in a:\n        if x in b and x not in r:\n            r.append(x)\n    return r",
}


def naive_is_slow(where, fn, p, cmp):
    """Corre la versión ingenua con un tope de tiempo; debe pasarse del límite."""
    import multiprocessing as mp
    code = NAIVE.get(fn)
    if not code:
        return

    def target(q):
        q.put(json.loads(engine.run_perf(code, fn, p["gen"], cmp or "eq")))

    q = mp.Queue()
    proc = mp.Process(target=target, args=(q,))
    proc.start()
    budget = p["limit"] / 1000 * 3 + 1  # suficiente para saber que se pasa
    proc.join(budget)
    checked["slow"] += 1
    if proc.is_alive():
        proc.terminate()
        return  # se pasó del tope: la prueba la atrapa
    r = q.get()
    if r["ms"] <= p["limit"]:
        fail(where, f"la versión ingenua tardó solo {r['ms']} ms (límite {p['limit']}): la prueba no distingue")


def trace(where, code, call, notes=None):
    r = json.loads(engine.trace(code, call or ""))
    checked["traces"] += 1
    if not r["ok"]:
        fail(where, f"la traza falla: {r['error']}")
    if len(r["steps"]) > 300:
        fail(where, f"traza demasiado larga para estudiar: {len(r['steps'])} pasos")
    lines = code.count("\n") + 1
    for k in (notes or {}):
        if int(k) > lines:
            fail(where, f"nota en la línea {k}, el código tiene {lines}")
    visited = {s["line"] for s in r["steps"]}
    for k in (notes or {}):
        if int(k) not in visited:
            fail(where, f"la nota de la línea {k} nunca se muestra (esa línea no se ejecuta)")


def quiz(where, q):
    checked["quizzes"] += 1
    if not (0 <= q["a"] < len(q["opts"])):
        fail(where, "respuesta fuera de rango")
    if len(set(q["opts"])) != len(q["opts"]):
        fail(where, "opciones repetidas")


def main(path):
    data = json.load(open(path))
    ids = set()
    for u in data["units"]:
        for les in u["lessons"]:
            lid = les["id"]
            if lid in ids:
                fail(lid, "id repetido")
            ids.add(lid)
            if les["kind"] == "problema":
                w = f"{lid}"
                cmp = les.get("cmp")
                checked["solutions"] += 1
                tests(w + " (solución)", les["sol"], les["fn"], les["cases"], cmp)
                filled = fill(les["blanks"])
                checked["blanks"] += 1
                if filled != les["sol"]:
                    fail(w, "los huecos rellenados no coinciden con la solución")
                tests(w + " (huecos)", filled, les["fn"], les["cases"], cmp)
                if les.get("perf"):
                    perf(w, les["sol"], les["fn"], les["perf"], cmp)
                    naive_is_slow(w, les["fn"], les["perf"], cmp)
                trace(w, les["sol"], les["call"], les.get("notes"))
                quiz(w, les["quiz"])
                if len(les["hints"]) != 3:
                    fail(w, "debe tener 3 pistas")
                if len(les["cases"]) < 4:
                    fail(w, "pocos casos de prueba")
                if f"def {les['fn']}(" not in les["sol"]:
                    fail(w, "la solución no define la función")
            else:
                for i, st in enumerate(les["steps"]):
                    w = f"{lid}#{i + 1} ({st['t']})"
                    if st["t"] == "quiz":
                        quiz(w, st)
                    elif st["t"] == "trace":
                        trace(w, st["code"], st.get("call"), st.get("notes"))
                    elif st["t"] == "blanks":
                        checked["blanks"] += 1
                        if not BLANK.search(st["code"]):
                            fail(w, "sin huecos")
                        if st.get("fn"):
                            tests(w, fill(st["code"]), st["fn"], st["cases"], st.get("cmp"))
                        else:
                            r = json.loads(engine.trace(fill(st["code"])))
                            if not r["ok"]:
                                fail(w, f"el código rellenado falla: {r['error']}")
                    elif st["t"] == "code":
                        checked["solutions"] += 1
                        tests(w, st["sol"], st["fn"], st["cases"], st.get("cmp"))
                        bad = json.loads(engine.run_tests(st["starter"], st["fn"], st["cases"], st.get("cmp") or "eq"))
                        if bad["ok"]:
                            fail(w, "el código inicial ya pasa los tests")
                        if st.get("perf"):
                            perf(w, st["sol"], st["fn"], st["perf"], st.get("cmp"))
                            naive_is_slow(w, st["fn"], st["perf"], st.get("cmp"))
                    elif st["t"] == "race":
                        r = json.loads(engine.race(st["setup"], st["a"], st["b"]))
                        if not r["a"] > r["b"] * 5:
                            fail(w, f"la carrera no muestra diferencia clara: {r}")
    ex = data["exams"]
    seen_ex = set()
    for pool, probs in ex["bank"].items():
        for pr in probs:
            w = "examen " + pr["id"]
            if pr["id"] in ids or pr["id"] in seen_ex:
                fail(w, "id repetido")
            seen_ex.add(pr["id"])
            checked["solutions"] += 1
            tests(w, pr["sol"], pr["fn"], pr["cases"], pr.get("cmp"))
            if len(pr["cases"]) < 4:
                fail(w, "pocos casos")
            if pr.get("perf"):
                perf(w, pr["sol"], pr["fn"], pr["perf"], pr.get("cmp"))
                naive_is_slow(w, pr["fn"], pr["perf"], pr.get("cmp"))
            trace(w, pr["sol"], "")
        for i, q in enumerate(ex["questions"][pool]):
            quiz(f"pregunta {pool}#{i + 1}", q)
    for e in ex["list"]:
        n = sum(len(ex["bank"][p]) for p in e["pools"])
        nq = sum(len(ex["questions"][p]) for p in e["pools"])
        if n < e["np"] or nq < e["nq"]:
            fail("examen " + e["id"], f"banco insuficiente: {n} problemas, {nq} preguntas")
    checked["exams"] = len(ex["list"])
    # ── Detector de errores y ejercicios de depuración ──
    learn = data["learn"]
    probs = {l["id"]: l for u in data["units"] for l in u["lessons"] if l["kind"] == "problema"}
    for k, dr in enumerate(learn["drills"]):
        w = f"depuración #{k + 1} ({dr['mis']}, {dr['p']})"
        p = probs[dr["p"]]
        if dr["mis"] not in learn["mistakes"]:
            fail(w, "tipo de error desconocido")
        t = json.loads(engine.run_tests(dr["code"], p["fn"], p["cases"], p.get("cmp") or "eq"))
        slow = False
        if t["ok"]:
            if p.get("perf"):
                import multiprocessing as mp
                q = mp.Queue()
                pr = mp.Process(target=lambda q: q.put(json.loads(engine.run_perf(dr["code"], p["fn"], p["perf"]["gen"], p.get("cmp") or "eq"))), args=(q,))
                pr.start(); pr.join(p["perf"]["limit"] / 1000 * 3 + 1)
                if pr.is_alive():
                    pr.terminate(); slow = True
                else:
                    slow = q.get()["ms"] > p["perf"]["limit"]
            if not slow:
                fail(w, "el código con error pasa los tests y es rápido: no hay nada que corregir")
        found = [x["id"] for x in json.loads(engine.diagnose(dr["code"], p["fn"], p["cases"], p.get("cmp") or "eq", json.dumps(t)))]
        if dr["mis"] not in found:
            fail(w, f"el detector no reconoce el error; encontró {found}")
        checked["drills"] = checked.get("drills", 0) + 1
    # Sin falsos positivos: ninguna solución de referencia debe disparar el detector estático.
    allsols = [(p["id"], p["sol"], p["fn"], p["cases"], p.get("cmp") or "eq") for p in probs.values()]
    allsols += [(pr["id"], pr["sol"], pr["fn"], pr["cases"], pr.get("cmp") or "eq") for ps in data["exams"]["bank"].values() for pr in ps]
    for u in data["units"]:
        for l in u["lessons"]:
            for st in l.get("steps", []):
                if st["t"] == "code":
                    allsols.append((l["id"], st["sol"], st["fn"], st["cases"], st.get("cmp") or "eq"))
    for pid, sol, fn, cases, cmp in allsols:
        t = engine.run_tests(sol, fn, cases, cmp)
        fake_fail = json.dumps({**json.loads(t), "ok": False})
        found = json.loads(engine.diagnose(sol, fn, cases, cmp, fake_fail))
        if found:
            fail("detector en " + pid, f"falso positivo en la solución de referencia: {found}")
    for pid, pat in learn["also"].items():
        if pid not in probs:
            fail("patrones", f"{pid} no existe")
    # ── Enunciados detallados: todo problema tiene uno y su ejemplo explicado es correcto ──
    specs = data["specs"]
    def check_spec(w, sp, sol, fn, cmp):
        if not sp:
            fail(w, "sin enunciado detallado (recibes/regresas/ejemplo explicado)")
            return
        if not sp["recibes"] or not sp["regresas"] or len(sp["paso"]) < 2:
            fail(w, "enunciado detallado incompleto")
        ej = sp["ej"]
        case = {"args": ej["args"], **({"expectPy": ej["expectPy"]} if "expectPy" in ej else {"expect": ej["expect"]})}
        r = json.loads(engine.run_tests(sol, fn, [case], ej.get("cmp") or cmp or "eq"))
        if not r["ok"]:
            fail(w, f"el ejemplo explicado no coincide con la solución: {r['cases']}")
        checked["specs"] = checked.get("specs", 0) + 1
    for u in data["units"]:
        for l in u["lessons"]:
            if l["kind"] == "problema":
                check_spec("enunciado " + l["id"], specs["byId"].get(l["id"]), l["sol"], l["fn"], l.get("cmp"))
            for st in l.get("steps", []):
                if st["t"] == "code":
                    check_spec("enunciado " + st["fn"], specs["byFn"].get(st["fn"]), st["sol"], st["fn"], st.get("cmp"))
    for ps in data["exams"]["bank"].values():
        for pr in ps:
            check_spec("enunciado " + pr["id"], specs["byId"].get(pr["id"]), pr["sol"], pr["fn"], pr.get("cmp"))
    for sec in data["cheat"]:
        trace("chuleta " + sec["h"], sec["demo"], "")
    print(json.dumps(checked))
    if errors:
        print("\n".join("✗ " + e for e in errors))
        sys.exit(1)
    print("✓ todo el contenido es válido")


if __name__ == "__main__":
    main(sys.argv[1])
