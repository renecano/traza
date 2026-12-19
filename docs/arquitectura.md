# Arquitectura

Traza es una página estática: HTML, CSS y JavaScript sin paso de compilación. Python corre en el navegador con [Pyodide](https://pyodide.org) dentro de un Web Worker.

```
navegador
├── index.html            carga fuentes, CodeMirror y los scripts en orden
├── content*.js           datos: lecciones, problemas, exámenes, errores, enunciados
├── app.js                interfaz: recorrido por segmentos, pasos, visualizador, editor, exámenes
└── worker.js  ──────────► Pyodide 0.26.4 (CDN jsDelivr) + engine.py (empaquetado en engine.js)
                            trace() · run_tests() · run_perf() · race() · diagnose()
```

## Motor de Python (`engine.py`)

| Función | Qué hace |
|---|---|
| `trace(code, call)` | Ejecuta con `sys.settrace` y guarda, en cada línea, las variables de cada marco (serializadas para dibujar listas, diccionarios, sets y strings). Máximo 800 pasos. |
| `run_tests(code, fn, cases, cmp)` | Corre la función contra cada caso con una copia de los argumentos. Comparaciones: `eq`, `sorted`, `groups`, `float`, `inplace0` (la función modifica su primer argumento) y `prefixk` (regresa k y los primeros k elementos son la respuesta). Un guardián cuenta líneas ejecutadas: más de 200,000 con una entrada pequeña se reporta como ciclo infinito. |
| `run_perf(code, fn, gen, cmp)` | Mide el tiempo con una entrada grande definida en `gen` (o muchas llamadas pequeñas con `calls`, para búsqueda binaria). |
| `race(setup, a, b)` | Compara el tiempo de dos fragmentos (la lección de costos escondidos). |
| `diagnose(code, fn, cases, cmp, tests)` | Detector de errores típicos. Ver [detector.md](detector.md). |

`engine.js` se genera con `python3 scripts/build_engine.py`. La CI falla si no está al día.

## Aislamiento

- El código del estudiante corre en un **Web Worker**: si se cuelga, la página sigue respondiendo y el worker se reinicia (tiempo límite por operación).
- Si el navegador no permite workers (por ejemplo, al abrir `index.html` con `file://`), Python corre en la misma página. En ese modo un ciclo infinito en los tests lo detiene el guardián de líneas del motor.

## Recorrido por segmentos (`app.js`)

Una sesión es una lista de **segmentos** (calentamiento, tus errores, repaso, lección, práctica). Cada segmento tiene pasos; el reproductor los recorre como una sola fila, permite regresar a pasos anteriores sin volver a sumar XP y, al terminar un segmento, guarda su efecto (lección completada, nivel de repaso). Al final se pueden agregar más segmentos sin salir.

Tipos de paso: `info`, `statement`, `pattern`, `plan`, `trace` (con predicción), `handtrace`, `parsons`, `blanks`, `code`, `debug`, `quiz`, `bigo`, `race`, `summary`.

## Persistencia

| Dónde corre | Progreso | Borradores |
|---|---|---|
| Dentro de Claude (artifact) | Base de datos privada del artifact, por usuario (`data/users/<id>/progress`) | `data/users/<id>/drafts` |
| Fuera de Claude | `localStorage` del navegador | `localStorage` |

El examen en curso se guarda en `localStorage` para sobrevivir a una recarga.

## Capacidades que solo existen dentro de Claude

El tutor (revisar tu idea, explicar el enunciado, pedir una pista) y el dictado usan capacidades del entorno de artifacts de Claude (`sample`, `dictation`). Fuera de Claude esos botones no aparecen y la revisión de la idea pasa a autoevaluación contra una idea de referencia.
