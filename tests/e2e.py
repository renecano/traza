"""Prueba de punta a punta en Chrome (Playwright).

Sirve la app localmente y redirige los CDN a copias de npm (pyodide@0.26.4,
codemirror@5.65.16), porque el sandbox de pruebas no tiene acceso a esos CDN.

Uso:
    npm install                        # pyodide y codemirror (solo para pruebas)
    pip install -r requirements-dev.txt && python -m playwright install chromium
    python3 tests/e2e.py [node_modules] [carpeta_de_capturas]

CHROME_PATH permite usar un Chrome instalado en vez del Chromium de Playwright.
"""
import functools
import re
import http.server
import os
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
VENDOR = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "node_modules")
SHOTS = Path(sys.argv[2] if len(sys.argv) > 2 else ROOT / "test-results")
SHOTS.mkdir(parents=True, exist_ok=True)

TYPES = {".js": "application/javascript", ".wasm": "application/wasm", ".json": "application/json", ".zip": "application/zip", ".css": "text/css"}


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def vendor(route):
    url = route.request.url
    if "/pyodide/" in url:
        f = VENDOR / "pyodide" / url.split("/full/")[1].split("?")[0]
    elif "codemirror" in url:
        tail = url.split("/5.65.16/")[1].replace(".min.", ".")
        f = VENDOR / "codemirror" / ("lib/" + tail if tail.startswith("codemirror.") else tail)
    else:
        return route.abort()
    if not f.exists():
        print("FALTA", url, f)
        return route.abort()
    route.fulfill(path=str(f), headers={"content-type": TYPES.get(f.suffix, "application/octet-stream"), "access-control-allow-origin": "*"})


def set_code(page, code):
    page.evaluate("c => document.querySelector('.CodeMirror').CodeMirror.setValue(c)", code)


def main():
    srv = serve()
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH") or None, args=["--no-sandbox"])
        ctx = b.new_context(viewport={"width": 1280, "height": 860})
        ctx.route("https://cdn.jsdelivr.net/**", vendor)
        ctx.route("https://cdnjs.cloudflare.com/**", vendor)
        ctx.route("https://fonts.googleapis.com/**", lambda r: r.abort())
        ctx.route("https://fonts.gstatic.com/**", lambda r: r.abort())
        page = ctx.new_page()
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto("http://127.0.0.1:8765/index.html#ruta")
        expect(page.locator(".hero h1")).to_have_text("Tu ruta de algoritmos")
        page.screenshot(path=str(SHOTS / "01-home.png"), full_page=False)

        # ── Two Sum, recorrido guiado completo ──
        page.goto("http://127.0.0.1:8765/index.html#l-two-sum")
        page.click("[data-m=guia]")
        # 1. Reconoce el patrón
        page.click("[data-g=pat] [data-v=hashmap]")
        page.click("[data-g=cx] [data-v='O(n)']")
        page.click(".foot [data-f='1']")
        expect(page.locator(".foot")).to_have_class(re.compile("foot good"))
        page.click(".foot [data-f='1']")
        # 2. Tu idea (sin tutor en la prueba: autoevaluación)
        page.fill("#plantxt", "Recorro la lista una vez y guardo cada número con su índice en un diccionario; busco target - n.")
        page.click(".foot [data-f='1']")
        expect(page.locator(".refidea")).to_be_visible()
        page.click(".foot [data-f='1']")
        # 3. Mírala correr y predice
        page.wait_for_selector(".vside .note", timeout=120000)
        preds = 0
        for _ in range(40):
            if page.locator("#predin").count():
                preds += 1
                if preds == 1:
                    page.fill("#predin", "{3: 0}")
                    page.click("[data-p=ok]")
                else:
                    page.click("[data-p=skip]")
                expect(page.locator(".vside .note.good, .vside .note.badn")).to_have_count(1)
            page.click("[data-a=next]")
        assert preds >= 2, f"debe pedir predicciones (pidió {preds})"
        page.screenshot(path=str(SHOTS / "02-trace.png"))
        page.click(".foot [data-f='1']")
        # 4. Traza a mano: primero mal, luego ver respuesta
        page.wait_for_selector("table.ht input", timeout=60000)
        for x in page.locator("table.ht input").all():
            x.fill("0")
        page.click(".foot [data-f='1']")
        expect(page.locator(".htmsg .err-box")).to_contain_text("Aquí te separaste")
        page.screenshot(path=str(SHOTS / "03-hand.png"))
        page.click(".foot [data-f='2']")
        page.click(".foot [data-f='1']")
        # 5. Ordena las líneas
        sol = page.evaluate("TRAZA_CONTENT.units.find(u => u.id === 'hashmap').lessons.find(l => l.id === 'two-sum').sol")
        body = [(l.strip(), (len(l) - len(l.lstrip())) // 4) for l in sol.split("\n")[1:]]
        for k, (text, ind) in enumerate(body):
            page.locator(".piece", has=page.locator("code", has_text=re.compile("^" + re.escape(text) + "$"))).first.click()
            for _ in range(5):
                cur = int(page.locator(".built .brow").nth(k + 1).evaluate("e => getComputedStyle(e).getPropertyValue('--ind')").strip() or 0)
                if cur == ind:
                    break
                page.click(f".built [data-a={'in' if cur < ind else 'out'}][data-k='{k}']")
        page.screenshot(path=str(SHOTS / "04-parsons.png"))
        page.click(".foot [data-f='1']")
        expect(page.locator(".foot")).to_have_class(re.compile("foot good"))
        page.click(".foot [data-f='1']")
        # 6. Huecos
        for k, v in enumerate(["-", "num2", "vistos[num2]", "i", "n", "i"]):
            page.fill(f"input[data-b='{k}']", v)
        page.click(".foot [data-f='1']")
        expect(page.locator(".foot")).to_have_class("foot good")
        page.click(".foot [data-f='1']")
        # 7. Código: lento, con error (debe detectarlo) y correcto
        page.wait_for_selector(".CodeMirror")
        set_code(page, "def twoSum(nums, target):\n    for i in range(len(nums)):\n        for j in range(i + 1, len(nums)):\n            if nums[i] + nums[j] == target:\n                return [i, j]")
        page.click("[data-c=run]")
        page.wait_for_selector(".perf", timeout=60000)
        assert "lento" in page.locator(".perf").inner_text(), page.locator(".perf").inner_text()
        set_code(page, "def twoSum(nums, target):\n    vistos = {}\n    for i, n in enumerate(nums):\n        num2 = target - n\n        if num2 in vistos:\n            return [vistos[num2], i]\n        vistos[num2] = i")
        page.click("[data-c=run]")
        page.wait_for_selector(".diag .mis", timeout=60000)
        assert "Llave de diccionario" in page.locator(".diag").inner_text(), page.locator(".diag").inner_text()
        page.screenshot(path=str(SHOTS / "05-diagnose.png"))
        set_code(page, "def twoSum(nums, target):\n    vistos = {}\n    for i, n in enumerate(nums):\n        if vistos[target - n]:\n            return [i]\n        vistos[n] = i")
        page.click("[data-c=run]")
        page.wait_for_selector(".trow.no", timeout=60000)
        assert page.locator(".errline").count() == 1, "debe marcar la línea del error"
        page.click("[data-c=hint]")
        set_code(page, sol)
        page.click("[data-c=run]")
        page.wait_for_selector(".perf.ok", timeout=60000)
        expect(page.locator(".foot")).to_have_class("foot good")
        # Ya pasó: comparar con la solución de Traza no pide confirmación ni quita XP
        xp_before = page.evaluate("JSON.parse(localStorage.getItem('traza.v1')).xp")
        page.click(".foot [data-f='2']")
        expect(page.locator(".solb")).to_be_visible()
        assert page.locator(".err-box", has_text="no ganas XP").count() == 0
        assert page.evaluate("JSON.parse(localStorage.getItem('traza.v1')).xp") == xp_before
        page.screenshot(path=str(SHOTS / "05b-compare.png"))
        # Regresar a un paso anterior y volver
        page.click("[data-back]")
        expect(page.locator(".stage h2")).to_have_text("Complétala")
        expect(page.locator(".segtag .again")).to_be_visible()
        page.click(".pseg .tick >> nth=-1")
        expect(page.locator(".stage h2")).to_have_text("Ahora sin ayuda")
        expect(page.locator(".foot")).to_have_class("foot good")
        page.click(".foot [data-f='1']")
        # 8. Resumen con errores de la sesión y cierre
        expect(page.locator(".insight")).to_be_visible()
        expect(page.locator(".sesserr .mis").first).to_be_visible()
        page.click(".foot [data-f='1']")
        expect(page.locator(".done-card")).to_be_visible()
        page.screenshot(path=str(SHOTS / "06-done.png"), full_page=True)
        prog = page.evaluate("JSON.parse(localStorage.getItem('traza.v1'))")
        assert "two-sum" in prog["done"] and "two-sum" in prog["review"], prog
        assert prog["errs"]["KEY"]["n"] >= 1, prog.get("errs")
        # Seguir sin salir: agrega la siguiente lección al mismo recorrido
        page.click("[data-more=leccion]")
        expect(page.locator(".segtag")).to_contain_text("Lección")
        assert page.locator(".pseg").count() == 2

        # ── Inicio: mapa de errores y práctica de un error ──
        page.goto("http://127.0.0.1:8765/index.html#ruta")
        expect(page.locator(".emi").first).to_contain_text("Llave de diccionario")
        page.click("a[href='#err-KEY']")
        page.click(".foot [data-f='1']")
        page.wait_for_selector(".CodeMirror")
        title = page.locator(".stage > .lead b").first.inner_text()
        fix = page.evaluate("t => TRAZA_CONTENT.units.flatMap(u => u.lessons).find(l => l.title === t).sol", title)
        set_code(page, fix)
        page.click("[data-c=run]")
        expect(page.locator(".foot")).to_have_class("foot good", timeout=60000)
        page.screenshot(path=str(SHOTS / "07-debug.png"))
        prog = page.evaluate("JSON.parse(localStorage.getItem('traza.v1'))")
        assert prog["errs"]["KEY"]["fixed"] >= 1, prog["errs"]

        # ── Chuleta dentro de la lección ──
        page.goto("http://127.0.0.1:8765/index.html#hoy")
        assert page.locator(".pseg").count() >= 1
        page.click("[data-cheat]")
        expect(page.locator(".drawer")).to_be_visible()
        page.click("[data-cheatclose]")

        # ── Meta diaria configurable ──
        page.goto("http://127.0.0.1:8765/index.html#ruta")
        page.select_option("#goalsel", "250")
        expect(page.locator(".goal span").first).to_contain_text("/250 XP")

        # ── Práctica extra (con Two Sum terminado) ──
        page.goto("http://127.0.0.1:8765/index.html#practica")
        expect(page.locator(".segtag")).to_contain_text("Práctica")
        page.click("[data-g=pat] [data-v=hashmap]")
        page.click("[data-g=cx] [data-v='O(n)']")
        page.click(".foot [data-f='1']")
        expect(page.locator(".foot")).to_have_class(re.compile("foot good"))

        # ── Examen de fundamentos, sin ayuda ──
        page.goto("http://127.0.0.1:8765/index.html#e-fundamentos")
        page.click("[data-go]")
        expect(page.locator(".timer")).to_have_text(re.compile(r"2[45]:\d\d"))
        sols = page.evaluate("Object.fromEntries(TRAZA_CONTENT.exams.bank.fundamentos.map(p => [p.title, p.sol]))")
        qs = page.evaluate("TRAZA_CONTENT.exams.questions.fundamentos.map(q => q.opts[q.a])")
        n_items = page.locator(".ei").count()
        assert n_items == 5, n_items
        for k in range(n_items):
            page.click(f".ei[data-k='{k}']")
            assert page.locator("[data-c=hint], [data-c=sol], [data-c=trace], .tutor").count() == 0, "el examen no debe tener ayudas"
            if page.locator(".epane .CodeMirror").count():
                title = page.locator(".epane h2").inner_text().split(" LeetCode")[0]
                set_code(page, sols[title])
                page.click("[data-run]")
                page.wait_for_selector(".epane .tests", timeout=90000)
            else:
                page.locator(".epane .opt").filter(has_text=re.compile("^\\d(" + "|".join(re.escape(q) for q in qs) + ")$")).first.click()
        page.screenshot(path=str(SHOTS / "11-exam.png"))
        page.goto("http://127.0.0.1:8765/index.html#lab")
        expect(page.locator("h1")).to_have_text("Tienes un examen en curso")
        page.click("text=Volver al examen")
        page.click("[data-submit]")
        page.click("[data-yes]")
        page.wait_for_selector(".review", timeout=120000)
        page.screenshot(path=str(SHOTS / "12-exam-result.png"), full_page=True)
        assert page.locator(".done-card .big").inner_text() == "100", page.locator(".done-card .big").inner_text()
        prog = page.evaluate("JSON.parse(localStorage.getItem('traza.v1'))")
        assert prog["exams"]["fundamentos"]["passed"], prog["exams"]

        # ── Examen entregado en blanco: 0, aunque el código vacío pase algún test por casualidad ──
        page.goto("http://127.0.0.1:8765/index.html#e-punteros")
        page.click("[data-go]")
        page.click("[data-submit]")
        page.click("[data-yes]")
        page.wait_for_selector(".review", timeout=120000)
        assert page.locator(".done-card .big").inner_text() == "0", page.locator(".done-card .big").inner_text()

        # ── Lección de sintaxis: quiz con error se repite al final ──
        page.goto("http://127.0.0.1:8765/index.html#l-listas-indices")
        n0 = page.locator(".prog i, .prog .tick").count()
        page.click(".foot [data-f='1']")  # info
        page.wait_for_selector(".vside .note", timeout=60000)
        page.click(".foot [data-f='1']")  # trace
        page.locator(".opt", has_text="9").first.click()
        page.click(".foot [data-f='1']")
        expect(page.locator(".foot")).to_have_class("foot bad")
        assert page.locator(".prog i, .prog .tick").count() == n0 + 1, "la pregunta fallada debe repetirse"

        # ── Laboratorio ──
        page.goto("http://127.0.0.1:8765/index.html#lab")
        page.select_option("#lex", label="Solución · Longest Substring Without Repeating Characters")
        page.wait_for_selector(".vh .note", timeout=60000)
        for _ in range(12):
            page.click(".vh [data-a=next]")
        assert page.locator(".vh .cell").count() > 0, "el string debe verse como casillas"
        assert "▲izq" in page.locator(".vh .vside").inner_text(), "debe marcar el puntero izq"
        page.screenshot(path=str(SHOTS / "07-lab.png"))

        # ── Ciclo infinito: el worker se reinicia y la página sigue viva ──
        set_code(page, "x = 0\nwhile True:\n    x += 1")
        page.click("[data-l=go]")
        page.wait_for_selector(".vh .err-box", timeout=60000)
        page.click(".vh [data-a=last]")
        assert "pasos" in page.locator(".vh .err-box").inner_text()

        # ── Chuleta y repaso ──
        page.goto("http://127.0.0.1:8765/index.html#chuleta")
        page.screenshot(path=str(SHOTS / "08-cheat.png"))
        page.goto("http://127.0.0.1:8765/index.html#repaso")
        expect(page.locator(".ritem")).to_have_count(1)

        # ── Respaldo: si el worker no puede cargar Python, corre en la página ──
        f = b.new_context()
        f.route("https://cdn.jsdelivr.net/**", vendor)
        f.route("https://cdnjs.cloudflare.com/**", vendor)
        f.route("**/worker.js", lambda r: r.fulfill(body="importScripts('https://blocked.invalid/x.js')", headers={"content-type": "application/javascript"}))
        fp = f.new_page()
        fp.on("pageerror", lambda e: errors.append(str(e)))
        fp.goto("http://127.0.0.1:8765/index.html#lab")
        fp.click("[data-l=go]")
        fp.wait_for_selector(".vh .note", timeout=120000)
        fp.click(".vh [data-a=last]")
        assert "{4: 0, 9: 1, 1: 2, 7: 3}" in fp.locator(".vh .out").inner_text()
        f.close()

        # ── Abierta como archivo local (file://): no hay worker, Python corre en la página ──
        lf = b.new_context()
        lf.route("https://cdn.jsdelivr.net/**", vendor)
        lf.route("https://cdnjs.cloudflare.com/**", vendor)
        lp = lf.new_page()
        lp.on("pageerror", lambda e: errors.append(str(e)))
        lp.goto((ROOT / "index.html").as_uri() + "#l-listas-indices")
        lp.click(".foot [data-f='1']")
        lp.wait_for_selector(".vside .note", timeout=120000)
        assert lp.locator(".err-box").count() == 0, lp.locator(".err-box").inner_text()
        lp.click("[data-a=last]")
        assert "0 5" in lp.locator(".out").inner_text()
        lf.close()

        # ── Celular, modo oscuro ──
        m = b.new_context(viewport={"width": 390, "height": 844}, color_scheme="dark", device_scale_factor=2)
        m.route("https://cdn.jsdelivr.net/**", vendor)
        m.route("https://cdnjs.cloudflare.com/**", vendor)
        m.route("https://fonts.googleapis.com/**", lambda r: r.abort())
        mp = m.new_page()
        mp.on("pageerror", lambda e: errors.append(str(e)))
        mp.goto("http://127.0.0.1:8765/index.html#ruta")
        mp.screenshot(path=str(SHOTS / "09-mobile-home.png"))
        mp.goto("http://127.0.0.1:8765/index.html#l-move-zeroes")
        mp.click("[data-m=guia]")
        mp.screenshot(path=str(SHOTS / "10a-mobile-pattern.png"), full_page=True)
        mp.click("[data-g=pat] [data-v=punteros]")
        mp.click("[data-g=cx] [data-v='O(n)']")
        mp.click(".foot [data-f='1']")
        mp.click(".foot [data-f='1']")
        mp.fill("#plantxt", "Un índice escribe y otro lee; los no cero se mueven al frente.")
        mp.click(".foot [data-f='1']")
        mp.click(".foot [data-f='1']")
        mp.wait_for_selector(".vside .note", timeout=120000)
        for _ in range(8):
            if mp.locator("#predin").count():
                mp.screenshot(path=str(SHOTS / "10b-mobile-predict.png"), full_page=True)
                mp.click("[data-p=skip]")
            mp.click("[data-a=next]")
        mp.screenshot(path=str(SHOTS / "10-mobile-trace.png"), full_page=True)
        width = mp.evaluate("document.documentElement.scrollWidth")
        assert width <= 390, f"la página se desborda en celular: {width}px"
        mp.click(".foot [data-f='1']")
        mp.wait_for_selector("table.ht", timeout=60000)
        mp.screenshot(path=str(SHOTS / "10c-mobile-hand.png"), full_page=True)
        width = mp.evaluate("document.documentElement.scrollWidth")
        assert width <= 390, f"la traza a mano se desborda en celular: {width}px"
        width = mp.evaluate("document.documentElement.scrollWidth")
        assert width <= 390, f"la página se desborda en celular: {width}px"
        b.close()
    srv.shutdown()
    bad = [e for e in errors if "fonts" not in e and "net::ERR_FAILED" not in e]
    if bad:
        print("ERRORES DE CONSOLA:\n" + "\n".join(bad))
        sys.exit(1)
    print("✓ e2e completo")


if __name__ == "__main__":
    main()
