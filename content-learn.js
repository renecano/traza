/* Errores típicos (lo que detecta el motor), ejercicios de depuración y
 * patrones para las rondas de reconocimiento. */
(function () {
  const C = window.TRAZA_CONTENT;

  const mistakes = {
    IDX_VAL: { t: 'Índice vs valor', what: 'Usaste un valor donde iba un índice (o al revés).', fix: 'En <code>for x in nums</code>, <code>x</code> ya es el valor: no escribas <code>nums[x]</code>. Si necesitas la posición, usa <code>for i, x in enumerate(nums)</code>.', ex: 'nums = [10, 20]\nfor x in nums:\n    print(x)        # 10, 20 (valores)\nfor i, x in enumerate(nums):\n    print(i, x)     # 0 10, 1 20' },
    ACCUM: { t: 'Reemplazas en vez de acumular', what: 'Dentro del ciclo asignas con <code>=</code> y pierdes lo que llevabas.', fix: 'Si la variable debe ir creciendo, usa <code>+=</code> (o <code>x = x + algo</code>, o <code>.append</code>).', ex: 'total = 0\nfor n in [1, 2, 3]:\n    total = n      # mal: queda 3\n    total += n     # bien: va 1, 3, 6' },
    KEY: { t: 'Llave de diccionario equivocada', what: 'Buscas o guardas con una llave que no corresponde, o lees una llave que no existe.', fix: 'Pregúntate qué es la llave y qué es el valor. Para leer sin error usa <code>d.get(k, 0)</code> o revisa antes con <code>k in d</code>.', ex: 'vistos = {}\nvistos[n] = i     # llave: el número; valor: su índice\nif target - n in vistos:\n    j = vistos[target - n]' },
    ALWAYS: { t: 'Condición que siempre se cumple', what: 'Un <code>if</code> se cumplió todas las veces: probablemente no está revisando nada útil.', fix: 'Sustituye las variables y simplifica la condición. Si queda algo como <code>n + (target − n) == target</code>, siempre es verdadera.', ex: 'num2 = target - n\nif n + num2 == target:   # siempre True\nif num2 in vistos:       # esto sí revisa algo' },
    EARLY_RETURN: { t: 'return antes de tiempo', what: 'Regresas dentro del ciclo en la primera vuelta, sin revisar el resto.', fix: 'Dentro del ciclo regresa solo cuando ya encontraste la respuesta. El "no lo encontré" va después del ciclo.', ex: 'for n in nums:\n    if n == x:\n        return True\nreturn False      # fuera del ciclo' },
    OFF_BY_ONE: { t: 'Te sales por uno', what: 'Un índice llegó a una posición que no existe (o te faltó una).', fix: 'Los índices válidos van de <code>0</code> a <code>len(nums) − 1</code>. Revisa los límites de <code>range</code> y de tus <code>while</code>.', ex: 'nums = [4, 5, 6]\nrange(len(nums))      # 0, 1, 2  ✓\nrange(len(nums) + 1)  # 0..3: nums[3] no existe' },
    NO_RETURN: { t: 'Falta el return', what: 'Tu función no regresa nada (o imprime en vez de regresar), así que da <code>None</code>.', fix: 'Los tests revisan lo que tu función <b>regresa</b>, no lo que imprime. Termina con <code>return resultado</code>.', ex: 'def doble(x):\n    print(x * 2)   # imprime, regresa None\n\ndef doble(x):\n    return x * 2   # regresa' },
    ASSIGN_CMP: { t: '= en vez de ==', what: 'Usaste <code>=</code> (asignar) donde iba <code>==</code> (comparar).', fix: '<code>=</code> guarda un valor; <code>==</code> pregunta si son iguales. En un <code>if</code> o <code>while</code> casi siempre es <code>==</code>.', ex: 'x = 5        # guarda\nif x == 5:   # compara' },
    HIDDEN_ON: { t: 'Búsqueda O(n) escondida en un ciclo', what: '<code>x in lista</code>, <code>.index()</code> o <code>.count()</code> recorren la lista. Dentro de un ciclo, eso es O(n²).', fix: 'Guarda lo que necesitas buscar en un <code>set</code> o <code>dict</code>: buscar ahí es O(1).', ex: 'vistos = set()\nfor n in nums:\n    if n in vistos:   # O(1)\n        ...\n    vistos.add(n)' },
    MUTATE_ITER: { t: 'Modificas la lista que recorres', what: 'Quitas o agregas elementos a la lista mientras la recorres: el ciclo se salta elementos o se sale de rango.', fix: 'Construye una lista nueva, recorre una copia (<code>for x in nums[:]</code>) o usa índices de lector y escritor.', ex: 'nuevos = []\nfor x in nums:\n    if x != 0:\n        nuevos.append(x)' },
    SORT_NONE: { t: 'x = lista.sort()', what: '<code>.sort()</code> ordena la misma lista y regresa <code>None</code>.', fix: 'Usa <code>lista.sort()</code> en su propia línea, o <code>ordenada = sorted(lista)</code> si quieres una nueva.', ex: 'a = [3, 1, 2]\nb = a.sort()    # b es None\nc = sorted(a)   # c es [1, 2, 3]' },
    INF_LOOP: { t: 'Ciclo que no termina', what: 'Algún <code>while</code> no avanza: sus variables no cambian lo suficiente para que la condición deje de cumplirse.', fix: 'En cada vuelta, algo de la condición debe acercarse a cumplirse: <code>lo = mid + 1</code>, <code>izq += 1</code>, etc. Revisa cada rama del <code>if</code>.', ex: 'while lo <= hi:\n    mid = (lo + hi) // 2\n    ...\n    lo = mid + 1   # no lo = mid' },
    NAME: { t: 'Nombre no definido', what: 'Usaste una variable que no existe en ese punto (un typo o una variable que todavía no creaste).', fix: 'Revisa cómo escribiste el nombre y que la variable se cree antes de usarla.', ex: 'for n in nums:\n    num2 = target - n\n    print(num1)   # num1 no existe' },
  };

  /* Cada ejercicio de depuración trae código con UN tipo de error, sobre un problema de la ruta. */
  const drills = [
    { mis: 'ACCUM', p: 'running-sum', code: `def runningSum(nums):
    resultado = []
    acumulado = 0
    for n in nums:
        acumulado = n
        resultado.append(acumulado)
    return resultado` },
    { mis: 'ACCUM', p: 'is-prefix', code: `def isPrefixString(s, words):
    armado = ""
    for w in words:
        armado = w
        if armado == s:
            return True
    return False` },
    { mis: 'IDX_VAL', p: 'two-sum', code: `def twoSum(nums, target):
    vistos = {}
    for n in nums:
        num2 = target - n
        if num2 in vistos:
            return [vistos[num2], nums[n]]
        vistos[n] = nums[n]` },
    { mis: 'IDX_VAL', p: 'best-time-stock', code: `def maxProfit(prices):
    minimo = prices[0]
    mejor = 0
    for p in prices:
        minimo = min(minimo, prices[p])
        mejor = max(mejor, prices[p] - minimo)
    return mejor` },
    { mis: 'KEY', p: 'two-sum', code: `def twoSum(nums, target):
    vistos = {}
    for i, n in enumerate(nums):
        num2 = target - n
        if num2 in vistos:
            return [vistos[num2], i]
        vistos[num2] = i` },
    { mis: 'KEY', p: 'valid-anagram', code: `def isAnagram(s, t):
    if len(s) != len(t):
        return False
    cuenta = {}
    for c in s:
        cuenta[c] += 1
    for c in t:
        if cuenta[c] == 0:
            return False
        cuenta[c] -= 1
    return True` },
    { mis: 'ALWAYS', p: 'two-sum', code: `def twoSum(nums, target):
    for i, n in enumerate(nums):
        num2 = target - n
        if n + num2 == target:
            return [i, nums.index(num2)]` },
    { mis: 'ALWAYS', p: 'contains-duplicate', code: `def containsDuplicate(nums):
    vistos = set()
    for n in nums:
        vistos.add(n)
        if n in vistos:
            return True
    return False` },
    { mis: 'EARLY_RETURN', p: 'contains-duplicate', code: `def containsDuplicate(nums):
    vistos = set()
    for n in nums:
        if n in vistos:
            return True
        else:
            vistos.add(n)
            return False` },
    { mis: 'EARLY_RETURN', p: 'valid-palindrome', code: `def isPalindrome(s):
    limpio = [c.lower() for c in s if c.isalnum()]
    for i in range(len(limpio) // 2):
        if limpio[i] != limpio[-1 - i]:
            return False
        return True
    return True` },
    { mis: 'OFF_BY_ONE', p: 'running-sum', code: `def runningSum(nums):
    resultado = []
    acumulado = 0
    for i in range(len(nums) + 1):
        acumulado += nums[i]
        resultado.append(acumulado)
    return resultado` },
    { mis: 'OFF_BY_ONE', p: 'container-water', code: `def maxArea(height):
    izq, der = 0, len(height)
    mejor = 0
    while izq < der:
        alto = min(height[izq], height[der])
        mejor = max(mejor, alto * (der - izq))
        if height[izq] < height[der]:
            izq += 1
        else:
            der -= 1
    return mejor` },
    { mis: 'NO_RETURN', p: 'running-sum', code: `def runningSum(nums):
    resultado = []
    acumulado = 0
    for n in nums:
        acumulado += n
        resultado.append(acumulado)
    print(resultado)` },
    { mis: 'NO_RETURN', p: 'group-anagrams', code: `def groupAnagrams(strs):
    grupos = {}
    for p in strs:
        llave = "".join(sorted(p))
        if llave not in grupos:
            grupos[llave] = []
        grupos[llave].append(p)` },
    { mis: 'ASSIGN_CMP', p: 'binary-search', code: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] = target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1` },
    { mis: 'ASSIGN_CMP', p: 'valid-parentheses', code: `def isValid(s):
    pareja = {")": "(", "]": "[", "}": "{"}
    pila = []
    for c in s:
        if c in pareja:
            if not pila or pila[-1] != pareja[c]:
                return False
            pila.pop()
        else:
            pila.append(c)
    return len(pila) = 0` },
    { mis: 'HIDDEN_ON', p: 'contains-duplicate', code: `def containsDuplicate(nums):
    vistos = []
    for n in nums:
        if n in vistos:
            return True
        vistos.append(n)
    return False` },
    { mis: 'HIDDEN_ON', p: 'two-sum', code: `def twoSum(nums, target):
    for i, n in enumerate(nums):
        num2 = target - n
        if num2 in nums:
            j = nums.index(num2)
            if j != i:
                return [i, j]` },
    { mis: 'MUTATE_ITER', p: 'move-zeroes', code: `def moveZeroes(nums):
    ceros = 0
    for n in nums:
        if n == 0:
            nums.remove(n)
            ceros += 1
    nums.extend([0] * ceros)` },
    { mis: 'MUTATE_ITER', p: 'remove-duplicates', code: `def removeDuplicates(nums):
    for i in range(len(nums) - 1):
        if nums[i] == nums[i + 1]:
            nums.pop(i)
    return len(nums)` },
    { mis: 'SORT_NONE', p: 'contains-duplicate', code: `def containsDuplicate(nums):
    ordenada = nums.sort()
    for i in range(len(ordenada) - 1):
        if ordenada[i] == ordenada[i + 1]:
            return True
    return False` },
    { mis: 'SORT_NONE', p: 'valid-anagram', code: `def isAnagram(s, t):
    a = list(s).sort()
    b = list(t).sort()
    return a == b` },
    { mis: 'INF_LOOP', p: 'binary-search', code: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid
        else:
            hi = mid
    return -1` },
    { mis: 'INF_LOOP', p: 'valid-palindrome', code: `def isPalindrome(s):
    izq, der = 0, len(s) - 1
    while izq < der:
        if not s[izq].isalnum():
            izq += 1
        elif not s[der].isalnum():
            der -= 1
        else:
            if s[izq].lower() != s[der].lower():
                return False
    return True` },
  ];

  const patterns = [
    { id: 'recorrido', t: 'Recorrido simple', d: 'Un ciclo con una o dos variables' },
    { id: 'hashmap', t: 'Hash map / set', d: 'Recordar lo que ya viste' },
    { id: 'punteros', t: 'Dos punteros', d: 'Dos índices que se acercan o persiguen' },
    { id: 'ventana', t: 'Ventana deslizante', d: 'Rango contiguo que crece y se encoge' },
    { id: 'pila', t: 'Pila', d: 'Lo último que entra sale primero' },
    { id: 'binaria', t: 'Búsqueda binaria', d: 'Descartar la mitad en cada paso' },
    { id: 'prefijos', t: 'Sumas prefijo', d: 'Precalcular acumulados' },
  ];
  /* Patrón de cada problema = su unidad; algunos aceptan otro patrón razonable. */
  const unitPattern = { sintaxis: 'recorrido', hashmap: 'hashmap', punteros: 'punteros', ventana: 'ventana', pila: 'pila', binaria: 'binaria', prefijos: 'prefijos' };
  const also = { 'best-time-stock': ['recorrido'], 'subarray-sum-k': ['hashmap'], 'contains-duplicate-ii': ['hashmap'], 'pivot-index': ['recorrido'], 'is-prefix': ['punteros'], 'running-sum': ['recorrido'], 'majority-element': [], 'max-average': [] };

  C.learn = { mistakes, drills, patterns, unitPattern, also };
})();
