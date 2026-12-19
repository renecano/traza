# Detector de errores

`engine.diagnose()` reconoce 13 tipos de error típicos de quien aprende. Combina tres fuentes de evidencia:

1. **Errores en tiempo de ejecución** de los tests (`KeyError`, `IndexError`, ciertos `TypeError`, `NameError`, ciclo infinito).
2. **Análisis estático (AST)** del código del estudiante.
3. **Comportamiento**: vuelve a correr los casos con un rastreador y cuenta, para cada `if` que contiene un `return`, cuántas veces se cumplió y cuántas no.

Solo corre cuando un intento **falla** o es **lento**; nunca sobre código que ya pasó.

| Id | Error | Cómo se detecta |
|---|---|---|
| `IDX_VAL` | Índice vs valor | `for x in lista` y luego `lista[x]`; `enumerate` con los nombres al revés (`for n, i in …`); `TypeError` de índices |
| `ACCUM` | Reemplazar en vez de acumular | Variable inicializada en `""`, `0` o `[]` antes del ciclo y reasignada **directamente** en el ciclo con algo que depende de la variable del ciclo pero no de ella misma |
| `KEY` | Llave de diccionario equivocada | `if K in d:` seguido de `d[K] = …` fuera del if (guardar con la misma llave que se busca); `KeyError` |
| `ALWAYS` | Condición que siempre se cumple | Un `if` con `return` se cumplió en ≥ 2 evaluaciones y nunca fue falso |
| `EARLY_RETURN` | `return` en la primera vuelta | `return` directo en el cuerpo del ciclo, o `if/else` donde ambas ramas regresan |
| `OFF_BY_ONE` | Salirse por uno | `IndexError`; `range(len(x) + 1)` |
| `NO_RETURN` | Falta el `return` | La función no tiene ningún `return` con valor (excepto en problemas "en el lugar") |
| `ASSIGN_CMP` | `=` en vez de `==` | `SyntaxError` con la sugerencia de Python, o línea `if/while/return` con un `=` suelto |
| `HIDDEN_ON` | Búsqueda O(n) dentro de un ciclo | `x in lista`, `.index()` o `.count()` sobre un parámetro o una lista dentro de un ciclo |
| `MUTATE_ITER` | Modificar la lista que recorres | `for x in L` o `for i in range(len(L))` con `L.remove/pop/insert/append/…` adentro |
| `SORT_NONE` | `x = lista.sort()` | Asignación o `return` del resultado de `.sort()` |
| `INF_LOOP` | Ciclo que no termina | El guardián de líneas de `run_tests` |
| `NAME` | Nombre no definido | `NameError`, `UnboundLocalError` |

Cuando hay varios hallazgos se ordenan por importancia y se muestran máximo 3. Si el código pasa los tests pero es lento, `HIDDEN_ON` va primero.

## Cómo se valida

`tests/validate.py` comprueba dos cosas sobre el detector:

- **Sensibilidad sobre errores sembrados:** cada uno de los 24 ejercicios de depuración (`content-learn.js`, dos por tipo) contiene un error de su tipo, y el detector debe reportar ese tipo. Resultado actual: **24 de 24**.
- **Falsos positivos sobre código correcto:** se corre el detector sobre las 42 soluciones de referencia y los ejercicios de código de las lecciones, forzando el modo "falló", y no debe reportar nada. Resultado actual: **0 falsos positivos**.

## Límites

- Son heurísticas: un error real puede no coincidir con ningún patrón, y el conjunto de prueba son errores escritos para el proyecto, no una muestra de errores reales de estudiantes.
- `ALWAYS` solo revisa `if` que contienen `return` y necesita al menos dos evaluaciones.
- `HIDDEN_ON` puede marcar un `in` sobre un parámetro que en realidad es un set.
- Siguiente paso: recopilar intentos reales (con permiso) y medir precisión y exhaustividad sobre ellos.
