# Contenido y cómo agregar más

## Qué hay

| Archivo | Contenido |
|---|---|
| `content.js` | 8 unidades: sintaxis base, complejidad y 6 patrones (hash map, dos punteros, ventana deslizante, pila, búsqueda binaria, sumas prefijo). Lecciones con quizzes, trazas, huecos y ejercicios; 18 problemas. Chuleta. |
| `content-extra.js` | 6 problemas más (uno por patrón) y el banco de exámenes: 14 problemas que **no aparecen en ninguna lección**, 21 preguntas y 8 exámenes. |
| `content-learn.js` | Catálogo de 13 errores típicos con explicación y ejemplo, 24 ejercicios de depuración y los patrones para las rondas de reconocimiento. |
| `content-spec.js` | Enunciado detallado de los 42 problemas y ejercicios: qué recibes, qué regresas, ejemplo explicado paso a paso y casos a cuidar. |

## Agregar un problema a la ruta

En la unidad que corresponda (`content.js` o `content-extra.js`):

```js
P({
  id: 'mi-problema', lc: 123, title: 'Nombre', diff: 'Fácil', fn: 'nombreFuncion',
  statement: '<p>Qué pide, con tus palabras.</p>',
  examples: [{ i: 'nums = [1, 2]', o: '3' }],
  quiz: { q: '…', opts: ['correcta', 'otra', 'otra'], a: 0, why: '…' },
  sol: `def nombreFuncion(nums):\n    ...`,
  blanks: `… la misma solución con ⟦huecos|alternativas⟧ …`,
  call: 'nombreFuncion([1, 2])',          // la llamada que se traza
  notes: { 3: 'Nota que aparece en la línea 3' },
  hints: ['pista 1', 'pista 2', 'pista 3'],
  cases: [{ args: [[1, 2]], expect: 3 }, …],          // al menos 4
  perf: { gen: 'n = 10000\nargs = [...]\nexpect = ...', limit: 400 },  // opcional
  cx: { time: 'O(n)', space: 'O(1)' },
  insight: 'La idea que te llevas.',
})
```

Y su enunciado detallado en `content-spec.js` (`byId['mi-problema']`). Si el problema puede tener otro patrón razonable, agrégalo en `also` de `content-learn.js`.

## Reglas que verifica `npm run validate`

- La solución pasa todos sus casos, y el código inicial no.
- Los huecos rellenados con la primera alternativa son idénticos a la solución y la pasan.
- La traza corre sin error, cabe en 300 pasos y cada nota cae en una línea que sí se ejecuta.
- La prueba de velocidad sí distingue: la referencia queda bajo una cuarta parte del límite y una versión ingenua lo supera (si hay versión ingenua en `NAIVE`).
- El ejemplo explicado del enunciado da exactamente lo que dice el texto.
- Ningún id se repite y los exámenes tienen suficientes problemas y preguntas.

## Fuente de los problemas

Los problemas están inspirados en problemas públicos de LeetCode y se citan por su número. Los enunciados, ejemplos explicados, pistas, soluciones y tests están escritos para este proyecto, en español. LeetCode es marca de su dueño; Traza no está afiliado.
