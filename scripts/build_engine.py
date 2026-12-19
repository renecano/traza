"""Empaqueta engine.py como engine.js (string JSON) para servirlo en el artifact."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "engine.py").read_text(encoding="utf-8")
out = "/* Generado por scripts/build_engine.py a partir de engine.py. No editar a mano. */\nwindow.TRAZA_ENGINE = " + json.dumps(src, ensure_ascii=False).replace("</", "<\\/") + ";\n"
(root / "engine.js").write_text(out, encoding="utf-8")
print("engine.js", len(out), "bytes")
