/* Más práctica por patrón y el banco de exámenes.
 * Los problemas de examen NO aparecen en ninguna lección: así el examen mide
 * si reconoces el patrón tú solo, no si recuerdas una solución que ya viste.
 */
(function () {
  const C = window.TRAZA_CONTENT;
  const unit = (id) => C.units.find((u) => u.id === id);
  const P = (o) => ({ kind: 'problema', ...o });

  unit('hashmap').lessons.push(P({
    id: 'majority-element', lc: 169, title: 'Majority Element', diff: 'Fácil', fn: 'majorityElement',
    statement: '<p>Regresa el elemento que aparece <b>más de n/2 veces</b> en <code>nums</code>. Siempre existe.</p>',
    examples: [{ i: 'nums = [3, 2, 3]', o: '3' }, { i: 'nums = [2, 2, 1, 1, 1, 2, 2]', o: '2' }],
    quiz: { q: '¿Cómo sabes cuál aparece más de n/2 veces sin revisar cada pareja?', opts: ['Contando cada valor en un diccionario', 'Regresando el primero', 'Regresando el más grande', 'Con dos punteros'], a: 0, why: 'Con un diccionario de cuentas sabes, en un solo recorrido, cuántas veces va cada valor.' },
    sol: `def majorityElement(nums):
    cuenta = {}
    for n in nums:
        cuenta[n] = cuenta.get(n, 0) + 1
        if cuenta[n] > len(nums) // 2:
            return n`,
    blanks: `def majorityElement(nums):
    cuenta = {}
    for n in nums:
        cuenta[n] = cuenta.⟦get⟧(n, 0) + 1
        if cuenta[⟦n⟧] > len(nums) ⟦//⟧ 2:
            return ⟦n⟧`,
    call: 'majorityElement([2, 2, 1, 1, 1, 2, 2])',
    notes: { 4: 'Sumamos uno al contador de <code>n</code>.', 5: '¿Ya pasó de la mitad? Entonces es la respuesta.' },
    hints: ['Necesitas saber cuántas veces aparece cada valor.', 'Cuenta con un diccionario: <code>cuenta[n] = cuenta.get(n, 0) + 1</code>.', 'En cuanto una cuenta pase de <code>len(nums) // 2</code>, regresa ese valor.'],
    cases: [{ args: [[3, 2, 3]], expect: 3 }, { args: [[2, 2, 1, 1, 1, 2, 2]], expect: 2 }, { args: [[1]], expect: 1 }, { args: [[6, 5, 5]], expect: 5 }, { args: [[4, 4, 4, 1, 2]], expect: 4 }],
    perf: { gen: 'n = 20001\nargs = [list(range(2, 10002)) + [1] * 10001]\nexpect = 1', limit: 400 },
    cx: { time: 'O(n)', space: 'O(n)' },
    insight: 'Contar con un diccionario resuelve casi cualquier "cuál aparece más". Existe un truco (Boyer-Moore) que lo hace con O(1) de memoria: búscalo cuando domines este.',
  }));

  unit('punteros').lessons.push(P({
    id: 'remove-duplicates', lc: 26, title: 'Remove Duplicates from Sorted Array', diff: 'Fácil', fn: 'removeDuplicates',
    statement: '<p><code>nums</code> está ordenada. Quita los repetidos <b>en el lugar</b> para que los primeros <code>k</code> elementos sean los valores únicos en orden, y regresa <code>k</code>. Lo que quede después de la posición k no importa.</p>',
    examples: [{ i: 'nums = [1, 1, 2]', o: '2, y nums empieza con [1, 2]' }, { i: 'nums = [0,0,1,1,1,2,2,3,3,4]', o: '5, y nums empieza con [0, 1, 2, 3, 4]' }],
    quiz: { q: 'La lista está ordenada. ¿Dónde quedan siempre los repetidos?', opts: ['Juntos, uno pegado al otro', 'Al final', 'Al principio', 'En cualquier lugar'], a: 0, why: 'Por eso basta comparar cada valor con el último que conservaste.' },
    sol: `def removeDuplicates(nums):
    escribir = 1
    for leer in range(1, len(nums)):
        if nums[leer] != nums[escribir - 1]:
            nums[escribir] = nums[leer]
            escribir += 1
    return escribir`,
    blanks: `def removeDuplicates(nums):
    escribir = 1
    for leer in range(1, len(nums)):
        if nums[leer] ⟦!=⟧ nums[⟦escribir - 1⟧]:
            nums[⟦escribir⟧] = nums[leer]
            escribir += 1
    return ⟦escribir⟧`,
    call: 'removeDuplicates([0, 0, 1, 1, 1, 2, 2, 3])',
    notes: { 2: 'El primer valor siempre se queda: empezamos a escribir en la posición 1.', 4: '¿Es distinto al último que conservamos?', 5: 'Es nuevo: lo copiamos a la siguiente posición libre.', 7: '<code>escribir</code> es cuántos únicos quedaron.' },
    hints: ['Es el patrón lector y escritor de Move Zeroes.', 'Compara <code>nums[leer]</code> con el último valor que conservaste: <code>nums[escribir - 1]</code>.', 'Si es distinto, cópialo en <code>nums[escribir]</code> y avanza <code>escribir</code>. Al final regresa <code>escribir</code>.'],
    cases: [{ args: [[1, 1, 2]], expect: [1, 2] }, { args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], expect: [0, 1, 2, 3, 4] }, { args: [[1]], expect: [1] }, { args: [[1, 2, 3]], expect: [1, 2, 3] }, { args: [[-1, -1, -1]], expect: [-1] }],
    cmp: 'prefixk',
    perf: { gen: 'n = 200000\nargs = [[i // 2 for i in range(n)]]\nexpect = list(range(n // 2))', limit: 500 },
    cx: { time: 'O(n)', space: 'O(1)' },
    insight: 'Cuando la lista está ordenada, "repetido" significa "igual al anterior". Eso convierte el problema en un solo recorrido.',
  }));

  unit('ventana').lessons.push(P({
    id: 'contains-duplicate-ii', lc: 219, title: 'Contains Duplicate II', diff: 'Fácil', fn: 'containsNearbyDuplicate',
    statement: '<p>Regresa <code>True</code> si hay dos índices distintos <code>i</code> y <code>j</code> con <code>nums[i] == nums[j]</code> y <code>|i − j| ≤ k</code>.</p>',
    examples: [{ i: 'nums = [1, 2, 3, 1], k = 3', o: 'True' }, { i: 'nums = [1, 2, 3, 1, 2, 3], k = 2', o: 'False' }],
    quiz: { q: 'La ventana guarda los últimos k números. Si ya tiene más de k, ¿cuál sale?', opts: ['nums[der − k], el más viejo', 'nums[der], el que acaba de entrar', 'El más grande', 'Ninguno'], a: 0, why: 'La ventana avanza: el que sale es el que quedó a distancia mayor que k.' },
    sol: `def containsNearbyDuplicate(nums, k):
    ventana = set()
    for der in range(len(nums)):
        if nums[der] in ventana:
            return True
        ventana.add(nums[der])
        if len(ventana) > k:
            ventana.remove(nums[der - k])
    return False`,
    blanks: `def containsNearbyDuplicate(nums, k):
    ventana = set()
    for der in range(len(nums)):
        if nums[der] ⟦in⟧ ventana:
            return True
        ventana.⟦add⟧(nums[der])
        if len(ventana) ⟦>⟧ k:
            ventana.remove(nums[⟦der - k⟧])
    return False`,
    call: 'containsNearbyDuplicate([1, 2, 3, 1, 2, 3], 2)',
    notes: { 4: '¿Este número ya está entre los últimos k?', 6: 'Entra a la ventana.', 8: 'La ventana se pasó de k: sale el más viejo.' },
    hints: ['Solo importan los números que están a distancia ≤ k de la posición actual.', 'Mantén un set con los últimos k números (una ventana).', 'Si <code>nums[der]</code> ya está en el set, hay duplicado cercano. Si el set pasa de k, quita <code>nums[der − k]</code>.'],
    cases: [{ args: [[1, 2, 3, 1], 3], expect: true }, { args: [[1, 0, 1, 1], 1], expect: true }, { args: [[1, 2, 3, 1, 2, 3], 2], expect: false }, { args: [[1, 1], 0], expect: false }, { args: [[99, 99], 2], expect: true }, { args: [[1, 2, 1], 1], expect: false }],
    perf: { gen: 'n = 20000\nargs = [list(range(n)), n]\nexpect = False', limit: 500 },
    cx: { time: 'O(n)', space: 'O(min(n, k))' },
    insight: 'Una ventana no siempre es una suma: aquí es un set con los últimos k elementos.',
  }));

  unit('pila').lessons.push(P({
    id: 'eval-rpn', lc: 150, title: 'Evaluate Reverse Polish Notation', diff: 'Media', fn: 'evalRPN',
    statement: '<p>Evalúa una expresión en notación polaca inversa: los operadores van <b>después</b> de sus números. <code>["2","1","+","3","*"]</code> significa <code>(2 + 1) × 3</code>. La división trunca hacia cero.</p>',
    examples: [{ i: 'tokens = ["2","1","+","3","*"]', o: '9' }, { i: 'tokens = ["4","13","5","/","+"]', o: '6', w: '4 + (13 / 5) = 4 + 2' }],
    quiz: { q: 'Llega un operador. ¿Qué sacas primero de la pila?', opts: ['El segundo número de la operación (b); el primero (a) está debajo', 'El primero (a)', 'Toda la pila', 'Nada'], a: 0, why: 'El último que entró es el de la derecha de la operación. En la resta y la división el orden importa.' },
    sol: `def evalRPN(tokens):
    pila = []
    for t in tokens:
        if t in "+-*/":
            b = pila.pop()
            a = pila.pop()
            if t == "+":
                pila.append(a + b)
            elif t == "-":
                pila.append(a - b)
            elif t == "*":
                pila.append(a * b)
            else:
                pila.append(int(a / b))
        else:
            pila.append(int(t))
    return pila[0]`,
    blanks: `def evalRPN(tokens):
    pila = []
    for t in tokens:
        if t in "+-*/":
            b = pila.⟦pop()⟧
            a = pila.⟦pop()⟧
            if t == "+":
                pila.append(a + b)
            elif t == "-":
                pila.append(a - b)
            elif t == "*":
                pila.append(a * b)
            else:
                pila.append(⟦int(a / b)⟧)
        else:
            pila.append(⟦int(t)⟧)
    return pila[0]`,
    call: 'evalRPN(["4", "13", "5", "/", "+"])',
    notes: { 4: '¿Es un operador? Un número negativo como "-11" no entra aquí porque no es uno de esos cuatro caracteres solos.', 5: 'Primero sale el de la derecha…', 6: '…y debajo estaba el de la izquierda.', 14: '<code>int(a / b)</code> trunca hacia cero. <code>a // b</code> redondea hacia abajo y falla con negativos.', 16: 'Es un número: lo apilamos.' },
    hints: ['Cada número espera a que llegue su operador. ¿Qué estructura guarda "lo pendiente" y te da lo último?', 'Usa una pila: los números entran; con un operador sacas dos, operas y metes el resultado.', 'Cuidado con el orden: el primer <code>pop()</code> es <code>b</code>. Para dividir usa <code>int(a / b)</code>.'],
    cases: [{ args: [['2', '1', '+', '3', '*']], expect: 9 }, { args: [['4', '13', '5', '/', '+']], expect: 6 }, { args: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], expect: 22 }, { args: [['3']], expect: 3 }, { args: [['7', '-2', '/']], expect: -3 }],
    cx: { time: 'O(n)', space: 'O(n)' },
    insight: 'Cuando algo queda "pendiente" hasta que llega lo que lo completa, piensa en una pila.',
  }));

  unit('binaria').lessons.push(P({
    id: 'find-min-rotated', lc: 153, title: 'Find Minimum in Rotated Sorted Array', diff: 'Media', fn: 'findMin',
    statement: '<p>Una lista ordenada y sin repetidos fue <b>rotada</b>: <code>[0,1,2,4,5,6,7]</code> pudo quedar como <code>[4,5,6,7,0,1,2]</code>. Regresa el mínimo en O(log n).</p>',
    examples: [{ i: 'nums = [3, 4, 5, 1, 2]', o: '1' }, { i: 'nums = [11, 13, 15, 17]', o: '11' }],
    quiz: { q: 'Si <code>nums[mid] &gt; nums[hi]</code>, ¿dónde está el mínimo?', opts: ['A la derecha de mid', 'A la izquierda de mid', 'Es mid', 'No se puede saber'], a: 0, why: 'Si el centro es mayor que el final, la "caída" (donde está el mínimo) quedó a la derecha.' },
    sol: `def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
    blanks: `def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo ⟦<⟧ hi:
        mid = (lo + hi) // 2
        if nums[mid] ⟦>⟧ nums[hi]:
            lo = mid + 1
        else:
            hi = ⟦mid⟧
    return nums[⟦lo⟧]`,
    call: 'findMin([4, 5, 6, 7, 0, 1, 2])',
    notes: { 3: 'Aquí paramos cuando <code>lo == hi</code>: queda un solo candidato.', 5: 'Comparamos contra el final, no contra target.', 6: 'La caída está a la derecha.', 8: 'mid puede ser el mínimo: no lo descartamos (<code>hi = mid</code>, sin −1).' },
    hints: ['No buscas un target: buscas dónde "cae" la lista. Compara el centro con algún extremo.', 'Si <code>nums[mid] &gt; nums[hi]</code>, el mínimo está a la derecha de mid. Si no, está en mid o a su izquierda.', 'Usa <code>while lo &lt; hi</code>, <code>lo = mid + 1</code> o <code>hi = mid</code>, y regresa <code>nums[lo]</code>.'],
    cases: [{ args: [[3, 4, 5, 1, 2]], expect: 1 }, { args: [[4, 5, 6, 7, 0, 1, 2]], expect: 0 }, { args: [[11, 13, 15, 17]], expect: 11 }, { args: [[2, 1]], expect: 1 }, { args: [[1]], expect: 1 }, { args: [[5, 1, 2, 3, 4]], expect: 1 }],
    perf: { gen: 'n = 100000\nnums = list(range(n // 3, n)) + list(range(n // 3))\ncalls = [(nums,)] * 3000\nexpects = [0] * 3000\nn = 3000', limit: 300, desc: '3,000 búsquedas en una lista de 100,000' },
    cx: { time: 'O(log n)', space: 'O(1)' },
    insight: 'La búsqueda binaria no necesita un target: basta con una pregunta que te diga de qué lado seguir.',
  }));

  unit('prefijos').lessons.push(P({
    id: 'pivot-index', lc: 724, title: 'Find Pivot Index', diff: 'Fácil', fn: 'pivotIndex',
    statement: '<p>Regresa el primer índice <code>i</code> donde la suma de todo lo que está a su izquierda es igual a la suma de todo lo que está a su derecha (sin contar <code>nums[i]</code>). Si no hay, regresa <code>-1</code>.</p>',
    examples: [{ i: 'nums = [1, 7, 3, 6, 5, 6]', o: '3', w: '1 + 7 + 3 = 11 = 5 + 6' }, { i: 'nums = [1, 2, 3]', o: '-1' }],
    quiz: { q: 'Sabes la suma total y la suma a la izquierda de i. ¿Cuánto suma la derecha?', opts: ['total − izquierda − nums[i]', 'total − izquierda', 'total − nums[i]', 'izquierda − nums[i]'], a: 0, why: 'Todo lo que no está a la izquierda ni en i, está a la derecha.' },
    sol: `def pivotIndex(nums):
    total = sum(nums)
    izquierda = 0
    for i, n in enumerate(nums):
        if izquierda == total - izquierda - n:
            return i
        izquierda += n
    return -1`,
    blanks: `def pivotIndex(nums):
    total = ⟦sum(nums)⟧
    izquierda = 0
    for i, n in enumerate(nums):
        if izquierda == ⟦total - izquierda - n⟧:
            return i
        izquierda ⟦+=⟧ n
    return -1`,
    call: 'pivotIndex([1, 7, 3, 6, 5, 6])',
    notes: { 2: 'Sumamos todo una sola vez.', 5: 'La derecha se calcula sin recorrerla: total − izquierda − n.', 7: 'n pasa a formar parte de la izquierda.' },
    hints: ['Sumar izquierda y derecha para cada i es O(n²).', 'Calcula el total una vez y lleva la suma de la izquierda mientras avanzas.', 'La derecha es <code>total − izquierda − n</code>. Compara y después suma <code>n</code> a la izquierda.'],
    cases: [{ args: [[1, 7, 3, 6, 5, 6]], expect: 3 }, { args: [[1, 2, 3]], expect: -1 }, { args: [[2, 1, -1]], expect: 0 }, { args: [[0]], expect: 0 }, { args: [[-1, -1, 0, 1, 1, 0]], expect: 5 }],
    perf: { gen: 'n = 50001\nargs = [[1] * n]\nexpect = n // 2', limit: 600 },
    cx: { time: 'O(n)', space: 'O(1)' },
    insight: 'Si conoces el total, "lo que falta" sale de una resta: no necesitas recorrerlo.',
  }));

  /* ───────────── Banco de exámenes ───────────── */
  const E = (o) => ({ kind: 'examen', ...o });
  const bank = {
    fundamentos: [
      E({ id: 'x-build-array', lc: 1920, title: 'Build Array from Permutation', diff: 'Fácil', fn: 'buildArray',
        statement: '<p><code>nums</code> contiene los números del 0 al n − 1, sin repetir. Regresa una lista <code>ans</code> donde <code>ans[i] = nums[nums[i]]</code>.</p>',
        examples: [{ i: 'nums = [0, 2, 1, 5, 3, 4]', o: '[0, 1, 2, 4, 5, 3]' }],
        sol: `def buildArray(nums):
    ans = []
    for i in range(len(nums)):
        ans.append(nums[nums[i]])
    return ans`,
        cases: [{ args: [[0, 2, 1, 5, 3, 4]], expect: [0, 1, 2, 4, 5, 3] }, { args: [[5, 0, 1, 2, 3, 4]], expect: [4, 5, 0, 1, 2, 3] }, { args: [[0]], expect: [0] }, { args: [[1, 0]], expect: [0, 1] }],
        cx: { time: 'O(n)', space: 'O(n)' } }),
      E({ id: 'x-good-pairs', lc: 1512, title: 'Number of Good Pairs', diff: 'Fácil', fn: 'numIdenticalPairs',
        statement: '<p>Cuenta las parejas de índices <code>(i, j)</code> con <code>i &lt; j</code> y <code>nums[i] == nums[j]</code>. Debe funcionar rápido con 20,000 números.</p>',
        examples: [{ i: 'nums = [1, 2, 3, 1, 1, 3]', o: '4' }, { i: 'nums = [1, 1, 1, 1]', o: '6' }],
        sol: `def numIdenticalPairs(nums):
    cuenta = {}
    total = 0
    for n in nums:
        total += cuenta.get(n, 0)
        cuenta[n] = cuenta.get(n, 0) + 1
    return total`,
        cases: [{ args: [[1, 2, 3, 1, 1, 3]], expect: 4 }, { args: [[1, 1, 1, 1]], expect: 6 }, { args: [[1, 2, 3]], expect: 0 }, { args: [[5]], expect: 0 }],
        perf: { gen: 'n = 20000\nargs = [[7] * n]\nexpect = n * (n - 1) // 2', limit: 500 },
        cx: { time: 'O(n)', space: 'O(n)' } }),
    ],
    hashmap: [
      E({ id: 'x-ransom-note', lc: 383, title: 'Ransom Note', diff: 'Fácil', fn: 'canConstruct',
        statement: '<p>Regresa <code>True</code> si puedes escribir <code>ransomNote</code> usando las letras de <code>magazine</code>. Cada letra de magazine se usa una sola vez.</p>',
        examples: [{ i: 'ransomNote = "aa", magazine = "aab"', o: 'True' }, { i: 'ransomNote = "aa", magazine = "ab"', o: 'False' }],
        sol: `def canConstruct(ransomNote, magazine):
    cuenta = {}
    for c in magazine:
        cuenta[c] = cuenta.get(c, 0) + 1
    for c in ransomNote:
        if cuenta.get(c, 0) == 0:
            return False
        cuenta[c] -= 1
    return True`,
        cases: [{ args: ['a', 'b'], expect: false }, { args: ['aa', 'ab'], expect: false }, { args: ['aa', 'aab'], expect: true }, { args: ['abc', 'cbad'], expect: true }, { args: ['hola', 'aloh'], expect: true }],
        perf: { gen: 'n = 50000\nargs = ["a" * n, "b" * n + "a" * n]\nexpect = True', limit: 1500 },
        cx: { time: 'O(n + m)', space: 'O(k)' } }),
      E({ id: 'x-longest-consecutive', lc: 128, title: 'Longest Consecutive Sequence', diff: 'Media', fn: 'longestConsecutive',
        statement: '<p>Regresa el largo de la secuencia más larga de números <b>consecutivos</b> (como 1, 2, 3, 4) que aparecen en <code>nums</code>, en cualquier orden. Busca O(n).</p>',
        examples: [{ i: 'nums = [100, 4, 200, 1, 3, 2]', o: '4', w: '1, 2, 3, 4' }],
        sol: `def longestConsecutive(nums):
    s = set(nums)
    mejor = 0
    for x in s:
        if x - 1 not in s:
            y = x
            while y + 1 in s:
                y += 1
            mejor = max(mejor, y - x + 1)
    return mejor`,
        cases: [{ args: [[100, 4, 200, 1, 3, 2]], expect: 4 }, { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expect: 9 }, { args: [[]], expect: 0 }, { args: [[1, 2, 0, 1]], expect: 3 }, { args: [[9]], expect: 1 }],
        perf: { gen: 'n = 100000\nargs = [list(range(n, 0, -1))]\nexpect = n', limit: 1500 },
        cx: { time: 'O(n)', space: 'O(n)' } }),
    ],
    punteros: [
      E({ id: 'x-squares-sorted', lc: 977, title: 'Squares of a Sorted Array', diff: 'Fácil', fn: 'sortedSquares',
        statement: '<p><code>nums</code> está ordenada (puede tener negativos). Regresa los cuadrados de cada número, también ordenados.</p>',
        examples: [{ i: 'nums = [-4, -1, 0, 3, 10]', o: '[0, 1, 9, 16, 100]' }],
        sol: `def sortedSquares(nums):
    res = [0] * len(nums)
    izq, der = 0, len(nums) - 1
    for k in range(len(nums) - 1, -1, -1):
        if abs(nums[izq]) > abs(nums[der]):
            res[k] = nums[izq] * nums[izq]
            izq += 1
        else:
            res[k] = nums[der] * nums[der]
            der -= 1
    return res`,
        cases: [{ args: [[-4, -1, 0, 3, 10]], expect: [0, 1, 9, 16, 100] }, { args: [[-7, -3, 2, 3, 11]], expect: [4, 9, 9, 49, 121] }, { args: [[1]], expect: [1] }, { args: [[-5, -3]], expect: [9, 25] }, { args: [[0, 0]], expect: [0, 0] }],
        cx: { time: 'O(n)', space: 'O(n)' } }),
      E({ id: 'x-merge-sorted', lc: 88, title: 'Merge Sorted Array', diff: 'Fácil', fn: 'merge',
        statement: '<p><code>nums1</code> tiene <code>m</code> números ordenados seguidos de <code>n</code> ceros de espacio. <code>nums2</code> tiene <code>n</code> números ordenados. Mezcla todo dentro de <code>nums1</code>, <b>en el lugar</b> y ordenado. La función no regresa nada.</p>',
        examples: [{ i: 'nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3', o: 'nums1 queda [1,2,2,3,5,6]' }],
        sol: `def merge(nums1, m, nums2, n):
    i, j = m - 1, n - 1
    for k in range(m + n - 1, -1, -1):
        if j < 0:
            break
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1`,
        cases: [{ args: [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], expect: [1, 2, 2, 3, 5, 6] }, { args: [[1], 1, [], 0], expect: [1] }, { args: [[0], 0, [1], 1], expect: [1] }, { args: [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3], expect: [1, 2, 3, 4, 5, 6] }, { args: [[2, 0], 1, [1], 1], expect: [1, 2] }],
        cmp: 'inplace0',
        cx: { time: 'O(m + n)', space: 'O(1)' } }),
    ],
    ventana: [
      E({ id: 'x-min-subarray', lc: 209, title: 'Minimum Size Subarray Sum', diff: 'Media', fn: 'minSubArrayLen',
        statement: '<p>Todos los números son positivos. Regresa el largo del subarreglo contiguo <b>más corto</b> cuya suma sea mayor o igual a <code>target</code>, o 0 si no existe.</p>',
        examples: [{ i: 'target = 7, nums = [2, 3, 1, 2, 4, 3]', o: '2', w: '[4, 3]' }],
        sol: `def minSubArrayLen(target, nums):
    izq = 0
    suma = 0
    mejor = len(nums) + 1
    for der in range(len(nums)):
        suma += nums[der]
        while suma >= target:
            mejor = min(mejor, der - izq + 1)
            suma -= nums[izq]
            izq += 1
    return 0 if mejor > len(nums) else mejor`,
        cases: [{ args: [7, [2, 3, 1, 2, 4, 3]], expect: 2 }, { args: [4, [1, 4, 4]], expect: 1 }, { args: [11, [1, 1, 1, 1, 1, 1, 1, 1]], expect: 0 }, { args: [15, [1, 2, 3, 4, 5]], expect: 5 }, { args: [6, [10, 2, 3]], expect: 1 }],
        perf: { gen: 'n = 20000\nargs = [n, [1] * n]\nexpect = n', limit: 800 },
        cx: { time: 'O(n)', space: 'O(1)' } }),
      E({ id: 'x-max-vowels', lc: 1456, title: 'Maximum Number of Vowels in a Substring', diff: 'Media', fn: 'maxVowels',
        statement: '<p>Regresa el mayor número de vocales (a, e, i, o, u) en cualquier substring de <code>s</code> de largo exactamente <code>k</code>.</p>',
        examples: [{ i: 's = "abciiidef", k = 3', o: '3', w: '"iii"' }],
        sol: `def maxVowels(s, k):
    vocales = set("aeiou")
    actual = sum(1 for c in s[:k] if c in vocales)
    mejor = actual
    for der in range(k, len(s)):
        actual += (s[der] in vocales) - (s[der - k] in vocales)
        mejor = max(mejor, actual)
    return mejor`,
        cases: [{ args: ['abciiidef', 3], expect: 3 }, { args: ['aeiou', 2], expect: 2 }, { args: ['leetcode', 3], expect: 2 }, { args: ['rhythms', 4], expect: 0 }, { args: ['tryhard', 4], expect: 1 }],
        perf: { gen: 'n = 100000\nargs = ["ab" * (n // 2), n // 2]\nexpect = n // 4', limit: 800 },
        cx: { time: 'O(n)', space: 'O(1)' } }),
    ],
    pila: [
      E({ id: 'x-baseball', lc: 682, title: 'Baseball Game', diff: 'Fácil', fn: 'calPoints',
        statement: '<p>Recibes operaciones: un número entero (anota esos puntos), <code>"+"</code> (anota la suma de los dos últimos), <code>"D"</code> (anota el doble del último) o <code>"C"</code> (borra el último). Regresa la suma de todos los puntos al final.</p>',
        examples: [{ i: 'ops = ["5","2","C","D","+"]', o: '30', w: '5, 10, 15' }],
        sol: `def calPoints(operations):
    pila = []
    for op in operations:
        if op == "+":
            pila.append(pila[-1] + pila[-2])
        elif op == "D":
            pila.append(2 * pila[-1])
        elif op == "C":
            pila.pop()
        else:
            pila.append(int(op))
    return sum(pila)`,
        cases: [{ args: [['5', '2', 'C', 'D', '+']], expect: 30 }, { args: [['5', '-2', '4', 'C', 'D', '9', '+', '+']], expect: 27 }, { args: [['1', 'C']], expect: 0 }, { args: [['3']], expect: 3 }],
        cx: { time: 'O(n)', space: 'O(n)' } }),
      E({ id: 'x-make-good', lc: 1544, title: 'Make The String Great', diff: 'Fácil', fn: 'makeGood',
        statement: '<p>Mientras haya dos letras pegadas que sean la misma letra en distinta mayúscula/minúscula (como <code>"aA"</code> o <code>"Bb"</code>), bórralas las dos. Regresa el string final.</p>',
        examples: [{ i: 's = "leEeetcode"', o: '"leetcode"' }, { i: 's = "abBAcC"', o: '""' }],
        sol: `def makeGood(s):
    pila = []
    for c in s:
        if pila and pila[-1] != c and pila[-1].lower() == c.lower():
            pila.pop()
        else:
            pila.append(c)
    return "".join(pila)`,
        cases: [{ args: ['leEeetcode'], expect: 'leetcode' }, { args: ['abBAcC'], expect: '' }, { args: ['s'], expect: 's' }, { args: ['Pp'], expect: '' }, { args: ['mC'], expect: 'mC' }],
        perf: { gen: 'n = 200000\nargs = ["a" * n + "A" * n]\nexpect = ""', limit: 800 },
        cx: { time: 'O(n)', space: 'O(n)' } }),
    ],
    binaria: [
      E({ id: 'x-search-2d', lc: 74, title: 'Search a 2D Matrix', diff: 'Media', fn: 'searchMatrix',
        statement: '<p>Cada fila de la matriz está ordenada y el primer número de cada fila es mayor que el último de la anterior. Regresa <code>True</code> si <code>target</code> está. Debe ser O(log(m·n)).</p>',
        examples: [{ i: 'matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3', o: 'True' }],
        sol: `def searchMatrix(matrix, target):
    filas, cols = len(matrix), len(matrix[0])
    lo, hi = 0, filas * cols - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        valor = matrix[mid // cols][mid % cols]
        if valor == target:
            return True
        if valor < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,
        cases: [{ args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], expect: true }, { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], expect: false }, { args: [[[1]], 1], expect: true }, { args: [[[1, 3]], 2], expect: false }, { args: [[[1], [3]], 3], expect: true }],
        perf: { gen: 'm = 300\nmatrix = [list(range(r * m, r * m + m)) for r in range(m)]\ncalls = [(matrix, t) for t in range(m * m - 2000, m * m)]\nexpects = [True] * 2000\nn = 2000', limit: 300, desc: '2,000 búsquedas en una matriz de 300 × 300' },
        cx: { time: 'O(log(m·n))', space: 'O(1)' } }),
      E({ id: 'x-peak-mountain', lc: 852, title: 'Peak Index in a Mountain Array', diff: 'Media', fn: 'peakIndexInMountainArray',
        statement: '<p><code>arr</code> sube estrictamente y luego baja estrictamente (una "montaña"). Regresa el índice de la cima en O(log n).</p>',
        examples: [{ i: 'arr = [0, 2, 1, 0]', o: '1' }],
        sol: `def peakIndexInMountainArray(arr):
    lo, hi = 0, len(arr) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if arr[mid] < arr[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
        cases: [{ args: [[0, 1, 0]], expect: 1 }, { args: [[0, 2, 1, 0]], expect: 1 }, { args: [[0, 10, 5, 2]], expect: 1 }, { args: [[3, 4, 5, 1]], expect: 2 }, { args: [[1, 3, 5, 7, 6, 2]], expect: 3 }],
        perf: { gen: 'arr = list(range(50000)) + list(range(49998, -1, -1))\ncalls = [(arr,)] * 3000\nexpects = [49999] * 3000\nn = 3000', limit: 300, desc: '3,000 búsquedas en una lista de 100,000' },
        cx: { time: 'O(log n)', space: 'O(1)' } }),
    ],
    prefijos: [
      E({ id: 'x-product-except-self', lc: 238, title: 'Product of Array Except Self', diff: 'Media', fn: 'productExceptSelf',
        statement: '<p>Regresa una lista donde la posición <code>i</code> tiene el producto de todos los números <b>excepto</b> <code>nums[i]</code>. Sin usar división, en O(n).</p>',
        examples: [{ i: 'nums = [1, 2, 3, 4]', o: '[24, 12, 8, 6]' }],
        sol: `def productExceptSelf(nums):
    n = len(nums)
    res = [1] * n
    izq = 1
    for i in range(n):
        res[i] = izq
        izq *= nums[i]
    der = 1
    for i in range(n - 1, -1, -1):
        res[i] *= der
        der *= nums[i]
    return res`,
        cases: [{ args: [[1, 2, 3, 4]], expect: [24, 12, 8, 6] }, { args: [[-1, 1, 0, -3, 3]], expect: [0, 0, 9, 0, 0] }, { args: [[2, 3]], expect: [3, 2] }, { args: [[0, 0]], expect: [0, 0] }, { args: [[5, 1, 1]], expect: [1, 5, 5] }],
        perf: { gen: 'n = 20000\nargs = [[1] * n]\nexpect = [1] * n', limit: 800 },
        cx: { time: 'O(n)', space: 'O(1) extra' } }),
      E({ id: 'x-contiguous-array', lc: 525, title: 'Contiguous Array', diff: 'Media', fn: 'findMaxLength',
        statement: '<p><code>nums</code> solo tiene 0 y 1. Regresa el largo del subarreglo contiguo más largo con la misma cantidad de ceros que de unos.</p>',
        examples: [{ i: 'nums = [0, 1, 0]', o: '2' }, { i: 'nums = [0,1,1,1,1,1,0,0,0]', o: '6' }],
        sol: `def findMaxLength(nums):
    primero = {0: -1}
    balance = 0
    mejor = 0
    for i, x in enumerate(nums):
        balance += 1 if x == 1 else -1
        if balance in primero:
            mejor = max(mejor, i - primero[balance])
        else:
            primero[balance] = i
    return mejor`,
        cases: [{ args: [[0, 1]], expect: 2 }, { args: [[0, 1, 0]], expect: 2 }, { args: [[0, 1, 1, 1, 1, 1, 0, 0, 0]], expect: 6 }, { args: [[1, 1, 1]], expect: 0 }, { args: [[0, 0, 1, 0, 0, 0, 1, 1]], expect: 6 }],
        perf: { gen: 'n = 20000\nargs = [[0, 1] * (n // 2)]\nexpect = n', limit: 800 },
        cx: { time: 'O(n)', space: 'O(n)' } }),
    ],
  };

  const Q = (q, opts, a, why, code) => ({ t: 'quiz', q, opts, a, why, code });
  const questions = {
    fundamentos: [
      Q('¿Cómo queda <code>nums</code>?', ['[0, 1, 2]', '[10, 20, 30]', '[1, 2, 3]', 'Error'], 0, '<code>i</code> es el índice (0, 1, 2) y se guarda como valor en cada posición.', `nums = [10, 20, 30]
for i in range(len(nums)):
    nums[i] = i`),
      Q('¿Qué complejidad tiene si <code>b</code> es una lista de tamaño m y <code>a</code> de tamaño n?', ['O(n · m)', 'O(n)', 'O(n + m)', 'O(1)'], 0, 'Cada <code>x in b</code> sobre una lista recorre b. Con un set sería O(n + m).', `for x in a:
    if x in b:
        print(x)`),
      Q('¿Qué imprime?', ['5 True False', '5 True True', 'None True False', 'Error'], 0, '<code>get</code> regresa el default si no hay llave; <code>in</code> revisa llaves, no valores.', `d = {"a": 1}
print(d.get("b", 5), "a" in d, 1 in d)`),
    ],
    hashmap: [
      Q('Te piden saber si dos strings tienen las mismas letras con las mismas cantidades. ¿Qué haces?', ['Contar letras con un diccionario y comparar', 'Comparar letra por letra en orden', 'Ver si tienen la misma longitud', 'Usar dos punteros desde los extremos'], 0, 'Cantidades iguales = mismas cuentas.'),
      Q('En Two Sum con diccionario, ¿por qué preguntas antes de anotar el número actual?', ['Para no emparejar un número consigo mismo', 'Porque es más rápido', 'Para que el diccionario quede ordenado', 'No importa el orden'], 0, 'Si anotas primero, con target = 2·n te encontrarías a ti mismo.'),
      Q('Guardar en un set todos los elementos vistos usa…', ['O(n) de memoria', 'O(1) de memoria', 'O(log n) de memoria', 'O(n²) de memoria'], 0, 'En el peor caso guardas todos.'),
    ],
    punteros: [
      Q('Lista ordenada: ¿existe una pareja que sume k? Sin memoria extra. ¿Qué usas?', ['Dos punteros, uno en cada extremo', 'Un diccionario', 'Dos ciclos anidados', 'Una pila'], 0, 'Lo ordenado te deja decidir qué puntero mover.'),
      Q('¿Cuántas vueltas da el ciclo?', ['2', '4', '5', '3'], 0, 'izq/der: (0,4) → (1,3) → (2,2): se detiene cuando izq ya no es menor que der.', `izq, der = 0, 4
while izq < der:
    izq += 1
    der -= 1`),
      Q('Quitar en el lugar todos los valores iguales a x. ¿Qué patrón?', ['Lector y escritor', 'Ventana deslizante', 'Búsqueda binaria', 'Sumas prefijo'], 0, 'Uno recorre todo; el otro solo avanza cuando hay algo que conservar.'),
    ],
    ventana: [
      Q('¿Cuál es un problema de ventana deslizante?', ['Subarreglo contiguo más largo con suma ≤ k (números positivos)', 'Dos números cualesquiera que sumen k', 'Validar paréntesis', 'Buscar en una lista ordenada'], 0, 'Contiguo + "el más largo/corto que cumple" = ventana.'),
      Q('La ventana va de <code>izq = 3</code> a <code>der = 7</code>. ¿Cuántos elementos tiene?', ['5', '4', '3', '7'], 0, '<code>der − izq + 1</code> = 5.'),
      Q('¿Por qué la ventana variable de "suma ≤ k" pide números positivos?', ['Con negativos, sacar un elemento puede subir la suma y ya no sabes cuándo mover izq', 'Porque Python no suma negativos', 'Por estilo', 'No hace falta'], 0, 'La ventana funciona cuando crecer siempre sube la suma y achicar siempre la baja.'),
    ],
    pila: [
      Q('¿Cómo queda <code>p</code>?', ['[1, 3]', '[1, 2, 3]', '[3]', '[2, 3]'], 0, '<code>pop()</code> saca el último (el 2).', `p = []
p.append(1)
p.append(2)
p.pop()
p.append(3)`),
      Q('"Para cada día, ¿cuál es el siguiente día con valor mayor?" ¿Qué patrón?', ['Pila monótona', 'Búsqueda binaria', 'Dos punteros desde los extremos', 'Sumas prefijo'], 0, 'Los que esperan respuesta se guardan en una pila.'),
      Q('Validar que <code>&lt;a&gt;&lt;b&gt;&lt;/b&gt;&lt;/a&gt;</code> está bien anidado. ¿Qué usas?', ['Una pila', 'Un set', 'Una ventana', 'Ordenar'], 0, 'La última etiqueta que se abrió es la primera que debe cerrarse.'),
    ],
    binaria: [
      Q('Con 1,000,000 de elementos ordenados, ¿cuántos pasos máximo da la búsqueda binaria?', ['Unos 20', 'Unos 1,000', 'Unos 500,000', '1,000,000'], 0, '2²⁰ ≈ 1,000,000: cada paso parte a la mitad.'),
      Q('¿Cuánto vale <code>mid</code>?', ['4', '5', '4.5', '9'], 0, '<code>//</code> divide sin decimales: 9 // 2 = 4.', `lo, hi = 0, 9
mid = (lo + hi) // 2`),
      Q('¿Qué necesita un problema para usar búsqueda binaria?', ['Poder descartar una mitad en cada paso (por ejemplo, datos ordenados)', 'Que la lista sea corta', 'Que no haya negativos', 'Que haya un diccionario'], 0, 'Lo importante es poder decidir de qué lado seguir.'),
    ],
    prefijos: [
      Q('¿Cuánto suma <code>nums[1..2]</code>?', ['pre[3] − pre[1] = 10', 'pre[2] − pre[1] = 4', 'pre[3] = 12', 'pre[2] = 6'], 0, '<code>nums[1] + nums[2]</code> = 4 + 6 = 10.', `nums = [2, 4, 6]
pre  = [0, 2, 6, 12]`),
      Q('Muchas consultas de "suma del rango [l, r]" sobre el mismo arreglo. ¿Qué haces?', ['Prefijos: O(n) una vez y O(1) por consulta', 'Sumar el rango en cada consulta', 'Ordenar el arreglo', 'Una pila'], 0, 'Precalculas una vez y cada consulta es una resta.'),
      Q('En Subarray Sum Equals K, ¿por qué <code>vistos</code> empieza con <code>{0: 1}</code>?', ['Para contar los subarreglos que empiezan en el índice 0', 'Para evitar errores de llave', 'Porque k nunca es 0', 'No hace falta'], 0, 'Un subarreglo desde el inicio tiene prefijo anterior 0.'),
    ],
  };

  const exams = [
    { id: 'fundamentos', title: 'Fundamentos', sub: 'Sintaxis y complejidad', units: ['sintaxis', 'complejidad'], pools: ['fundamentos'], np: 2, nq: 3, minutes: 25 },
    { id: 'hashmap', title: 'Hash map y set', units: ['hashmap'], pools: ['hashmap'], np: 2, nq: 3, minutes: 35 },
    { id: 'punteros', title: 'Dos punteros', units: ['punteros'], pools: ['punteros'], np: 2, nq: 3, minutes: 35 },
    { id: 'ventana', title: 'Ventana deslizante', units: ['ventana'], pools: ['ventana'], np: 2, nq: 3, minutes: 35 },
    { id: 'pila', title: 'Pila', units: ['pila'], pools: ['pila'], np: 2, nq: 3, minutes: 30 },
    { id: 'binaria', title: 'Búsqueda binaria', units: ['binaria'], pools: ['binaria'], np: 2, nq: 3, minutes: 35 },
    { id: 'prefijos', title: 'Sumas prefijo', units: ['prefijos'], pools: ['prefijos'], np: 2, nq: 3, minutes: 35 },
    { id: 'final', title: 'Examen final', sub: 'Todos los patrones, problemas al azar', units: ['hashmap', 'punteros', 'ventana', 'pila', 'binaria', 'prefijos'], pools: ['hashmap', 'punteros', 'ventana', 'pila', 'binaria', 'prefijos'], np: 4, nq: 6, minutes: 75, final: true },
  ];
  exams.forEach((e) => { e.sub = e.sub || 'Unidad ' + e.title.toLowerCase(); });
  C.exams = { list: exams, bank, questions };
})();
