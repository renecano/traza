/* Traza — app de aprendizaje de algoritmos. Sin build: JS plano. */
{
const C = window.TRAZA_CONTENT;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtN = (n) => n.toLocaleString('es-MX');
const PTR = new Set(['i', 'j', 'k', 'l', 'r', 'left', 'right', 'lo', 'hi', 'mid', 'start', 'end', 'slow', 'fast', 'idx', 'izq', 'der', 'ini', 'fin', 'leer', 'escribir']);
const INTERVALS = [1, 3, 7, 14, 30, 60];
const GOALS = [100, 150, 250, 400];
const goal = () => Store.p.goal || 150;

const I = {
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.6 2.2c.5 2.6 2.1 4.2 3.6 5.8 1.5 1.6 2.8 3.2 2.8 5.9A7 7 0 0 1 5 14c0-2.4 1-4.3 2.6-5.7-.1 1.6.4 3 1.6 3.8C9 8.4 10.6 5 12.6 2.2z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 2 4 14h7l-1.5 8L19 10h-7z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  first: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M18 6l-8 6 8 6z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  last: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 5v14M6 6l8 6-8 6z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
  code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/* ═════════════════ Python en un worker ═════════════════ */
const Py = (() => {
  let worker = null, ready = null, seq = 0, status = 'idle', engineSrc = null;
  const pending = new Map(), subs = new Set();
  const set = (s) => { status = s; subs.forEach((f) => f(s)); };
  function failAll(err) {
    for (const p of pending.values()) { clearTimeout(p.t); p.rej(err); }
    pending.clear();
  }
  let mainPy = null; // respaldo: Pyodide en la página si el worker no puede arrancar
  function loadScript(src) {
    return new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = () => rej(new Error('No se pudo cargar ' + src)); document.head.append(el); });
  }
  async function startMain() {
    const base = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
    if (!window.loadPyodide) await loadScript(base + 'pyodide.js');
    mainPy = await window.loadPyodide({ indexURL: base });
    mainPy.runPython(engineSrc);
  }
  function call(op, args, ms) {
    if (mainPy) return new Promise((res, rej) => setTimeout(() => { try { const f = mainPy.globals.get(op); const r = f(...args); f.destroy && f.destroy(); res(r); } catch (e) { rej(e); } }, 0));
    return new Promise((res, rej) => {
      const id = ++seq;
      const t = setTimeout(() => {
        pending.delete(id);
        restart();
        rej(Object.assign(new Error('timeout'), { timeout: true }));
      }, ms);
      pending.set(id, { res, rej, t });
      worker.postMessage({ id, op, args });
    });
  }
  function start() {
    if (ready) return ready;
    set('load');
    ready = (async () => {
      if (!engineSrc) engineSrc = window.TRAZA_ENGINE;
      if (!engineSrc) throw new Error('No se cargó el motor de Python (engine.js).');
      try {
        worker = new Worker('worker.js');
      } catch (err) { // p. ej. al abrir el archivo directo (file://): Chrome no permite workers
        console.warn('sin worker, uso la página', err);
        worker = null;
        await startMain();
        set('ready');
        return;
      }
      worker.onmessage = (e) => {
        const p = pending.get(e.data.id);
        if (!p) return;
        pending.delete(e.data.id);
        clearTimeout(p.t);
        e.data.ok ? p.res(e.data.res) : p.rej(new Error(e.data.err));
      };
      worker.onerror = (e) => { failAll(new Error(e.message || 'worker')); };
      try {
        await call('init', { engine: engineSrc }, 120000);
      } catch (err) {
        if (err.timeout) throw err;
        console.warn('worker sin Python, uso la página', err);
        worker.terminate();
        worker = null;
        await startMain();
      }
      set('ready');
    })().catch((err) => { ready = null; worker?.terminate(); set('error'); throw err; });
    return ready;
  }
  function restart() {
    if (mainPy) return; // sin worker no se puede detener: el motor ya limita los pasos de la traza
    worker?.terminate();
    failAll(new Error('reiniciado'));
    ready = null;
    start().catch(() => {});
  }
  async function run(op, args, ms = 15000) {
    await start();
    return JSON.parse(await call(op, args, ms));
  }
  return { start, run, on(f) { subs.add(f); f(status); return () => subs.delete(f); }, get status() { return status; } };
})();

function pyRepr(v) {
  if (v === null || v === undefined) return 'None';
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
  return '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + pyRepr(x)).join(', ') + '}';
}

/* ═════════════════ Progreso: localStorage + db del artifact ═════════════════ */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(y, m - 1, d + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };

const Store = {
  p: { xp: 0, days: {}, done: {}, review: {}, exams: {}, goal: 150, updated: 0 },
  drafts: {}, lab: null, db: null, uid: null, w: Promise.resolve(), t: 0, td: 0,
  load() {
    try {
      const j = JSON.parse(localStorage.getItem('traza.v1') || 'null');
      if (j) this.p = { ...this.p, ...j, exams: j.exams || {} };
      this.drafts = JSON.parse(localStorage.getItem('traza.drafts') || '{}');
      this.lab = localStorage.getItem('traza.lab');
    } catch { /* sin almacenamiento local */ }
  },
  local() { try { localStorage.setItem('traza.v1', JSON.stringify(this.p)); } catch { /* lleno o bloqueado */ } },
  path(k) { return `data/users/${this.uid}/${k}`; },
  async connect() {
    try {
      const use = window.claude && window.claude.use;
      if (!use) return;
      const [db, user] = await Promise.all([use('db'), use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      this.db = db; this.uid = id;
      const [snap, dsnap] = await Promise.all([db.doc(this.path('progress')).get(), db.doc(this.path('drafts')).get()]);
      if (dsnap.exists) this.drafts = { ...(dsnap.data().d || {}), ...this.drafts };
      if (snap.exists) {
        const r = snap.data();
        if ((r.updated || 0) > (this.p.updated || 0)) { this.p = { exams: {}, ...JSON.parse(JSON.stringify(r)) }; this.local(); if (player) paintStats(); else render(); }
        else if ((this.p.updated || 0) > (r.updated || 0)) this.flush();
      } else if (!snap.metadata?.fromCache && this.p.updated) this.flush();
    } catch (e) { console.warn('db', e); }
  },
  save() {
    this.p.updated = Date.now();
    this.local();
    clearTimeout(this.t);
    this.t = setTimeout(() => this.flush(), 700);
    paintStats();
  },
  flush() {
    if (!this.db) return;
    const doc = JSON.parse(JSON.stringify(this.p));
    this.w = this.w.then(() => this.db.doc(this.path('progress')).set(doc)).catch((e) => console.warn('save', e));
  },
  draft(key, code) {
    this.drafts[key] = code;
    try { localStorage.setItem('traza.drafts', JSON.stringify(this.drafts)); } catch { /* */ }
    clearTimeout(this.td);
    this.td = setTimeout(() => {
      if (!this.db) return;
      const d = { d: { ...this.drafts } };
      this.w = this.w.then(() => this.db.doc(this.path('drafts')).set(d)).catch((e) => console.warn('draft', e));
    }, 1500);
  },
  addXP(n) {
    if (n <= 0) return;
    this.p.xp += n;
    const d = today();
    this.p.days[d] = (this.p.days[d] || 0) + n;
    this.save();
  },
  streak() {
    let d = today(), n = 0;
    if (!this.p.days[d]) d = addDays(d, -1);
    while (this.p.days[d]) { n++; d = addDays(d, -1); }
    return n;
  },
  due() {
    const t = today();
    return Object.entries(this.p.review).filter(([, r]) => r.due <= t).map(([id]) => id);
  },
};

/* ═════════════════ Índice del contenido ═════════════════ */
const ORDER = [];
const BY_ID = {};
C.units.forEach((u) => u.lessons.forEach((l) => { l.unit = u; ORDER.push(l); BY_ID[l.id] = l; }));
const nextLesson = () => ORDER.find((l) => !Store.p.done[l.id]) || null;

/* ═════════════════ Utilidades de UI ═════════════════ */
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}
function paintStats() {
  $('#stats').innerHTML = `<span class="chip" title="Racha de días">${I.flame}${Store.streak()}</span><span class="chip" title="XP total">${I.bolt}${fmtN(Store.p.xp)}</span>`;
  const n = Store.due().length;
  const b = $('#due');
  b.textContent = n;
  b.classList.toggle('hidden', !n);
}
function pyStatus(el) {
  const map = { idle: 'Python listo para cargar', load: 'Preparando Python… (la primera vez tarda unos segundos)', ready: 'Python listo', error: 'No se pudo cargar Python. Revisa tu conexión y recarga.' };
  let off = null;
  const f = (s) => {
    if (off && !el.isConnected) { off(); return; }
    el.className = 'pybar ' + s; el.innerHTML = `<span class="dot"></span>${map[s]}`;
  };
  off = Py.on(f);
}
function shortV(v) {
  if (!v) return '';
  switch (v.k) {
    case 'num': case 'prim': case 'obj': return v.v;
    case 'str': return "'" + v.v + "'" + (v.n > v.v.length ? '…' : '');
    case 'list': case 'deque': return '[' + v.v.map(shortV).join(', ') + (v.n > v.v.length ? ', …' : '') + ']';
    case 'tuple': return '(' + v.v.map(shortV).join(', ') + (v.v.length === 1 ? ',' : '') + ')';
    case 'set': return v.v.length ? '{' + v.v.map(shortV).join(', ') + '}' : 'set()';
    case 'dict': return '{' + v.v.map(([a, b]) => shortV(a) + ': ' + shortV(b)).join(', ') + '}';
    default: return '';
  }
}
function fmtMs(ms) {
  if (ms < 1) return '< 1 ms';
  if (ms < 1000) return Math.round(ms) + ' ms';
  return (ms / 1000).toFixed(1) + ' s';
}
function richText(text) {
  return esc(text).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
}

/* ═════════════════ Editor (CodeMirror con respaldo) ═════════════════ */
function makeEditor(host, value, onChange) {
  host.classList.add('ed');
  if (window.CodeMirror) {
    const cm = window.CodeMirror(host, {
      value, mode: 'python', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, viewportMargin: Infinity, lineWrapping: false,
      extraKeys: {
        Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ', 'end')),
        'Shift-Tab': (c) => c.indentSelection('subtract'),
      },
    });
    let marked = null;
    cm.on('change', () => onChange && onChange(cm.getValue()));
    setTimeout(() => cm.refresh(), 30);
    return {
      get: () => cm.getValue(),
      set: (v) => cm.setValue(v),
      mark(line) { this.clear(); if (line) { marked = cm.addLineClass(line - 1, 'background', 'errline'); } },
      clear() { if (marked) { cm.removeLineClass(marked, 'background', 'errline'); marked = null; } },
      focus: () => cm.focus(),
    };
  }
  const ta = document.createElement('textarea');
  ta.className = 'plain';
  ta.spellcheck = false;
  ta.value = value;
  ta.setAttribute('aria-label', 'Editor de código');
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); onChange && onChange(ta.value); }
  });
  ta.addEventListener('input', () => onChange && onChange(ta.value));
  host.append(ta);
  return { get: () => ta.value, set: (v) => { ta.value = v; }, mark() {}, clear() {}, focus: () => ta.focus() };
}

/* ═════════════════ Visualizador paso a paso ═════════════════ */
function Viz(host, res, opts = {}) {
  const notes = opts.notes || {};
  const lines = res.src.split('\n');
  const steps = res.steps;
  let i = 0, timer = null;
  host.innerHTML = `
    <div class="viz">
      <div>
        <div class="vcode" role="region" aria-label="Código">${lines.map((l, k) => `<div class="vline${res.callLine === k + 1 ? ' call' : ''}" data-l="${k + 1}"><span class="ln">${res.callLine === k + 1 ? '▶' : k + 1}</span>${esc(res.callLine === k + 1 ? l.replace(/^_resultado = /, '') : l) || ' '}</div>`).join('')}</div>
        <div class="ctrl">
          <button data-a="first" aria-label="Al inicio">${I.first}</button>
          <button data-a="prev" aria-label="Paso anterior">${I.prev}</button>
          <button data-a="play" class="play" aria-label="Reproducir">${I.play}</button>
          <button data-a="next" aria-label="Paso siguiente">${I.next}</button>
          <button data-a="last" aria-label="Al final">${I.last}</button>
          <input type="range" min="0" max="${Math.max(steps.length - 1, 0)}" value="0" aria-label="Paso">
          <span class="cnt"></span>
        </div>
      </div>
      <div class="vside" aria-live="polite"></div>
    </div>`;
  const side = $('.vside', host), range = $('input', host), cnt = $('.cnt', host), playB = $('[data-a=play]', host);
  const lineEls = $$('.vline', host);
  const cps = opts.predict ? pickCheckpoints(steps) : [];
  const cpAt = new Map(cps.map((c) => [c.j, c]));
  const blockAt = (t) => {
    const here = cpAt.get(i);
    if (here && !here.done && t > i) return i;
    const c = cps.find((x) => !x.done && x.j > i && x.j <= t);
    return c ? c.j : t;
  };

  function pointersOf(vars) {
    const p = {};
    for (const [name, v] of Object.entries(vars)) {
      if (PTR.has(name) && v.k === 'num' && /^-?\d+$/.test(v.v)) p[name] = Number(v.v);
    }
    return p;
  }
  function seqHTML(v, pv, ptrs, isStr) {
    const items = isStr ? [...v.v].map((c) => ({ k: 'str', v: c })) : v.v;
    const prevItems = pv && pv.k === v.k ? (isStr ? [...pv.v].map((c) => ({ k: 'str', v: c })) : pv.v) : null;
    const len = isStr ? v.v.length : v.n;
    const lab = {};
    for (const [n, x] of Object.entries(ptrs)) if (x >= 0 && x <= len) (lab[x] = lab[x] || []).push(n);
    if (!items.length && !lab[0]) return `<div class="empty">${isStr ? "''" : v.k === 'tuple' ? '()' : '[] (vacía)'}</div>`;
    let h = '<div class="cells">';
    items.forEach((x, k) => {
      const ch = prevItems && shortV(prevItems[k]) !== shortV(x);
      const txt = isStr ? (x.v === ' ' ? '␣' : x.v) : shortV(x);
      h += `<div class="cell${ch ? ' ch' : ''}${lab[k] ? ' pt' : ''}"><span class="ix">${k}</span><span class="v">${esc(txt)}</span><span class="pp">${lab[k] ? '▲' + esc(lab[k].join(' ')) : ''}</span></div>`;
    });
    if (v.n > items.length && !isStr) h += `<div class="cell ghost"><span class="ix"></span><span class="v">…${v.n}</span><span class="pp"></span></div>`;
    else if (lab[len]) h += `<div class="cell ghost"><span class="ix">${len}</span><span class="v">fin</span><span class="pp">▲${esc(lab[len].join(' '))}</span></div>`;
    return h + '</div>';
  }
  function dictHTML(v, pv) {
    if (!v.v.length) return '<div class="empty">{} (vacío)</div>';
    const prev = new Map((pv && pv.k === 'dict' ? pv.v : []).map(([a, b]) => [shortV(a), shortV(b)]));
    let h = '<div class="dict"><span class="hd">llave</span><span></span><span class="hd">valor</span>';
    for (const [a, b] of v.v) {
      const ka = shortV(a), kb = shortV(b);
      const isNew = pv && !prev.has(ka), changed = pv && prev.has(ka) && prev.get(ka) !== kb;
      h += `<span class="k${isNew ? ' ch' : ''}">${esc(ka)}</span><span class="ar">→</span><span class="dv${isNew || changed ? ' ch' : ''}">${esc(kb)}</span>`;
    }
    return h + '</div>';
  }
  function valHTML(v, pv, ptrs) {
    if (v.k === 'list' || v.k === 'tuple' || v.k === 'deque') return seqHTML(v, pv, ptrs, false);
    if (v.k === 'str' && v.n <= 24 && v.n === v.v.length && (v.n > 0 || Object.keys(ptrs).length)) return seqHTML(v, pv, ptrs, true);
    if (v.k === 'dict') return dictHTML(v, pv);
    return `<span class="scalar">${esc(shortV(v))}</span>`;
  }
  function frameHTML(f, pf, isLast, hide) {
    const names = Object.keys(f.vars);
    if (!names.length && f.fn === 'global') return '';
    const ptrs = pointersOf(f.vars);
    const rows = names.map((n) => {
      const v = f.vars[n], pv = pf ? pf.vars[n] : undefined;
      if (hide === n) return `<div class="var ch"><span class="nm">${esc(n)}</span><div><span class="scalar qv">?</span></div></div>`;
      const ch = pf && JSON.stringify(v) !== JSON.stringify(pv);
      return `<div class="var${ch ? ' ch' : ''}"><span class="nm">${esc(n)}</span><div>${valHTML(v, pv, ptrs)}</div></div>`;
    }).join('');
    const title = f.fn === 'global' ? 'Variables globales' : `Dentro de ${f.fn}()`;
    return `<div class="frame"><h4>${esc(title)}${isLast && f.fn !== 'global' ? '' : ''}</h4>${rows || '<span class="empty">sin variables todavía</span>'}</div>`;
  }
  function autoNote(s) {
    if (s.ev !== 'line') return null;
    const txt = (lines[s.line - 1] || '').trim();
    if (s.line === res.callLine) return 'Aquí se <b>llama</b> a la función con estos argumentos. El siguiente paso entra a ella.';
    if (s.frames.length === 1 && /^def /.test(txt)) return 'Python lee la definición de la función. Todavía no corre: solo la guarda para cuando la llamen.';
    return null;
  }
  function describe(txt) {
    if (/^for\b/.test(txt)) return 'El <code>for</code> toma el siguiente elemento. Si ya no quedan, el ciclo termina y se salta a lo que sigue.';
    if (/^while\b/.test(txt)) return 'Se revisa la condición del <code>while</code>: si es verdadera entra otra vez; si no, sale del ciclo.';
    if (/^(if|elif)\b/.test(txt)) return 'Se evalúa la condición. Si es <code>True</code>, entra al bloque de abajo.';
    if (/^return\b/.test(txt)) return 'La función regresa este valor y termina.';
    if (/^print\(/.test(txt)) return 'Imprime en la salida.';
    if (/\.append\(/.test(txt)) return 'Agrega un elemento al final de la lista.';
    if (/\.pop\(/.test(txt)) return 'Saca un elemento de la lista (y lo regresa).';
    if (/\.add\(/.test(txt)) return 'Agrega el elemento al set.';
    if (/^[\w\[\], .]+\s*(\+|-|\*|\/\/)?=(?!=)/.test(txt)) return 'Se calcula lo que está a la derecha del <code>=</code> y se guarda en lo de la izquierda.';
    return null;
  }
  function noteFor(k) {
    const s = steps[k];
    const a = autoNote(s);
    if (a) return { text: a };
    if (s.ev === 'line' && notes[s.line]) return { text: notes[s.line] };
    if (s.ev === 'line') { const d = describe((lines[s.line - 1] || '').trim()); if (d) return { text: d, dim: true }; }
    return null;
  }
  function show(k) {
    i = Math.max(0, Math.min(k, steps.length - 1));
    const s = steps[i], ps = steps[i - 1];
    lineEls.forEach((el) => el.classList.remove('cur', 'prev', 'err'));
    if (s) {
      const el = lineEls[s.line - 1];
      if (el) { el.classList.add(s.ev === 'exception' ? 'err' : 'cur'); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      if (ps && lineEls[ps.line - 1] && ps.line !== s.line) lineEls[ps.line - 1].classList.add('prev');
    }
    range.value = i;
    cnt.textContent = steps.length ? `${i + 1} / ${steps.length}` : '';
    let h = '';
    const nt = s ? noteFor(i) : null;
    const top = s && s.frames[s.frames.length - 1];
    let evLabel = '';
    if (s && s.ev === 'line') evLabel = `Línea ${s.line}: a punto de ejecutarse`;
    if (s && s.ev === 'return') evLabel = top && top.fn !== 'global' ? `${top.fn}() termina` : 'Fin del programa';
    if (s && s.ev === 'exception') evLabel = 'Aquí ocurre un error';
    const cp = cpAt.get(i);
    if (cp && !cp.done) {
      h += `<div class="note pred"><span class="ev">Predice · ${cps.indexOf(cp) + 1} de ${cps.length}</span>Se acaba de ejecutar la línea ${cp.line}. ¿Cuánto vale <code>${esc(cp.name)}</code> ahora?
        <div class="pin"><input id="predin" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Tu predicción" placeholder="${cp.kind === 'dict' ? 'ej. {2: 0, 7: 1}' : cp.kind === 'list' ? 'ej. [1, 3]' : 'ej. 4'}"><button class="btn small" data-p="ok">Comprobar</button><button class="btn small ghost" data-p="skip">No sé</button></div></div>`;
    } else if (cp && cp.done) {
      h += `<div class="note ${cp.ok ? 'good' : 'badn'}"><span class="ev">${cp.ok ? 'Bien predicho' : 'Casi'}</span>${cp.ok ? `<code>${esc(cp.name)}</code> vale <code>${esc(cp.answer)}</code>.` : `<code>${esc(cp.name)}</code> vale <code>${esc(cp.answer)}</code>${cp.given ? `; pusiste <code>${esc(cp.given)}</code>` : ''}. Mira qué cambió en la línea ${cp.line}.`}</div>`;
    } else if (s) h += `<div class="note${nt && nt.dim ? ' dim' : ''}"><span class="ev">${esc(evLabel)}</span>${nt ? nt.text : cps.length && i === 0 ? `En ${cps.length} momentos te voy a pedir que predigas un valor antes de verlo.` : '<span style="opacity:.75">Usa ▶ o las flechas del teclado para avanzar.</span>'}</div>`;
    if (s) {
      const pfs = ps ? ps.frames : [];
      s.frames.forEach((f, idx) => {
        const pf = pfs[idx] && pfs[idx].fn === f.fn ? pfs[idx] : null;
        h += frameHTML(f, pf, idx === s.frames.length - 1, cp && !cp.done && idx === s.frames.length - 1 ? cp.name : null);
      });
      if (s.ev === 'return' && top && top.fn !== 'global') h += `<div class="ret"><b>${esc(top.fn)}() regresa</b> → ${esc(shortV(s.ret))}</div>`;
    }
    const last = i === steps.length - 1;
    if (last && res.result && res.ok) h += `<div class="ret"><b>Resultado de la llamada</b> → ${esc(shortV(res.result))}</div>`;
    if ((last || !steps.length) && res.error) h += `<div class="err-box"><b>${esc(res.error.type)}</b>${res.error.line ? ` en la línea ${res.error.line}` : ''}: ${esc(res.error.msg)}</div>`;
    else if (res.error) h += `<div class="err-box"><b>Este código termina con un error (${esc(res.error.type)}).</b> Avanza o salta al final para ver dónde.</div>`;
    const out = s ? s.out : res.out;
    if (out) h += `<div class="out">${esc(out)}</div>`;
    side.innerHTML = h;
    if (cp && !cp.done) {
      stop();
      const inp = $('#predin', side);
      const answer = (skip) => {
        cp.done = true;
        cp.given = skip ? '' : inp.value.trim();
        cp.ok = !skip && sameValue(cp.given, cp.answer);
        opts.onPredict && opts.onPredict(cp.ok, cps.filter((x) => x.done).length === cps.length, cps);
        show(i);
      };
      $('[data-p=ok]', side).addEventListener('click', () => { if (inp.value.trim()) answer(false); else inp.focus(); });
      $('[data-p=skip]', side).addEventListener('click', () => answer(true));
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); answer(false); } });
      setTimeout(() => {
        if (!inp.isConnected) return;
        const r = inp.getBoundingClientRect();
        if (r.top < 70 || r.bottom > innerHeight - 110) inp.closest('.note').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        inp.focus({ preventScroll: true });
      }, 30);
    }
  }
  function stop() { clearInterval(timer); timer = null; playB.innerHTML = I.play; playB.setAttribute('aria-label', 'Reproducir'); }
  function play() {
    if (timer) return stop();
    if (i >= steps.length - 1) show(0);
    playB.innerHTML = I.pause; playB.setAttribute('aria-label', 'Pausa');
    timer = setInterval(() => { if (i >= steps.length - 1 || (cpAt.get(i) && !cpAt.get(i).done)) stop(); else show(blockAt(i + 1)); }, 750);
  }
  host.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a !== 'play') stop();
    if (a === 'first') show(0);
    if (a === 'prev') show(i - 1);
    if (a === 'next') show(blockAt(i + 1));
    if (a === 'last') show(blockAt(steps.length - 1));
    if (a === 'play') play();
  });
  range.addEventListener('input', () => { stop(); show(blockAt(Number(range.value))); });
  const me = (host._viz = (host._viz || 0) + 1);
  const key = (e) => {
    if (!host.isConnected || host._viz !== me) { document.removeEventListener('keydown', key); return; }
    if (e.target.closest('input,textarea,.CodeMirror,select')) return;
    if (e.key === 'ArrowRight') { stop(); show(blockAt(i + 1)); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { stop(); show(i - 1); e.preventDefault(); }
  };
  document.addEventListener('keydown', key);
  if (!steps.length && res.error && res.error.line && lineEls[res.error.line - 1]) lineEls[res.error.line - 1].classList.add('err');
  show(0);
  return { show, stop, checkpoints: cps.length };
}

/* Momentos para predecir: pasos donde cambia una variable interesante, repartidos. */
function pickCheckpoints(steps) {
  const cands = [];
  for (let j = 1; j < steps.length; j++) {
    const s = steps[j], p = steps[j - 1];
    if (s.ev !== 'line' || s.frames.length !== p.frames.length) continue;
    const f = s.frames[s.frames.length - 1], pf = p.frames[p.frames.length - 1];
    if (f.fn !== pf.fn) continue;
    let best = null;
    for (const [name, v] of Object.entries(f.vars)) {
      const pv = pf.vars[name];
      if (pv && JSON.stringify(pv) === JSON.stringify(v)) continue;
      if (!pv && ['dict', 'list', 'set'].includes(v.k) && v.n === 0) continue;
      const txt = shortV(v);
      if (txt.length > 36 || (v.k === 'str' && v.n > 12)) continue;
      const score = ['dict', 'list', 'set'].includes(v.k) ? 3 : PTR.has(name) ? 2 : 1;
      if (!best || score > best.score) best = { j, name, line: p.line, answer: txt, kind: v.k, score };
    }
    if (best) cands.push(best);
  }
  if (cands.length <= 3) return cands.slice(1);
  const out = [];
  [0.25, 0.55, 0.85].forEach((q) => {
    const lo = Math.floor(cands.length * (q - 0.15)), hi = Math.ceil(cands.length * (q + 0.15));
    const pool = cands.slice(Math.max(1, lo), hi).filter((c) => !out.some((o) => o.j === c.j));
    const pick = pool.sort((a, b) => b.score - a.score)[0];
    if (pick) out.push(pick);
  });
  return out.sort((a, b) => a.j - b.j).map((c) => ({ ...c }));
}

/* Compara lo que escribió el estudiante con el valor real, sin importar espacios ni comillas. */
function splitTop(s) {
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if ('[{('.includes(ch)) depth++;
    if (']})'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
function sameValue(a, b) {
  const n = (x) => String(x).replace(/\s+/g, '').replace(/"/g, "'").replace(/^set\(\)$/, '{}');
  const x = n(a), y = n(b);
  if (x === y) return true;
  if (x[0] === '{' && y[0] === '{') return splitTop(x.slice(1, -1)).sort().join(',') === splitTop(y.slice(1, -1)).sort().join(',');
  return false;
}

async function runTrace(host, code, call, notes, extra = {}) {
  host.innerHTML = '<div class="loading"><div class="pybar"></div></div>';
  pyStatus($('.pybar', host));
  try {
    const res = await Py.run('trace', [code, call || ''], 20000);
    return Viz(host, res, { notes, ...extra });
  } catch (e) {
    host.innerHTML = `<div class="err-box"><b>${e.timeout ? 'Tardó demasiado' : 'No se pudo trazar'}</b>: ${e.timeout ? 'el código tardó más de 20 s. ¿Hay un ciclo infinito?' : esc(e.message)}</div>`;
    return null;
  }
}

/* ═════════════════ Tests y rendimiento ═════════════════ */
async function runChecks(code, st) {
  const out = { tests: null, perf: null, fatal: null };
  out.tests = await Py.run('run_tests', [code, st.fn, JSON.stringify(st.cases), st.cmp || 'eq'], 10000).catch((e) => ({ ok: false, fatal: { type: e.timeout ? 'Tiempo' : 'Error', msg: e.timeout ? 'Tus tests tardaron más de 10 s. Revisa si hay un ciclo infinito (un while que nunca termina).' : e.message, line: null }, cases: [] }));
  if (out.tests.ok && st.perf) {
    const cap = Math.max(4000, st.perf.limit * 4);
    out.perf = await Py.run('run_perf', [code, st.fn, st.perf.gen, st.cmp || 'eq'], cap).catch((e) => (e.timeout ? { ms: cap, ok: true, timeout: true } : { error: e.message }));
  }
  return out;
}
function testsHTML(r, st) {
  if (r.fatal) return `<div class="err-box"><b>${esc(r.fatal.type)}</b>${r.fatal.line ? ` en la línea ${r.fatal.line}` : ''}: ${esc(r.fatal.msg)}</div>`;
  const passed = r.cases.filter((c) => c.ok).length;
  return `<div class="tests"><div class="muted" style="font:700 14px var(--f-d)">${passed} de ${r.cases.length} tests pasan</div>` + r.cases.map((c) => c.ok ? `
    <div class="trow ok"><span class="s">✓</span><div class="d"><div>${esc(c.args.replace(/^\[|\]$/g, ''))} <span>→</span> ${esc(c.got)}</div></div></div>` : `
    <div class="trow no"><span class="s">✗</span><div class="d">
      <div><span>entrada </span>${esc(c.args.replace(/^\[|\]$/g, ''))}</div>
      <div><span>esperado </span>${esc(c.expect)}</div>
      ${c.err ? `<div style="color:var(--bad)"><span>error </span>${esc(c.err.type)}${c.err.line ? ` (línea ${c.err.line})` : ''}: ${esc(c.err.msg)}</div>` : `<div><span>tu función dio </span>${esc(c.got)}</div>`}
      ${c.out ? `<div><span>imprimió </span>${esc(c.out.trim().slice(0, 120))}</div>` : ''}
    </div></div>`).join('') + '</div>';
}
function perfVerdict(p, st) {
  if (!p) return null;
  if (p.error) return { ok: true, html: '' };
  const what = st.perf.desc || (p.n ? `una entrada de ${fmtN(p.n)} elementos` : 'una entrada grande');
  if (p.timeout) return { ok: false, html: `<div class="perf no"><b>Funciona, pero es lento.</b> Con ${esc(what)} tardó más de ${fmtMs(p.ms)}. Tu idea probablemente es ${esc(st.cx ? 'más lenta que ' + st.cx.time : 'O(n²)')}. ¿Qué estás recorriendo de nuevo en cada vuelta?</div>` };
  if (!p.ok) return { ok: false, html: '<div class="perf no"><b>Con una entrada grande da un resultado incorrecto.</b> Revisa casos límite: números grandes, repetidos o muy al final.</div>' };
  if (p.ms > st.perf.limit) return { ok: false, html: `<div class="perf no"><b>Funciona, pero es lento:</b> ${fmtMs(p.ms)} con ${esc(what)} (meta: menos de ${fmtMs(st.perf.limit)}). Busca una solución ${esc(st.cx ? st.cx.time : 'más rápida')}.</div>` };
  return { ok: true, html: `<div class="perf ok"><b>Rápida:</b> ${fmtMs(p.ms)} con ${esc(what)}.</div>` };
}

/* ═════════════════ Tutor (Claude) ═════════════════ */
async function tutorFor(panel, getCtx) {
  const use = window.claude && window.claude.use;
  const sample = use ? await use('sample').catch(() => null) : null;
  if (!sample || !panel.isConnected) { panel.remove(); return; }
  panel.classList.remove('hidden');
  panel.innerHTML = `<h4>Pregúntale al tutor</h4><textarea id="tq" placeholder="¿En qué te atoraste? (opcional)"></textarea><div><button class="btn small" data-t="ask">Pedir una pista</button></div><div class="ans hidden" aria-live="polite"></div>`;
  let ctrl = null;
  $('[data-t=ask]', panel).addEventListener('click', async () => {
    const ans = $('.ans', panel), btn = $('[data-t=ask]', panel);
    const c = getCtx();
    const q = $('#tq', panel).value.trim();
    const prompt = `Eres un tutor de algoritmos para un estudiante mexicano de ingeniería que está aprendiendo Python y estructuras de datos. Responde en español de México, tuteando.
Reglas estrictas:
- NO des la solución ni escribas código que resuelva el problema. Puedes citar como mucho un fragmento de una línea de SU código.
- Señala UNA sola cosa concreta (de preferencia con número de línea) y termina con una pregunta que lo haga pensar.
- Si su error es de sintaxis o de índices vs valores, explícalo con un ejemplo mínimo que no sea el problema.
- Máximo 90 palabras. Usa \`código\` para nombres de variables.

Problema: ${c.title}
${c.statement}
Función esperada: ${c.fn}()
Complejidad objetivo: ${c.cx || 'la mejor posible'}

Código del estudiante (con números de línea):
${c.code.split('\n').map((l, k) => `${k + 1}: ${l}`).join('\n')}

Resultado de su último intento: ${c.result || 'todavía no corre los tests'}
Pistas que ya vio: ${c.hints || 'ninguna'}
Pregunta del estudiante: ${q || '(no escribió nada; dale la siguiente pista útil)'}`;
    ctrl?.abort();
    ctrl = new AbortController();
    ans.classList.remove('hidden');
    ans.textContent = 'Pensando…';
    btn.disabled = true;
    try {
      const r = await sample(prompt, { signal: ctrl.signal, modelTier: 'default', cache: false, onText: ({ text }) => { ans.innerHTML = richText(text); } });
      ans.innerHTML = richText(r.text);
    } catch (e) {
      if (e && e.code === 'not_granted') { panel.remove(); return; }
      ans.textContent = e && e.code === 'rate_limited' ? 'El tutor está ocupado. Intenta en un minuto.' : 'No pude responder ahora. Intenta otra vez.';
    } finally { btn.disabled = false; }
  });
}


/* ═════════════════ Enunciado detallado ═════════════════ */
const SPECS = C.specs;
const specOf = (p) => (p ? SPECS.byId[p.id] || SPECS.byFn[p.fn] : null);
function exampleLine(sp) {
  const args = sp.ej.args.map(pyRepr).join(', ');
  const out = sp.ej.expectPy || pyRepr(sp.ej.expect);
  return `${args}  →  ${out}`;
}
/* p: problema (con statement y examples) o un objeto {fn, statement}. opts.tutor: botón para explicar el enunciado. */
function specHTML(p, opts = {}) {
  const sp = specOf(p);
  const more = (p.examples || []).slice(sp ? 1 : 0);
  return `<div class="specw">
    ${p.statement ? `<div class="lead">${p.statement}</div>` : ''}
    ${sp ? `<div class="spec">
      <div><h4>Recibes</h4><ul>${sp.recibes.map(([n, d]) => `<li><code>${esc(n)}</code>: ${d}</li>`).join('')}</ul></div>
      <div><h4>Regresas</h4><p>${sp.regresas}</p></div>
    </div>
    <div class="walk"><h4>Ejemplo explicado</h4><p class="ex">${esc(exampleLine(sp))}</p><ol>${sp.paso.map((x) => `<li>${x}</li>`).join('')}</ol></div>
    ${sp.ojo.length ? `<div class="ojo"><h4>Ojo con</h4><ul>${sp.ojo.map((x) => `<li>${x}</li>`).join('')}</ul></div>` : ''}` : ''}
    ${more.length ? `<div class="examples">${more.map((e) => `<div class="example"><b>Otro ejemplo</b>Entrada: ${esc(e.i)}<br>Salida: ${esc(e.o)}${e.w ? `<div class="why">${esc(e.w)}</div>` : ''}</div>`).join('')}</div>` : ''}
    ${opts.tutor ? '<div class="explain hidden"><button class="btn small ghost" data-explain>¿No entendiste qué se pide? Pídele al tutor que te lo explique</button><div class="ans hidden" aria-live="polite"></div></div>' : ''}
  </div>`;
}
/* El tutor explica QUÉ pide el problema, con otro ejemplo, sin decir cómo resolverlo. */
async function wireExplain(root, p) {
  const box = $('.explain', root);
  if (!box) return;
  const use = window.claude && window.claude.use;
  const sample = use ? await use('sample').catch(() => null) : null;
  if (!sample || !box.isConnected) { box.remove(); return; }
  box.classList.remove('hidden');
  const btn = $('[data-explain]', box), ans = $('.ans', box);
  btn.addEventListener('click', async () => {
    const sp = specOf(p);
    btn.disabled = true;
    ans.classList.remove('hidden');
    ans.textContent = 'Pensando…';
    const prompt = `Un estudiante mexicano de ingeniería no entiende QUÉ pide este problema de programación. Explícaselo en español de México, tuteando, en máximo 110 palabras:
1) En una o dos frases sencillas, qué recibe la función y qué debe regresar.
2) Un ejemplo NUEVO y pequeño (distinto al del enunciado), con entrada, salida y por qué esa es la salida.
Reglas: NO digas cómo resolverlo, NO menciones estructuras de datos ni algoritmos ni complejidad, NO escribas código. Usa \`código\` solo para valores.
Problema: ${(p.title || '')} ${(p.statement || '').replace(/<[^>]+>/g, '')}
${sp ? `Recibe: ${sp.recibes.map(([n, d]) => n + ' = ' + d.replace(/<[^>]+>/g, '')).join('; ')}. Regresa: ${sp.regresas.replace(/<[^>]+>/g, '')}. Ejemplo ya mostrado: ${exampleLine(sp)}.` : ''}`;
    try {
      const r = await sample(prompt, { modelTier: 'default', cache: false, onText: ({ text }) => { ans.innerHTML = richText(text); } });
      ans.innerHTML = richText(r.text);
    } catch (e) {
      ans.textContent = e && e.code === 'not_granted' ? 'El tutor no tiene permiso en esta página.' : 'No pude responder ahora. Intenta otra vez.';
    } finally { btn.disabled = false; }
  });
}

/* ═════════════════ Pasos de lección ═════════════════ */
/* ═════════════════ Aprendizaje: errores, patrones y apoyos ═════════════════ */
const LN = C.learn;
const MIS = LN.mistakes;
const PATS = LN.patterns;
const CX_OPTS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'];
const patternOf = (p) => [LN.unitPattern[p.unit.id], ...(LN.also[p.id] || [])];
const callFor = (p, c) => `${p.fn}(${c.args.map(pyRepr).join(', ')})`;
const clone = (x) => ({ ...x });
const donePros = () => ORDER.filter((l) => l.kind === 'problema' && Store.p.done[l.id]);

function recordErr(id) {
  if (!MIS[id]) return;
  const errs = (Store.p.errs = Store.p.errs || {});
  const e = errs[id] || { n: 0, fixed: 0 };
  errs[id] = { ...e, n: e.n + 1, last: today() };
  Store.save();
}
function errWeight(e) { return e.n - 2 * (e.fixed || 0); }
function topMistakes() {
  return Object.entries(Store.p.errs || {}).map(([id, e]) => ({ id, ...e, w: errWeight(e) }))
    .filter((x) => x.w > 0 && LN.drills.some((d) => d.mis === x.id)).sort((a, b) => b.w - a.w);
}
function mistakeCard(x) {
  const m = MIS[x.id];
  if (!m) return '';
  return `<div class="mis"><b>${esc(m.t)}${x.line ? ` · línea ${x.line}` : ''}</b><p>${m.what}</p><details><summary>Cómo corregirlo</summary><p>${m.fix}</p><pre class="codeblock">${esc(m.ex)}</pre></details></div>`;
}
async function diagnoseInto(el, code, st, tests, ctx, ed) {
  const issues = await Py.run('diagnose', [code, st.fn, JSON.stringify(st.cases), st.cmp || 'eq', JSON.stringify(tests)], 10000).catch(() => []);
  if (!issues.length || !el.isConnected) return [];
  el.innerHTML = `<div class="mishead">Lo que detecté en tu código</div>` + issues.map(mistakeCard).join('');
  const withLine = issues.find((x) => x.line);
  if (withLine && ed) ed.mark(withLine.line);
  issues.forEach((x) => ctx && ctx.err ? ctx.err(x.id) : recordErr(x.id));
  return issues;
}

function problemSteps(p, mode) {
  const sig = p.sol.split('\n')[0];
  const starter = `${sig}\n    # tu código aquí\n    pass`;
  const code = { t: 'code', h: mode === 'reto' ? 'Escríbela tú' : 'Ahora sin ayuda', fn: p.fn, starter, cases: p.cases, cmp: p.cmp, perf: p.perf, hints: p.hints, sol: p.sol, cx: p.cx, problem: p };
  const head = { t: 'statement', p };
  const pat = { t: 'pattern', p };
  const plan = { t: 'plan', p };
  const watch = { t: 'trace', h: mode === 'reto' ? 'Compara con esta solución y predice' : 'Mírala correr y predice', body: mode === 'reto' ? 'Avanza paso a paso. En algunos momentos te pediré que predigas un valor antes de verlo.' : 'Avanza paso a paso. En algunos momentos te pediré que predigas el valor de una variable antes de verlo.', code: p.sol, call: p.call, notes: p.notes, predict: true };
  const hand = { t: 'handtrace', p };
  const parsons = { t: 'parsons', p };
  const blanks = { t: 'blanks', h: 'Complétala', body: 'Llena los huecos. Si escribes algo distinto pero que funciona, también cuenta.', code: p.blanks, fn: p.fn, cases: p.cases, cmp: p.cmp };
  const sum = { t: 'summary', p };
  if (mode === 'repaso') return [{ ...head, review: true }, plan, { ...code, h: 'Resuélvelo de memoria' }];
  if (mode === 'reto') return [head, pat, plan, code, watch, sum];
  return [head, pat, plan, watch, hand, parsons, blanks, code, sum];
}

/* Tabla de traza a mano: el estado al terminar cada vuelta del ciclo principal. */
function handTable(res, fn) {
  const src = res.src.split('\n');
  let L = null;
  for (let k = 1; k < src.length; k++) {
    if (/^ {4}(for|while)\b/.test(src[k])) { L = k + 1; break; }
  }
  if (!L) return null;
  const inFn = res.steps.filter((s) => s.frames.length >= 2 && s.frames[s.frames.length - 1].fn === fn);
  const snaps = inFn.filter((s) => s.ev === 'line' && s.line === L);
  const ret = inFn.filter((s) => s.ev === 'return').pop();
  if (ret) snaps.push(ret);
  const vars = (s) => s.frames[s.frames.length - 1].vars;
  const rows = [];
  snaps.forEach((s, k) => {
    const sig = JSON.stringify(vars(s));
    if (rows.length && rows[rows.length - 1].sig === sig) return;
    rows.push({ s, sig, ret: s.ev === 'return' && k === snaps.length - 1 && s !== snaps[snaps.length - 2] });
  });
  if (rows.length < 3) return null;
  const names = [];
  rows.forEach((r) => Object.keys(vars(r.s)).forEach((n) => { if (!names.includes(n)) names.push(n); }));
  const cols = names.filter((n) => {
    const vals = rows.map((r) => (vars(r.s)[n] ? shortV(vars(r.s)[n]) : '—'));
    return new Set(vals).size > 1 && vals.every((v) => v.length <= 28);
  }).slice(0, 4);
  if (!cols.length) return null;
  const truncated = rows.length > 5;
  const use = rows.slice(0, 5);
  return {
    cols, truncated, line: L,
    rows: use.map((r, k) => ({ label: k === 0 ? 'antes del ciclo' : r.ret && k === use.length - 1 ? 'al regresar' : `tras la vuelta ${k}`, vals: cols.map((c) => (vars(r.s)[c] ? shortV(vars(r.s)[c]) : '—')) })),
  };
}
function handCases(p) {
  return [...p.cases].map((c) => ({ c, n: JSON.stringify(c.args).length })).filter((x) => x.n >= 10).sort((a, b) => a.n - b.n).map((x) => x.c)
    .concat(p.cases);
}

/* Pieza que sobra para el ejercicio de ordenar: una versión con un error típico. */
function distractor(lines) {
  const rules = [[' += ', ' = '], [' != ', ' == '], [' <= ', ' < '], [' < ', ' <= '], [' - 1', ''], [' + 1', ''], ['[-1]', '[0]']];
  for (const [a, b] of rules) {
    const l = lines.find((x) => x.text.includes(a));
    if (l) return { text: l.text.replace(a, b), ind: l.ind, fake: true };
  }
  return null;
}

const NEW_STEPS = {
  pattern: {
    html: (s) => {
      const p = s.p;
      const cx = CX_OPTS.includes(p.cx.time);
      return `<h2>${s.h || '¿Qué patrón usarías?'}</h2><div class="lead">Decide <b>antes</b> de pensar en código. Tienes 30 segundos.</div>
        <div class="ptimer" aria-hidden="true"><i></i></div>
        <div class="pstmt"><b>${esc(p.title)}</b>${p.statement}</div>
        <h3 class="subh">Patrón</h3><div class="chips" data-g="pat">${PATS.map((x) => `<button class="chipb" data-v="${x.id}"><b>${x.t}</b><span>${x.d}</span></button>`).join('')}</div>
        ${cx ? `<h3 class="subh">Complejidad que esperas lograr</h3><div class="chips" data-g="cx">${CX_OPTS.map((x) => `<button class="chipb sm" data-v="${x}"><b>${x}</b></button>`).join('')}</div>` : ''}`;
    },
    mount(el, s, ctx) {
      const p = s.p;
      const t0 = Date.now();
      const bar = $('.ptimer i', el);
      requestAnimationFrame(() => { bar.style.transition = 'width 30s linear'; bar.style.width = '0%'; });
      const pick = {};
      const groups = $$('[data-g]', el);
      const ready = () => groups.every((g) => pick[g.dataset.g]);
      let done = false;
      const check = () => {
        if (done || !ready()) return;
        done = true;
        const fast = Date.now() - t0 <= 30000;
        const okP = patternOf(p).includes(pick.pat);
        const okC = !pick.cx || pick.cx === p.cx.time;
        $$('.chipb', el).forEach((b) => {
          b.disabled = true;
          const g = b.parentElement.dataset.g, v = b.dataset.v;
          if ((g === 'pat' && patternOf(p).includes(v)) || (g === 'cx' && v === p.cx.time)) b.classList.add('right');
          else if (pick[g] === v) b.classList.add('wrong');
        });
        bar.style.transition = 'none';
        const xp = (okP ? 10 : 0) + (pick.cx && okC ? 5 : 0) + (okP && fast ? 5 : 0);
        ctx.xp(xp);
        ctx.grade(okP && okC);
        const pt = PATS.find((x) => x.id === LN.unitPattern[p.unit.id]);
        ctx.foot({ state: okP && okC ? 'good' : 'bad', title: okP && okC ? (fast ? '¡Lo viste rápido!' : '¡Bien!') : 'Todavía no', msg: `Es <b>${pt.t}</b>${p.cx ? `, en ${esc(p.cx.time)}` : ''}. ${pt.d}.`, primary: { label: 'Continuar', on: () => ctx.next() } });
      };
      groups.forEach((g) => $$('.chipb', g).forEach((b) => b.addEventListener('click', () => {
        if (done) return;
        pick[g.dataset.g] = b.dataset.v;
        $$('.chipb', g).forEach((x) => x.classList.toggle('sel', x === b));
        ctx.foot({ primary: { label: 'Comprobar', disabled: !ready(), on: check } });
      })));
      ctx.foot({ msg: 'Elige el patrón' + (groups.length > 1 ? ' y la complejidad.' : '.'), primary: { label: 'Comprobar', disabled: true } });
    },
  },
  plan: {
    html: (s) => `<h2>Tu idea, antes del código</h2>
      <div class="lead">Explica en 2 o 3 frases <b>cómo</b> lo resolverías y qué complejidad esperas. Como en una entrevista: primero la idea, luego el código.</div>
      <details class="stmt"><summary>${esc(s.p.title)} · enunciado</summary>${specHTML(s.p, { tutor: true })}</details>
      <div class="planbox"><textarea id="plantxt" placeholder="Ej. Recorro la lista una vez y guardo en un diccionario…" aria-label="Tu idea">${esc(s.text || '')}</textarea>
      <button class="btn small ghost mic hidden" data-mic aria-label="Dictar tu idea">Dictar</button></div>
      <div class="planout" aria-live="polite"></div>`,
    async mount(el, s, ctx) {
      const p = s.p, ta = $('#plantxt', el), out = $('.planout', el);
      wireExplain(el, p);
      let shownHint = false, done = false;
      const ready = () => ta.value.trim().length >= 15;
      const idle = () => ctx.foot({ msg: ready() ? '' : 'Escribe tu idea (aunque sea incompleta).', secondary: shownHint ? { label: 'Seguir sin revisar', on: () => ctx.next() } : { label: 'No sé por dónde empezar', on: hint }, primary: { label: 'Revisar mi idea', disabled: !ready(), on: review } });
      function hint() {
        shownHint = true;
        out.innerHTML = `<div class="hint"><b>Para arrancar</b>${p.hints[0]}</div>`;
        idle();
      }
      ta.addEventListener('input', () => { s.text = ta.value; if (!done) idle(); });
      const selfCheck = () => {
        out.innerHTML = `<div class="refidea"><b>Idea de referencia</b><p>${p.hints[2]}</p><p>Complejidad: <b>${esc(p.cx.time)}</b></p></div>`;
        ctx.foot({ msg: '¿Tu idea iba por ahí?', secondary: { label: 'Me faltó algo', on: () => { ctx.xp(3); ctx.grade(false); ctx.next(); } }, primary: { label: 'Iba por ahí', on: () => { ctx.xp(10); ctx.grade(true); ctx.next(); } } });
      };
      async function review() {
        if (!ready() || done) return;
        done = true;
        ta.readOnly = true;
        const use = window.claude && window.claude.use;
        const sample = use ? await use('sample').catch(() => null) : null;
        if (!sample) return selfCheck();
        out.innerHTML = '<p class="muted">Revisando tu idea…</p>';
        ctx.foot({ msg: 'Revisando…', primary: { label: 'Continuar', disabled: true } });
        const prompt = `Evalúa la IDEA (no el código) que un estudiante de ingeniería escribió antes de programar. Responde SOLO con JSON: {"veredicto": "bien" | "casi" | "no", "comentario": "..."}.
Reglas para "comentario": español de México, tuteando, máximo 55 palabras. Si la idea funciona y tiene buena complejidad: "bien" y di qué estuvo bien. Si va por buen camino pero falta algo (o la complejidad es peor): "casi" y termina con una pregunta guía. Si no funciona: "no" y una pregunta guía. NO des la solución, NO escribas código.
Problema: ${p.title}. ${p.statement.replace(/<[^>]+>/g, '')}
Idea de referencia (no la copies): ${p.hints[2].replace(/<[^>]+>/g, '')} Complejidad objetivo: ${p.cx.time}.
Idea del estudiante: ${ta.value.trim()}`;
        try {
          const r = await sample(prompt, { modelTier: 'default', cache: false });
          const m = /\{[\s\S]*\}/.exec(r.text || '');
          const j = m ? JSON.parse(m[0]) : null;
          if (!j || !j.veredicto) throw new Error('formato');
          const v = String(j.veredicto).toLowerCase();
          const ok = v === 'bien', meh = v === 'casi';
          out.innerHTML = `<div class="tutor"><h4>${ok ? 'Buena idea' : meh ? 'Vas bien, pero…' : 'Revisa tu idea'}</h4><div class="ans">${richText(String(j.comentario || ''))}</div></div>`;
          ctx.xp(ok ? 10 : meh ? 5 : 2);
          ctx.grade(ok);
          ctx.foot({ state: ok ? 'good' : 'bad', title: ok ? 'Idea sólida' : meh ? 'Casi' : 'Todavía no', msg: ok ? 'Ahora vamos a verla en acción.' : 'Guarda esa pregunta en mente para lo que sigue.', primary: { label: 'Continuar', on: () => ctx.next() } });
        } catch (e) {
          if (e && e.code === 'not_granted') return selfCheck();
          selfCheck();
        }
      }
      idle();
      // Dictado: explicar en voz alta
      const use = window.claude && window.claude.use;
      const d = use ? await use('dictation').catch(() => null) : null;
      const mic = $('[data-mic]', el);
      if (d && mic && mic.isConnected) {
        mic.classList.remove('hidden');
        let on = false;
        d.onFinal(({ text }) => { if (!ta.isConnected) return; ta.value = (ta.value ? ta.value.trimEnd() + ' ' : '') + text; s.text = ta.value; if (!done) idle(); });
        d.onState(({ state }) => { on = state === 'listening'; mic.textContent = on ? 'Detener' : 'Dictar'; mic.classList.toggle('on', on); });
        mic.addEventListener('click', () => { if (on) d.stop(); else d.start().catch((err) => { if (err && err.code === 'not_granted') mic.remove(); }); });
      }
    },
  },
  handtrace: {
    html: (s) => `<h2>Trázala a mano</h2><div class="lead">Llena la tabla como si fueras Python: el valor de cada variable al terminar cada vuelta. La primera fila ya está.</div><div class="hth"><div class="loading"><div class="pybar"></div></div></div>`,
    async mount(el, s, ctx) {
      const p = s.p, host = $('.hth', el);
      pyStatus($('.pybar', host));
      ctx.foot({ msg: 'Preparando la tabla…', primary: { label: 'Comprobar', disabled: true } });
      let table = null, call = '';
      for (const c of handCases(p).slice(0, 4)) {
        call = callFor(p, c);
        const res = await Py.run('trace', [p.sol, call], 20000).catch(() => null);
        if (res && res.ok) table = handTable(res, p.fn);
        if (table) break;
      }
      if (!host.isConnected) return;
      if (!table) { host.innerHTML = '<p class="muted">Esta solución no tiene un ciclo que se pueda tabular bien. Sigue al siguiente paso.</p>'; ctx.foot({ primary: { label: 'Continuar', on: () => ctx.next() } }); return; }
      host.innerHTML = `<div class="htgrid"><pre class="codeblock">${esc(p.sol)}</pre><div>
        <p class="ex">${esc(call)}</p>
        <div class="scroll"><table class="ht"><thead><tr><th></th>${table.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
        ${table.rows.map((r, ri) => `<tr><th>${r.label}</th>${r.vals.map((v, ci) => ri === 0 || v === '—' ? `<td class="given">${esc(v)}</td>` : `<td><input data-r="${ri}" data-c="${ci}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(table.cols[ci])} ${r.label}"></td>`).join('')}</tr>`).join('')}
        </tbody></table></div>
        ${table.truncated ? '<p class="muted">Solo las primeras vueltas.</p>' : ''}
        <p class="muted">Escribe los valores como Python: <code>[1, 2]</code>, <code>{3: 0}</code>, <code>True</code>.</p><div class="htmsg"></div></div></div>`;
      const inputs = $$('input', host);
      let tries = 0;
      const ready = () => inputs.every((x) => x.value.trim());
      const idle = () => ctx.foot({ msg: 'Llena todas las celdas.', primary: { label: 'Comprobar', disabled: !ready(), on: check } });
      const reveal = () => {
        inputs.forEach((x) => { x.value = table.rows[x.dataset.r].vals[x.dataset.c]; x.classList.remove('no'); x.classList.add('ok'); x.disabled = true; });
        ctx.foot({ state: 'good', title: 'Así queda', msg: 'Compara fila por fila con lo que pensabas.', primary: { label: 'Continuar', on: () => ctx.next() } });
      };
      function check() {
        if (!ready()) return;
        tries++;
        let first = null;
        inputs.forEach((x) => {
          const want = table.rows[x.dataset.r].vals[x.dataset.c];
          const ok = sameValue(x.value, want);
          x.classList.toggle('ok', ok); x.classList.toggle('no', !ok);
          if (!ok && !first) first = { x, want };
        });
        if (!first) {
          inputs.forEach((x) => { x.disabled = true; });
          ctx.xp(tries === 1 ? 20 : 8); ctx.grade(tries === 1);
          ctx.foot({ state: 'good', title: '¡Trazaste igual que Python!', msg: 'Así es como se revisa un algoritmo sin computadora.', primary: { label: 'Continuar', on: () => ctx.next() } });
          return;
        }
        if (tries === 1) ctx.grade(false);
        const r = table.rows[first.x.dataset.r], col = table.cols[first.x.dataset.c];
        $('.htmsg', host).innerHTML = `<div class="err-box"><b>Aquí te separaste del código:</b> ${esc(r.label)}, <code>${esc(col)}</code> ${tries > 1 ? `vale <code>${esc(first.want)}</code>` : 'no vale eso'}. Revisa qué hace la línea que lo cambia.</div>`;
        first.x.focus();
        ctx.foot({ state: 'bad', title: 'Casi', msg: 'Las celdas en rojo no coinciden. A partir de la primera, todo puede arrastrar el error.', secondary: { label: 'Ver respuesta', on: reveal }, primary: { label: 'Comprobar', on: check } });
      }
      inputs.forEach((x, k) => {
        x.addEventListener('input', () => { x.classList.remove('ok', 'no'); if (!x.disabled) idle(); });
        x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); (inputs[k + 1] || x).focus(); if (!inputs[k + 1]) check(); } });
      });
      idle();
    },
  },
  parsons: {
    html: (s) => `<h2>Ordénala</h2><div class="lead">Toca las piezas en orden para armar la función y ajusta la sangría con ⇤ ⇥.${distractor(s.p.sol.split('\n').slice(1).map((l) => ({ text: l.trim(), ind: 0 }))) ? ' <b>Una pieza sobra</b>: tiene un error típico.' : ''}</div>
      <div class="pz"><div><h4>Piezas</h4><div class="pieces"></div></div><div><h4>Tu función</h4><div class="built"></div></div></div>`,
    mount(el, s, ctx) {
      const p = s.p;
      const lines = p.sol.split('\n');
      const head = lines[0];
      const body = lines.slice(1).map((l, k) => ({ text: l.trim(), ind: (l.length - l.trimStart().length) / 4, id: k }));
      const fake = distractor(body);
      if (fake) fake.id = 'x';
      s.pieces = s.pieces || shuffle(fake ? [...body, fake] : body);
      let built = [], tries = 0;
      const piecesEl = $('.pieces', el), builtEl = $('.built', el);
      const paint = () => {
        piecesEl.innerHTML = s.pieces.filter((x) => !built.some((b) => b.p === x)).map((x) => `<button class="piece" data-id="${x.id}"><code>${esc(x.text)}</code></button>`).join('') || '<p class="muted">Ya usaste todas.</p>';
        builtEl.innerHTML = `<div class="brow head"><code>${esc(head)}</code></div>` + built.map((b, k) => `<div class="brow${b.bad ? ' bad' : ''}" style="--ind:${b.ind}"><code>${esc(b.p.text)}</code><span class="bt">
          <button data-a="out" data-k="${k}" aria-label="Menos sangría">⇤</button><button data-a="in" data-k="${k}" aria-label="Más sangría">⇥</button><button data-a="up" data-k="${k}" aria-label="Subir">↑</button><button data-a="rm" data-k="${k}" aria-label="Quitar">✕</button></span></div>`).join('');
        $$('.piece', piecesEl).forEach((b) => b.addEventListener('click', () => {
          const pc = s.pieces.find((x) => String(x.id) === b.dataset.id);
          const prev = built[built.length - 1];
          const ind = prev ? (prev.p.text.endsWith(':') ? prev.ind + 1 : prev.ind) : 1;
          built.push({ p: pc, ind });
          paint(); idle();
        }));
        $$('[data-a]', builtEl).forEach((b) => b.addEventListener('click', () => {
          const k = Number(b.dataset.k), a = b.dataset.a;
          built.forEach((x) => { x.bad = false; });
          if (a === 'in') built[k].ind = Math.min(built[k].ind + 1, 5);
          if (a === 'out') built[k].ind = Math.max(built[k].ind - 1, 1);
          if (a === 'up' && k > 0) [built[k - 1], built[k]] = [built[k], built[k - 1]];
          if (a === 'rm') built.splice(k, 1);
          paint(); idle();
        }));
      };
      const ready = () => built.length === body.length;
      const idle = () => ctx.foot({ msg: ready() ? '' : `Faltan ${body.length - built.length} pieza${body.length - built.length === 1 ? '' : 's'}.`, primary: { label: 'Comprobar', disabled: !ready(), on: check } });
      const codeOf = () => [head, ...built.map((b) => '    '.repeat(b.ind) + b.p.text)].join('\n');
      async function check() {
        if (!ready()) return;
        tries++;
        const code = codeOf();
        let ok = code === p.sol, alt = false;
        if (!ok && !built.some((b) => b.p.fake)) {
          ctx.foot({ msg: 'Probando tu versión…', primary: { label: 'Comprobar', disabled: true } });
          const r = await Py.run('run_tests', [code, p.fn, JSON.stringify(p.cases), p.cmp || 'eq']).catch(() => ({ ok: false }));
          ok = r.ok; alt = r.ok;
        }
        if (ok) {
          ctx.xp(tries === 1 ? 15 : 5); ctx.grade(tries === 1);
          $$('button', el).forEach((b) => { b.disabled = true; });
          ctx.foot({ state: 'good', title: alt ? '¡Funciona!' : '¡En orden!', msg: alt ? 'Tu orden es distinto al de referencia, pero pasa los tests.' : 'Fíjate en la sangría: es lo que dice qué va dentro de qué.', primary: { label: 'Continuar', on: () => ctx.next() } });
          return;
        }
        if (tries === 1) ctx.grade(false);
        const k = built.findIndex((b, j) => !body[j] || b.p.text !== body[j].text || b.ind !== body[j].ind);
        if (k >= 0) built[k].bad = true;
        paint();
        const usedFake = built.some((b) => b.p.fake);
        ctx.foot({ state: 'bad', title: 'Todavía no', msg: usedFake ? 'Usaste la pieza que sobra (la del error típico). Encuéntrala.' : `Revisa desde la pieza ${k + 1}: el orden o la sangría.`, secondary: { label: 'Ver respuesta', on: reveal }, primary: { label: 'Comprobar', on: check } });
      }
      function reveal() {
        built = body.map((b) => ({ p: s.pieces.find((x) => x.id === b.id), ind: b.ind }));
        paint();
        $$('button', el).forEach((b) => { b.disabled = true; });
        ctx.foot({ state: 'good', title: 'Así queda', msg: fake ? `La pieza que sobraba era <code>${esc(fake.text)}</code>.` : '', primary: { label: 'Continuar', on: () => ctx.next() } });
      }
      paint(); idle();
    },
  },
  debug: {
    html: (s) => {
      const p = s.p;
      return `<h2>Encuentra el error</h2><div class="lead">Este código de <b>${esc(p.title)}</b> tiene un error típico. Córrelo, encuéntralo y corrígelo.</div>
        <details class="stmt"><summary>Enunciado</summary>${specHTML(p)}</details>
        <div class="ide"><div><div class="edh"></div><div class="tools"><button class="btn small" data-c="run">${I.play} Correr tests</button><button class="btn small ghost" data-c="trace">Trazar</button><button class="btn small ghost" data-c="hint">¿Qué tipo de error es?</button><button class="btn small ghost" data-c="reset">Reiniciar</button></div></div>
        <div class="side"><div class="pybar"></div><div class="dh"></div><div class="res"></div></div></div><div class="vh" style="margin-top:16px"></div>`;
    },
    mount(el, s, ctx) {
      const p = s.p, d = s.d;
      const ed = makeEditor($('.edh', el), d.code, () => {});
      pyStatus($('.pybar', el));
      let hinted = false, passed = false, runs = 0;
      const res = $('.res', el);
      ctx.foot({ msg: 'Corrige el código hasta que pase los tests.', primary: { label: 'Continuar', disabled: true } });
      $('[data-c=hint]', el).addEventListener('click', () => { hinted = true; $('.dh', el).innerHTML = mistakeCard({ id: d.mis }); });
      $('[data-c=reset]', el).addEventListener('click', () => ed.set(d.code));
      $('[data-c=trace]', el).addEventListener('click', () => { const vh = $('.vh', el); runTrace(vh, ed.get(), callFor(p, p.cases[1] || p.cases[0]), {}).then(() => vh.scrollIntoView({ behavior: 'smooth', block: 'start' })); });
      $('[data-c=run]', el).addEventListener('click', async (e) => {
        const b = e.currentTarget; b.disabled = true; ed.clear(); runs++;
        res.innerHTML = '<p class="muted">Corriendo tests…</p>';
        const st = { fn: p.fn, cases: p.cases, cmp: p.cmp, perf: p.perf, cx: p.cx };
        const r = await runChecks(ed.get(), st);
        b.disabled = false;
        const pv = perfVerdict(r.perf, st);
        res.innerHTML = (pv ? pv.html : '') + testsHTML(r.tests, st);
        if (r.tests.ok && (!pv || pv.ok)) {
          if (!passed && !ctx.again) {
            passed = true;
            ctx.xp(hinted ? 10 : 20); ctx.grade(!hinted);
            const errs = (Store.p.errs = Store.p.errs || {});
            const cur = errs[d.mis] || { n: 0, fixed: 0 };
            errs[d.mis] = { ...cur, fixed: (cur.fixed || 0) + 1 };
            Store.save();
          }
          ctx.foot({ state: 'good', title: '¡Corregido!', msg: `Era: <b>${esc(MIS[d.mis].t)}</b>. Cada vez que corriges uno de estos, ese error pesa menos en tu mapa.`, primary: { label: 'Continuar', on: () => ctx.next() } });
        } else if (runs >= 2 && !hinted) {
          hinted = true;
          $('.dh', el).innerHTML = mistakeCard({ id: d.mis });
        }
      });
    },
  },
};

const STEPS = {
  info: {
    html: (s) => `<h2>${s.h}</h2><div class="lead">${s.body || ''}</div>${s.code ? `<pre class="codeblock">${esc(s.code)}</pre>` : ''}${s.table ? `<table class="ctable"><thead><tr>${s.table[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${s.table.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}`,
    mount(el, s, ctx) { ctx.foot({ primary: { label: 'Continuar', on: () => ctx.next() } }); },
  },
  statement: {
    html: (s) => {
      const p = s.p;
      return `<h2>${esc(p.title)} <span class="tag lc">LeetCode ${p.lc}</span> <span class="tag">${p.diff}</span></h2>
        ${specHTML(p, { tutor: true })}
        ${s.review ? `<p class="muted">Repaso: resuélvelo sin mirar la solución. Tienes pistas y tutor si te atoras.</p>` : `<div class="mode">
          <button data-m="guia"><b>Guíame</b><span>Ver la solución paso a paso, completarla y luego escribirla tú.</span></button>
          <button data-m="reto"><b>Modo reto</b><span>Escribirla primero, con pistas. La solución se muestra al final.</span></button>
        </div>`}`;
    },
    mount(el, s, ctx) {
      wireExplain(el, s.p);
      if (s.review) { ctx.foot({ primary: { label: 'Empezar', on: () => ctx.next() } }); return; }
      if (ctx.again) {
        const m = $('.mode', el);
        if (m) m.outerHTML = `<p class="muted">Vas en modo <b>${ctx.mode === 'reto' ? 'reto' : 'guiado'}</b>.</p>`;
        ctx.foot({ primary: { label: 'Continuar', on: () => ctx.next() } });
        return;
      }
      $$('[data-m]', el).forEach((b) => b.addEventListener('click', () => ctx.setMode(b.dataset.m)));
      ctx.foot({ msg: 'Elige cómo quieres resolverlo.' });
    },
  },
  quiz: {
    html: (s) => `<h2>${s.h || 'Pregunta'}</h2><div class="lead">${s.q}</div>${s.code ? `<pre class="codeblock">${esc(s.code)}</pre>` : ''}
      <div class="opts" role="radiogroup">${s.order.map((oi, k) => `<button class="opt" role="radio" aria-checked="false" data-o="${oi}"><span class="n">${k + 1}</span><span>${s.opts[oi]}</span></button>`).join('')}</div>`,
    prep(s) { if (!s.order) { s.order = s.opts.map((_, k) => k); for (let k = s.order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [s.order[k], s.order[j]] = [s.order[j], s.order[k]]; } } },
    mount(el, s, ctx) {
      let sel = null, done = false;
      const opts = $$('.opt', el);
      const check = () => {
        if (sel === null || done) return;
        done = true;
        const ok = sel === s.a;
        opts.forEach((o) => { o.disabled = true; const v = Number(o.dataset.o); if (v === s.a) o.classList.add('right'); else if (v === sel) o.classList.add('wrong'); });
        ctx.grade(ok);
        if (ok && !s.retry) ctx.xp(10);
        if (!ok) ctx.requeue(s);
        ctx.foot({ state: ok ? 'good' : 'bad', title: ok ? '¡Correcto!' : 'No exactamente', msg: s.why, primary: { label: 'Continuar', on: () => ctx.next() } });
      };
      opts.forEach((o) => o.addEventListener('click', () => {
        if (done) return;
        sel = Number(o.dataset.o);
        opts.forEach((x) => { x.classList.toggle('sel', x === o); x.setAttribute('aria-checked', x === o); });
        ctx.foot({ primary: { label: 'Comprobar', on: check } });
      }));
      ctx.keys = (e) => { const n = Number(e.key); if (n >= 1 && n <= opts.length && !done) opts[n - 1].click(); if (e.key === 'Enter' && sel !== null && !done) { e.preventDefault(); check(); } };
      ctx.foot({ msg: 'Elige una respuesta.', primary: { label: 'Comprobar', disabled: true } });
    },
  },
  trace: {
    html: (s) => `<h2>${s.h}</h2><div class="lead">${s.body || ''}</div><div class="vh"></div>`,
    async mount(el, s, ctx) {
      ctx.foot({ primary: { label: 'Continuar', on: () => { if (!s.seen) ctx.xp(5); s.seen = true; ctx.next(); } } });
      await runTrace($('.vh', el), s.code, s.call, s.notes, s.predict && !ctx.again ? {
        predict: true,
        onPredict: (ok, all, cps) => {
          ctx.grade(ok); ctx.pred(ok);
          if (ok) ctx.xp(5);
          if (all) {
            const n = cps.filter((x) => x.ok).length;
            ctx.foot({ state: n === cps.length ? 'good' : undefined, title: `Predijiste ${n} de ${cps.length}`, msg: n === cps.length ? 'Estás simulando el código en tu cabeza: eso es lo que más ayuda.' : 'Termina de recorrerla y fíjate en las líneas donde fallaste.', primary: { label: 'Continuar', on: () => { if (!s.seen) ctx.xp(5); s.seen = true; ctx.next(); } } });
          }
        },
      } : {});
    },
  },
  blanks: {
    html: (s) => {
      let k = 0;
      const parts = esc(s.code).split(/⟦([^⟧]*)⟧/);
      const html = parts.map((p, idx) => {
        if (idx % 2 === 0) return p;
        const alts = p.split('|');
        const w = Math.max(3, Math.max(...alts.map((a) => a.length)) + 1);
        return `<input data-b="${k++}" style="width:${w + 1}ch" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Hueco ${k}">`;
      }).join('');
      return `<h2>${s.h}</h2><div class="lead">${s.body || ''}</div><pre class="codeblock blanks">${html}</pre>`;
    },
    mount(el, s, ctx) {
      const answers = [...s.code.matchAll(/⟦([^⟧]*)⟧/g)].map((m) => m[1].split('|'));
      const inputs = $$('input', el);
      let tries = 0;
      const norm = (x) => x.replace(/\s+/g, '');
      const filled = () => { let k = 0; return s.code.replace(/⟦([^⟧]*)⟧/g, () => inputs[k++].value); };
      const ready = () => inputs.every((x) => x.value.trim());
      const idle = () => ctx.foot({ msg: 'Llena todos los huecos.', primary: { label: 'Comprobar', disabled: !ready(), on: check } });
      async function check() {
        if (!ready()) return;
        tries++;
        const exact = inputs.map((x, k) => answers[k].some((a) => norm(a) === norm(x.value)));
        let ok = exact.every(Boolean), alt = false;
        if (!ok && s.fn) {
          ctx.foot({ msg: 'Probando tu versión con los tests…', primary: { label: 'Comprobar', disabled: true } });
          const r = await Py.run('run_tests', [filled(), s.fn, JSON.stringify(s.cases), s.cmp || 'eq']).catch(() => ({ ok: false }));
          if (r.ok) { ok = true; alt = true; }
        }
        inputs.forEach((x, k) => { x.classList.toggle('ok', ok || exact[k]); x.classList.toggle('no', !ok && !exact[k]); });
        if (ok) {
          inputs.forEach((x) => { x.disabled = true; });
          ctx.grade(tries === 1);
          ctx.xp(tries === 1 ? 15 : 5);
          ctx.foot({ state: 'good', title: alt ? '¡Funciona!' : '¡Exacto!', msg: alt ? 'Escribiste algo distinto a lo esperado, pero pasa los tests. Eso cuenta.' : 'Todos los huecos están bien.', primary: { label: 'Continuar', on: () => ctx.next() } });
        } else {
          if (tries === 1) ctx.grade(false);
          ctx.foot({ state: 'bad', title: 'Casi', msg: 'Los huecos en rojo no están bien. Corrígelos o mira la respuesta.', secondary: { label: 'Ver respuesta', on: reveal }, primary: { label: 'Comprobar', on: check } });
        }
      }
      function reveal() {
        inputs.forEach((x, k) => { x.value = answers[k][0]; x.classList.remove('no'); x.classList.add('ok'); x.disabled = true; });
        ctx.foot({ state: 'good', title: 'Así queda', msg: 'Léela con calma: en el siguiente paso la escribes completa.', primary: { label: 'Continuar', on: () => ctx.next() } });
      }
      inputs.forEach((x, k) => {
        x.addEventListener('input', () => { x.classList.remove('ok', 'no'); idle(); });
        x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (inputs[k + 1] && !inputs[k + 1].value) inputs[k + 1].focus(); else check(); } });
      });
      idle();
      setTimeout(() => { if (inputs[0] && !el.contains(document.activeElement)) inputs[0].focus({ preventScroll: true }); }, 50);
    },
  },
  code: {
    html: (s) => {
      const p = s.problem;
      return `<h2>${s.h}</h2>${p ? `<details class="stmt"${s.h === 'Escríbela tú' || s.h === 'Resuélvelo de memoria' || s.h === 'Escríbelo de memoria' ? ' open' : ''}><summary>${esc(p.title)} · enunciado</summary>${specHTML(p, { tutor: true })}</details>` : specHTML({ fn: s.fn, statement: s.body.replace(/<p class="ex">[\s\S]*?<\/p>/, '') }, { tutor: true })}
        <div class="ide"><div><div class="edh"></div>
          <div class="tools">
            <button class="btn small" data-c="run">${I.play} Correr tests</button>
            <button class="btn small ghost" data-c="trace">Trazar mi código</button>
            <button class="btn small ghost" data-c="hint">Pista <span class="hc"></span></button>
            <button class="btn small ghost" data-c="sol">Ver solución</button>
            <button class="btn small ghost" data-c="reset" title="Volver al código inicial">Reiniciar</button>
          </div></div>
          <div class="side"><div class="pybar"></div><div class="res"><p class="muted">Escribe tu solución y presiona <b>Correr tests</b>. Con <b>Trazar mi código</b> ves tu función paso a paso con el primer caso que falle.</p></div><div class="hints"></div><div class="tutor hidden"></div></div>
        </div><div class="vh" style="margin-top:16px"></div>`;
    },
    mount(el, s, ctx) {
      const key = (ctx.lesson ? ctx.lesson.id : s.problem ? s.problem.id : s.fn) + ':' + ctx.mode;
      const fresh = !ctx.lesson || ctx.mode === 'repaso' || ctx.mode === 'practica';
      wireExplain(el, s.problem || { fn: s.fn, title: s.h, statement: s.body });
      const saved = fresh ? null : Store.drafts[key];
      const ed = makeEditor($('.edh', el), s.lastCode || saved || s.starter, (v) => { s.lastCode = v; if (!fresh) Store.draft(key, v); });
      pyStatus($('.pybar', el));
      Py.start().catch(() => {});
      const res = $('.res', el), hintsEl = $('.hints', el), vh = $('.vh', el);
      s.hintsShown = s.hintsShown || 0;
      let lastFail = null, lastSummary = '', passed = !!s.passed;
      const hc = $('.hc', el);
      const paintHints = () => {
        hc.textContent = `${s.hintsShown}/${s.hints.length}`;
        hintsEl.innerHTML = s.hints.slice(0, s.hintsShown).map((h, k) => `<div class="hint"><b>Pista ${k + 1}</b>${h}</div>`).join('');
      };
      paintHints();
      const xpFor = () => (s.solSeen ? 0 : Math.max(10, 30 - 5 * s.hintsShown));
      const solBtn = $('[data-c=sol]', el);
      const paintSolBtn = () => { solBtn.textContent = s.passed && !s.solSeen ? 'Comparar con la de Traza' : 'Ver solución'; };
      paintSolBtn();
      const idleFoot = () => ctx.foot(passed ? { state: 'good', title: 'Ya pasaste este ejercicio', msg: 'Puedes comparar tu código con la solución de Traza sin perder nada.', primary: { label: 'Continuar', on: () => ctx.next() } } : { msg: 'Pasa todos los tests para continuar.', primary: { label: 'Continuar', disabled: true, on: () => ctx.next() } });
      idleFoot();

      $('[data-c=run]', el).addEventListener('click', async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        ed.clear();
        res.innerHTML = '<p class="muted">Corriendo tests…</p>';
        const code = ed.get();
        const r = await runChecks(code, s);
        b.disabled = false;
        const t = r.tests;
        const errLine = t.fatal ? t.fatal.line : (t.cases.find((c) => c.err && c.err.line) || {}).err?.line;
        if (errLine) ed.mark(errLine);
        const pv = perfVerdict(r.perf, s);
        res.innerHTML = '<div class="diag"></div>' + (pv ? pv.html : '') + testsHTML(t, s);
        if (!t.ok || (pv && !pv.ok)) diagnoseInto($('.diag', res), code, s, t, ctx, ed);
        lastFail = t.cases ? t.cases.findIndex((c) => !c.ok) : -1;
        lastSummary = t.fatal ? `${t.fatal.type}: ${t.fatal.msg}` : `${t.cases.filter((c) => c.ok).length}/${t.cases.length} tests pasan.` + (t.cases.filter((c) => !c.ok).slice(0, 2).map((c) => ` Falla con ${c.args}: esperado ${c.expect}, dio ${c.err ? c.err.type + ' ' + c.err.msg : c.got}.`).join('')) + (pv && !pv.ok ? ' Pasa los tests pero es demasiado lento con entradas grandes.' : '');
        if (t.ok && (!pv || pv.ok)) {
          if (!passed) { ctx.xp(xpFor()); ctx.grade(!s.solSeen); }
          passed = true;
          s.passed = true;
          s.clean = !s.solSeen;
          paintSolBtn();
          ctx.foot({ state: 'good', title: '¡Pasa todos los tests!', msg: (s.solSeen ? 'Viste la solución antes de resolverlo, así que volverá pronto a tu repaso.' : (s.hintsShown ? `Con ${s.hintsShown} pista${s.hintsShown > 1 ? 's' : ''}. +${xpFor()} XP.` : `Sin pistas. +${xpFor()} XP.`)) + ' Ya puedes comparar con la solución de Traza sin perder nada.', secondary: s.solSeen ? null : { label: 'Comparar con la de Traza', on: () => { showSol(); $('.solb', el).scrollIntoView({ behavior: 'smooth', block: 'center' }); idleFoot(); } }, primary: { label: 'Continuar', on: () => ctx.next() } });
        } else if (t.ok && pv && !pv.ok) {
          ctx.foot({ state: 'bad', title: 'Correcta, pero lenta', msg: 'Intenta optimizarla. Si quieres, puedes seguir y este problema volverá a tu repaso.', secondary: { label: 'Seguir así', on: () => { s.passed = true; s.clean = false; ctx.next(); } }, primary: { label: 'Continuar', disabled: true } });
        } else {
          ctx.foot({ state: 'bad', title: 'Todavía no', msg: 'Revisa los tests que fallan, traza tu código o pide una pista.', primary: { label: 'Continuar', disabled: true } });
        }
      });
      $('[data-c=trace]', el).addEventListener('click', () => {
        const c = s.cases[Math.max(0, lastFail ?? 0)] || s.cases[0];
        const call = `${s.fn}(${c.args.map(pyRepr).join(', ')})`;
        runTrace(vh, ed.get(), call, {}).then(() => vh.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      });
      $('[data-c=hint]', el).addEventListener('click', () => {
        if (s.hintsShown < s.hints.length) { s.hintsShown++; paintHints(); }
        else toast('Ya viste todas las pistas. Prueba con el tutor o traza tu código.');
      });
      $('[data-c=sol]', el).addEventListener('click', () => {
        if (!s.solSeen && !s.passed && !confirmInline(el, 'Todavía no pasas los tests. Si ves la solución ahora, no ganas XP por este ejercicio y volverá a tu repaso. ¿Verla?', () => showSol())) return;
        showSol();
        $('.solb', el).scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      function showSol() {
        if (!s.passed) s.solSeen = true; // ya resuelto: verla es comparar, no cuesta nada
        if (!$('.solb', el)) hintsEl.insertAdjacentHTML('afterend', `<div class="solb"><div class="hint"><b>Solución de Traza${s.cx ? ` · ${esc(s.cx.time)} tiempo, ${esc(s.cx.space)} memoria` : ''}</b>${s.passed ? 'Compárala con la tuya: ¿qué hace igual y qué distinto?' : 'Léela, entiéndela y después escríbela tú sin copiar.'}</div><pre class="codeblock">${esc(s.sol)}</pre></div>`);
        paintSolBtn();
      }
      $('[data-c=reset]', el).addEventListener('click', () => { ed.set(s.starter); ed.clear(); });
      const p = s.problem || { title: s.h, statement: s.body, fn: s.fn };
      tutorFor($('.tutor', el), () => ({
        title: p.title, statement: (p.statement || '').replace(/<[^>]+>/g, ''), fn: s.fn, cx: s.cx && s.cx.time,
        code: ed.get(), result: lastSummary, hints: s.hints.slice(0, s.hintsShown).map((h) => h.replace(/<[^>]+>/g, '')).join(' | '),
      }));
    },
  },
  bigo: {
    html: (s) => `<h2>${s.h}</h2><div class="lead">${s.body}</div>
      <div class="bigo"><label for="bn">n = <span class="nv mono"></span><span class="muted" style="font:500 13px var(--f-t)">barras en escala logarítmica · 1 paso = 1 µs</span></label><input id="bn" type="range" min="0" max="100" value="40"><div class="brows"></div></div>`,
    mount(el, s, ctx) {
      const inp = $('#bn', el);
      const F = [['O(1)', () => 1], ['O(log n)', (n) => Math.max(1, Math.log2(n))], ['O(n)', (n) => n], ['O(n log n)', (n) => n * Math.log2(n)], ['O(n²)', (n) => n * n]];
      const t = (us) => (us < 1000 ? Math.round(us) + ' µs' : us < 1e6 ? (us / 1000).toFixed(1) + ' ms' : us < 6e7 ? (us / 1e6).toFixed(1) + ' s' : us < 3.6e9 ? (us / 6e7).toFixed(1) + ' min' : us < 8.64e10 ? (us / 3.6e9).toFixed(1) + ' h' : (us / 8.64e10).toFixed(1) + ' días');
      const draw = () => {
        const n = Math.round(10 ** (1 + (5 * inp.value) / 100));
        $('.nv', el).textContent = fmtN(n);
        const max = Math.log10(1e12);
        $('.brows', el).innerHTML = F.map(([name, f]) => { const ops = f(n); const w = Math.max(1, (Math.log10(Math.max(ops, 1)) / max) * 100); return `<div class="brow${ops > 1e6 ? ' slow' : ''}"><span>${name}</span><span class="t"><i style="width:${w}%"></i></span><span class="v">${t(ops)}</span></div>`; }).join('');
      };
      inp.addEventListener('input', draw);
      draw();
      ctx.foot({ primary: { label: 'Continuar', on: () => ctx.next() } });
    },
  },
  race: {
    html: (s) => `<h2>${s.h}</h2><div class="lead">${s.body}</div><pre class="codeblock">${esc(s.setup)}</pre>
      <div class="race"><div class="rbar"><span>${esc(s.la)}</span><span class="t"><i data-r="a"></i></span><span class="v" data-v="a">—</span></div><div class="rbar fast"><span>${esc(s.lb)}</span><span class="t"><i data-r="b"></i></span><span class="v" data-v="b">—</span></div></div>
      <div class="tools"><button class="btn small" data-go>${I.play} Correr carrera</button><span class="pybar"></span></div>`,
    mount(el, s, ctx) {
      pyStatus($('.pybar', el));
      $('[data-go]', el).addEventListener('click', async (e) => {
        e.currentTarget.disabled = true;
        $('[data-v=a]', el).textContent = '…'; $('[data-v=b]', el).textContent = '…';
        try {
          const r = await Py.run('race', [s.setup, s.a, s.b], 30000);
          const m = Math.max(r.a, r.b, 1);
          $('[data-r=a]', el).style.width = (r.a / m) * 100 + '%';
          $('[data-r=b]', el).style.width = Math.max(1, (r.b / m) * 100) + '%';
          $('[data-v=a]', el).textContent = fmtMs(r.a);
          $('[data-v=b]', el).textContent = fmtMs(r.b);
          ctx.foot({ state: 'good', title: `El set fue ${Math.round(r.a / Math.max(r.b, 0.1))} veces más rápido`, msg: 'Mismo resultado. La diferencia es que la lista revisa elemento por elemento y el set va directo.', primary: { label: 'Continuar', on: () => ctx.next() } });
        } catch (err) { $('[data-v=a]', el).textContent = 'error'; }
        e.currentTarget.disabled = false;
      });
      ctx.foot({ primary: { label: 'Continuar', on: () => ctx.next() } });
    },
  },
  summary: {
    html: (s) => {
      const p = s.p;
      return `<h2>Lo que te llevas</h2><div class="insight">${p.insight}</div>
        <div class="cx"><div><b>${esc(p.cx.time)}</b><span>tiempo</span></div><div><b>${esc(p.cx.space)}</b><span>memoria</span></div>${p.cx.n ? `<div><span>${esc(p.cx.n)}</span></div>` : ''}</div>
        <h3 style="margin-top:18px">Solución de referencia</h3><pre class="codeblock">${esc(p.sol)}</pre>
        <p class="muted">Este problema entra a tu <b>repaso espaciado</b>: volverá en unos días para que lo resuelvas de memoria.</p>
        <div class="sesserr"></div>`;
    },
    mount(el, s, ctx) {
      const errs = Object.keys(ctx.sessErrs() || {});
      if (errs.length) $('.sesserr', el).innerHTML = `<h3 style="margin-top:18px">Errores que detecté hoy</h3><p class="muted">Los vas a practicar en tus próximas sesiones hasta que dejen de aparecer.</p>${errs.map((id) => mistakeCard({ id })).join('')}`;
      ctx.foot({ primary: { label: 'Continuar', on: () => ctx.next() } });
    },
  },
};

Object.assign(STEPS, NEW_STEPS);

function confirmInline(el, msg, yes) {
  const box = document.createElement('div');
  box.className = 'err-box';
  box.innerHTML = `${esc(msg)}<div class="tools"><button class="btn small" data-y>Ver solución</button><button class="btn small ghost" data-n>Mejor no</button></div>`;
  const anchor = $('.hints', el);
  anchor.before(box);
  $('[data-y]', box).addEventListener('click', () => { box.remove(); yes(); });
  $('[data-n]', box).addEventListener('click', () => box.remove());
  return false;
}

/* ═════════════════ Reproductor: un solo recorrido por segmentos ═════════════════ */
let player = null;

const segLesson = (L) => ({ kind: 'leccion', label: L.kind === 'problema' ? 'Problema' : 'Lección', title: L.title, lesson: L, mode: L.kind === 'problema' ? 'guia' : 'leccion', steps: (L.kind === 'problema' ? problemSteps(L, 'guia') : L.steps).map(clone) });
const segReview = (L) => ({ kind: 'repaso', label: 'Repaso', title: L.title, lesson: L, mode: 'repaso', steps: problemSteps(L, 'repaso').map(clone) });
function segWarm(n) {
  const ps = shuffle(donePros()).slice(0, n);
  if (!ps.length) return null;
  return { kind: 'calentamiento', label: 'Calentamiento', title: 'Reconoce el patrón', steps: ps.map((p) => ({ t: 'pattern', p, h: 'Calentamiento: ¿qué patrón?' })) };
}
function drillStep(d) { return { t: 'debug', d, p: BY_ID[d.p] }; }
function segErrors(mis, n) {
  const ds = shuffle(LN.drills.filter((d) => d.mis === mis)).slice(0, n);
  if (!ds.length) return null;
  const m = MIS[mis];
  return { kind: 'errores', label: 'Tus errores', title: m.t, steps: [{ t: 'info', h: `Tu error frecuente: ${m.t}`, body: `<p>${m.what}</p><p>${m.fix}</p>`, code: m.ex }, ...ds.map(drillStep)] };
}
function segPractice() {
  const ps = shuffle(donePros());
  const done = ORDER.filter((l) => Store.p.done[l.id]);
  if (!done.length) return null;
  const steps = [];
  ps.slice(0, 2).forEach((p) => steps.push({ t: 'pattern', p, h: '¿Qué patrón?' }));
  if (ps[0]) {
    const p = ps[0], c = p.cases[1] || p.cases[0];
    steps.push({ t: 'trace', h: 'Predice: ' + p.title, body: 'Otra entrada, misma solución. Predice los valores antes de verlos.', code: p.sol, call: callFor(p, c), notes: p.notes, predict: true });
  }
  if (ps[1]) steps.push({ t: 'handtrace', p: ps[1] });
  if (ps[2]) steps.push({ t: 'parsons', p: ps[2] });
  const top = topMistakes()[0];
  const drill = top ? shuffle(LN.drills.filter((d) => d.mis === top.id))[0] : shuffle(LN.drills.filter((d) => Store.p.done[d.p]))[0];
  if (drill) steps.push(drillStep(drill));
  const quizzes = [];
  done.forEach((l) => {
    if (l.kind === 'problema') quizzes.push({ ...l.quiz, t: 'quiz', h: 'Repaso rápido · ' + l.title });
    else l.steps.filter((x) => x.t === 'quiz').forEach((x) => quizzes.push({ ...x, h: 'Repaso rápido · ' + l.title }));
  });
  shuffle(quizzes).slice(0, 2).forEach((q) => steps.push({ ...q, order: null }));
  const big = ps[3] || ps[0];
  if (big) {
    const sig = big.sol.split('\n')[0];
    steps.push({ t: 'code', h: 'Escríbelo de memoria', fn: big.fn, starter: `${sig}\n    # tu código aquí\n    pass`, cases: big.cases, cmp: big.cmp, perf: big.perf, hints: big.hints, sol: big.sol, cx: big.cx, problem: big });
  }
  return { kind: 'practica', label: 'Práctica', title: 'Práctica', steps };
}
function todaySegs() {
  const segs = [];
  if (donePros().length >= 2) segs.push(segWarm(3));
  const top = topMistakes()[0];
  if (top) segs.push(segErrors(top.id, 1));
  Store.due().slice(0, 2).forEach((id) => { if (BY_ID[id]) segs.push(segReview(BY_ID[id])); });
  const nx = nextLesson();
  if (nx) segs.push(segLesson(nx));
  else if (donePros().length) segs.push(segPractice());
  return segs.filter(Boolean);
}

class Player {
  constructor(key, title, segs, exit) {
    this.key = key; this.title = title; this.exit = exit || '#ruta';
    this.steps = []; this.segs = [];
    this.i = 0; this.max = 0; this.gained = 0; this.good = 0; this.graded = 0; this.finished = false;
    this.sess = { errs: {}, pred: [0, 0] };
    segs.forEach((g) => this.add(g));
  }
  add(seg) {
    seg.steps.forEach((st) => { st.seg = seg; this.steps.push(st); });
    this.segs.push(seg);
  }
  lastOf(seg) { let k = -1; this.steps.forEach((st, j) => { if (st.seg === seg) k = j; }); return k; }
  ctx() {
    const pl = this, st = pl.steps[pl.i], seg = st.seg;
    const again = !!st.visited; // volver a un paso ya hecho: se puede repetir, pero sin sumar XP ni calificación
    return {
      lesson: seg.lesson, mode: seg.mode, seg, again,
      next: () => pl.go(pl.i + 1),
      xp: (n) => { if (n <= 0 || again) return; pl.gained += n; Store.addXP(n); const x = $('.lxp'); if (x) x.textContent = `+${pl.gained} XP`; },
      grade: (ok) => { if (again) return; pl.graded++; if (ok) pl.good++; },
      pred: (ok) => { if (again) return; pl.sess.pred[1]++; if (ok) pl.sess.pred[0]++; },
      err: (id) => { pl.sess.errs[id] = (pl.sess.errs[id] || 0) + 1; recordErr(id); },
      sessErrs: () => pl.sess.errs,
      requeue: (st) => { if (st.retry || again) return; const k = pl.lastOf(seg); pl.steps.splice(k + 1, 0, { ...st, retry: true, order: null, seg }); pl.paintProg(); },
      setMode: (m) => {
        seg.mode = m;
        const k = pl.lastOf(seg);
        const fresh = problemSteps(seg.lesson, m).slice(1).map((x) => ({ ...x, seg }));
        pl.steps.splice(pl.i + 1, k - pl.i, ...fresh);
        pl.go(pl.i + 1);
      },
      foot: (f) => pl.foot(f),
      keys: null,
    };
  }
  paintProg() {
    const p = $('.prog');
    if (!p) return;
    const cur = this.steps[this.i] && this.steps[this.i].seg;
    p.innerHTML = this.segs.map((seg) => {
      const idx = this.steps.map((st, k) => (st.seg === seg ? k : -1)).filter((k) => k >= 0);
      if (!idx.length) return '';
      return `<div class="pseg${seg === cur ? ' cur' : ''}${seg.completed ? ' done' : ''}" style="flex:${idx.length}"><small>${esc(seg.label)}</small><span>${idx.map((k) => {
        const cls = k === this.i && !this.finished ? 'now' : k <= this.max || this.finished ? 'on' : '';
        return k <= this.max && (k !== this.i || this.finished) ? `<button class="tick ${cls}" data-go="${k}" aria-label="Ir al paso ${k + 1}"></button>` : `<i class="${cls}"></i>`;
      }).join('')}</span></div>`;
    }).join('');
    $$('[data-go]', p).forEach((b) => b.addEventListener('click', () => { this.finished = false; this.go(Number(b.dataset.go)); }));
    const back = $('[data-back]');
    if (back) back.disabled = this.i === 0 && !this.finished;
  }
  foot(f) {
    const el = $('.foot');
    if (!el) return;
    el.className = 'foot' + (f.state ? ' ' + f.state : '');
    el.innerHTML = `<div class="in"><div class="verdict">${f.title ? `<b>${esc(f.title)}</b>` : ''}${f.msg ? `<span>${f.msg}</span>` : ''}</div><div class="acts">${f.secondary ? '<button class="btn ghost" data-f="2"></button>' : ''}${f.primary ? '<button class="btn" data-f="1"></button>' : ''}</div></div>`;
    const b1 = $('[data-f="1"]', el), b2 = $('[data-f="2"]', el);
    if (b1) { b1.textContent = f.primary.label; b1.disabled = !!f.primary.disabled; if (f.primary.on) b1.addEventListener('click', f.primary.on); this.primary = f.primary.disabled ? null : f.primary.on; }
    else this.primary = null;
    if (b2) { b2.textContent = f.secondary.label; b2.addEventListener('click', f.secondary.on); }
  }
  go(k) {
    if (k > this.i && this.steps[this.i]) this.steps[this.i].visited = true;
    const prev = this.steps[k - 1];
    if (k > this.max && prev && (k >= this.steps.length || this.steps[k].seg !== prev.seg)) this.complete(prev.seg);
    if (k >= this.steps.length) return this.finish();
    if (this.finished) this.finished = false;
    this.i = k;
    this.max = Math.max(this.max, k);
    const s = this.steps[k];
    const h = STEPS[s.t];
    h.prep && h.prep(s);
    const stage = $('.stage');
    stage.className = 'stage' + (['code', 'trace', 'debug', 'handtrace', 'parsons'].includes(s.t) ? '' : ' narrow');
    stage.innerHTML = `<p class="segtag">${esc(s.seg.label)}${s.seg.title && s.seg.title !== s.seg.label ? ' · ' + esc(s.seg.title) : ''}${s.visited ? ' <span class="again">ya lo hiciste: puedes repasarlo sin perder nada</span>' : ''}</p>` + h.html(s);
    this.c = this.ctx();
    this.paintProg();
    window.scrollTo({ top: 0 });
    h.mount(stage, s, this.c);
  }
  complete(seg) {
    if (seg.completed) return;
    seg.completed = true;
    const P = Store.p, L = seg.lesson;
    if (seg.kind === 'leccion') {
      const first = !P.done[L.id];
      P.done[L.id] = { at: today(), n: (P.done[L.id]?.n || 0) + 1 };
      if (first) { this.gained += 20; Store.addXP(20); }
      if (L.kind === 'problema') {
        const r = P.review[L.id] || { box: -1 };
        const box = r.box >= 0 ? r.box : 0;
        P.review[L.id] = { box, due: addDays(today(), INTERVALS[box]) };
      }
    }
    if (seg.kind === 'repaso') {
      const code = this.steps.find((st) => st.seg === seg && st.t === 'code');
      const clean = code && code.passed && code.clean;
      const r = P.review[L.id] || { box: 0 };
      const box = clean ? Math.min(r.box + 1, INTERVALS.length - 1) : 0;
      P.review[L.id] = { box, due: addDays(today(), INTERVALS[box]) };
      seg.result = clean ? `Lo recordaste: vuelve en ${INTERVALS[box]} días.` : 'Lo practicaremos de nuevo mañana.';
    }
    if (seg.kind === 'practica') P.practice = { day: today(), n: (P.practice && P.practice.day === today() ? P.practice.n : 0) + 1 };
    Store.save();
    this.paintProg();
  }
  finish() {
    if (this.steps[this.i]) this.steps[this.i].visited = true;
    this.max = this.steps.length - 1;
    this.i = this.steps.length;
    this.finished = true;
    $('.foot').className = 'foot hidden';
    const lx = $('.lxp');
    if (lx) lx.textContent = `+${this.gained} XP`;
    this.paintProg();
    const acc = this.graded ? Math.round((this.good / this.graded) * 100) : 100;
    const xpToday = Store.p.days[today()] || 0;
    const errs = Object.keys(this.sess.errs);
    const nx = nextLesson();
    const [pk, pn] = this.sess.pred;
    $('.stage').className = 'stage narrow';
    $('.stage').innerHTML = `<div class="done-card">
      <div class="big">+${this.gained} XP</div>
      <h2>${esc(this.title)}: listo</h2>
      <p class="muted">${this.segs.map((g) => esc(g.label + (g.title && g.title !== g.label ? ': ' + g.title : '')) + (g.result ? ' (' + esc(g.result) + ')' : '')).join(' · ')}</p>
      <div class="row"><div class="stat"><b>${acc}%</b><span>a la primera</span></div>${pn ? `<div class="stat"><b>${pk}/${pn}</b><span>predicciones</span></div>` : ''}<div class="stat"><b>${Store.streak()}</b><span>días de racha</span></div><div class="stat"><b>${fmtN(xpToday)}/${goal()}</b><span>XP de hoy${xpToday >= goal() ? ' ✓' : ''}</span></div></div>
      ${errs.length ? `<div style="text-align:left;width:100%"><h3>Errores que detecté</h3>${errs.map((id) => mistakeCard({ id })).join('')}</div>` : ''}
      <p class="muted" style="margin:0">${xpToday >= goal() ? 'Cumpliste tu meta de hoy. Puedes seguir si quieres.' : `Te faltan ${goal() - xpToday} XP para tu meta. Sigue sin salir de aquí:`}</p>
      <div class="row">
        ${nx ? `<button class="btn" data-more="leccion">Seguir: ${esc(nx.title)}</button>` : ''}
        ${donePros().length ? '<button class="btn ghost" data-more="practica">Práctica extra</button>' : ''}
        ${topMistakes()[0] ? '<button class="btn ghost" data-more="errores">Practicar mis errores</button>' : ''}
        <a class="btn ghost" href="#ruta">Terminar</a>
      </div></div>`;
    $$('[data-more]').forEach((b) => b.addEventListener('click', () => {
      const kind = b.dataset.more;
      const seg = kind === 'leccion' ? segLesson(nextLesson()) : kind === 'practica' ? segPractice() : segErrors(topMistakes()[0].id, 2);
      if (!seg) return;
      const at = this.steps.length;
      this.add(seg);
      this.finished = false;
      this.go(at);
    }));
  }
}

function cheatDrawer() {
  return `<aside class="drawer hidden" aria-label="Chuleta"><div class="dhead"><b>Chuleta</b><button class="x" data-cheatclose aria-label="Cerrar chuleta">${I.x}</button></div>
    ${C.cheat.map((c) => `<h4>${esc(c.h)}</h4><table><tbody>${c.items.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`).join('')}</aside>`;
}
function viewPlayer(key, title, make, exit) {
  if (!player || player.key !== key || player.finished) {
    const segs = (make() || []).filter(Boolean);
    if (!segs.length || !segs.some((g) => g.steps.length)) {
      $('#app').innerHTML = `<section class="page"><div class="wrap"><h1>${esc(title)}</h1><div class="insight" style="max-width:760px">Esto se arma con lo que ya terminaste. Completa tu primera lección y vuelve.</div><a class="btn" href="#hoy">Ir a la sesión de hoy</a></div></section>`;
      return;
    }
    player = new Player(key, title, segs, exit);
  }
  $('#app').innerHTML = `<div class="lesson">
    <div class="lbar"><a class="x" href="${exit || '#ruta'}" aria-label="Salir">${I.x}</a><button class="x back" data-back aria-label="Paso anterior">${I.prev}</button><div class="prog"></div><button class="btn small ghost cheatb" data-cheat>Chuleta</button><span class="lxp">+${player.gained} XP</span></div>
    <div class="stage"></div><div class="foot"></div></div>${cheatDrawer()}`;
  $('[data-back]').addEventListener('click', () => { if (player.i > 0) player.go(player.i - 1); });
  const dr = $('.drawer');
  $('[data-cheat]').addEventListener('click', () => dr.classList.toggle('hidden'));
  $('[data-cheatclose]').addEventListener('click', () => dr.classList.add('hidden'));
  if (player.finished) player.finish(); else player.go(player.i);
}

/* ═════════════════ Vistas ═════════════════ */
function viewHome() {
  const nx = nextLesson();
  const doneCount = ORDER.filter((l) => Store.p.done[l.id]).length;
  const xpToday = Store.p.days[today()] || 0;
  const week = [...Array(7)].map((_, k) => addDays(today(), k - 6));
  const dn = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  const plan = todaySegs();
  const errs = Object.entries(Store.p.errs || {}).map(([id, e]) => ({ id, ...e, w: errWeight(e) })).sort((a, b) => b.w - a.w || b.n - a.n).slice(0, 6);
  const maxN = Math.max(1, ...errs.map((e) => e.n));
  $('#app').innerHTML = `
    <section class="hero"><div class="wrap">
      <div>
        <h1>Tu ruta de algoritmos</h1>
        <p>${doneCount} de ${ORDER.length} lecciones. Cada sesión mezcla lo que te toca: reconocer patrones, corregir tus errores, repasar y avanzar, sin salir de un solo recorrido.</p>
        <div class="goal"><span><label for="goalsel">Meta diaria</label>: ${fmtN(xpToday)}/${goal()} XP${xpToday >= goal() ? ' · ¡cumplida!' : ''}
          <select id="goalsel" aria-label="Meta diaria de XP">${GOALS.map((g) => `<option value="${g}"${g === goal() ? ' selected' : ''}>${g} XP · ${{ 100: 'Normal', 150: 'Seria', 250: 'Intensa', 400: 'Extrema' }[g]}</option>`).join('')}</select></span>
          <div class="bar"><i style="width:${Math.min(100, (xpToday / goal()) * 100)}%"></i></div></div>
        <div class="week" aria-label="Últimos 7 días">${week.map((d) => { const [y, m, dd] = d.split('-').map(Number); const wd = new Date(y, m - 1, dd).getDay(); return `<b class="${Store.p.days[d] ? 'on' : ''}${d === today() ? ' today' : ''}" title="${d}">${dn[wd]}</b>`; }).join('')}</div>
      </div>
      <div class="next">
        <span class="k">Sesión de hoy</span>
        <h2>${plan.length ? plan.map((g) => g.label).filter((x, k, a) => a.indexOf(x) === k).join(' → ') : 'Todo al día'}</h2>
        <ol class="plan">${plan.map((g) => `<li><b>${esc(g.label)}</b> ${esc(g.title && g.title !== g.label ? g.title : '')} <span class="muted">· ${g.steps.length} paso${g.steps.length > 1 ? 's' : ''}</span></li>`).join('')}</ol>
        <div class="row">${plan.length ? `<a class="btn" href="#hoy">${player && player.key === 'hoy' && !player.finished ? 'Continuar sesión' : 'Empezar sesión'}</a>` : ''}${doneCount ? '<a class="btn ghost" href="#practica">Práctica extra</a>' : ''}</div>
        ${examHint()}
      </div>
    </div></section>
    ${errs.length ? `<section class="emap"><div class="wrap"><div class="unit-head"><div><h2>Tu mapa de errores</h2><p>Lo que Traza ha detectado en tu código. Cada vez que corriges un ejercicio de ese tipo, pesa menos.</p></div></div>
      <div class="emlist">${errs.map((e) => {
        const m = MIS[e.id];
        const state = e.w <= 0 ? 'Dominado' : e.w >= 3 ? 'Frecuente' : 'Practicando';
        return `<div class="emi"><div><b>${esc(m.t)}</b><small>${e.n} vez${e.n > 1 ? 'es' : ''} detectado · ${e.fixed || 0} corregido${(e.fixed || 0) === 1 ? '' : 's'} · ${state}</small><span class="embar"><i style="width:${Math.max(4, (Math.max(e.w, 0) / maxN) * 100)}%"></i></span></div>${LN.drills.some((d) => d.mis === e.id) ? `<a class="btn small ghost" href="#err-${e.id}">Practicar</a>` : ''}</div>`;
      }).join('')}</div></div></section>` : ''}
    <section class="units"><div class="wrap">${C.units.map((u, ui) => {
      const d = u.lessons.filter((l) => Store.p.done[l.id]).length;
      return `<div class="unit"><div class="unit-head"><div><h2>${ui + 1}. ${esc(u.title)}</h2><p>${esc(u.sub)}</p></div><span class="pct">${d}/${u.lessons.length}</span></div>
        <div class="path">${u.lessons.map((l) => {
          const done = !!Store.p.done[l.id], cur = nx && nx.id === l.id;
          const n = ORDER.indexOf(l) + 1;
          return `<a class="node${done ? ' done' : ''}${cur ? ' cur' : ''}" href="#l-${l.id}" style="text-decoration:none;color:inherit"><span class="ic">${done ? I.check : l.kind === 'problema' ? I.code : n}</span><span><b>${esc(l.title)}</b><small>${l.kind === 'problema' ? `LeetCode ${l.lc} · ${l.diff}` : esc(l.sub)}</small></span></a>`;
        }).join('')}</div></div>`;
    }).join('')}</div></section>`;
  $('#goalsel').addEventListener('change', (e) => { Store.p.goal = Number(e.target.value); Store.save(); viewHome(); });
}

function viewLab() {
  const examples = [
    ...C.cheat.map((c) => ({ name: 'Chuleta · ' + c.h, code: c.demo, call: '' })),
    ...ORDER.filter((l) => l.kind === 'problema').map((l) => ({ name: 'Solución · ' + l.title, code: l.sol, call: l.call })),
  ];
  let start = null;
  try { start = Store.lab ? JSON.parse(Store.lab) : null; } catch { start = null; }
  start = start || { code: 'nums = [4, 9, 1, 7]\nvistos = {}\nfor i, n in enumerate(nums):\n    vistos[n] = i\nprint(vistos)', call: '' };
  $('#app').innerHTML = `<section class="page"><div class="wrap">
    <h1>Laboratorio</h1>
    <p class="lead">Escribe cualquier código de Python y míralo correr línea por línea: índices, valores, diccionarios y punteros. Si defines una función, escribe abajo cómo llamarla.</p>
    <div class="ide" style="grid-template-columns:minmax(0,1fr)"><div><div class="edh"></div>
      <div class="labbar"><input id="lcall" placeholder="Llamada opcional, ej. twoSum([2, 7, 11, 15], 9)" value="${esc(start.call)}" aria-label="Llamada a tu función">
      <button class="btn small" data-l="go">Trazar</button>
      <select id="lex" aria-label="Cargar un ejemplo"><option value="">Cargar ejemplo…</option>${examples.map((e, k) => `<option value="${k}">${esc(e.name)}</option>`).join('')}</select></div>
      <div class="pybar" style="margin-top:8px"></div></div></div>
    <div class="vh" style="margin-top:18px"></div></div></section>`;
  const keep = () => { try { const v = JSON.stringify({ code: ed.get(), call: $('#lcall').value }); localStorage.setItem('traza.lab', v); Store.lab = v; } catch { /* */ } };
  const ed = makeEditor($('.edh'), start.code, keep);
  pyStatus($('.pybar'));
  Py.start().catch(() => {});
  $('#lcall').addEventListener('input', keep);
  const go = () => runTrace($('.vh'), ed.get(), $('#lcall').value.trim(), {});
  $('[data-l=go]').addEventListener('click', go);
  $('#lcall').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  $('#lex').addEventListener('change', (e) => { const x = examples[e.target.value]; if (!x) return; ed.set(x.code); $('#lcall').value = x.call; keep(); go(); });
}

function viewCheat() {
  $('#app').innerHTML = `<section class="page"><div class="wrap">
    <h1>Chuleta de Python</h1>
    <p class="lead">Lo que más se usa en problemas de algoritmos, con su costo. Abre cualquier sección en el laboratorio para verla correr.</p>
    <div class="cheat">${C.cheat.map((c, k) => `<div class="csec"><h2>${esc(c.h)} <button class="btn small ghost" data-k="${k}">Verlo correr</button></h2><table><tbody>${c.items.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`).join('')}</div>
  </div></section>`;
  $$('[data-k]').forEach((b) => b.addEventListener('click', () => {
    const c = C.cheat[b.dataset.k];
    try { const v = JSON.stringify({ code: c.demo, call: '' }); localStorage.setItem('traza.lab', v); Store.lab = v; } catch { /* */ }
    location.hash = '#lab';
  }));
}

function viewReview() {
  const t = today();
  const items = Object.entries(Store.p.review).map(([id, r]) => ({ id, r, l: BY_ID[id] })).filter((x) => x.l).sort((a, b) => a.r.due.localeCompare(b.r.due));
  const due = items.filter((x) => x.r.due <= t), later = items.filter((x) => x.r.due > t);
  const row = (x, now) => {
    const days = Math.round((new Date(x.r.due + 'T00:00') - new Date(t + 'T00:00')) / 864e5);
    return `<div class="ritem"><div><b>${esc(x.l.title)}</b><small>${esc(x.l.unit.title)} · ${now ? 'toca hoy' : `en ${days} día${days > 1 ? 's' : ''}`}</small><div class="boxes" title="Nivel de memoria">${INTERVALS.map((_, k) => `<i class="${k <= x.r.box ? 'on' : ''}"></i>`).join('')}</div></div>${now ? `<a class="btn small" href="#r-${x.id}">Repasar</a>` : `<a class="btn small ghost" href="#r-${x.id}">Practicar</a>`}</div>`;
  };
  $('#app').innerHTML = `<section class="page"><div class="wrap">
    <h1>Repaso</h1>
    <p class="lead">Cada problema que terminas vuelve después de 1, 3, 7, 14, 30 y 60 días. Si lo resuelves sin ver la solución, sube de nivel y tarda más en volver; si no, regresa mañana. Así los patrones se quedan.</p>
    ${due.length ? `<h2 style="margin-top:22px">Para hoy (${due.length})</h2><div class="rlist">${due.map((x) => row(x, true)).join('')}</div>` : `<div class="insight" style="max-width:760px">No tienes repasos pendientes hoy.${items.length ? '' : ' Termina un problema de la ruta y aparecerá aquí.'}</div>`}
    ${later.length ? `<h2 style="margin-top:28px">Próximos</h2><div class="rlist">${later.map((x) => row(x, false)).join('')}</div>` : ''}
  </div></section>`;
}

const shuffle = (a) => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

/* ═════════════════ Exámenes ═════════════════ */
const EX = C.exams;
const EX_BY_ID = Object.fromEntries(EX.list.map((e) => [e.id, e]));
const XP_BANK = {};
Object.values(EX.bank).forEach((ps) => ps.forEach((p) => { XP_BANK[p.id] = p; }));

const Exam = {
  run: null, tick: 0,
  load() { try { this.run = JSON.parse(localStorage.getItem('traza.exam') || 'null'); } catch { this.run = null; } },
  save() { try { localStorage.setItem('traza.exam', JSON.stringify(this.run)); } catch { /* */ } },
  active() { return !!(this.run && !this.run.done); },
  left() { return this.run.start + this.run.minutes * 60000 - Date.now(); },
  start(e) {
    const pools = e.final ? shuffle(e.pools).slice(0, e.np) : e.pools;
    const probs = e.final ? pools.map((p) => shuffle(EX.bank[p])[0]) : shuffle(pools.flatMap((p) => EX.bank[p])).slice(0, e.np);
    const qs = shuffle(e.pools.flatMap((p) => EX.questions[p].map((q, i) => ({ pool: p, i })))).slice(0, e.nq);
    const items = [
      ...probs.map((p) => ({ k: 'p', id: p.id })),
      ...qs.map((q) => ({ k: 'q', pool: q.pool, i: q.i, order: shuffle(EX.questions[q.pool][q.i].opts.map((_, k) => k)) })),
    ];
    this.run = { id: e.id, start: Date.now(), minutes: e.minutes, items, code: {}, ans: {}, last: {}, cur: 0, done: false };
    this.save();
  },
  quiz(it) { return EX.questions[it.pool][it.i]; },
  key(it) { return it.k === 'p' ? it.id : `${it.pool}:${it.i}`; },
  starter(p) { return `${p.sol.split('\n')[0]}\n    # tu código aquí\n    pass`; },
};

function fmtClock(ms) {
  const t = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

function examHint() {
  const e = EX.list.find((x) => x.units.every((u) => C.units.find((uu) => uu.id === u).lessons.every((l) => Store.p.done[l.id])) && !(Store.p.exams[x.id] || {}).passed);
  return e ? `<p class="muted" style="margin:0">Ya puedes presentar el examen de <a href="#e-${e.id}">${esc(e.title)}</a>.</p>` : '';
}

function viewExams() {
  const unitsDone = (e) => e.units.every((u) => C.units.find((x) => x.id === u).lessons.every((l) => Store.p.done[l.id]));
  $('#app').innerHTML = `<section class="page"><div class="wrap">
    <h1>Exámenes</h1>
    <p class="lead">Aquí lo resuelves tú solo: sin pistas, sin tutor, sin traza y sin ver soluciones. Puedes correr los tests las veces que quieras, con tiempo límite. Los problemas de examen no aparecen en ninguna lección, así que miden si reconoces el patrón por tu cuenta. Apruebas con 70.</p>
    <div class="exlist">${EX.list.map((e) => {
      const r = Store.p.exams[e.id];
      const ready = unitsDone(e);
      return `<div class="excard${r && r.passed ? ' pass' : ''}">
        <div><b>${esc(e.title)}</b><small>${esc(e.sub)} · ${e.np} problemas + ${e.nq} preguntas · ${e.minutes} min</small>
        <small>${r ? `Mejor calificación: <b>${r.best}</b>${r.passed ? ' · Aprobado' : ''} · ${r.n} intento${r.n > 1 ? 's' : ''}` : ready ? 'Listo para presentar' : 'Recomendado: termina primero la unidad'}</small></div>
        <a class="btn small${ready || r ? '' : ' ghost'}" href="#e-${e.id}">${r ? 'Presentar otra vez' : 'Presentar'}</a></div>`;
    }).join('')}</div></div></section>`;
}

function viewExamIntro(e) {
  const r = Store.p.exams[e.id];
  $('#app').innerHTML = `<section class="page"><div class="wrap" style="max-width:760px">
    <h1>Examen: ${esc(e.title)}</h1>
    <p class="lead">${esc(e.sub)}</p>
    <div class="cx"><div><b>${e.np}</b><span>problemas de código</span></div><div><b>${e.nq}</b><span>preguntas</span></div><div><b>${e.minutes} min</b><span>tiempo</span></div><div><b>70</b><span>para aprobar</span></div></div>
    <h2 style="margin-top:20px;font-size:22px">Reglas</h2>
    <ul class="lead">
      <li>No hay pistas, tutor, traza ni soluciones. El laboratorio, la chuleta y las lecciones se bloquean mientras dure.</li>
      <li>Puedes correr los tests de cada problema las veces que quieras. También se mide la velocidad: si tu solución es lenta, ese problema vale el 70%.</li>
      <li>Las preguntas no te dicen si acertaste hasta el final.</li>
      <li>Al terminar el tiempo se entrega solo. Después verás tu calificación y las soluciones.</li>
      <li>Problemas: ${Math.round(70 / e.np)} puntos cada uno (proporcional a los tests que pasen). Preguntas: ${Math.round(30 / e.nq)} puntos cada una.</li>
    </ul>
    ${r ? `<p class="muted">Tu mejor calificación: ${r.best}${r.passed ? ' (aprobado)' : ''}.</p>` : ''}
    <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn" data-go>Empezar examen</button><a class="btn ghost" href="#examenes">Volver</a></div>
    <div class="pybar" style="margin-top:12px"></div>
  </div></section>`;
  pyStatus($('.pybar'));
  Py.start().catch(() => {});
  $('[data-go]').addEventListener('click', () => { Exam.start(e); viewExam(e); });
}

function viewExam(e) {
  const run = Exam.run;
  clearInterval(Exam.tick);
  if (run.done) return viewExamResult(e);
  $('#app').innerHTML = `<div class="exam">
    <div class="ebar"><div class="wrap"><b>Examen: ${esc(e.title)}</b><span class="timer" aria-live="off"></span><button class="btn small" data-submit>Entregar</button></div></div>
    <div class="wrap egrid"><nav class="eitems" aria-label="Preguntas del examen"></nav><div class="epane"></div></div></div>`;
  const timer = $('.timer');
  const paintTimer = () => {
    const l = Exam.left();
    timer.textContent = fmtClock(l);
    timer.classList.toggle('low', l < 5 * 60000);
    if (l <= 0) { clearInterval(Exam.tick); submitExam(e, true); }
  };
  paintTimer();
  Exam.tick = setInterval(() => { if (!timer.isConnected) { clearInterval(Exam.tick); return; } paintTimer(); }, 1000);
  const paintNav = () => {
    $('.eitems').innerHTML = run.items.map((it, k) => {
      const key = Exam.key(it);
      const st = it.k === 'p' ? (run.last[key] ? (run.last[key].passed === run.last[key].total ? 'ok' : 'part') : (run.code[key] ? 'w' : '')) : (key in run.ans ? 'w' : '');
      const label = it.k === 'p' ? `Problema ${run.items.filter((x, j) => x.k === 'p' && j <= k).length}` : `Pregunta ${run.items.filter((x, j) => x.k === 'q' && j <= k).length}`;
      return `<button class="ei ${st}${k === run.cur ? ' cur' : ''}" data-k="${k}">${label}</button>`;
    }).join('');
    $$('.ei').forEach((b) => b.addEventListener('click', () => { run.cur = Number(b.dataset.k); Exam.save(); paintNav(); paintItem(); }));
  };
  const paintItem = () => {
    const it = run.items[run.cur], key = Exam.key(it), pane = $('.epane');
    if (it.k === 'p') {
      const p = XP_BANK[it.id];
      pane.innerHTML = `<h2>${esc(p.title)} <span class="tag lc">LeetCode ${p.lc}</span> <span class="tag">${p.diff}</span></h2>
        ${specHTML(p)}
        <div class="edh"></div><div class="tools"><button class="btn small" data-run>${I.play} Correr tests</button><button class="btn small ghost" data-reset>Reiniciar</button></div>
        <div class="res" style="margin-top:12px"></div>`;
      const ed = makeEditor($('.edh', pane), run.code[key] || Exam.starter(p), (v) => { run.code[key] = v; Exam.save(); });
      const res = $('.res', pane);
      if (run.last[key]) res.innerHTML = `<p class="muted">Último intento: ${run.last[key].passed} de ${run.last[key].total} tests.</p>`;
      $('[data-reset]', pane).addEventListener('click', () => { ed.set(Exam.starter(p)); });
      $('[data-run]', pane).addEventListener('click', async (ev) => {
        const b = ev.currentTarget; b.disabled = true; ed.clear();
        res.innerHTML = '<p class="muted">Corriendo tests…</p>';
        const r = await runChecks(ed.get(), p);
        b.disabled = false;
        if (!res.isConnected) return;
        const t = r.tests;
        const errLine = t.fatal ? t.fatal.line : (t.cases.find((c) => c.err && c.err.line) || {}).err?.line;
        if (errLine) ed.mark(errLine);
        const pv = perfVerdict(r.perf, p);
        res.innerHTML = (pv ? pv.html : '') + testsHTML(t, p);
        run.last[key] = { passed: t.cases ? t.cases.filter((c) => c.ok).length : 0, total: p.cases.length };
        Exam.save(); paintNav();
      });
    } else {
      const q = Exam.quiz(it);
      pane.innerHTML = `<h2>Pregunta</h2><div class="lead">${q.q}</div>${q.code ? `<pre class="codeblock">${esc(q.code)}</pre>` : ''}
        <div class="opts" role="radiogroup">${it.order.map((oi, k) => `<button class="opt${run.ans[key] === oi ? ' sel' : ''}" role="radio" aria-checked="${run.ans[key] === oi}" data-o="${oi}"><span class="n">${k + 1}</span><span>${q.opts[oi]}</span></button>`).join('')}</div>
        <p class="muted" style="margin-top:12px">Sabrás si acertaste al entregar.</p>`;
      $$('.opt', pane).forEach((o) => o.addEventListener('click', () => {
        run.ans[key] = Number(o.dataset.o); Exam.save();
        $$('.opt', pane).forEach((x) => { x.classList.toggle('sel', x === o); x.setAttribute('aria-checked', x === o); });
        paintNav();
      }));
    }
    pane.insertAdjacentHTML('beforeend', `<div class="tools" style="margin-top:22px">${run.cur > 0 ? '<button class="btn small ghost" data-nav="-1">Anterior</button>' : ''}${run.cur < run.items.length - 1 ? '<button class="btn small dark" data-nav="1">Siguiente</button>' : ''}</div>`);
    $$('[data-nav]', pane).forEach((b) => b.addEventListener('click', () => { run.cur += Number(b.dataset.nav); Exam.save(); paintNav(); paintItem(); window.scrollTo({ top: 0 }); }));
  };
  paintNav(); paintItem();
  $('[data-submit]').addEventListener('click', () => {
    const empty = run.items.filter((it) => (it.k === 'p' ? !run.code[Exam.key(it)] : !(Exam.key(it) in run.ans))).length;
    const pane = $('.epane');
    if ($('.confirm', pane)) return;
    pane.insertAdjacentHTML('afterbegin', `<div class="err-box confirm"><b>¿Entregar el examen?</b> Te quedan ${fmtClock(Exam.left())} min${empty ? ` y ${empty} sin contestar` : ''}. Ya no podrás cambiar nada.<div class="tools"><button class="btn small" data-yes>Entregar</button><button class="btn small ghost" data-no>Seguir</button></div></div>`);
    window.scrollTo({ top: 0 });
    $('[data-yes]', pane).addEventListener('click', () => submitExam(e, false));
    $('[data-no]', pane).addEventListener('click', () => $('.confirm', pane).remove());
  });
}

async function submitExam(e, timeUp) {
  const run = Exam.run;
  if (!run || run.done || run.grading) return;
  run.grading = true;
  clearInterval(Exam.tick);
  $('#app').innerHTML = `<section class="page"><div class="wrap"><h1>${timeUp ? 'Se acabó el tiempo' : 'Calificando…'}</h1><p class="lead">Corriendo los tests de tus problemas.</p><div class="pybar"></div></div></section>`;
  pyStatus($('.pybar'));
  const np = run.items.filter((x) => x.k === 'p').length, nq = run.items.length - np;
  const wp = 70 / np, wq = 30 / nq;
  const detail = [];
  let score = 0;
  for (const it of run.items) {
    const key = Exam.key(it);
    if (it.k === 'p') {
      const p = XP_BANK[it.id];
      const code = run.code[key] || Exam.starter(p);
      const blank = !run.code[key] || run.code[key].trim() === Exam.starter(p).trim();
      // Sin contestar vale 0, aunque el código vacío pase por casualidad algún test (p. ej. si la lista ya venía bien)
      const r = blank ? { tests: { ok: false, cases: [], fatal: { type: 'Sin contestar', msg: 'No escribiste código para este problema.', line: null } }, perf: null } : await runChecks(code, p);
      const t = r.tests;
      const passed = t.cases ? t.cases.filter((c) => c.ok).length : 0;
      const pv = perfVerdict(r.perf, p);
      const slow = pv && !pv.ok;
      const pts = wp * (passed / p.cases.length) * (slow ? 0.7 : 1);
      score += pts;
      let issues = [];
      if (run.code[key] && (!t.ok || slow)) {
        issues = await Py.run('diagnose', [code, p.fn, JSON.stringify(p.cases), p.cmp || 'eq', JSON.stringify(t)], 10000).catch(() => []);
        issues.forEach((x) => recordErr(x.id));
      }
      detail.push({ k: 'p', id: it.id, passed, total: p.cases.length, slow, pts, fatal: t.fatal ? `${t.fatal.type}: ${t.fatal.msg}` : '', code, issues });
    } else {
      const q = Exam.quiz(it);
      const ok = run.ans[key] === q.a;
      if (ok) score += wq;
      detail.push({ k: 'q', pool: it.pool, i: it.i, ans: run.ans[key], ok, pts: ok ? wq : 0 });
    }
  }
  score = Math.round(score);
  const passed = score >= 70;
  const prev = Store.p.exams[e.id] || { best: 0, n: 0, passed: false };
  const xp = score + (passed && !prev.passed ? 50 : 0);
  Store.p.exams[e.id] = { best: Math.max(prev.best, score), last: score, passed: prev.passed || passed, n: prev.n + 1, at: today() };
  Store.addXP(xp);
  run.done = true; run.grading = false;
  run.result = { score, passed, xp, detail, used: Math.min(Date.now() - run.start, run.minutes * 60000), firstPass: passed && !prev.passed };
  Exam.save();
  if (location.hash !== '#e-' + e.id) location.hash = '#e-' + e.id;
  else viewExamResult(e);
}

function viewExamResult(e) {
  const r = Exam.run.result;
  $('#app').innerHTML = `<section class="page"><div class="wrap" style="max-width:900px">
    <div class="done-card" style="margin:10px auto 26px">
      <div class="big" style="color:${r.passed ? 'var(--ok)' : 'var(--bad)'}">${r.score}</div>
      <h2>${r.passed ? 'Aprobado' : 'No aprobado todavía'} · ${esc(e.title)}</h2>
      <p class="muted">Usaste ${fmtClock(r.used)} de ${e.minutes}:00 · +${r.xp} XP${r.firstPass ? ' (incluye 50 de bono por aprobar)' : ''}</p>
    </div>
    <h2 style="font-size:24px">Revisión</h2>
    <div class="review">${r.detail.map((d, k) => {
      if (d.k === 'p') {
        const p = XP_BANK[d.id];
        return `<div class="rv ${d.passed === d.total && !d.slow ? 'ok' : 'no'}"><div class="rvh"><b>${esc(p.title)}</b><span>${d.pts.toFixed(1)} / ${(70 / r.detail.filter((x) => x.k === 'p').length).toFixed(1)} pts</span></div>
          <p>${d.passed} de ${d.total} tests${d.slow ? ' · pasó los tests pero fue lento (70%)' : ''}${d.fatal ? ' · ' + esc(d.fatal) : ''}</p>
          ${(d.issues || []).map(mistakeCard).join('')}
          <details><summary>Tu código y la solución de referencia</summary><h4>Tu código</h4><pre class="codeblock">${esc(d.code)}</pre><h4>Referencia · ${esc(p.cx.time)} tiempo, ${esc(p.cx.space)} memoria</h4><pre class="codeblock">${esc(p.sol)}</pre></details></div>`;
      }
      const q = EX.questions[d.pool][d.i];
      return `<div class="rv ${d.ok ? 'ok' : 'no'}"><div class="rvh"><b>Pregunta ${k + 1 - r.detail.filter((x, j) => x.k === 'p' && j < k).length}</b><span>${d.ok ? 'Correcta' : 'Incorrecta'}</span></div>
        <div>${q.q}</div>${q.code ? `<pre class="codeblock">${esc(q.code)}</pre>` : ''}
        <p>${d.ans === undefined ? 'Sin contestar.' : `Tu respuesta: ${q.opts[d.ans]}`}${d.ok ? '' : `<br>Correcta: ${q.opts[q.a]}`}</p><p class="muted">${q.why}</p></div>`;
    }).join('')}</div>
    <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><button class="btn" data-again>Presentar otra vez</button><a class="btn ghost" href="#examenes">Exámenes</a><a class="btn ghost" href="#ruta">Ruta</a></div>
  </div></section>`;
  $('[data-again]').addEventListener('click', () => { Exam.run = null; Exam.save(); viewExamIntro(e); });
}

function viewExamRoute(id) {
  const e = EX_BY_ID[id];
  if (!e) { location.hash = '#examenes'; return; }
  if (Exam.run && Exam.run.id === id) return viewExam(e);
  viewExamIntro(e);
}

function viewLocked() {
  const e = EX_BY_ID[Exam.run.id];
  $('#app').innerHTML = `<section class="page"><div class="wrap" style="max-width:760px">
    <h1>Tienes un examen en curso</h1>
    <p class="lead">Mientras dura el examen de <b>${esc(e.title)}</b> no puedes abrir lecciones, el laboratorio ni la chuleta. Te quedan ${fmtClock(Exam.left())}.</p>
    <a class="btn" href="#e-${e.id}">Volver al examen</a></div></section>`;
}

/* ═════════════════ Router ═════════════════ */
function render() {
  const h = location.hash.replace('#', '') || 'ruta';
  const route = h.startsWith('l-') || h === 'practica' || h === 'hoy' || h.startsWith('err-') ? 'ruta' : h.startsWith('r-') ? 'repaso' : h.startsWith('e-') ? 'examenes' : h;
  $$('.nav a').forEach((a) => a.setAttribute('aria-current', a.dataset.r === route ? 'page' : 'false'));
  paintStats();
  if (Exam.active() && Exam.left() <= 0 && !Exam.run.grading) { location.hash = '#e-' + Exam.run.id; submitExam(EX_BY_ID[Exam.run.id], true); return; }
  if (Exam.active() && h !== 'e-' + Exam.run.id) { player = null; return viewLocked(); }
  if (h.startsWith('e-')) { player = null; return viewExamRoute(h.slice(2)); }
  if (h === 'examenes') { player = null; return viewExams(); }
  if (h === 'hoy') return viewPlayer('hoy', 'Sesión de hoy', todaySegs, '#ruta');
  if (h === 'practica') return viewPlayer('practica', 'Práctica extra', () => [segPractice()], '#ruta');
  if (h.startsWith('err-')) { const id = h.slice(4); return MIS[id] ? viewPlayer(h, 'Practicar: ' + MIS[id].t, () => [segErrors(id, 2)], '#ruta') : (location.hash = '#ruta'); }
  if (h.startsWith('l-')) { const L = BY_ID[h.slice(2)]; return L ? viewPlayer(h, L.title, () => [segLesson(L)], '#ruta') : (location.hash = '#ruta'); }
  if (h.startsWith('r-')) { const L = BY_ID[h.slice(2)]; return L ? viewPlayer(h, 'Repaso', () => [segReview(L)], '#repaso') : (location.hash = '#repaso'); }
  player = null;
  if (h === 'lab') return viewLab();
  if (h === 'chuleta') return viewCheat();
  if (h === 'repaso') return viewReview();
  viewHome();
}

document.addEventListener('keydown', (e) => {
  if (!player || !player.c || e.target.closest('input,textarea,.CodeMirror,select')) return;
  if (player.c.keys) player.c.keys(e);
  if (e.key === 'Enter' && player.primary && !e.defaultPrevented && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); player.primary(); }
});
addEventListener('hashchange', render);

function boot(data) {
  Store.load();
  Exam.load();
  render();
  if (data && data.h === location.hash && player && typeof data.i === 'number' && data.i < player.steps.length) player.go(data.i);
  Store.connect();
  setTimeout(() => Py.start().catch(() => {}), 600);
}
const hot = window.claude && window.claude.hot;
hot && hot.snapshot && hot.snapshot(() => ({ h: location.hash, i: player ? player.i : 0 }));
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
}
