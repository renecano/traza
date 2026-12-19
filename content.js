/* Contenido de Traza: unidades, lecciones, problemas y chuleta.
 * Marcadores en ejercicios de huecos: ⟦respuesta|alternativa⟧
 * Las notas de traza van por número de línea del código mostrado.
 */
(function () {
  const L = (o) => ({ kind: 'leccion', ...o });
  const P = (o) => ({ kind: 'problema', ...o });

  const units = [
    /* ───────────────────────── 1. SINTAXIS ───────────────────────── */
    {
      id: 'sintaxis', title: 'Sintaxis base', sub: 'Listas, diccionarios, sets y strings: índices y valores sin confusión',
      lessons: [
        L({
          id: 'listas-indices', title: 'Listas: índice vs valor', sub: 'La diferencia que lo cambia todo',
          steps: [
            { t: 'info', h: 'Cada valor vive en una posición', body: '<p>Una lista guarda <b>valores</b> en orden. La posición de cada valor es su <b>índice</b>, y empieza en <b>0</b>.</p><p>Con <code>nums[i]</code> le pides a la lista el <b>valor</b> que está en el <b>índice</b> <code>i</code>.</p>',
              code: `nums = [5, 8, 2]
# índice:   0  1  2

nums[0]     # 5  ← valor en el índice 0
nums[2]     # 2
nums[-1]    # 2  ← el último
len(nums)   # 3  ← cuántos valores hay` },
            { t: 'trace', h: 'Tres formas de recorrer una lista', body: 'Avanza paso a paso. Mira qué variable tiene el <b>índice</b> y cuál el <b>valor</b>.',
              code: `nums = [5, 8, 2]
for n in nums:
    print(n)
for i in range(len(nums)):
    print(i, nums[i])
for i, n in enumerate(nums):
    print(i, n)`,
              notes: { 2: '<code>n</code> toma cada <b>valor</b>: 5, luego 8, luego 2. Aquí no sabes la posición.', 4: '<code>range(len(nums))</code> da 0, 1, 2: <code>i</code> es el <b>índice</b>. Para el valor necesitas <code>nums[i]</code>.', 6: '<code>enumerate</code> te da los dos a la vez: primero el índice, luego el valor.' } },
            { t: 'quiz', q: '¿Qué vale <code>nums[2]</code>?', code: 'nums = [4, 9, 1, 7]', opts: ['1', '9', '2', '7'], a: 0, why: 'El índice 2 es la tercera posición (0, 1, 2), y ahí está el valor 1.' },
            { t: 'quiz', q: 'En <code>for x in nums:</code>, ¿qué es <code>x</code>?', opts: ['El índice de cada elemento', 'El valor de cada elemento', 'Una pareja (índice, valor)', 'La lista completa'], a: 1, why: 'Recorrer la lista directamente te da los valores. Si quieres el índice, usa <code>range(len(nums))</code> o <code>enumerate</code>.' },
            { t: 'quiz', q: '¿Qué imprime este código?', code: `for i, n in enumerate([4, 9]):
    print(i, n)`, opts: ['0 4, luego 1 9', '4 0, luego 9 1', '1 4, luego 2 9', '4 9'], a: 0, why: '<code>enumerate</code> regresa primero el índice (empezando en 0) y después el valor.' },
            { t: 'blanks', h: 'Completa: ¿en qué índice está el 7?', body: 'Necesitas el índice y el valor al mismo tiempo.',
              code: `nums = [4, 9, 1, 7]
for ⟦i⟧, ⟦n⟧ in ⟦enumerate⟧(nums):
    if n == 7:
        print("el 7 está en el índice", i)` },
            { t: 'code', h: 'Índice del máximo', body: '<p>Escribe <code>indice_del_maximo(nums)</code>: regresa el <b>índice</b> del valor más grande. Si el máximo se repite, regresa el primero.</p><p class="ex">[3, 9, 2, 9] → 1</p>',
              fn: 'indice_del_maximo', starter: `def indice_del_maximo(nums):
    # regresa un índice, no un valor
    pass`,
              cases: [{ args: [[3, 9, 2, 9]], expect: 1 }, { args: [[5]], expect: 0 }, { args: [[1, 2, 3]], expect: 2 }, { args: [[-4, -2, -7]], expect: 1 }, { args: [[7, 7, 7]], expect: 0 }],
              hints: ['Mientras recorres necesitas recordar <b>dónde</b> estaba el mejor valor visto hasta ahora.', 'Empieza con <code>mejor = 0</code> (el índice 0) y compara <code>nums[i]</code> contra <code>nums[mejor]</code>.', 'Usa <code>&gt;</code> y no <code>&gt;=</code> para quedarte con el primero cuando hay empate.'],
              sol: `def indice_del_maximo(nums):
    mejor = 0
    for i in range(1, len(nums)):
        if nums[i] > nums[mejor]:
            mejor = i
    return mejor` },
          ],
        }),
        L({
          id: 'listas-operaciones', title: 'Agregar, quitar y rebanar', sub: 'append, pop, slicing y ordenar',
          steps: [
            { t: 'info', h: 'Las operaciones que vas a usar diario', body: '<p>Casi todos los problemas usan estas pocas operaciones. Fíjate cuáles <b>modifican</b> la lista y cuáles <b>crean una nueva</b>.</p>',
              code: `a = []            # lista vacía
a.append(4)       # agrega al final → [4]
a.append(7)       # → [4, 7]
x = a.pop()       # quita el último: x = 7, a = [4]
a.insert(0, 1)    # mete 1 en el índice 0 → [1, 4]

b = [1, 2, 3, 4, 5]
b[1:3]            # [2, 3]   desde 1 hasta ANTES de 3
b[:2]             # [1, 2]
b[::-1]           # [5, 4, 3, 2, 1] al revés (nueva lista)
sorted(b)         # nueva lista ordenada
b.sort()          # ordena b misma, regresa None` },
            { t: 'trace', h: 'Mira cómo cambia la lista', body: 'Fíjate en qué líneas cambia <code>pila</code> y en cuáles se crea una lista nueva.',
              code: `pila = []
pila.append(3)
pila.append(5)
pila.append(9)
ultimo = pila.pop()
primeros = pila[0:1]
al_reves = pila[::-1]
print(pila, ultimo, primeros, al_reves)`,
              notes: { 5: '<code>pop()</code> hace dos cosas: quita el último elemento <b>y</b> te lo regresa.', 6: 'Una rebanada crea una lista <b>nueva</b>; <code>pila</code> no cambia.', 7: '<code>[::-1]</code> también es una lista nueva, al revés.' } },
            { t: 'quiz', q: '¿Qué da <code>a[1:3]</code>?', code: 'a = [1, 2, 3, 4, 5]', opts: ['[2, 3]', '[1, 2, 3]', '[2, 3, 4]', '[1, 2]'], a: 0, why: 'La rebanada empieza en el índice 1 e incluye todo hasta <b>antes</b> del 3: índices 1 y 2.' },
            { t: 'quiz', q: '¿Cómo queda <code>x</code>?', code: `x = [7]
x.append(8)
x.pop(0)`, opts: ['[8]', '[7]', '[7, 8]', '[]'], a: 0, why: 'Después del append, x = [7, 8]. <code>pop(0)</code> quita el elemento del <b>índice 0</b> (el 7).' },
            { t: 'quiz', q: '¿Cuál es la diferencia entre <code>sorted(a)</code> y <code>a.sort()</code>?', opts: ['sorted regresa una lista nueva; .sort() ordena la misma lista y regresa None', 'Son iguales', 'sorted ordena la misma lista; .sort() crea otra', '.sort() solo funciona con números'], a: 0, why: 'Error clásico: <code>a = a.sort()</code> deja <code>a</code> en <code>None</code>.' },
            { t: 'blanks', h: 'Completa: valores mayores que k', body: 'Regresa una lista nueva con los valores de <code>nums</code> mayores que <code>k</code>.',
              fn: 'mayores_que', cases: [{ args: [[1, 5, 2, 8], 3], expect: [5, 8] }, { args: [[], 0], expect: [] }, { args: [[4, 4], 4], expect: [] }],
              code: `def mayores_que(nums, k):
    resultado = ⟦[]|list()⟧
    for n in nums:
        if n ⟦>⟧ k:
            resultado.⟦append⟧(n)
    return ⟦resultado⟧` },
            { t: 'code', h: 'Pares primero', body: '<p>Escribe <code>pares_primero(nums)</code>: regresa una lista <b>nueva</b> con los números pares primero y luego los impares, cada grupo en su orden original.</p><p class="ex">[3, 2, 5, 8, 1] → [2, 8, 3, 5, 1]</p>',
              fn: 'pares_primero', starter: `def pares_primero(nums):
    pass`,
              cases: [{ args: [[3, 2, 5, 8, 1]], expect: [2, 8, 3, 5, 1] }, { args: [[]], expect: [] }, { args: [[1, 3]], expect: [1, 3] }, { args: [[4, 2]], expect: [4, 2] }, { args: [[0, -1, -2]], expect: [0, -2, -1] }],
              hints: ['Puedes usar dos listas: una para pares y otra para impares.', 'Un número es par si <code>n % 2 == 0</code>.', 'Al final las juntas con <code>+</code>: <code>pares + impares</code>.'],
              sol: `def pares_primero(nums):
    pares = []
    impares = []
    for n in nums:
        if n % 2 == 0:
            pares.append(n)
        else:
            impares.append(n)
    return pares + impares` },
          ],
        }),
        L({
          id: 'diccionarios', title: 'Diccionarios: llave → valor', sub: 'Crear, agregar, acceder y contar',
          steps: [
            { t: 'info', h: 'Una lista con índices que tú eliges', body: '<p>En una lista, el "nombre" de cada casilla es su posición (0, 1, 2…). En un diccionario, <b>tú eliges la llave</b>: un número, un texto, lo que sea.</p><p>Regla de oro: <code>in</code> y los corchetes trabajan con <b>llaves</b>, nunca con valores.</p>',
              code: `edades = {}               # diccionario vacío
edades["ana"] = 20        # agrega la llave "ana" con valor 20
edades["luis"] = 22
edades["ana"] = 21        # misma llave → se ACTUALIZA

edades["ana"]             # 21  (lee el valor de esa llave)
"luis" in edades          # True  (revisa LLAVES)
21 in edades              # False (21 es un valor, no una llave)
edades.get("pepe", 0)     # 0  (si no existe, regresa el default)
for nombre, edad in edades.items():
    print(nombre, edad)` },
            { t: 'trace', h: 'Contar con un diccionario', body: 'El patrón más común: la llave es la cosa y el valor es cuántas veces apareció.',
              code: `palabras = ["sol", "mar", "sol", "luz", "sol"]
cuenta = {}
for p in palabras:
    if p in cuenta:
        cuenta[p] += 1
    else:
        cuenta[p] = 1
print(cuenta)
print(cuenta["sol"])`,
              notes: { 4: '¿Ya existe la <b>llave</b> <code>p</code>?', 5: 'Sí existe: le sumamos 1 a su valor.', 7: 'No existía: la creamos con valor 1.', 9: 'Con la llave obtienes el valor: 3.' } },
            { t: 'quiz', q: '¿Qué regresa <code>3 in d</code>?', code: 'd = {"a": 3, "b": 5}', opts: ['False', 'True', 'Error', '3'], a: 0, why: '<code>in</code> revisa las <b>llaves</b> ("a" y "b"). El 3 es un valor.' },
            { t: 'quiz', q: '¿Cómo queda <code>d</code>?', code: `d = {}
d["x"] = 1
d["x"] = 4`, opts: ['{"x": 4}', '{"x": 1, "x": 4}', '{"x": 5}', '{"x": [1, 4]}'], a: 0, why: 'Las llaves no se repiten. Asignar a una llave que ya existe reemplaza su valor.' },
            { t: 'quiz', q: 'Como en Two Sum: ¿qué te da <code>vistos[7]</code>?', code: 'vistos = {2: 0, 7: 1}   # número → índice donde apareció', opts: ['1', '7', '0', 'True'], a: 0, why: 'La llave 7 guarda el valor 1, que aquí significa "el 7 estaba en el índice 1". La llave es el número y el valor es la posición.' },
            { t: 'blanks', h: 'Completa: contar letras con get', body: '<code>get(llave, 0)</code> te ahorra el if/else: si la llave no existe, regresa 0.',
              fn: 'contar', cases: [{ args: ['abca'], expect: { a: 2, b: 1, c: 1 } }, { args: [''], expect: {} }],
              code: `def contar(letras):
    cuenta = {}
    for c in letras:
        cuenta[⟦c⟧] = cuenta.⟦get⟧(c, ⟦0⟧) + 1
    return cuenta` },
            { t: 'code', h: 'Índices por valor', body: '<p>Escribe <code>indices_por_valor(nums)</code>: regresa un diccionario donde cada <b>llave</b> es un valor de <code>nums</code> y su <b>valor</b> es la lista de índices donde aparece.</p><p class="ex">[5, 3, 5] → {5: [0, 2], 3: [1]}</p>',
              fn: 'indices_por_valor', starter: `def indices_por_valor(nums):
    pass`,
              cases: [{ args: [[5, 3, 5]], expectPy: '{5: [0, 2], 3: [1]}' }, { args: [[]], expectPy: '{}' }, { args: [[1, 1, 1]], expectPy: '{1: [0, 1, 2]}' }, { args: [[4, 2, 4, 2, 9]], expectPy: '{4: [0, 2], 2: [1, 3], 9: [4]}' }],
              hints: ['Necesitas el índice y el valor mientras recorres: <code>enumerate</code>.', 'Si la llave <code>n</code> no existe todavía, créala con una lista vacía: <code>d[n] = []</code>.', 'Después agrega el índice a la lista de esa llave: <code>d[n].append(i)</code>.'],
              sol: `def indices_por_valor(nums):
    d = {}
    for i, n in enumerate(nums):
        if n not in d:
            d[n] = []
        d[n].append(i)
    return d` },
          ],
        }),
        L({
          id: 'sets', title: 'Sets: ¿ya lo vi?', sub: 'Pertenencia instantánea y sin repetidos',
          steps: [
            { t: 'info', h: 'Un set es un diccionario sin valores', body: '<p>Un <b>set</b> guarda elementos sin repetirlos y responde <code>x in s</code> al instante. Úsalo cuando solo te importa <b>si algo ya apareció</b>.</p>',
              code: `s = set()          # ojo: {} es un diccionario vacío, no un set
s.add(4)
s.add(4)           # no se repite → {4}
4 in s             # True, y es O(1)
s.remove(4)        # lo quita
len(set([1, 1, 2]))  # 2 valores distintos` },
            { t: 'trace', h: 'Quitar repetidos conservando el orden', body: 'El set responde "¿ya lo vi?" y la lista conserva el orden.',
              code: `nums = [4, 1, 4, 2, 1]
vistos = set()
unicos = []
for n in nums:
    if n not in vistos:
        vistos.add(n)
        unicos.append(n)
print(unicos)`,
              notes: { 5: '¿Ya vimos este valor? El set lo responde sin recorrer nada.', 6: 'Lo anotamos como visto.' } },
            { t: 'quiz', q: '¿Qué da <code>len(set([1, 1, 2, 3, 3]))</code>?', opts: ['3', '5', '2', 'Error'], a: 0, why: 'El set queda {1, 2, 3}: tres valores distintos.' },
            { t: 'quiz', q: '¿Cuándo conviene un set en lugar de un diccionario?', opts: ['Cuando solo necesitas saber si algo ya apareció', 'Cuando necesitas guardar el índice de cada valor', 'Cuando necesitas contar repeticiones', 'Cuando el orden importa'], a: 0, why: 'Si además necesitas un dato extra (índice, cantidad), usa diccionario.' },
            { t: 'code', h: 'En ambas listas', body: '<p>Escribe <code>en_ambas(a, b)</code>: regresa los valores que aparecen en las dos listas, sin repetir, en el orden en que aparecen en <code>a</code>.</p><p class="ex">a = [3, 1, 3, 2], b = [2, 3] → [3, 2]</p>',
              fn: 'en_ambas', starter: `def en_ambas(a, b):
    pass`,
              cases: [{ args: [[3, 1, 3, 2], [2, 3]], expect: [3, 2] }, { args: [[], [1]], expect: [] }, { args: [[1, 2], [3, 4]], expect: [] }, { args: [[5, 5, 5], [5]], expect: [5] }],
              perf: { gen: 'n = 20000\nargs = [list(range(n)), list(range(n))]\nexpect = list(range(n))', limit: 600 },
              hints: ['Convierte <code>b</code> en set para preguntar <code>x in b</code> en O(1).', 'Necesitas otro set para no agregar el mismo valor dos veces.', 'Recorre <code>a</code>: si está en b y no lo has agregado, agrégalo al resultado y márcalo.'],
              sol: `def en_ambas(a, b):
    en_b = set(b)
    ya = set()
    resultado = []
    for x in a:
        if x in en_b and x not in ya:
            resultado.append(x)
            ya.add(x)
    return resultado` },
          ],
        }),
        L({
          id: 'strings', title: 'Strings: casi como listas', sub: 'Indexar, recorrer, rebanar y armar texto',
          steps: [
            { t: 'info', h: 'Un string se indexa como una lista… pero no se puede modificar', body: '<p>Puedes leer <code>s[i]</code>, rebanar y recorrer igual que una lista. Lo que <b>no</b> puedes hacer es cambiar una letra en su lugar.</p>',
              code: `s = "python"
s[0]            # "p"
s[1:4]          # "yth"
s[::-1]         # "nohtyp"
len(s)          # 6
s[0] = "P"      # ERROR: los strings no se modifican

letras = []     # para armar texto: junta en una lista…
letras.append("a")
"".join(letras) # …y únela al final
"A".lower()     # "a"
"3".isalnum()   # True (letra o número)
s.startswith("th", 2)  # True: ¿s sigue con "th" desde el índice 2?` },
            { t: 'trace', h: 'Limpiar texto', body: 'Recorremos letra por letra y armamos el resultado en una lista.',
              code: `s = "Hola Mundo"
letras = []
for c in s:
    if c.isalpha():
        letras.append(c.lower())
limpio = "".join(letras)
print(limpio, limpio[::-1])`,
              notes: { 4: '<code>isalpha()</code> es True solo para letras: el espacio no pasa.', 6: '<code>join</code> pega todas las letras en un solo string.' } },
            { t: 'quiz', q: '¿Qué da <code>s[1:4]</code>?', code: 's = "python"', opts: ['"yth"', '"pyth"', '"ytho"', '"yt"'], a: 0, why: 'Índices 1, 2 y 3: y, t, h.' },
            { t: 'quiz', q: '¿Qué pasa con <code>s[0] = "z"</code>?', code: 's = "abc"', opts: ['TypeError: los strings no se pueden modificar', 's queda "zbc"', 's queda "z"', 'No pasa nada'], a: 0, why: 'Para "cambiar" un string tienes que crear uno nuevo, por ejemplo <code>"z" + s[1:]</code>.' },
          ],
        }),
        P({
          id: 'is-prefix', lc: 1961, title: '¿Es prefijo del arreglo?', diff: 'Fácil', fn: 'isPrefixString',
          statement: '<p>Dados un string <code>s</code> y una lista de strings <code>words</code>, regresa <code>True</code> si <code>s</code> se puede formar concatenando las <b>primeras</b> <code>k</code> palabras de <code>words</code> (con k ≥ 1). Si no, regresa <code>False</code>.</p>',
          examples: [{ i: 's = "iloveleetcode", words = ["i","love","leetcode","apples"]', o: 'True', w: '"i" + "love" + "leetcode" = s' }, { i: 's = "iloveleetcode", words = ["apples","i","love","leetcode"]', o: 'False' }],
          quiz: { q: '¿Qué debe regresar con <code>s = "iloveleet"</code> y <code>words = ["i", "love", "leetcode"]</code>?', opts: ['False', 'True'], a: 0, why: 'Después de "i" + "love" llevas "ilove"; al pegar "leetcode" te pasas de largo. s tiene que coincidir exacto con el final de una palabra.' },
          sol: `def isPrefixString(s, words):
    i = 0
    for w in words:
        if not s.startswith(w, i):
            return False
        i += len(w)
        if i == len(s):
            return True
    return False`,
          blanks: `def isPrefixString(s, words):
    i = 0
    for w in words:
        if not s.⟦startswith⟧(w, ⟦i⟧):
            return False
        i += ⟦len(w)⟧
        if i == ⟦len(s)⟧:
            return True
    return False`,
          call: 'isPrefixString("iloveleetcode", ["i", "love", "leetcode", "apples"])',
          notes: { 2: '<code>i</code> marca hasta dónde ya "cubrimos" <code>s</code>.', 4: '¿<code>s</code> continúa con la palabra <code>w</code> a partir de la posición <code>i</code>?', 6: 'Coincidió: avanzamos <code>i</code> el largo de la palabra.', 7: 'Si <code>i</code> llegó justo al final de <code>s</code>, lo formamos exacto.' },
          hints: ['Recorre las palabras en orden. Después de pegar cada una, ¿qué podrías comparar contra <code>s</code>?', 'Puedes evitar armar strings: lleva un índice <code>i</code> de cuánto de <code>s</code> ya cubriste.', '<code>s.startswith(w, i)</code> revisa si <code>s</code> sigue con <code>w</code> desde el índice <code>i</code>. Si <code>i</code> llega a <code>len(s)</code>, terminaste.'],
          cases: [{ args: ['iloveleetcode', ['i', 'love', 'leetcode', 'apples']], expect: true }, { args: ['iloveleetcode', ['apples', 'i', 'love', 'leetcode']], expect: false }, { args: ['a', ['aa', 'b']], expect: false }, { args: ['ab', ['a', 'b', 'c']], expect: true }, { args: ['abc', ['a', 'b']], expect: false }, { args: ['iloveleet', ['i', 'love', 'leetcode']], expect: false }, { args: ['a', ['a']], expect: true }],
          cx: { time: 'O(n)', space: 'O(1)', n: 'n = largo de s' },
          insight: 'Si armas algo (como un string) solo para compararlo, casi siempre puedes compararlo pieza por pieza con un índice, sin construirlo.',
        }),
      ],
    },

    /* ───────────────────────── 2. COMPLEJIDAD ───────────────────────── */
    {
      id: 'complejidad', title: 'Complejidad', sub: 'Por qué una solución pasa y otra truena con el mismo resultado',
      lessons: [
        L({
          id: 'big-o', title: '¿Qué tan rápido crece?', sub: 'O(1), O(log n), O(n), O(n log n), O(n²)',
          steps: [
            { t: 'info', h: 'Cuenta pasos, no segundos', body: '<p>La notación O dice cómo <b>crece</b> el número de pasos cuando la entrada crece. No importa la compu: importa la forma.</p><ul><li><b>O(1)</b>: siempre los mismos pasos (leer <code>nums[0]</code>).</li><li><b>O(log n)</b>: partes el problema a la mitad cada vez (búsqueda binaria).</li><li><b>O(n)</b>: un recorrido.</li><li><b>O(n log n)</b>: ordenar.</li><li><b>O(n²)</b>: un ciclo dentro de otro sobre lo mismo.</li></ul>' },
            { t: 'bigo', h: 'Mueve n y compara', body: 'Si cada paso tardara 1 microsegundo, así crecería el tiempo. Lleva n a 100,000, que es el tamaño típico en LeetCode.' },
            { t: 'quiz', q: '¿Qué complejidad tiene?', code: `total = 0
for x in nums:
    total += x`, opts: ['O(n)', 'O(1)', 'O(n²)', 'O(log n)'], a: 0, why: 'Un solo recorrido: un paso por elemento.' },
            { t: 'quiz', q: '¿Qué complejidad tiene?', code: `for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        if nums[i] + nums[j] == target:
            return [i, j]`, opts: ['O(n²)', 'O(n)', 'O(2n)', 'O(n log n)'], a: 0, why: 'Para cada i recorres casi toda la lista otra vez: unas n²/2 parejas, que sigue siendo O(n²).' },
            { t: 'quiz', q: '¿Qué complejidad tiene?', code: `while n > 1:
    n = n // 2`, opts: ['O(log n)', 'O(n)', 'O(1)', 'O(n²)'], a: 0, why: 'Cada vuelta divide n entre 2. Para 1,000,000 son solo unas 20 vueltas.' },
            { t: 'quiz', q: '¿Qué complejidad tiene?', code: `nums.sort()
for x in nums:
    print(x)`, opts: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], a: 0, why: 'Ordenar cuesta O(n log n) y el recorrido O(n). Se queda el término más grande.' },
            { t: 'info', h: 'Cuánto aguanta cada una', body: '<p>Python hace más o menos <b>10 millones</b> de operaciones simples por segundo. Con eso puedes leer las restricciones del problema:</p><ul><li><b>n ≤ 1,000</b>: O(n²) pasa.</li><li><b>n ≤ 100,000</b>: necesitas O(n) u O(n log n).</li><li><b>n ≤ 10⁹</b>: solo O(log n) u O(1).</li></ul><p>Antes de programar, mira la n máxima del problema: te dice qué solución buscar.</p>' },
          ],
        }),
        L({
          id: 'costos-ocultos', title: 'Costos escondidos en Python', sub: 'Una línea puede esconder un ciclo',
          steps: [
            { t: 'info', h: 'No todas las líneas cuestan 1', body: '<p>Algunas operaciones parecen de un paso, pero por dentro recorren toda la lista.</p>',
              table: [['Operación', 'Costo'], ['lista[i], append, pop()', 'O(1)'], ['x in lista, lista.index(x)', 'O(n)'], ['lista.pop(0), insert(0, x)', 'O(n)'], ['x in set, x in dict, dict[k]', 'O(1)'], ['lista[a:b]', 'O(b − a)'], ['sorted(lista), lista.sort()', 'O(n log n)'], ['len(lista)', 'O(1)']] },
            { t: 'race', h: 'Carrera: buscar en lista vs en set', body: 'Hacemos 2,000 búsquedas sobre 20,000 números. Mismo resultado, distinta estructura.',
              setup: 'n = 20000\nlista = list(range(n))\nconjunto = set(lista)\nbuscar = list(range(n - 2000, n))', a: 'for x in buscar:\n    x in lista', b: 'for x in buscar:\n    x in conjunto', la: 'x in lista', lb: 'x in conjunto' },
            { t: 'quiz', q: 'Tu Two Sum de antes: ¿qué complejidad tiene?', code: `for i, n in enumerate(nums):
    num2 = target - n
    if num2 in nums:
        j = nums.index(num2)
        if j != i:
            return [i, j]`, opts: ['O(n²)', 'O(n)', 'O(1)', 'O(n log n)'], a: 0, why: '<code>in</code> e <code>index</code> recorren la lista, y están dentro de un ciclo de n vueltas. Por eso el diccionario lo baja a O(n).' },
            { t: 'quiz', q: 'Haces <code>cola.pop(0)</code> dentro de un ciclo de n vueltas. ¿Qué pasa?', opts: ['Es O(n²): cada pop(0) mueve todos los elementos un lugar a la izquierda', 'Es O(n): pop siempre es O(1)', 'Es O(log n)', 'Da error'], a: 0, why: 'Para sacar del inicio en O(1) usa <code>collections.deque</code> y <code>popleft()</code>.' },
          ],
        }),
      ],
    },

    /* ───────────────────────── 3. HASH MAP ───────────────────────── */
    {
      id: 'hashmap', title: 'Patrón: hash map y set', sub: 'Cambia memoria por velocidad: recuerda lo que ya viste',
      lessons: [
        L({
          id: 'patron-hashmap', title: 'El patrón hash map', sub: 'Cuándo usarlo y su plantilla',
          steps: [
            { t: 'info', h: 'Señales de que lo necesitas', body: '<ul><li>"¿Ya apareció…?", "¿hay duplicados?"</li><li>"Cuenta cuántas veces…", "frecuencia"</li><li>"Encuentra la pareja que suma…"</li><li>"Agrupa los que tienen algo en común"</li></ul><p>La idea: recorres <b>una sola vez</b> y guardas en un dict o set lo que ya viste. Así cada pregunta cuesta O(1) en vez de O(n).</p>',
              code: `vistos = {}                 # o set()
for i, x in enumerate(nums):
    # 1. PREGUNTA: ¿ya vi lo que necesito?
    if algo in vistos:
        ...
    # 2. ANOTA: guarda x para los que vienen después
    vistos[x] = i` },
            { t: 'trace', h: 'Ejemplo: el más frecuente', body: 'Primero contamos con un diccionario y luego buscamos la llave con el valor más grande.',
              code: `def mas_frecuente(nums):
    cuenta = {}
    for n in nums:
        cuenta[n] = cuenta.get(n, 0) + 1
    mejor = nums[0]
    for valor, veces in cuenta.items():
        if veces > cuenta[mejor]:
            mejor = valor
    return mejor`, call: 'mas_frecuente([3, 1, 3, 2, 1, 3])',
              notes: { 4: 'La llave es el número y el valor es cuántas veces va.', 6: '<code>items()</code> te da cada pareja (llave, valor).', 7: 'Comparamos cantidades: <code>cuenta[mejor]</code> es cuántas veces apareció el mejor hasta ahora.' } },
            { t: 'quiz', q: '"Dada una lista, di si existen dos números cuya diferencia sea exactamente k." ¿Qué patrón usas?', opts: ['Hash map/set: para cada x, pregunto si x − k o x + k ya apareció', 'Dos ciclos anidados siempre', 'Ordenar y regresar el primero', 'Una pila'], a: 0, why: 'Es el mismo truco de Two Sum: calculas exactamente qué número te falta y lo buscas en O(1).' },
          ],
        }),
        P({
          id: 'contains-duplicate', lc: 217, title: 'Contains Duplicate', diff: 'Fácil', fn: 'containsDuplicate',
          statement: '<p>Dada una lista de enteros <code>nums</code>, regresa <code>True</code> si algún valor aparece <b>al menos dos veces</b>, y <code>False</code> si todos son distintos.</p>',
          examples: [{ i: 'nums = [1, 2, 3, 1]', o: 'True' }, { i: 'nums = [1, 2, 3, 4]', o: 'False' }],
          quiz: { q: 'Comparar cada pareja es O(n²). ¿Qué estructura responde "¿ya vi este número?" en O(1)?', opts: ['Un set', 'Una lista', 'Un string', 'Una tupla'], a: 0, why: 'Con un set, <code>n in vistos</code> no recorre nada.' },
          sol: `def containsDuplicate(nums):
    vistos = set()
    for n in nums:
        if n in vistos:
            return True
        vistos.add(n)
    return False`,
          blanks: `def containsDuplicate(nums):
    vistos = ⟦set()⟧
    for n in nums:
        if n ⟦in⟧ vistos:
            return ⟦True⟧
        vistos.⟦add⟧(n)
    return False`,
          call: 'containsDuplicate([1, 2, 3, 1])',
          notes: { 4: 'Primero preguntamos: ¿ya habíamos visto este número?', 6: 'No lo habíamos visto: lo anotamos.' },
          hints: ['¿Cómo sabrías, al llegar a un número, si ya apareció antes, sin volver a recorrer?', 'Guarda en un <code>set</code> los números que ya viste.', 'Para cada <code>n</code>: si ya está en el set, hay duplicado; si no, agrégalo.'],
          cases: [{ args: [[1, 2, 3, 1]], expect: true }, { args: [[1, 2, 3, 4]], expect: false }, { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expect: true }, { args: [[5]], expect: false }, { args: [[-1, -1]], expect: true }, { args: [[0, 1, -1, 2]], expect: false }],
          perf: { gen: 'n = 20000\nargs = [list(range(n))]\nexpect = False', limit: 400 },
          cx: { time: 'O(n)', space: 'O(n)' },
          insight: 'También funciona <code>len(set(nums)) != len(nums)</code>. La versión con ciclo tiene una ventaja: se detiene en cuanto encuentra el primer duplicado.',
        }),
        P({
          id: 'valid-anagram', lc: 242, title: 'Valid Anagram', diff: 'Fácil', fn: 'isAnagram',
          statement: '<p>Dados dos strings <code>s</code> y <code>t</code>, regresa <code>True</code> si <code>t</code> es un anagrama de <code>s</code>: usa exactamente las mismas letras, el mismo número de veces.</p>',
          examples: [{ i: 's = "anagram", t = "nagaram"', o: 'True' }, { i: 's = "rat", t = "car"', o: 'False' }],
          quiz: { q: 'Dos palabras son anagramas si…', opts: ['tienen las mismas letras con las mismas cantidades', 'tienen la misma longitud', 'empiezan con la misma letra', 'tienen las mismas letras, sin importar cuántas'], a: 0, why: '"aab" y "abb" tienen las mismas letras pero no las mismas cantidades. Por eso hay que contar.' },
          sol: `def isAnagram(s, t):
    if len(s) != len(t):
        return False
    cuenta = {}
    for c in s:
        cuenta[c] = cuenta.get(c, 0) + 1
    for c in t:
        if cuenta.get(c, 0) == 0:
            return False
        cuenta[c] -= 1
    return True`,
          blanks: `def isAnagram(s, t):
    if len(s) ⟦!=⟧ len(t):
        return False
    cuenta = {}
    for c in s:
        cuenta[c] = cuenta.⟦get⟧(c, 0) + 1
    for c in t:
        if cuenta.get(c, 0) ⟦== 0⟧:
            return False
        cuenta[c] ⟦-=⟧ 1
    return True`,
          call: 'isAnagram("roma", "amor")',
          notes: { 2: 'Si miden distinto, imposible.', 6: 'Sumamos cada letra de <code>s</code>.', 8: '¿Esta letra de <code>t</code> ya se acabó (o nunca estuvo)?', 10: 'Gastamos una de esa letra.' },
          hints: ['Necesitas comparar cuántas veces aparece cada letra en los dos strings.', 'Cuenta las letras de <code>s</code> en un diccionario.', 'Recorre <code>t</code> restando. Si alguna letra llega a menos de 0 (o no existe), no es anagrama. Revisa antes que midan lo mismo.'],
          cases: [{ args: ['anagram', 'nagaram'], expect: true }, { args: ['rat', 'car'], expect: false }, { args: ['a', 'ab'], expect: false }, { args: ['aacc', 'ccac'], expect: false }, { args: ['listen', 'silent'], expect: true }, { args: ['ab', 'ba'], expect: true }],
          perf: { gen: 'n = 50000\nargs = ["a" * n + "b" * n, "b" * n + "a" * n]\nexpect = True', limit: 1500 },
          cx: { time: 'O(n)', space: 'O(k)', n: 'k = letras distintas' },
          insight: '<code>sorted(s) == sorted(t)</code> también funciona en O(n log n). Contar con un diccionario es O(n) y es la base de muchos problemas de "mismas cantidades".',
        }),
        P({
          id: 'two-sum', lc: 1, title: 'Two Sum', diff: 'Fácil', fn: 'twoSum',
          statement: '<p>Dados una lista <code>nums</code> y un entero <code>target</code>, regresa los <b>índices</b> de los dos números que suman <code>target</code>. Siempre hay exactamente una respuesta y no puedes usar el mismo elemento dos veces. El orden de la respuesta no importa.</p>',
          examples: [{ i: 'nums = [2, 7, 11, 15], target = 9', o: '[0, 1]', w: 'nums[0] + nums[1] = 9' }, { i: 'nums = [3, 2, 4], target = 6', o: '[1, 2]' }],
          quiz: { q: 'Estás parado en <code>nums[i] = 7</code> y <code>target = 9</code>. ¿Qué número buscas?', opts: ['2, o sea target − 7', '9', '16, o sea target + 7', 'Cualquiera menor que 9'], a: 0, why: 'No buscas "una pareja cualquiera": buscas exactamente <code>target − n</code>. Eso convierte el problema en una búsqueda.' },
          sol: `def twoSum(nums, target):
    vistos = {}
    for i, n in enumerate(nums):
        num2 = target - n
        if num2 in vistos:
            return [vistos[num2], i]
        vistos[n] = i`,
          blanks: `def twoSum(nums, target):
    vistos = {}
    for i, n in enumerate(nums):
        num2 = target ⟦-⟧ n
        if ⟦num2⟧ in vistos:
            return [⟦vistos[num2]⟧, ⟦i⟧]
        vistos[⟦n⟧] = ⟦i⟧`,
          call: 'twoSum([3, 2, 4], 6)',
          notes: { 2: '<code>vistos</code> guardará: número → índice donde apareció.', 4: 'Calculamos exactamente qué número le falta a <code>n</code>.', 5: 'Primero PREGUNTAMOS. Así nunca te encuentras a ti mismo.', 6: '<code>vistos[num2]</code> es el índice del compañero; <code>i</code> es el tuyo.', 7: 'Después ANOTAMOS: el número n apareció en la posición i.' },
          hints: ['Si estás en <code>nums[i]</code>, ¿qué número exacto necesitas? Escríbelo con <code>target</code> y <code>n</code>.', 'Buscar ese número en la lista cuesta O(n). Guarda los que ya viste en un diccionario: llave = número, valor = índice.', 'En cada vuelta: primero pregunta si <code>target − n</code> está en el diccionario; después anota <code>vistos[n] = i</code>.'],
          cases: [{ args: [[2, 7, 11, 15], 9], expect: [0, 1] }, { args: [[3, 2, 4], 6], expect: [1, 2] }, { args: [[3, 3], 6], expect: [0, 1] }, { args: [[-1, -2, -3, -4, -5], -8], expect: [2, 4] }, { args: [[0, 4, 3, 0], 0], expect: [0, 3] }, { args: [[1, 5, 9, 13], 22], expect: [2, 3] }],
          cmp: 'sorted',
          perf: { gen: 'n = 10000\nargs = [list(range(n)), 2 * n - 3]\nexpect = [n - 2, n - 1]', limit: 400 },
          cx: { time: 'O(n)', space: 'O(n)' },
          insight: 'Pregunta "¿qué número exacto me falta?" y guarda lo que ya viste. Preguntar antes de anotar resuelve solo lo de no usar el mismo elemento.',
        }),
        P({
          id: 'group-anagrams', lc: 49, title: 'Group Anagrams', diff: 'Media', fn: 'groupAnagrams',
          statement: '<p>Dada una lista de strings <code>strs</code>, agrupa los anagramas. Regresa una lista de grupos en cualquier orden.</p>',
          examples: [{ i: 'strs = ["eat","tea","tan","ate","nat","bat"]', o: '[["bat"], ["nat","tan"], ["ate","eat","tea"]]' }],
          quiz: { q: '¿Qué llave hace que "eat", "tea" y "ate" caigan en el mismo grupo?', opts: ['La palabra con sus letras ordenadas: "aet"', 'La primera letra', 'La longitud', 'La palabra al revés'], a: 0, why: 'Todos los anagramas ordenados dan el mismo string. Esa es la llave del diccionario.' },
          sol: `def groupAnagrams(strs):
    grupos = {}
    for p in strs:
        llave = "".join(sorted(p))
        if llave not in grupos:
            grupos[llave] = []
        grupos[llave].append(p)
    return list(grupos.values())`,
          blanks: `def groupAnagrams(strs):
    grupos = {}
    for p in strs:
        llave = "".join(⟦sorted(p)⟧)
        if llave ⟦not in⟧ grupos:
            grupos[llave] = ⟦[]⟧
        grupos[⟦llave⟧].append(⟦p⟧)
    return list(grupos.⟦values()⟧)`,
          call: 'groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])',
          notes: { 4: '<code>sorted(p)</code> da una lista de letras; <code>join</code> la vuelve string para usarla de llave.', 5: '¿Es la primera palabra de este grupo?', 7: 'La agregamos a la lista de su grupo.', 8: 'Los valores del diccionario son justo los grupos.' },
          hints: ['Dos palabras van en el mismo grupo si tienen las mismas letras. ¿Qué "firma" comparten?', 'Ordenar las letras da la misma firma para todos los anagramas: úsala como llave de un diccionario.', 'El valor de cada llave es una lista de palabras. Al final regresa <code>list(grupos.values())</code>.'],
          cases: [{ args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expect: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] }, { args: [['']], expect: [['']] }, { args: [['a']], expect: [['a']] }, { args: [['ab', 'ba', 'abc']], expect: [['ab', 'ba'], ['abc']] }],
          cmp: 'groups',
          perf: { gen: 'from itertools import combinations\nbase = ["".join(c) for c in combinations("abcdefghijklmnop", 5)]\nargs = [base + [w[::-1] for w in base]]\nexpect = [[w, w[::-1]] for w in base]\nn = len(args[0])', limit: 1500 },
          cx: { time: 'O(n · k log k)', space: 'O(n · k)', n: 'k = largo de cada palabra' },
          insight: 'Cuando hay que agrupar, busca una llave que sea igual para todos los del grupo. El diccionario hace el resto.',
        }),
      ],
    },

    /* ───────────────────────── 4. DOS PUNTEROS ───────────────────────── */
    {
      id: 'punteros', title: 'Patrón: dos punteros', sub: 'Dos índices que se acercan o se persiguen',
      lessons: [
        L({
          id: 'patron-punteros', title: 'El patrón dos punteros', sub: 'Uno en cada extremo, o uno que lee y otro que escribe',
          steps: [
            { t: 'info', h: 'Señales de que lo necesitas', body: '<ul><li>La lista está <b>ordenada</b> y buscas una pareja.</li><li>Comparas el inicio con el final (palíndromos).</li><li>Debes reacomodar "en el lugar", sin crear otra lista.</li></ul><p>Dos índices que se mueven reemplazan al ciclo anidado: O(n) en lugar de O(n²), y O(1) de memoria.</p>',
              code: `izq, der = 0, len(nums) - 1
while izq < der:
    # mira nums[izq] y nums[der]
    # decide cuál mover:
    izq += 1      # o
    der -= 1` },
            { t: 'trace', h: 'Ejemplo: invertir en el lugar', body: 'Observa las flechas <b>izq</b> y <b>der</b> debajo de la lista.',
              code: `def invertir(nums):
    izq, der = 0, len(nums) - 1
    while izq < der:
        nums[izq], nums[der] = nums[der], nums[izq]
        izq += 1
        der -= 1
    return nums`, call: 'invertir([1, 2, 3, 4, 5])',
              notes: { 2: 'Un puntero en cada extremo.', 3: 'Paramos cuando se cruzan: ya no queda nada por intercambiar.', 4: 'Python intercambia dos valores en una línea.' } },
            { t: 'quiz', q: '¿Por qué el ciclo es <code>while izq &lt; der</code> y no <code>&lt;=</code>?', opts: ['Cuando izq == der es el mismo elemento: no hay nada que comparar o intercambiar', 'Porque &lt;= da error', 'Da igual', 'Para recorrer la lista dos veces'], a: 0, why: 'En el centro de una lista impar, izq y der apuntan al mismo valor.' },
          ],
        }),
        P({
          id: 'valid-palindrome', lc: 125, title: 'Valid Palindrome', diff: 'Fácil', fn: 'isPalindrome',
          statement: '<p>Una frase es palíndromo si, después de pasar todo a minúsculas y quitar lo que no sea letra o número, se lee igual al derecho y al revés. Dado <code>s</code>, regresa <code>True</code> si es palíndromo.</p>',
          examples: [{ i: 's = "A man, a plan, a canal: Panama"', o: 'True', w: '"amanaplanacanalpanama"' }, { i: 's = "race a car"', o: 'False' }],
          quiz: { q: 'Con dos punteros, ¿dónde empiezan?', opts: ['Uno al inicio y otro al final', 'Los dos al inicio', 'Los dos en el centro', 'Uno en el centro y otro al final'], a: 0, why: 'Comparas la primera letra con la última y te vas acercando.' },
          sol: `def isPalindrome(s):
    izq, der = 0, len(s) - 1
    while izq < der:
        if not s[izq].isalnum():
            izq += 1
        elif not s[der].isalnum():
            der -= 1
        else:
            if s[izq].lower() != s[der].lower():
                return False
            izq += 1
            der -= 1
    return True`,
          blanks: `def isPalindrome(s):
    izq, der = 0, ⟦len(s) - 1⟧
    while izq ⟦<⟧ der:
        if not s[izq].isalnum():
            izq ⟦+=⟧ 1
        elif not s[der].isalnum():
            der ⟦-=⟧ 1
        else:
            if s[izq].lower() ⟦!=⟧ s[der].lower():
                return False
            izq += 1
            der -= 1
    return True`,
          call: 'isPalindrome("Ana, ana")',
          notes: { 4: 'Si lo de la izquierda no es letra ni número, lo saltamos.', 6: 'Lo mismo del lado derecho.', 9: 'Comparamos sin importar mayúsculas.' },
          hints: ['Podrías limpiar el string y compararlo con su reverso, pero eso usa memoria extra. ¿Puedes comparar sin crear otro string?', 'Pon <code>izq</code> al inicio y <code>der</code> al final. Salta los caracteres que no sean <code>isalnum()</code>.', 'Si <code>s[izq].lower() != s[der].lower()</code>, no es palíndromo. Si sí coinciden, acerca los dos punteros.'],
          cases: [{ args: ['A man, a plan, a canal: Panama'], expect: true }, { args: ['race a car'], expect: false }, { args: [' '], expect: true }, { args: ['Anita lava la tina'], expect: true }, { args: ['0P'], expect: false }, { args: ['ab_a'], expect: true }, { args: ['.,'], expect: true }],
          cx: { time: 'O(n)', space: 'O(1)' },
          insight: 'La versión <code>limpio == limpio[::-1]</code> también es O(n), pero usa O(n) de memoria. Los dos punteros logran lo mismo con O(1).',
        }),
        P({
          id: 'two-sum-ii', lc: 167, title: 'Two Sum II (lista ordenada)', diff: 'Media', fn: 'twoSumII',
          statement: '<p>La lista <code>numbers</code> está <b>ordenada</b> de menor a mayor. Encuentra los dos números que suman <code>target</code> y regresa sus posiciones <b>contando desde 1</b>: <code>[índice1 + 1, índice2 + 1]</code>. Usa memoria O(1).</p>',
          examples: [{ i: 'numbers = [2, 7, 11, 15], target = 9', o: '[1, 2]' }, { i: 'numbers = [2, 3, 4], target = 6', o: '[1, 3]' }],
          quiz: { q: 'Si <code>numbers[izq] + numbers[der]</code> es MENOR que target, ¿qué mueves?', opts: ['izq a la derecha, para que la suma crezca', 'der a la izquierda', 'Los dos', 'Ninguno'], a: 0, why: 'La lista está ordenada: mover <code>izq</code> a la derecha solo puede aumentar la suma, y mover <code>der</code> a la izquierda solo puede bajarla.' },
          sol: `def twoSumII(numbers, target):
    izq, der = 0, len(numbers) - 1
    while izq < der:
        suma = numbers[izq] + numbers[der]
        if suma == target:
            return [izq + 1, der + 1]
        if suma < target:
            izq += 1
        else:
            der -= 1
    return []`,
          blanks: `def twoSumII(numbers, target):
    izq, der = 0, len(numbers) - 1
    while izq < der:
        suma = numbers[⟦izq⟧] + numbers[⟦der⟧]
        if suma == target:
            return [⟦izq + 1⟧, ⟦der + 1⟧]
        if suma ⟦<⟧ target:
            izq += 1
        else:
            der -= 1
    return []`,
          call: 'twoSumII([1, 3, 4, 6, 8, 11], 10)',
          notes: { 4: 'Sumamos el más chico disponible con el más grande disponible.', 6: '+1 porque el problema cuenta desde 1.', 7: 'Muy poco: necesitamos un número más grande, movemos <code>izq</code>.', 10: 'Demasiado: necesitamos uno más chico, movemos <code>der</code>.' },
          hints: ['El diccionario de Two Sum funciona, pero usa O(n) de memoria. ¿Qué te regala que la lista esté ordenada?', 'Empieza con un puntero en cada extremo y suma los dos valores.', 'Si la suma es menor que target, mueve <code>izq</code>; si es mayor, mueve <code>der</code>. Recuerda sumar 1 a los índices.'],
          cases: [{ args: [[2, 7, 11, 15], 9], expect: [1, 2] }, { args: [[2, 3, 4], 6], expect: [1, 3] }, { args: [[-1, 0], -1], expect: [1, 2] }, { args: [[1, 3, 4, 6, 8, 11], 10], expect: [3, 4] }, { args: [[5, 25, 75], 100], expect: [2, 3] }],
          perf: { gen: 'n = 100000\nargs = [list(range(n)), 2 * n - 3]\nexpect = [n - 1, n]', limit: 1500 },
          cx: { time: 'O(n)', space: 'O(1)' },
          insight: 'Lista ordenada + buscar pareja = dos punteros. Cada paso descarta un elemento que ya no puede formar parte de la respuesta.',
        }),
        P({
          id: 'move-zeroes', lc: 283, title: 'Move Zeroes', diff: 'Fácil', fn: 'moveZeroes',
          statement: '<p>Mueve todos los ceros de <code>nums</code> al final, manteniendo el orden de los demás. Hazlo <b>en el lugar</b>: modifica <code>nums</code> sin crear otra lista. La función no regresa nada.</p>',
          examples: [{ i: 'nums = [0, 1, 0, 3, 12]', o: 'nums queda [1, 3, 12, 0, 0]' }],
          quiz: { q: '"En el lugar" significa…', opts: ['Modificar la misma lista, sin crear otra', 'Regresar una lista nueva', 'Ordenar la lista', 'No usar ciclos'], a: 0, why: 'El que revisa tu respuesta mira la lista original después de llamar a tu función.' },
          sol: `def moveZeroes(nums):
    escribir = 0
    for leer in range(len(nums)):
        if nums[leer] != 0:
            nums[escribir], nums[leer] = nums[leer], nums[escribir]
            escribir += 1`,
          blanks: `def moveZeroes(nums):
    escribir = 0
    for leer in range(len(nums)):
        if nums[leer] ⟦!=⟧ 0:
            nums[escribir], nums[leer] = nums[⟦leer⟧], nums[⟦escribir⟧]
            escribir ⟦+=⟧ 1`,
          call: 'moveZeroes([0, 1, 0, 3, 12])',
          notes: { 2: '<code>escribir</code> marca dónde va el siguiente número que no es cero.', 3: '<code>leer</code> recorre toda la lista.', 5: 'Mandamos el número a su lugar y el cero se va hacia atrás.' },
          hints: ['Piensa en dos índices: uno que lee cada elemento y otro que marca dónde escribir el siguiente número distinto de cero.', 'Cuando <code>nums[leer]</code> no es cero, va en la posición <code>escribir</code>.', 'Intercambia <code>nums[escribir]</code> con <code>nums[leer]</code> y avanza <code>escribir</code>.'],
          cases: [{ args: [[0, 1, 0, 3, 12]], expect: [1, 3, 12, 0, 0] }, { args: [[0]], expect: [0] }, { args: [[1, 2]], expect: [1, 2] }, { args: [[0, 0, 1]], expect: [1, 0, 0] }, { args: [[4, 0, 5, 0, 0, 6]], expect: [4, 5, 6, 0, 0, 0] }],
          cmp: 'inplace0',
          perf: { gen: 'n = 100000\nargs = [[0 if i % 2 == 0 else i for i in range(n)]]\nexpect = [i for i in range(n) if i % 2 == 1] + [0] * (n // 2)', limit: 1500 },
          cx: { time: 'O(n)', space: 'O(1)' },
          insight: 'Patrón "lector y escritor": uno recorre todo y el otro solo avanza cuando hay algo que conservar. Sirve para quitar duplicados, filtrar en el lugar, etc.',
        }),
        P({
          id: 'container-water', lc: 11, title: 'Container With Most Water', diff: 'Media', fn: 'maxArea',
          statement: '<p><code>height[i]</code> es la altura de una pared en la posición <code>i</code>. Escoge dos paredes: el agua que caben entre ellas es <code>min(alturas) × distancia</code>. Regresa el máximo posible.</p>',
          examples: [{ i: 'height = [1,8,6,2,5,4,8,3,7]', o: '49', w: 'paredes en 1 y 8: min(8, 7) × 7' }],
          quiz: { q: 'Las paredes están en <code>izq</code> y <code>der</code>. ¿Cuál conviene mover hacia adentro?', opts: ['La más baja', 'La más alta', 'Siempre izq', 'Las dos'], a: 0, why: 'El agua la limita la pared baja. Si mueves la alta, la distancia baja y el límite sigue siendo igual o menor: nunca mejora.' },
          sol: `def maxArea(height):
    izq, der = 0, len(height) - 1
    mejor = 0
    while izq < der:
        alto = min(height[izq], height[der])
        mejor = max(mejor, alto * (der - izq))
        if height[izq] < height[der]:
            izq += 1
        else:
            der -= 1
    return mejor`,
          blanks: `def maxArea(height):
    izq, der = 0, len(height) - 1
    mejor = 0
    while izq < der:
        alto = ⟦min⟧(height[izq], height[der])
        mejor = max(mejor, alto * ⟦(der - izq)⟧)
        if height[izq] ⟦<⟧ height[der]:
            izq += 1
        else:
            der -= 1
    return mejor`,
          call: 'maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7])',
          notes: { 5: 'El agua llega hasta la pared más baja.', 6: 'Área = alto × distancia entre paredes.', 7: 'Movemos la pared baja: es la única forma de que el área pueda crecer.' },
          hints: ['Empieza con la distancia más grande posible: una pared en cada extremo.', 'Calcula el área actual y guarda la mejor.', 'Mueve hacia adentro la pared más baja. Mover la alta nunca puede mejorar el área.'],
          cases: [{ args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expect: 49 }, { args: [[1, 1]], expect: 1 }, { args: [[4, 3, 2, 1, 4]], expect: 16 }, { args: [[1, 2, 1]], expect: 2 }, { args: [[2, 3, 4, 5, 18, 17, 6]], expect: 17 }],
          perf: { gen: 'n = 20000\nargs = [list(range(1, n + 1))]\nexpect = max((i + 1) * (n - 1 - i) for i in range(n))', limit: 1000 },
          cx: { time: 'O(n)', space: 'O(1)' },
          insight: 'Dos punteros funciona cuando puedes demostrar que mover uno de los lados nunca te hace perder la respuesta.',
        }),
      ],
    },

    /* ───────────────────────── 5. VENTANA DESLIZANTE ───────────────────────── */
    {
      id: 'ventana', title: 'Patrón: ventana deslizante', sub: 'Un rango que crece por la derecha y se encoge por la izquierda',
      lessons: [
        L({
          id: 'patron-ventana', title: 'El patrón ventana', sub: 'Subarreglos y substrings contiguos',
          steps: [
            { t: 'info', h: 'Señales de que lo necesitas', body: '<ul><li>"Subarreglo" o "substring" <b>contiguo</b>.</li><li>"El más largo / más corto / máximo que cumpla…"</li></ul><p>En lugar de revisar todos los rangos (O(n²)), mantienes una ventana <code>[izq, der]</code>. <code>der</code> avanza siempre; <code>izq</code> avanza solo cuando la ventana deja de cumplir la condición.</p>',
              code: `izq = 0
for der in range(len(nums)):
    # 1. mete nums[der] a la ventana
    while ventana_no_cumple:
        # 2. saca nums[izq] y avanza
        izq += 1
    # 3. la ventana [izq, der] cumple: actualiza la mejor
    mejor = max(mejor, der - izq + 1)` },
            { t: 'trace', h: 'Ejemplo: la ventana más larga con suma ≤ límite', body: 'Mira cómo <b>der</b> avanza siempre e <b>izq</b> solo cuando la suma se pasa.',
              code: `def mas_larga(nums, limite):
    izq = 0
    suma = 0
    mejor = 0
    for der in range(len(nums)):
        suma += nums[der]
        while suma > limite:
            suma -= nums[izq]
            izq += 1
        mejor = max(mejor, der - izq + 1)
    return mejor`, call: 'mas_larga([2, 1, 3, 1, 1, 4], 5)',
              notes: { 6: 'Entra un elemento por la derecha.', 7: 'Si nos pasamos, sacamos por la izquierda hasta volver a cumplir.', 10: 'Tamaño de la ventana: <code>der − izq + 1</code>.' } },
            { t: 'quiz', q: 'Si la ventana va de <code>izq = 2</code> a <code>der = 5</code>, ¿cuántos elementos tiene?', opts: ['4', '3', '5', '2'], a: 0, why: 'Índices 2, 3, 4 y 5: <code>der − izq + 1</code> = 4.' },
            { t: 'quiz', q: '¿Por qué esto es O(n) si hay un while dentro del for?', opts: ['izq solo avanza, nunca regresa: en total se mueve como mucho n veces', 'Porque el while casi nunca corre', 'No es O(n), es O(n²)', 'Porque Python es rápido'], a: 0, why: 'Cuenta movimientos totales: der da n pasos e izq da como mucho n pasos. Total 2n = O(n).' },
          ],
        }),
        P({
          id: 'best-time-stock', lc: 121, title: 'Best Time to Buy and Sell Stock', diff: 'Fácil', fn: 'maxProfit',
          statement: '<p><code>prices[i]</code> es el precio de una acción el día <code>i</code>. Compra un día y vende un día <b>posterior</b>. Regresa la ganancia máxima, o 0 si no se puede ganar.</p>',
          examples: [{ i: 'prices = [7, 1, 5, 3, 6, 4]', o: '5', w: 'compra en 1, vende en 6' }, { i: 'prices = [7, 6, 4, 3, 1]', o: '0' }],
          quiz: { q: 'Si vendes hoy, ¿contra qué precio te conviene comparar?', opts: ['El precio mínimo de los días anteriores', 'El precio de ayer', 'El primer precio', 'El precio máximo'], a: 0, why: 'La mejor compra para vender hoy es el día más barato que ya pasó. Solo tienes que recordar ese mínimo.' },
          sol: `def maxProfit(prices):
    minimo = prices[0]
    mejor = 0
    for p in prices:
        minimo = min(minimo, p)
        mejor = max(mejor, p - minimo)
    return mejor`,
          blanks: `def maxProfit(prices):
    minimo = prices[0]
    mejor = 0
    for p in prices:
        minimo = ⟦min⟧(minimo, p)
        mejor = ⟦max⟧(mejor, p - ⟦minimo⟧)
    return mejor`,
          call: 'maxProfit([7, 1, 5, 3, 6, 4])',
          notes: { 5: 'El día más barato hasta hoy: el borde izquierdo de la ventana.', 6: 'Ganancia si vendemos hoy. Guardamos la mejor.' },
          hints: ['Probar todas las parejas (compra, venta) es O(n²). Si vendes el día i, ¿cuál es la mejor compra posible?', 'La mejor compra es el precio mínimo visto hasta ahora.', 'Recorre una vez: actualiza el mínimo y la ganancia <code>p − minimo</code>.'],
          cases: [{ args: [[7, 1, 5, 3, 6, 4]], expect: 5 }, { args: [[7, 6, 4, 3, 1]], expect: 0 }, { args: [[2, 4, 1]], expect: 2 }, { args: [[1]], expect: 0 }, { args: [[3, 3, 5, 0, 0, 3, 1, 4]], expect: 4 }],
          perf: { gen: 'n = 20000\nargs = [list(range(n, 0, -1))]\nexpect = 0', limit: 800 },
          cx: { time: 'O(n)', space: 'O(1)' },
          insight: 'Cuando la respuesta de hoy depende de "lo mejor del pasado", guarda ese mejor en una variable en lugar de volver a buscarlo.',
        }),
        P({
          id: 'max-average', lc: 643, title: 'Maximum Average Subarray I', diff: 'Fácil', fn: 'findMaxAverage',
          statement: '<p>Encuentra el subarreglo contiguo de largo exactamente <code>k</code> con el mayor promedio, y regresa ese promedio.</p>',
          examples: [{ i: 'nums = [1, 12, -5, -6, 50, 3], k = 4', o: '12.75', w: '(12 − 5 − 6 + 50) / 4' }],
          quiz: { q: 'La ventana avanza un lugar. ¿Cómo actualizas la suma sin volver a sumar todo?', opts: ['Sumas el que entra y restas el que sale', 'Vuelves a usar sum() en la ventana', 'Sumas el que entra solamente', 'Multiplicas por k'], a: 0, why: 'Solo cambian dos elementos: uno entra por la derecha y otro sale por la izquierda. Eso es O(1) por paso.' },
          sol: `def findMaxAverage(nums, k):
    suma = sum(nums[:k])
    mejor = suma
    for der in range(k, len(nums)):
        suma += nums[der] - nums[der - k]
        mejor = max(mejor, suma)
    return mejor / k`,
          blanks: `def findMaxAverage(nums, k):
    suma = sum(nums[⟦:k|0:k⟧])
    mejor = suma
    for der in range(⟦k⟧, len(nums)):
        suma += nums[der] - nums[⟦der - k⟧]
        mejor = max(mejor, suma)
    return mejor ⟦/⟧ k`,
          call: 'findMaxAverage([1, 12, -5, -6, 50, 3], 4)',
          notes: { 2: 'La primera ventana: los primeros k elementos.', 5: 'Entra <code>nums[der]</code> y sale <code>nums[der − k]</code>.', 7: 'Dividimos una sola vez, al final.' },
          hints: ['Sumar cada ventana desde cero cuesta O(k) por ventana. ¿Qué cambia entre una ventana y la siguiente?', 'Calcula la suma de los primeros k. Luego, en cada paso, entra un elemento y sale otro.', 'Guarda la suma máxima y divide entre k al final.'],
          cases: [{ args: [[1, 12, -5, -6, 50, 3], 4], expect: 12.75 }, { args: [[5], 1], expect: 5.0 }, { args: [[0, 4, 0, 3, 2], 1], expect: 4.0 }, { args: [[-1], 1], expect: -1.0 }, { args: [[4, 2, 1, 3, 3], 2], expect: 3.0 }],
          cmp: 'float',
          perf: { gen: 'n = 50000\nk = 25000\nargs = [list(range(n)), k]\nexpect = sum(range(n - k, n)) / k', limit: 800 },
          cx: { time: 'O(n)', space: 'O(1)' },
          insight: 'Ventana de tamaño fijo: suma lo que entra, resta lo que sale. Nunca recalcules la ventana completa.',
        }),
        P({
          id: 'longest-substring', lc: 3, title: 'Longest Substring Without Repeating Characters', diff: 'Media', fn: 'lengthOfLongestSubstring',
          statement: '<p>Dado un string <code>s</code>, regresa el largo del substring <b>contiguo</b> más largo sin letras repetidas.</p>',
          examples: [{ i: 's = "abcabcbb"', o: '3', w: '"abc"' }, { i: 's = "pwwkew"', o: '3', w: '"wke"' }],
          quiz: { q: 'La letra que entra por la derecha ya está en la ventana. ¿Qué haces?', opts: ['Avanzar izq, sacando letras, hasta quitar la repetida', 'Reiniciar la ventana desde cero', 'Ignorar la letra', 'Regresar el largo actual'], a: 0, why: 'La ventana sigue siendo útil: solo hay que quitarle lo necesario por la izquierda.' },
          sol: `def lengthOfLongestSubstring(s):
    en_ventana = set()
    izq = 0
    mejor = 0
    for der in range(len(s)):
        while s[der] in en_ventana:
            en_ventana.remove(s[izq])
            izq += 1
        en_ventana.add(s[der])
        mejor = max(mejor, der - izq + 1)
    return mejor`,
          blanks: `def lengthOfLongestSubstring(s):
    en_ventana = set()
    izq = 0
    mejor = 0
    for der in range(len(s)):
        while s[der] ⟦in⟧ en_ventana:
            en_ventana.remove(s[⟦izq⟧])
            izq += 1
        en_ventana.⟦add⟧(s[der])
        mejor = max(mejor, ⟦der - izq + 1⟧)
    return mejor`,
          call: 'lengthOfLongestSubstring("abcabcbb")',
          notes: { 6: '¿La letra nueva ya está en la ventana?', 7: 'Sacamos la letra de la izquierda y achicamos la ventana.', 9: 'Ahora sí cabe la letra nueva.', 10: 'Largo de la ventana actual.' },
          hints: ['Mantén una ventana <code>[izq, der]</code> sin repetidos y un set con las letras que tiene.', 'Para cada <code>der</code>: mientras <code>s[der]</code> ya esté en el set, quita <code>s[izq]</code> y avanza <code>izq</code>.', 'Después agrega <code>s[der]</code> y actualiza <code>mejor</code> con <code>der − izq + 1</code>.'],
          cases: [{ args: ['abcabcbb'], expect: 3 }, { args: ['bbbbb'], expect: 1 }, { args: ['pwwkew'], expect: 3 }, { args: [''], expect: 0 }, { args: [' '], expect: 1 }, { args: ['dvdf'], expect: 3 }, { args: ['abba'], expect: 2 }],
          perf: { gen: 'n = 20000\nargs = ["".join(chr(19968 + i) for i in range(n))]\nexpect = n', limit: 1000 },
          cx: { time: 'O(n)', space: 'O(k)', n: 'k = letras distintas' },
          insight: 'Ventana variable + set: <code>der</code> siempre avanza y el set dice cuándo mover <code>izq</code>.',
        }),
      ],
    },

    /* ───────────────────────── 6. PILA ───────────────────────── */
    {
      id: 'pila', title: 'Patrón: pila', sub: 'El último que entra es el primero que sale',
      lessons: [
        L({
          id: 'patron-pila', title: 'El patrón pila', sub: 'Parejas que se cierran y "el siguiente mayor"',
          steps: [
            { t: 'info', h: 'Señales de que la necesitas', body: '<ul><li>Cosas que se abren y se cierran (paréntesis, etiquetas).</li><li>"Deshacer" lo último.</li><li>"El siguiente elemento mayor/menor" para cada posición.</li></ul><p>En Python una lista es una pila: <code>append</code> mete arriba, <code>pop()</code> saca de arriba y <code>pila[-1]</code> mira el tope. Las tres son O(1).</p>',
              code: `pila = []
pila.append("a")   # ["a"]
pila.append("b")   # ["a", "b"]
pila[-1]           # "b" → el tope, sin sacarlo
pila.pop()         # "b" → lo saca
if pila:           # ¿hay algo? (una lista vacía es False)
    ...` },
            { t: 'trace', h: 'Ejemplo: quitar parejas pegadas', body: 'Si la letra nueva es igual al tope, se cancelan.',
              code: `def quitar_pares(s):
    pila = []
    for c in s:
        if pila and pila[-1] == c:
            pila.pop()
        else:
            pila.append(c)
    return "".join(pila)`, call: 'quitar_pares("abbaca")',
              notes: { 4: '<code>pila and …</code> evita leer <code>pila[-1]</code> cuando está vacía (daría error).', 5: 'Se cancelan: sacamos el tope.', 7: 'No se cancela: la apilamos.' } },
            { t: 'quiz', q: '¿Qué pasa con <code>pila[-1]</code> si <code>pila = []</code>?', opts: ['IndexError', 'Regresa None', 'Regresa 0', 'Regresa []'], a: 0, why: 'Por eso siempre revisa <code>if pila</code> antes de mirar el tope.' },
          ],
        }),
        P({
          id: 'valid-parentheses', lc: 20, title: 'Valid Parentheses', diff: 'Fácil', fn: 'isValid',
          statement: '<p>Dado un string <code>s</code> con solo <code>()[]{}</code>, regresa <code>True</code> si cada símbolo que abre se cierra con el mismo tipo y en el orden correcto.</p>',
          examples: [{ i: 's = "()[]{}"', o: 'True' }, { i: 's = "([)]"', o: 'False' }],
          quiz: { q: 'Llega un <code>)</code>. ¿Contra qué lo comparas?', opts: ['Contra el último que se abrió y sigue sin cerrar: el tope de la pila', 'Contra el primero del string', 'Contra el carácter anterior', 'Contra todos los abiertos'], a: 0, why: 'El último en abrir es el primero que debe cerrar. Eso es exactamente una pila.' },
          sol: `def isValid(s):
    pareja = {")": "(", "]": "[", "}": "{"}
    pila = []
    for c in s:
        if c in pareja:
            if not pila or pila[-1] != pareja[c]:
                return False
            pila.pop()
        else:
            pila.append(c)
    return len(pila) == 0`,
          blanks: `def isValid(s):
    pareja = {")": "(", "]": "[", "}": "{"}
    pila = []
    for c in s:
        if c in pareja:
            if not pila or pila[⟦-1⟧] != pareja[⟦c⟧]:
                return False
            pila.⟦pop()⟧
        else:
            pila.⟦append⟧(c)
    return len(pila) ⟦== 0⟧`,
          call: 'isValid("([]{})")',
          notes: { 2: 'Para cada cierre, ¿qué símbolo lo abre?', 5: '¿Es un símbolo que cierra?', 6: 'No hay nada abierto, o el último abierto no es su pareja: inválido.', 10: 'Es de apertura: lo apilamos.', 11: 'Al final no debe quedar nada abierto.' },
          hints: ['Cada vez que llega un cierre, ¿con cuál apertura debe emparejar?', 'Mete las aperturas a una pila. Con un cierre, mira el tope.', 'Usa un diccionario cierre → apertura. Al final, la pila debe estar vacía.'],
          cases: [{ args: ['()'], expect: true }, { args: ['()[]{}'], expect: true }, { args: ['(]'], expect: false }, { args: ['([)]'], expect: false }, { args: ['{[]}'], expect: true }, { args: ['('], expect: false }, { args: [']'], expect: false }, { args: ['(('], expect: false }],
          perf: { gen: 'n = 100000\nargs = ["(" * n + ")" * n]\nexpect = True', limit: 1500 },
          cx: { time: 'O(n)', space: 'O(n)' },
          insight: 'Si lo último que abriste es lo primero que debes cerrar, usa una pila.',
        }),
        P({
          id: 'daily-temperatures', lc: 739, title: 'Daily Temperatures', diff: 'Media', fn: 'dailyTemperatures',
          statement: '<p>Para cada día <code>i</code>, ¿cuántos días hay que esperar hasta uno más caliente? Si no hay ninguno, pon 0. Regresa la lista de respuestas.</p>',
          examples: [{ i: 'temperatures = [73,74,75,71,69,72,76,73]', o: '[1,1,4,2,1,1,0,0]' }],
          quiz: { q: '¿Qué guardas en la pila?', opts: ['Los índices de los días que todavía esperan un día más caliente', 'Las temperaturas ya resueltas', 'La respuesta final', 'Solo la temperatura máxima'], a: 0, why: 'Guardas índices (no temperaturas) porque la respuesta es una distancia: <code>i − j</code>.' },
          sol: `def dailyTemperatures(temperatures):
    respuesta = [0] * len(temperatures)
    pila = []
    for i, t in enumerate(temperatures):
        while pila and temperatures[pila[-1]] < t:
            j = pila.pop()
            respuesta[j] = i - j
        pila.append(i)
    return respuesta`,
          blanks: `def dailyTemperatures(temperatures):
    respuesta = [0] ⟦*⟧ len(temperatures)
    pila = []
    for i, t in enumerate(temperatures):
        while pila and temperatures[⟦pila[-1]⟧] < t:
            j = pila.pop()
            respuesta[j] = ⟦i - j⟧
        pila.append(⟦i⟧)
    return respuesta`,
          call: 'dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])',
          notes: { 2: 'Una lista de ceros del mismo tamaño.', 5: 'El día del tope de la pila es más frío que hoy: hoy es su respuesta.', 7: 'Días de espera: índice de hoy menos índice de ese día.', 8: 'Hoy también se pone a esperar.' },
          hints: ['Para cada día, buscar hacia adelante es O(n²). Mejor: cuando llega un día caliente, ¿a qué días anteriores les "responde"?', 'Guarda en una pila los índices de días que siguen esperando. Sus temperaturas quedan en orden decreciente.', 'Con el día <code>i</code>: mientras el tope sea más frío, sácalo (<code>j</code>) y pon <code>respuesta[j] = i − j</code>. Luego apila <code>i</code>.'],
          cases: [{ args: [[73, 74, 75, 71, 69, 72, 76, 73]], expect: [1, 1, 4, 2, 1, 1, 0, 0] }, { args: [[30, 40, 50, 60]], expect: [1, 1, 1, 0] }, { args: [[30, 60, 90]], expect: [1, 1, 0] }, { args: [[50]], expect: [0] }, { args: [[55, 50, 45]], expect: [0, 0, 0] }],
          perf: { gen: 'n = 20000\nargs = [list(range(n, 0, -1))]\nexpect = [0] * n', limit: 1000 },
          cx: { time: 'O(n)', space: 'O(n)' },
          insight: 'Pila monótona: guarda los que esperan respuesta. Cada elemento entra y sale una vez, así que es O(n).',
        }),
      ],
    },

    /* ───────────────────────── 7. BÚSQUEDA BINARIA ───────────────────────── */
    {
      id: 'binaria', title: 'Patrón: búsqueda binaria', sub: 'Lista ordenada: descarta la mitad en cada paso',
      lessons: [
        L({
          id: 'patron-binaria', title: 'El patrón búsqueda binaria', sub: 'lo, hi, mid',
          steps: [
            { t: 'info', h: 'Señales de que la necesitas', body: '<ul><li>La lista está <b>ordenada</b> y buscas algo.</li><li>n es enorme (10⁹) o te piden O(log n).</li><li>"El mínimo valor que cumple…" sobre algo que crece.</li></ul><p>Miras el centro. Si no es, descartas la mitad donde no puede estar. 1,000,000 de elementos se resuelven en unos 20 pasos.</p>',
              code: `lo, hi = 0, len(nums) - 1
while lo <= hi:
    mid = (lo + hi) // 2      # // divide sin decimales
    if nums[mid] == target:
        return mid
    if nums[mid] < target:
        lo = mid + 1          # está a la derecha
    else:
        hi = mid - 1          # está a la izquierda` },
            { t: 'trace', h: 'Ejemplo: raíz cuadrada entera', body: 'Buscamos el número más grande cuyo cuadrado no pasa de x. Mira cómo <b>lo</b> y <b>hi</b> se acercan.',
              code: `def raiz_entera(x):
    lo, hi = 0, x
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= x:
            lo = mid + 1
        else:
            hi = mid - 1
    return hi`, call: 'raiz_entera(30)',
              notes: { 4: 'Probamos el centro del rango.', 6: 'mid² cabe: la respuesta es mid o algo mayor.', 8: 'mid² se pasa: la respuesta es menor.', 9: 'Al terminar, <code>hi</code> es el último que cumplió.' } },
            { t: 'quiz', q: '¿Por qué <code>lo = mid + 1</code> y no <code>lo = mid</code>?', opts: ['Ya revisamos mid; si no avanzas, el ciclo puede quedarse atorado', 'Por estilo', 'Para saltarse un elemento a propósito', 'Da igual'], a: 0, why: 'Con <code>lo = mid</code>, cuando lo y hi están juntos, mid no cambia y el while nunca termina.' },
          ],
        }),
        P({
          id: 'binary-search', lc: 704, title: 'Binary Search', diff: 'Fácil', fn: 'search',
          statement: '<p><code>nums</code> está ordenada de menor a mayor y no tiene repetidos. Regresa el índice de <code>target</code>, o <code>-1</code> si no está. Debe ser O(log n).</p>',
          examples: [{ i: 'nums = [-1,0,3,5,9,12], target = 9', o: '4' }, { i: 'nums = [-1,0,3,5,9,12], target = 2', o: '-1' }],
          quiz: { q: 'La lista está ordenada y <code>nums[mid] &lt; target</code>. ¿Dónde puede estar target?', opts: ['A la derecha de mid', 'A la izquierda de mid', 'En mid', 'En cualquier lado'], a: 0, why: 'Todo lo que está a la izquierda de mid es todavía más chico. Puedes descartarlo.' },
          sol: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
          blanks: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo ⟦<=⟧ hi:
        mid = (lo + hi) ⟦//⟧ 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = ⟦mid + 1⟧
        else:
            hi = ⟦mid - 1⟧
    return -1`,
          call: 'search([-1, 0, 3, 5, 9, 12, 15, 20], 9)',
          notes: { 3: 'Mientras quede rango por revisar.', 4: 'El centro del rango.', 8: 'target es mayor: descartamos la mitad izquierda.', 10: 'target es menor: descartamos la mitad derecha.' },
          hints: ['Recorrer es O(n). La lista ordenada te deja descartar mitades.', 'Usa <code>lo</code> y <code>hi</code> como el rango donde todavía puede estar. Mira <code>mid = (lo + hi) // 2</code>.', 'Si <code>nums[mid] &lt; target</code>, <code>lo = mid + 1</code>; si es mayor, <code>hi = mid - 1</code>. Repite mientras <code>lo &lt;= hi</code>.'],
          cases: [{ args: [[-1, 0, 3, 5, 9, 12], 9], expect: 4 }, { args: [[-1, 0, 3, 5, 9, 12], 2], expect: -1 }, { args: [[5], 5], expect: 0 }, { args: [[5], -5], expect: -1 }, { args: [[1, 3], 3], expect: 1 }, { args: [[1, 3, 5, 7, 9], 1], expect: 0 }],
          perf: { gen: 'n = 100000\nnums = list(range(0, 2 * n, 2))\ncalls = [(nums, t) for t in range(2 * n - 4000, 2 * n)]\nexpects = [t // 2 if t % 2 == 0 else -1 for t in range(2 * n - 4000, 2 * n)]\nn = len(calls)', limit: 300, desc: '4,000 búsquedas en una lista de 100,000' },
          cx: { time: 'O(log n)', space: 'O(1)' },
          insight: 'Lista ordenada + "busca" = pregúntate primero si puedes partir a la mitad.',
        }),
        P({
          id: 'search-insert', lc: 35, title: 'Search Insert Position', diff: 'Fácil', fn: 'searchInsert',
          statement: '<p><code>nums</code> está ordenada y sin repetidos. Si <code>target</code> está, regresa su índice. Si no, regresa el índice donde habría que insertarlo para mantener el orden. Debe ser O(log n).</p>',
          examples: [{ i: 'nums = [1,3,5,6], target = 5', o: '2' }, { i: 'nums = [1,3,5,6], target = 2', o: '1' }],
          quiz: { q: 'Si target no está, ¿qué te dice <code>lo</code> cuando termina el ciclo?', opts: ['La posición donde debería insertarse', 'Nada útil', 'El último índice', 'Siempre 0'], a: 0, why: 'Al terminar, <code>lo</code> queda en el primer elemento mayor que target: justo donde iría.' },
          sol: `def searchInsert(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return lo`,
          blanks: `def searchInsert(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = ⟦(lo + hi) // 2⟧
        if nums[mid] == target:
            return mid
        if nums[mid] ⟦<⟧ target:
            lo = mid + 1
        else:
            hi = mid - 1
    return ⟦lo⟧`,
          call: 'searchInsert([1, 3, 5, 6], 2)',
          notes: { 7: 'El centro es más chico: target va a la derecha.', 11: 'No lo encontramos: <code>lo</code> es donde debería ir.' },
          hints: ['Es la misma búsqueda binaria. La pregunta es qué regresar cuando no lo encuentras.', 'Haz una traza a mano con [1, 3, 5, 6] y target = 2. ¿Dónde quedan lo y hi al final?', 'Cuando el ciclo termina, <code>lo</code> es la posición de inserción.'],
          cases: [{ args: [[1, 3, 5, 6], 5], expect: 2 }, { args: [[1, 3, 5, 6], 2], expect: 1 }, { args: [[1, 3, 5, 6], 7], expect: 4 }, { args: [[1, 3, 5, 6], 0], expect: 0 }, { args: [[1], 1], expect: 0 }, { args: [[2, 4], 3], expect: 1 }],
          perf: { gen: 'n = 100000\nnums = list(range(0, 2 * n, 2))\ncalls = [(nums, t) for t in range(2 * n - 4000, 2 * n)]\nexpects = [(t + 1) // 2 for t in range(2 * n - 4000, 2 * n)]\nn = len(calls)', limit: 300, desc: '4,000 búsquedas en una lista de 100,000' },
          cx: { time: 'O(log n)', space: 'O(1)' },
          insight: 'Al terminar una búsqueda binaria, <code>lo</code> y <code>hi</code> te dicen algo: <code>lo</code> es el primero que es mayor y <code>hi</code> el último que es menor.',
        }),
      ],
    },

    /* ───────────────────────── 8. SUMAS PREFIJO ───────────────────────── */
    {
      id: 'prefijos', title: 'Patrón: sumas prefijo', sub: 'Precalcula una vez y responde cualquier rango en O(1)',
      lessons: [
        L({
          id: 'patron-prefijos', title: 'El patrón sumas prefijo', sub: 'pre[j] − pre[i]',
          steps: [
            { t: 'info', h: 'La idea', body: '<p>Guarda en <code>pre[i]</code> la suma de los primeros <code>i</code> elementos. Entonces la suma de <code>nums[i]</code> hasta <code>nums[j − 1]</code> es <code>pre[j] − pre[i]</code>.</p><p>Señales: "suma de un rango", "subarreglo que suma k", muchas preguntas sobre el mismo arreglo.</p>',
              code: `nums = [3, 1, 4, 1, 5]
pre  = [0, 3, 4, 8, 9, 14]
#      pre[0] = 0 (nada sumado)

# suma de nums[1..3] = 1 + 4 + 1 = 6
pre[4] - pre[1]   # 9 - 3 = 6` },
            { t: 'trace', h: 'Construir el arreglo prefijo', body: 'Cada valor es el anterior más el elemento actual.',
              code: `nums = [3, 1, 4, 1, 5]
pre = [0]
for n in nums:
    pre.append(pre[-1] + n)
print(pre)
print(pre[4] - pre[1])`,
              notes: { 2: 'Empezamos con 0: la suma de cero elementos.', 4: 'El nuevo prefijo es el último más n.', 6: 'Suma de los índices 1, 2 y 3 en O(1).' } },
            { t: 'quiz', q: 'Con <code>pre</code> de arriba, ¿cuánto es la suma de <code>nums[0..2]</code>?', code: 'pre = [0, 3, 4, 8, 9, 14]', opts: ['pre[3] − pre[0] = 8', 'pre[2] − pre[0] = 4', 'pre[3] = 9', 'pre[2] = 4'], a: 0, why: 'Para incluir hasta el índice 2 usas <code>pre[3]</code> (los primeros 3 elementos) menos <code>pre[0]</code>.' },
          ],
        }),
        P({
          id: 'running-sum', lc: 1480, title: 'Running Sum of 1d Array', diff: 'Fácil', fn: 'runningSum',
          statement: '<p>Regresa una lista donde la posición <code>i</code> tiene la suma de <code>nums[0]</code> hasta <code>nums[i]</code>.</p>',
          examples: [{ i: 'nums = [1, 2, 3, 4]', o: '[1, 3, 6, 10]' }],
          quiz: { q: 'Si ya tienes la suma hasta i − 1, ¿cómo obtienes la suma hasta i?', opts: ['La suma anterior + nums[i]', 'Vuelves a sumar desde 0', 'nums[i] × i', 'La suma anterior × 2'], a: 0, why: 'Así cada posición cuesta O(1) en lugar de volver a sumar todo.' },
          sol: `def runningSum(nums):
    resultado = []
    acumulado = 0
    for n in nums:
        acumulado += n
        resultado.append(acumulado)
    return resultado`,
          blanks: `def runningSum(nums):
    resultado = []
    acumulado = 0
    for n in nums:
        acumulado ⟦+=⟧ n
        resultado.⟦append⟧(⟦acumulado⟧)
    return resultado`,
          call: 'runningSum([1, 2, 3, 4])',
          notes: { 5: 'Sumamos el elemento actual a lo que llevábamos.', 6: 'Guardamos la suma hasta aquí.' },
          hints: ['<code>sum(nums[:i+1])</code> en cada posición funciona, pero es O(n²).', 'Lleva una variable con la suma acumulada.', 'En cada vuelta: suma <code>n</code> al acumulado y agrégalo al resultado.'],
          cases: [{ args: [[1, 2, 3, 4]], expect: [1, 3, 6, 10] }, { args: [[1, 1, 1, 1, 1]], expect: [1, 2, 3, 4, 5] }, { args: [[3, 1, 2, 10, 1]], expect: [3, 4, 6, 16, 17] }, { args: [[5]], expect: [5] }, { args: [[-1, 2, -3]], expect: [-1, 1, -2] }],
          perf: { gen: 'from itertools import accumulate\nn = 50000\nargs = [list(range(n))]\nexpect = list(accumulate(range(n)))', limit: 800 },
          cx: { time: 'O(n)', space: 'O(n)', n: 'el espacio es la propia respuesta' },
          insight: 'Si cada respuesta se parece a la anterior, constrúyela a partir de la anterior.',
        }),
        P({
          id: 'subarray-sum-k', lc: 560, title: 'Subarray Sum Equals K', diff: 'Media', fn: 'subarraySum',
          statement: '<p>Regresa cuántos subarreglos <b>contiguos</b> de <code>nums</code> suman exactamente <code>k</code>. Los números pueden ser negativos.</p>',
          examples: [{ i: 'nums = [1, 1, 1], k = 2', o: '2' }, { i: 'nums = [1, 2, 3], k = 3', o: '2', w: '[1, 2] y [3]' }],
          quiz: { q: 'Si el prefijo actual es <code>pre</code>, ¿qué prefijo anterior forma un subarreglo que suma k?', opts: ['Uno que valga pre − k', 'Uno que valga k', 'Uno que valga pre + k', 'El prefijo 0 siempre'], a: 0, why: '<code>pre − anterior = k</code> despejado da <code>anterior = pre − k</code>. Es Two Sum otra vez, pero con prefijos.' },
          sol: `def subarraySum(nums, k):
    vistos = {0: 1}
    pre = 0
    total = 0
    for n in nums:
        pre += n
        total += vistos.get(pre - k, 0)
        vistos[pre] = vistos.get(pre, 0) + 1
    return total`,
          blanks: `def subarraySum(nums, k):
    vistos = {⟦0: 1⟧}
    pre = 0
    total = 0
    for n in nums:
        pre += n
        total += vistos.get(⟦pre - k⟧, 0)
        vistos[⟦pre⟧] = vistos.get(pre, 0) + 1
    return total`,
          call: 'subarraySum([1, 2, 1, 2], 3)',
          notes: { 2: 'El prefijo 0 aparece una vez antes de empezar: así cuentan los subarreglos que empiezan en el índice 0.', 7: '¿Cuántos prefijos anteriores valen pre − k? Cada uno es un subarreglo que suma k.', 8: 'Anotamos el prefijo actual (puede repetirse si hay negativos).' },
          hints: ['Probar todos los subarreglos es O(n²). Escribe la suma de un subarreglo con prefijos: <code>pre[j] − pre[i]</code>.', 'Quieres <code>pre[j] − pre[i] = k</code>, o sea, buscas prefijos anteriores que valgan <code>pre − k</code>. Te suena a Two Sum.', 'Guarda en un diccionario cuántas veces apareció cada prefijo. Empieza con <code>{0: 1}</code>. Primero sumas a total, después anotas.'],
          cases: [{ args: [[1, 1, 1], 2], expect: 2 }, { args: [[1, 2, 3], 3], expect: 2 }, { args: [[1, 2, 1, 2], 3], expect: 3 }, { args: [[1, -1, 0], 0], expect: 3 }, { args: [[3], 3], expect: 1 }, { args: [[0, 0], 0], expect: 3 }],
          perf: { gen: 'n = 10000\nargs = [[1] * n, n // 2]\nexpect = n - n // 2 + 1', limit: 600 },
          cx: { time: 'O(n)', space: 'O(n)' },
          insight: 'Prefijos + hash map: convierte "suma de un rango" en "¿vi este prefijo antes?". Es Two Sum disfrazado.',
        }),
      ],
    },
  ];

  const cheat = [
    { h: 'Listas', items: [
      ['nums = [5, 8, 2]', 'crear'], ['nums[0]  →  5', 'valor en el índice 0'], ['nums[-1]  →  2', 'último valor'], ['len(nums)  →  3', 'cuántos hay'],
      ['nums.append(4)', 'agregar al final · O(1)'], ['nums.pop()', 'quitar y regresar el último · O(1)'], ['nums.pop(0)', 'quitar el primero · O(n)'],
      ['nums[1:3]', 'rebanada del índice 1 al 2 · lista nueva'], ['nums[::-1]', 'al revés · lista nueva'], ['sorted(nums)', 'nueva lista ordenada'], ['nums.sort()', 'ordena la misma, regresa None'],
      ['x in nums', '¿está el valor? · O(n)'], ['nums.index(x)', 'índice del valor · O(n)'], ['[0] * n', 'lista de n ceros'],
    ], demo: `nums = [5, 8, 2]
nums.append(4)
ultimo = nums.pop()
rebanada = nums[1:3]
al_reves = nums[::-1]
print(nums, ultimo, rebanada, al_reves)` },
    { h: 'Recorrer', items: [
      ['for n in nums:', 'n = cada VALOR'], ['for i in range(len(nums)):', 'i = cada ÍNDICE'], ['for i, n in enumerate(nums):', 'índice y valor'],
      ['for i in range(len(nums) - 1, -1, -1):', 'índices al revés'], ['for k, v in d.items():', 'llave y valor de un dict'], ['while izq < der:', 'dos punteros'],
    ], demo: `nums = [5, 8, 2]
for n in nums:
    print("valor", n)
for i in range(len(nums)):
    print("índice", i, "valor", nums[i])
for i, n in enumerate(nums):
    print(i, n)` },
    { h: 'Diccionarios', items: [
      ['d = {}', 'vacío'], ['d[k] = v', 'agregar o actualizar · O(1)'], ['d[k]', 'leer · KeyError si no existe'], ['d.get(k, 0)', 'leer con default'],
      ['k in d', '¿existe la LLAVE? · O(1)'], ['d[k] = d.get(k, 0) + 1', 'contar'], ['d.items(), d.keys(), d.values()', 'recorrer'], ['del d[k]', 'borrar'],
    ], demo: `d = {}
for c in "banana":
    d[c] = d.get(c, 0) + 1
print(d)
print("a" in d, 3 in d)` },
    { h: 'Sets', items: [
      ['s = set()', 'vacío ({} es dict)'], ['s.add(x)', 'agregar · O(1)'], ['x in s', '¿está? · O(1)'], ['s.remove(x)', 'quitar'], ['set(nums)', 'sin repetidos'], ['a & b, a | b', 'intersección, unión'],
    ], demo: `vistos = set()
for n in [4, 1, 4, 2]:
    if n in vistos:
        print("repetido:", n)
    vistos.add(n)
print(vistos)` },
    { h: 'Strings', items: [
      ['s[i], s[a:b], s[::-1]', 'igual que listas'], ['"".join(lista)', 'pegar una lista de strings'], ['s.split()', 'separar por espacios'], ['c.isalnum(), c.isalpha()', '¿letra/número?'],
      ['c.lower(), c.upper()', 'minúscula, mayúscula'], ['s.startswith(p, i)', '¿s sigue con p desde i?'], ['ord("a"), chr(97)', 'letra ↔ número'],
    ], demo: `s = "Hola Mundo"
partes = s.split()
print(partes)
print("-".join(partes))
print(s.lower()[::-1])` },
    { h: 'Pilas y colas', items: [
      ['pila.append(x)', 'meter arriba'], ['pila.pop()', 'sacar de arriba'], ['pila[-1]', 'ver el tope'], ['if pila:', '¿no está vacía?'],
      ['from collections import deque', 'cola eficiente'], ['q.append(x), q.popleft()', 'formar y atender · O(1)'],
    ], demo: `from collections import deque
pila = []
pila.append(1)
pila.append(2)
tope = pila.pop()
q = deque([1, 2, 3])
primero = q.popleft()
print(tope, pila, primero, q)` },
  ];

  window.TRAZA_CONTENT = { units, cheat };
})();
