/* Corre Python (Pyodide) fuera del hilo principal: si el código del estudiante
 * entra en un ciclo infinito, la página sigue respondiendo y el worker se
 * reinicia. Recibe {id, op, args}; responde {id, ok, res|err}. */
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let py = null;

self.onmessage = async (e) => {
  const { id, op, args } = e.data;
  try {
    if (op === 'init') {
      importScripts(PYODIDE + 'pyodide.js');
      py = await self.loadPyodide({ indexURL: PYODIDE });
      py.runPython(args.engine);
      self.postMessage({ id, ok: true, res: py.version });
      return;
    }
    const fn = py.globals.get(op);
    const res = fn(...args);
    fn.destroy && fn.destroy();
    self.postMessage({ id, ok: true, res });
  } catch (err) {
    self.postMessage({ id, ok: false, err: String(err && err.message || err) });
  }
};
