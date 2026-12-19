# Metodología: por qué Traza enseña así

Cada decisión de diseño de Traza responde a un problema concreto de aprendizaje. Aquí está cada una, con su fuente y con lo que la fuente **no** demuestra.

## 1. El cuello de botella es leer y trazar código, no "resolver problemas"

**Observación de origen.** El proyecto nació de una sesión de práctica real con dos problemas fáciles de LeetCode (1961 y Two Sum). Los errores no fueron de estrategia, sino de simular el código: `string = w` en vez de `+=`, una condición que siempre era verdadera (`n + (target − n) == target`) y guardar con la llave equivocada (`vistos[num2] = i`). En los tres casos el error apareció en cuanto el estudiante llenó a mano una tabla con el valor de cada variable en cada vuelta.

**Fuente.** El grupo de trabajo ITiCSE 2004 evaluó a estudiantes de siete países en dos tareas: predecir qué hace un fragmento corto de código y completar código casi terminado. Muchos fallaron, lo que sugiere un dominio frágil de habilidades que son prerrequisito para resolver problemas.
Lister, R. et al. (2004). *A multi-national study of reading and tracing skills in novice programmers*. ACM SIGCSE Bulletin 36(4): 119–150. https://doi.org/10.1145/1041624.1041673

**Cómo lo aplica Traza:** visualizador paso a paso (índices arriba, valores dentro, punteros abajo), **predicción** antes de ver cada cambio y **traza a mano** verificada celda por celda.

## 2. Visualizar la ejecución

Traza sigue la idea de Online Python Tutor: avanzar y retroceder por la ejecución viendo el estado de las estructuras de datos.
Guo, P. J. (2013). *Online Python Tutor: Embeddable Web-Based Program Visualization for CS Education*. SIGCSE '13, 579–584. https://doi.org/10.1145/2445196.2445368

**Diferencia:** Python Tutor muestra; Traza además **pregunta** (predicción) y **califica** (traza a mano), porque ver no garantiza haber simulado.

## 3. Recuperar en lugar de releer

Hacer pruebas de memoria mejora la retención a largo plazo más que volver a estudiar, aunque al principio estudiar se sienta más efectivo.
Roediger, H. L. & Karpicke, J. D. (2006). *Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention*. Psychological Science 17(3): 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x

**Cómo lo aplica Traza:** predicciones, quizzes, "escríbelo de memoria" en la práctica y repasos donde se escribe la solución sin verla.

## 4. Repaso espaciado

El efecto de la práctica distribuida está documentado en un metaanálisis de 839 evaluaciones en 317 experimentos; el intervalo óptimo entre repasos crece con el tiempo que se quiere retener.
Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T. & Rohrer, D. (2006). *Distributed practice in verbal recall tasks: A review and quantitative synthesis*. Psychological Bulletin 132(3): 354–380. https://doi.org/10.1037/0033-2909.132.3.354

**Cómo lo aplica Traza:** cada problema vuelve a los 1, 3, 7, 14, 30 y 60 días; si se resuelve sin ver la solución sube de nivel, si no, vuelve al día siguiente.
**Límite:** el estudio es de memoria verbal; los intervalos de Traza son una heurística razonable, no un valor calibrado para programación.

## 5. Práctica intercalada (reconocer el patrón)

Mezclar tipos de problemas en la práctica mejoró el aprendizaje en matemáticas frente a practicar por bloques.
Rohrer, D. & Taylor, K. (2007). *The shuffling of mathematics problems improves learning*. Instructional Science 35: 481–498. https://doi.org/10.1007/s11251-007-9015-8

**Cómo lo aplica Traza:** el calentamiento y la práctica extra mezclan problemas de distintas unidades y piden elegir el patrón en 30 segundos.
**Límite:** un metaanálisis posterior encontró un efecto positivo pequeño y muy variable entre estudios. La ruta de Traza sigue siendo por bloques; el intercalado está solo en la práctica.

## 6. Problemas de Parsons (ordenar líneas)

Ordenar líneas de una solución completa permite practicar estructura y sangría sin cargar con escribir toda la sintaxis, y las piezas se pueden diseñar para resaltar errores comunes.
Parsons, D. & Haden, P. (2006). *Parson's Programming Puzzles: A Fun and Effective Learning Tool for First Programming Courses*. ACE '06, 157–163.

**Cómo lo aplica Traza:** paso "Ordénala" con una pieza que sobra, generada con un error típico (por ejemplo `+=` cambiado por `=`).
**Límite:** la evidencia sobre su efectividad todavía es poco replicada. En Traza es un paso intermedio entre ver la solución y escribirla, no un sustituto.

## 7. Desvanecer la ayuda

Cada problema guiado va de más ayuda a menos: ver la solución con predicciones → trazarla a mano → ordenarla → completar huecos → escribirla desde cero. El modo reto invierte el orden para quien ya domina el patrón. Esta secuencia es una decisión de diseño de Traza; no se ha medido su efecto.

## 8. Errores como contenido

Traza no se limita a decir si un intento pasó o no: el detector clasifica el **tipo** de error (ver [detector.md](detector.md)) y lo convierte en práctica dirigida con ejercicios de depuración. Esta parte es diseño propio; su efecto sobre el aprendizaje tampoco está medido.
