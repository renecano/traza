# Traza

**Learn algorithms in Python by watching, predicting and tracing your code step by step.** A path of short lessons in the style of Mimo, made for people who get stuck on indices, dictionaries and knowing where to start, not just on "the answer". The app is in Spanish.

![Traza's home: today's session, daily goal and path by units](docs/img/inicio.png)

---

## The problem

Practice platforms tell you whether your code passed or not. They don't teach you to **simulate the code in your head**, and that is often the missing skill.

- An international working group (ITiCSE 2004) assessed students from seven countries on two tasks: predicting what a piece of code does and completing nearly finished code. Many failed, which points to a fragile grasp of skills that are prerequisites for problem solving ([Lister et al., 2004](https://doi.org/10.1145/1041624.1041673)).
- Traza was born from a real session with two "easy" LeetCode problems (1961 and Two Sum). All three mistakes were about simulation, not strategy: replacing instead of accumulating (`string = w`), a condition that was always true (`n + (target − n) == target`) and storing under the wrong key (`vistos[num2] = i`). Each one was solved as soon as a table with the value of every variable, iteration by iteration, was filled in by hand.

Traza turns that table into the center of learning. The reasoning behind each decision, with its sources and limits, is in [docs/metodologia.md](docs/metodologia.md).

## What it does

**A single path.** *Today's session* puts together what is due: a warm-up to recognize patterns, an exercise on your most frequent mistake, the day's reviews and the next lesson. When you finish, you can go on without leaving the screen.

**Each problem goes from more help to less:**

| Step | What you do |
|---|---|
| Which pattern would you use? | 30 seconds to choose the pattern and the complexity, before thinking about code |
| Your idea | You write (or dictate) in 2–3 sentences how you would solve it; the tutor reviews it without giving you code |
| Watch it run and predict | The trace stops at 3 moments and does not advance until you predict the value of a variable |
| Trace it by hand | You fill in the table iteration by iteration with another input; it shows you where you diverged from the code |
| Put it in order | You arrange the shuffled lines with their indentation; sometimes there is an extra piece with a typical mistake |
| Complete it | You fill in blanks; if you write something different that works, it also counts |
| Write it without help | Editor with real tests, speed test, tiered hints, tutor and a trace of your own code |
| What you take away | Complexity, the key idea and the mistakes detected in that lesson |

![Visualizer: indices on top, values inside, pointers below](docs/img/visualizador.png)

**Mistake detector.** When your code fails, Traza tells you what **type** of mistake you made and on which line (13 types: index vs. value, replacing instead of accumulating, wrong key, condition that always holds, early `return`, off by one, infinite loop, O(n) search hidden in a loop, …). They accumulate in a **mistake map** and are practiced with "find the bug" exercises. Details in [docs/detector.md](docs/detector.md).

![The detector recognizes a wrong dictionary key](docs/img/detector.png)

**Also:**
- **Unaided exams**: 8 timed exams with no hints, tutor, trace or solutions; the lab and the lessons are locked. Their 14 problems do not appear in any lesson.
- **Spaced review**: each problem comes back after 1, 3, 7, 14, 30 and 60 days.
- **Detailed statements**: what you receive, what you return, an example explained step by step and cases to watch out for.
- **Lab** to trace any code and a Python **cheat sheet** with the cost of each operation.
- Streak, XP, configurable daily goal and backward navigation without losing what you earned.

## How to try it

### Live

**https://traza-murex-five.vercel.app**

Deployed on Vercel as a static site (no build; see `vercel.json`). Every push to `main` is published automatically. Outside Claude, the tutor and dictation do not appear, the review of your idea becomes a self-assessment and progress is saved in your browser's `localStorage`. Everything else (Python, traces, tests, detector, exams) works the same.

### Local

You need Python 3 and an internet connection (Pyodide, CodeMirror and the fonts load from a CDN).

```bash
git clone https://github.com/renecano/traza.git
cd traza
python3 -m http.server 8000
# open http://localhost:8000
```

You can also open `index.html` directly, but then the browser does not allow workers: Python runs on the page itself and an infinite loop inside the tests can freeze the tab (traces do stop on their own). With the local server, Python runs in an isolated worker.

## Measured results

| What was measured | Result | Against what |
|---|---|---|
| The app's speed test | Discriminates in **32 of 32** problems: the reference solution stays under ¼ of the limit and the naive version exceeds it | A naive version of each problem (double loop, `in` on a list, repeated `sum`, `.remove` in a loop…) |
| Speed | The naive version was between **69 and 9,575 times** slower (or took over 10 s); the reference, between 0.9 and 34.9 ms | Same large input, CPython 3.13 |
| Mistake detector | **24 of 24** seeded mistakes recognized with their correct type | 24 debugging exercises, two per type |
| Detector false positives | **0** over 42 correct solutions | All reference solutions, forcing "failed" mode |
| Content | 42 solutions, 27 fill-in-the-blank exercises, 55 traces, 71 questions and 42 explained statements, all verified against the engine | `tests/validate.py` |
| Full walkthrough | Passes in Chromium: complete guided lesson, going back steps, comparing solutions, debugging, practice, exam, blank exam (scores 0), `file://` mode, phone in dark mode | `tests/e2e.py` |

Full table by problem: [docs/resultados.md](docs/resultados.md). It is regenerated with `npm run benchmark`.

**What is not measured:** Traza's effect on learning. There is no user study yet; the decisions rest on the cited literature, not on our own data.

## Repo map

```
traza/
├── index.html              page: loads fonts, CodeMirror and scripts
├── app.js                  interface: segmented session, steps, visualizer, editor, exams, progress
├── app.css                 styles (light and dark theme)
├── worker.js               Web Worker that loads Pyodide and the engine
├── engine.py               Python engine: tracing, tests, speed, mistake detector
├── engine.js               engine.py bundled (generated: npm run build:engine)
├── content.js              units, lessons, 18 problems, cheat sheet
├── content-extra.js        6 more problems + exam bank
├── content-learn.js        mistake catalog, debugging exercises, patterns
├── content-spec.js         detailed statements for the 42 problems
├── scripts/build_engine.py generates engine.js
├── tests/
│   ├── validate.py         validates all the content against the real engine
│   ├── dump.js             exports the content to JSON for the validator
│   ├── e2e.py              full walkthrough in Chromium (Playwright)
│   └── benchmark.py        reference vs. naive → docs/resultados.md
├── docs/                   methodology, architecture, detector, content, results
└── .github/workflows/ci.yml
```

## Content and sources

- **8 units, 37 lessons**: basic syntax (lists, dictionaries, sets, strings), complexity, and the patterns hash map, two pointers, sliding window, stack, binary search and prefix sums. **24 problems** in the path and **14** only in exams.
- The problems are inspired by public [LeetCode](https://leetcode.com) problems and cited by number. Statements, explained examples, hints, solutions and tests are written for this project, in Spanish. Traza is not affiliated with LeetCode.
- How to add problems and what the validator checks: [docs/contenido.md](docs/contenido.md).

**Third-party dependencies** (loaded from a CDN, not included in the repo):

| Dependency | Use | License |
|---|---|---|
| [Pyodide](https://pyodide.org) 0.26.4 | Python in the browser | MPL-2.0 |
| [CodeMirror](https://codemirror.net/5/) 5.65.16 | Code editor | MIT |
| [Red Hat Display, Text and Mono](https://fonts.google.com/?query=red+hat) | Typography | SIL Open Font License 1.1 |

## Responsible AI

The tutor only exists when Traza runs inside Claude, through the artifact capability that lets a page query Claude.

- **What it does:** reviews your idea before you code, explains what a statement asks with another example and gives a hint about your code.
- **What it is forbidden to do** (in the prompt itself): give the solution, write code that solves the problem, mention the algorithm when explaining a statement. Short answers that end in a question.
- **Where it does not appear:** there is no tutor in exams. Outside Claude the buttons do not appear and the review of your idea becomes a self-assessment against a reference idea.
- **What data is sent:** the statement, your code, the result of your tests and what you type in the box. Nothing else. Progress is saved in the artifact's private database (inside Claude) or in `localStorage` (outside Claude); there is no server of our own and no analytics.
- **What can go wrong:** the tutor can be mistaken or give a hint that is too direct. Grading never depends on the tutor: it depends on the tests.

## Limits

- **Python only.** There is no C++ (the ICPC language) yet.
- **Limited content:** 24 problems in the path and 14 in exams; it does not cover trees, graphs, heaps, recursion or dynamic programming.
- **The detector is heuristic:** it was validated with mistakes written for the project, not with a sample of real student mistakes. It may fail to recognize a mistake or, in rare cases, flag an `in` on a parameter that is actually a set.
- **Speed limits depend on the machine:** they have margin (the reference stays under ¼ of the limit in CPython; Pyodide is about 2–3 times slower), but on a very slow computer a correct solution could be marked as slow.
- **No accounts of its own:** outside Claude, progress lives in a single browser.
- **Requires internet** to load Pyodide and CodeMirror.
- **The effect on learning is not measured** (see Measured results).

## Next steps

1. **Own domain** (for example, a subdomain of renecano.com) instead of the Vercel one.
2. **Accounts and sync** outside Claude, so as not to depend on a single browser.
3. **Tutor outside Claude** through our own API, with the same rules.
4. **More content:** trees, graphs, heaps, recursion and dynamic programming; a C++ path for ICPC.
5. **Measure:** collect real attempts (with permission) to evaluate the detector and the effect of each type of step.

## Tests

```bash
npm install                                             # pyodide and codemirror, for tests only
pip install -r requirements-dev.txt && python -m playwright install chromium

npm run validate     # all the content against the real engine
npm run e2e          # full walkthrough in Chromium (screenshots in test-results/)
npm run benchmark    # regenerates docs/resultados.md
```

CI (`.github/workflows/ci.yml`) runs the validator, checks that `engine.js` is up to date and runs the full walkthrough in Chromium.

## License and attribution

Code and content under the [MIT](LICENSE) license © 2026 Rene Emiliano Cano Fuentes.

- Problems inspired by LeetCode, cited by number; texts are our own.
- Methodology based on Lister et al. (2004), Guo (2013), Roediger and Karpicke (2006), Cepeda et al. (2006), Rohrer and Taylor (2007) and Parsons and Haden (2006). Full references in [docs/metodologia.md](docs/metodologia.md).
- Made with help from Claude (Anthropic).
