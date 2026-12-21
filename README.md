# Traza

**Aprende algoritmos en Python viendo, prediciendo y trazando tu código paso a paso.** Una ruta de lecciones cortas al estilo de Mimo, pensada para quien se atora con los índices, los diccionarios y con saber por dónde empezar, no solo con "la respuesta".

![Inicio de Traza: sesión de hoy, meta diaria y ruta por unidades](docs/img/inicio.png)

---

## El problema

Las plataformas de práctica te dicen si tu código pasó o no. No te enseñan a **simular el código en tu cabeza**, y esa suele ser la habilidad que falta.

- Un grupo de trabajo internacional (ITiCSE 2004) evaluó a estudiantes de siete países en dos tareas: predecir qué hace un fragmento de código y completar código casi terminado. Muchos fallaron, lo que apunta a un dominio frágil de habilidades que son prerrequisito para resolver problemas ([Lister et al., 2004](https://doi.org/10.1145/1041624.1041673)).
- Traza nació de una sesión real con dos problemas "fáciles" de LeetCode (1961 y Two Sum). Los tres errores fueron de simulación, no de estrategia: reemplazar en vez de acumular (`string = w`), una condición que siempre era verdadera (`n + (target − n) == target`) y guardar con la llave equivocada (`vistos[num2] = i`). Cada uno se resolvió en cuanto se llenó a mano una tabla con el valor de cada variable vuelta por vuelta.

Traza convierte esa tabla en el centro del aprendizaje. El razonamiento detrás de cada decisión, con sus fuentes y límites, está en [docs/metodologia.md](docs/metodologia.md).

## Qué hace

**Un solo recorrido.** La *Sesión de hoy* arma lo que toca: calentamiento para reconocer patrones, un ejercicio sobre tu error más frecuente, los repasos del día y la siguiente lección. Al terminar puedes seguir sin salir de la pantalla.

**Cada problema va de más ayuda a menos:**

| Paso | Qué haces |
|---|---|
| ¿Qué patrón usarías? | 30 segundos para elegir el patrón y la complejidad, antes de pensar en código |
| Tu idea | Escribes (o dictas) en 2–3 frases cómo lo resolverías; el tutor la revisa sin darte código |
| Mírala correr y predice | La traza se detiene en 3 momentos y no avanza hasta que predices el valor de una variable |
| Trázala a mano | Llenas la tabla vuelta por vuelta con otra entrada; te marca dónde te separaste del código |
| Ordénala | Acomodas las líneas revueltas con su sangría; a veces sobra una pieza con un error típico |
| Complétala | Llenas huecos; si escribes algo distinto que funciona, también cuenta |
| Escríbela sin ayuda | Editor con tests reales, prueba de velocidad, pistas por niveles, tutor y traza de tu propio código |
| Lo que te llevas | Complejidad, la idea clave y los errores que se detectaron en esa lección |

![Visualizador: índices arriba, valores dentro, punteros abajo](docs/img/visualizador.png)

**Detector de errores.** Cuando tu código falla, Traza te dice qué **tipo** de error cometiste y en qué línea (13 tipos: índice vs valor, reemplazar en vez de acumular, llave equivocada, condición que siempre se cumple, `return` antes de tiempo, salirse por uno, ciclo infinito, búsqueda O(n) escondida en un ciclo, …). Se acumulan en un **mapa de errores** y se practican con ejercicios de "encuentra el error". Detalle en [docs/detector.md](docs/detector.md).

![El detector reconoce una llave de diccionario equivocada](docs/img/detector.png)

**Además:**
- **Exámenes sin ayuda**: 8 exámenes con tiempo, sin pistas, tutor, traza ni soluciones; el laboratorio y las lecciones se bloquean. Sus 14 problemas no aparecen en ninguna lección.
- **Repaso espaciado**: cada problema vuelve a los 1, 3, 7, 14, 30 y 60 días.
- **Enunciados detallados**: qué recibes, qué regresas, ejemplo explicado paso a paso y casos a cuidar.
- **Laboratorio** para trazar cualquier código y **chuleta** de Python con el costo de cada operación.
- Racha, XP, meta diaria configurable y navegación hacia atrás sin perder lo ganado.

## Cómo probarlo

### En vivo

**https://traza-murex-five.vercel.app**

Desplegado en Vercel como sitio estático (sin build; ver `vercel.json`). Cada push a `main` se publica solo. Fuera de Claude no aparecen el tutor ni el dictado, la revisión de tu idea pasa a autoevaluación y el progreso se guarda en `localStorage` de tu navegador. Todo lo demás (Python, trazas, tests, detector, exámenes) funciona igual.

### Local

Necesitas Python 3 y conexión a internet (Pyodide, CodeMirror y las fuentes se cargan de CDN).

```bash
git clone https://github.com/renecano/traza.git
cd traza
python3 -m http.server 8000
# abre http://localhost:8000
```

También puedes abrir `index.html` directo, pero así el navegador no permite workers: Python corre en la misma página y un ciclo infinito dentro de los tests puede congelar la pestaña (las trazas sí se detienen solas). Con el servidor local, Python corre en un worker aislado.

## Resultados medidos

| Qué se midió | Resultado | Contra qué |
|---|---|---|
| Prueba de velocidad de la app | Distingue en **32 de 32** problemas: la solución de referencia queda bajo ¼ del límite y la versión ingenua lo supera | Una versión ingenua de cada problema (doble ciclo, `in` sobre lista, `sum` repetido, `.remove` en ciclo…) |
| Velocidad | La versión ingenua fue entre **69 y 9,575 veces** más lenta (o pasó de 10 s); la referencia, entre 0.9 y 34.9 ms | Misma entrada grande, CPython 3.13 |
| Detector de errores | **24 de 24** errores sembrados reconocidos con su tipo correcto | 24 ejercicios de depuración, dos por tipo |
| Falsos positivos del detector | **0** sobre 42 soluciones correctas | Todas las soluciones de referencia, forzando el modo "falló" |
| Contenido | 42 soluciones, 27 ejercicios de huecos, 55 trazas, 71 preguntas y 42 enunciados explicados, todos verificados contra el motor | `tests/validate.py` |
| Recorrido completo | Pasa en Chromium: lección guiada completa, regresar pasos, comparar soluciones, depuración, práctica, examen, examen en blanco (vale 0), modo `file://`, celular en modo oscuro | `tests/e2e.py` |

Tabla completa por problema: [docs/resultados.md](docs/resultados.md). Se regenera con `npm run benchmark`.

**Lo que no está medido:** el efecto de Traza en el aprendizaje. No hay todavía un estudio con usuarios; las decisiones se apoyan en la literatura citada, no en datos propios.

## Mapa del repo

```
traza/
├── index.html              página: carga fuentes, CodeMirror y scripts
├── app.js                  interfaz: sesión por segmentos, pasos, visualizador, editor, exámenes, progreso
├── app.css                 estilos (tema claro y oscuro)
├── worker.js               Web Worker que carga Pyodide y el motor
├── engine.py               motor en Python: trazar, tests, velocidad, detector de errores
├── engine.js               engine.py empaquetado (generado: npm run build:engine)
├── content.js              unidades, lecciones, 18 problemas, chuleta
├── content-extra.js        6 problemas más + banco de exámenes
├── content-learn.js        catálogo de errores, ejercicios de depuración, patrones
├── content-spec.js         enunciados detallados de los 42 problemas
├── scripts/build_engine.py genera engine.js
├── tests/
│   ├── validate.py         valida todo el contenido contra el motor real
│   ├── dump.js             exporta el contenido a JSON para el validador
│   ├── e2e.py              recorrido completo en Chromium (Playwright)
│   └── benchmark.py        referencia vs. ingenua → docs/resultados.md
├── docs/                   metodología, arquitectura, detector, contenido, resultados
└── .github/workflows/ci.yml
```

## Contenido y fuentes

- **8 unidades, 37 lecciones**: sintaxis base (listas, diccionarios, sets, strings), complejidad, y los patrones hash map, dos punteros, ventana deslizante, pila, búsqueda binaria y sumas prefijo. **24 problemas** en la ruta y **14** solo de examen.
- Los problemas están inspirados en problemas públicos de [LeetCode](https://leetcode.com) y se citan por número. Enunciados, ejemplos explicados, pistas, soluciones y tests están escritos para este proyecto, en español. Traza no está afiliado a LeetCode.
- Cómo agregar problemas y qué verifica el validador: [docs/contenido.md](docs/contenido.md).

**Dependencias de terceros** (se cargan de CDN, no se incluyen en el repo):

| Dependencia | Uso | Licencia |
|---|---|---|
| [Pyodide](https://pyodide.org) 0.26.4 | Python en el navegador | MPL-2.0 |
| [CodeMirror](https://codemirror.net/5/) 5.65.16 | Editor de código | MIT |
| [Red Hat Display, Text y Mono](https://fonts.google.com/?query=red+hat) | Tipografía | SIL Open Font License 1.1 |

## IA responsable

El tutor solo existe cuando Traza corre dentro de Claude, a través de la capacidad de artifacts que permite a una página consultar a Claude.

- **Qué hace:** revisa tu idea antes de programar, explica qué pide un enunciado con otro ejemplo y da una pista sobre tu código.
- **Qué tiene prohibido** (en el propio prompt): dar la solución, escribir código que resuelva el problema, mencionar el algoritmo al explicar un enunciado. Respuestas cortas que terminan en una pregunta.
- **Dónde no aparece:** en los exámenes no hay tutor. Fuera de Claude los botones no aparecen y la revisión de tu idea pasa a autoevaluación contra una idea de referencia.
- **Qué datos se envían:** el enunciado, tu código, el resultado de tus tests y lo que escribas en la caja. Nada más. El progreso se guarda en la base privada del artifact (dentro de Claude) o en `localStorage` (fuera de Claude); no hay servidor propio ni analítica.
- **Lo que puede fallar:** el tutor puede equivocarse o dar una pista demasiado directa. La calificación nunca depende del tutor: depende de los tests.

## Límites

- **Solo Python.** No hay C++ (el lenguaje de ICPC) todavía.
- **Contenido limitado:** 24 problemas en la ruta y 14 de examen; no cubre árboles, grafos, heaps, recursión ni programación dinámica.
- **El detector es heurístico:** se validó con errores escritos para el proyecto, no con una muestra de errores reales de estudiantes. Puede no reconocer un error o, en casos raros, marcar un `in` sobre un parámetro que en realidad es un set.
- **Los límites de velocidad dependen de la máquina:** tienen margen (la referencia queda bajo ¼ del límite en CPython; Pyodide es unas 2–3 veces más lento), pero en un equipo muy lento una solución correcta podría marcarse como lenta.
- **Sin cuentas propias:** fuera de Claude el progreso vive en un solo navegador.
- **Requiere internet** para cargar Pyodide y CodeMirror.
- **El efecto en el aprendizaje no está medido** (ver Resultados).

## Siguiente paso

1. **Dominio propio** (por ejemplo, un subdominio de renecano.com) en lugar del de Vercel.
2. **Cuentas y sincronización** fuera de Claude, para no depender de un solo navegador.
3. **Tutor fuera de Claude** mediante una API propia, con las mismas reglas.
4. **Más contenido:** árboles, grafos, heaps, recursión y programación dinámica; ruta en C++ para ICPC.
5. **Medir:** recopilar intentos reales (con permiso) para evaluar el detector y el efecto de cada tipo de paso.

## Tests

```bash
npm install                                             # pyodide y codemirror, solo para pruebas
pip install -r requirements-dev.txt && python -m playwright install chromium

npm run validate     # todo el contenido contra el motor real
npm run e2e          # recorrido completo en Chromium (capturas en test-results/)
npm run benchmark    # regenera docs/resultados.md
```

La CI (`.github/workflows/ci.yml`) corre el validador, revisa que `engine.js` esté al día y ejecuta el recorrido completo en Chromium.

## Licencia y atribución

Código y contenido bajo licencia [MIT](LICENSE) © 2026 Rene Emiliano Cano Fuentes.

- Problemas inspirados en LeetCode, citados por número; textos propios.
- Metodología basada en Lister et al. (2004), Guo (2013), Roediger y Karpicke (2006), Cepeda et al. (2006), Rohrer y Taylor (2007) y Parsons y Haden (2006). Referencias completas en [docs/metodologia.md](docs/metodologia.md).
- Hecho con ayuda de Claude (Anthropic).
