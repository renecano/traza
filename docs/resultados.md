# Resultados medidos: solución de referencia vs. versión ingenua

Medido con `tests/benchmark.py` en CPython 3.13.18 (x86_64), con la misma entrada grande que usa la prueba de velocidad de la app. La versión ingenua se corta a los 10 s.

| Problema | Complejidad objetivo | Referencia | Ingenua | Límite en la app | ¿La app distingue? |
|---|---|---:|---:|---:|---|
| Contains Duplicate | O(n) | 2.2 ms | 1,663.9 ms | 400 ms | sí |
| Valid Anagram | O(n) | 12.4 ms | > 10 s | 1500 ms | sí |
| Two Sum | O(n) | 1.7 ms | 2,197.4 ms | 400 ms | sí |
| Group Anagrams | O(n · k log k) | 8.7 ms | 5,764.3 ms | 1500 ms | sí |
| Majority Element | O(n) | 2.1 ms | 1,317.1 ms | 400 ms | sí |
| Two Sum II (lista ordenada) | O(n) | 7.5 ms | > 10 s | 1500 ms | sí |
| Move Zeroes | O(n) | 5.2 ms | 9,229.8 ms | 1500 ms | sí |
| Container With Most Water | O(n) | 2.7 ms | > 10 s | 1000 ms | sí |
| Remove Duplicates from Sorted Array | O(n) | 12.9 ms | 1,789.6 ms | 500 ms | sí |
| Best Time to Buy and Sell Stock | O(n) | 1.1 ms | > 10 s | 800 ms | sí |
| Maximum Average Subarray I | O(n) | 2.6 ms | 5,895.3 ms | 800 ms | sí |
| Longest Substring Without Repeating Characters | O(n) | 5.8 ms | > 10 s | 1000 ms | sí |
| Contains Duplicate II | O(n) | 2.8 ms | 5,918.4 ms | 500 ms | sí |
| Valid Parentheses | O(n) | 9.0 ms | > 10 s | 1500 ms | sí |
| Daily Temperatures | O(n) | 2.5 ms | 6,836.8 ms | 1000 ms | sí |
| Binary Search | O(log n) | 8.7 ms | 4,027.3 ms | 300 ms | sí |
| Search Insert Position | O(log n) | 6.8 ms | > 10 s | 300 ms | sí |
| Find Minimum in Rotated Sorted Array | O(log n) | 4.1 ms | 2,802.1 ms | 300 ms | sí |
| Running Sum of 1d Array | O(n) | 3.0 ms | > 10 s | 800 ms | sí |
| Subarray Sum Equals K | O(n) | 1.9 ms | 2,100.8 ms | 600 ms | sí |
| Find Pivot Index | O(n) | 2.0 ms | 8,677.2 ms | 600 ms | sí |
| Number of Good Pairs | O(n) | 1.6 ms | 9,627.5 ms | 500 ms | sí |
| Ransom Note | O(n + m) | 8.5 ms | > 10 s | 1500 ms | sí |
| Longest Consecutive Sequence | O(n) | 14.4 ms | > 10 s | 1500 ms | sí |
| Minimum Size Subarray Sum | O(n) | 0.9 ms | 8,617.9 ms | 800 ms | sí |
| Maximum Number of Vowels in a Substring | O(n) | 7.0 ms | > 10 s | 800 ms | sí |
| Make The String Great | O(n) | 34.9 ms | 2,419.2 ms | 800 ms | sí |
| Search a 2D Matrix | O(log(m·n)) | 6.2 ms | 1,450.9 ms | 300 ms | sí |
| Peak Index in a Mountain Array | O(log n) | 5.3 ms | 4,073.6 ms | 300 ms | sí |
| Product of Array Except Self | O(n) | 1.7 ms | > 10 s | 800 ms | sí |
| Contiguous Array | O(n) | 4.8 ms | > 10 s | 800 ms | sí |
| En ambas listas |  | 4.3 ms | 2,662.3 ms | 600 ms | sí |

32 problemas medidos. En todos la versión ingenua supera el límite y la de referencia queda por debajo de una cuarta parte del límite.
Donde la ingenua terminó antes del corte, fue entre 69 y 9,575 veces más lenta que la referencia.
