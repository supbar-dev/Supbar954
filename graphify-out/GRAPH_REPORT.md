# Graph Report - myinspire  (2026-12-04)

## Corpus Check
- 78 files · ~196,434 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 107 files seen (22%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1267 nodes · 4249 edges · 67 communities (52 shown, 15 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 236 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2bee11b3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createGraph
- stepwizards.js
- rowopswiz.js
- mathinput.js
- engine.js
- main.js
- autoseries.js
- rowops.js
- latexToGiac
- texOf
- package.json
- devDependencies
- [0.56.0] - 2026-12-03
- createStepWiz
- topic6b.js
- topic1318.js
- paint.js
- topic1b.js
- demodel.js
- press
- createMenu
- color
- de.js
- giactex.js
- renderPad
- Changelog
- stepwiz.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- macrel.js
- paintSteps
- wizard.js
- Supbar954
- solveeq.js
- menutree.js
- changelog.js
- [0.53.0] - 2026-12-03
- [0.55.0] - 2026-12-03
- giac.worker.js
- [0.55.1] - 2026-12-03
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- [0.62.2] - 2026-12-04
- formulasheet.js
- keys.js
- [0.51.0] - 2026-12-03
- Supbar954 — project notes
- [0.55.3] - 2026-12-03
- [0.57.1] - 2026-12-03
- [0.57.0] - 2026-12-03
- [0.61.0] - 2026-12-04
- asciifix.js
- [0.50.0] - 2026-12-01
- [0.57.2] - 2026-12-03
- [0.58.0] - 2026-12-04
- Findings to fix
- Teacher suggestions for Supbar954
- [0.60.0] - 2026-12-04
- [0.60.2] - 2026-12-04
- [0.60.3] - 2026-12-04
- [0.62.3] - 2026-12-04
- [0.58.1] - 2026-12-04
- [0.62.0] - 2026-12-04
- [0.59.0] - 2026-12-04
- [0.55.4] - 2026-12-03

## God Nodes (most connected - your core abstractions)
1. `norm()` - 181 edges
2. `texOf()` - 144 edges
3. `color()` - 114 edges
4. `text()` - 89 edges
5. `numOf()` - 85 edges
6. `giac()` - 78 edges
7. `E()` - 76 edges
8. `wrap()` - 74 edges
9. `isZ()` - 62 edges
10. `lines()` - 57 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `loadPrelude()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `cancel()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (67 total, 15 thin omitted)

### Community 0 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 1 - "stepwizards.js"
Cohesion: 0.08
Nodes (82): Architecture (src/), angleIsRad(), preprocess(), norm(), texOf(), ap(), badVal(), binomialInt() (+74 more)

### Community 2 - "rowopswiz.js"
Cohesion: 0.21
Nodes (15): applyOp(), bad(), BS, coef(), echelonOp(), isAtom(), isNum(), isZ() (+7 more)

### Community 3 - "mathinput.js"
Cohesion: 0.27
Nodes (9): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), pasteResult(), splitTop(), STRUCT (+1 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (36): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+28 more)

### Community 5 - "main.js"
Cohesion: 0.08
Nodes (31): COLORS, CURVES, setCurveTheme(), analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS (+23 more)

### Community 6 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 7 - "rowops.js"
Cohesion: 0.23
Nodes (25): add(), applyOp(), babs(), BS, clone(), dec(), div(), echelonOp() (+17 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (31): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+23 more)

### Community 9 - "texOf"
Cohesion: 0.08
Nodes (66): parseGiac(), printGiac(), add(), gcd(), grouped(), handForm(), isSum(), mul() (+58 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, keywords, license (+7 more)

### Community 11 - "devDependencies"
Cohesion: 0.22
Nodes (8): { contextBridge, ipcRenderer }, devDependencies, electron@45.6.0, @electron/packager@20.3.1, vite@^8.4.0, electron, @electron/packager, vite

### Community 12 - "[0.56.0] - 2026-12-03"
Cohesion: 0.67
Nodes (3): [0.56.0] - 2026-12-03, Added (2026-12-03): fast keys on the wizard keypad, Fixed

### Community 13 - "createStepWiz"
Cohesion: 0.31
Nodes (18): Teacher layout (2026-12-01), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawPresent(), drawSteps() (+10 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (64): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+56 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (69): BLUE, expr(), opt(), ORANGE, text(), CA, CAB, CAUSE (+61 more)

### Community 16 - "paint.js"
Cohesion: 0.14
Nodes (14): b(), groupEnd(), negFrac(), oneTerm(), tidy(), tidySigns(), ALL_TESTS, STEP_WIZARDS (+6 more)

### Community 17 - "topic1b.js"
Cohesion: 0.06
Nodes (78): Earlier handover (end of 2026-12-03), giac(), augTex(), degreeOf(), DOT_X, expForm(), GRAY, isRat() (+70 more)

### Community 18 - "demodel.js"
Cohesion: 0.19
Nodes (20): GREEN, bad(), build(), limitGrowth(), logistic(), okLine(), plainOf(), plot() (+12 more)

### Community 19 - "press"
Cohesion: 0.14
Nodes (26): Audit (2026-12-01), Direction (decided 2026-11-30), Earlier handover (end of 2026-12-01), anyDialog(), clearAll(), closeDialogs(), deselect(), hint() (+18 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "color"
Cohesion: 0.06
Nodes (112): HANDOVER: start here (end of 2026-12-04), Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), BS, color(), giacMat(), isZ(), joinTerms() (+104 more)

### Community 22 - "de.js"
Cohesion: 0.11
Nodes (37): addTerms(), bad(), DE_PAINT, deLin(), deSep(), deSub(), dint(), hasV() (+29 more)

### Community 23 - "giactex.js"
Cohesion: 0.17
Nodes (22): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+14 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "Changelog"
Cohesion: 0.08
Nodes (25): [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.2] - 2026-12-03, [0.56.1] - 2026-12-03, [0.58.2] - 2026-12-04, [0.58.3] - 2026-12-04 (+17 more)

### Community 26 - "stepwiz.js"
Cohesion: 0.20
Nodes (11): Update 2026-12-04: v0.58.0 (read with the handover below), breakTex(), RELATIONS, isUserFunction(), noDot(), BS, questionSheet(), misread() (+3 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 30 - "paintSteps"
Cohesion: 0.38
Nodes (7): Board view for step-by-step pages (2026-12-01), Update 2026-12-04, later: v0.59.0 and v0.60.0, drawOps(), start(), isCasVerdict(), withLinks(), paintSteps()

### Community 31 - "wizard.js"
Cohesion: 0.10
Nodes (21): Home screen (2026-12-03, 0.55.0), COARSE, installKeyboardGuard(), noKeyboard(), BS, createWizard(), buildField(), close() (+13 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "solveeq.js"
Cohesion: 0.07
Nodes (57): Term 1 concept pass (2026-12-01, new syllabus only), createPlot2D(), draw(), fit(), polyline(), resize(), setScene(), css() (+49 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 40 - "release.mjs"
Cohesion: 0.17
Nodes (6): vite-plugin-pwa@^2.0.0, vite-plugin-pwa, date, log, now, pkg

### Community 41 - "main.cjs"
Cohesion: 0.22
Nodes (7): { app, BrowserWindow, protocol, shell, ipcMain, dialog }, createWindow(), fs, outside(), path, ROOT, TYPES

### Community 42 - "build-desktop.mjs"
Cohesion: 0.32
Nodes (6): at(), collect(), json(), root, seen, staging

### Community 43 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, desktop, dev, preview, release, test

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.15
Nodes (11): Handover (state at the end of 2026-11-30), BESIDE_UP, buildWizKeys(), COMPARE, DIGITS, INVERSE, OPS_KEYS, POWERS (+3 more)

### Community 47 - "[0.51.0] - 2026-12-03"
Cohesion: 0.20
Nodes (10): [0.51.0] - 2026-12-03, Added, Added (2026-12-03): Windows app, versions, credits, Added, Added and changed (2026-12-03): step pages, examples, PDF, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+2 more)

### Community 48 - "Supbar954 — project notes"
Cohesion: 0.12
Nodes (17): Casio-style theme (2026-12-01), Decisions, Earlier handover (2026-12-04, v0.57.2), Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only (+9 more)

### Community 52 - "[0.61.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.61.0] - 2026-12-04, Added (2026-12-04), Fixed (2026-12-04)

### Community 53 - "asciifix.js"
Cohesion: 0.21
Nodes (14): Earlier handover (end of 2026-12-02), asciiFix(), brackets(), BS, byHand(), closing(), ePower(), watchExp() (+6 more)

### Community 54 - "[0.50.0] - 2026-12-01"
Cohesion: 0.50
Nodes (4): [0.50.0] - 2026-12-01, Added, Changed, Fixed

### Community 56 - "[0.58.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.58.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04)

### Community 57 - "Findings to fix"
Cohesion: 0.18
Nodes (10): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Coverage limits, Findings to fix (+2 more)

### Community 58 - "Teacher suggestions for Supbar954"
Cohesion: 0.20
Nodes (7): 1. Before class · Find an example by what I want students to learn, 2. During class · Let students reason before the reveal, 3. During discussion · Make each representation teach something, 4. After class · Give pupils something they can use independently, Live classroom walkthrough on v0.57.1, Suggested order of work, Teacher suggestions for Supbar954

### Community 65 - "[0.62.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.62.0] - 2026-12-04, Changed (2026-12-04), Fixed (2026-12-04)

### Community 68 - "[0.59.0] - 2026-12-04"
Cohesion: 0.50
Nodes (4): [0.59.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04), Fixed (2026-12-04)

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changelog` connect `Changelog` to `[0.56.0] - 2026-12-03`, `[0.53.0] - 2026-12-03`, `[0.55.0] - 2026-12-03`, `[0.55.1] - 2026-12-03`, `[0.62.2] - 2026-12-04`, `[0.51.0] - 2026-12-03`, `[0.55.3] - 2026-12-03`, `[0.57.1] - 2026-12-03`, `[0.57.0] - 2026-12-03`, `[0.61.0] - 2026-12-04`, `[0.50.0] - 2026-12-01`, `[0.57.2] - 2026-12-03`, `[0.58.0] - 2026-12-04`, `Teacher suggestions for Supbar954`, `[0.60.0] - 2026-12-04`, `[0.60.2] - 2026-12-04`, `[0.60.3] - 2026-12-04`, `[0.62.3] - 2026-12-04`, `[0.58.1] - 2026-12-04`, `[0.62.0] - 2026-12-04`, `[0.59.0] - 2026-12-04`, `[0.55.4] - 2026-12-03`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07790262172284644 - nodes in this community are weakly interconnected._
- **Why does `norm()` connect `stepwizards.js` to `solveeq.js`, `rowopswiz.js`, `autoseries.js`, `texOf`, `topic6b.js`, `topic1318.js`, `topic1b.js`, `demodel.js`, `color`, `de.js`, `stepwiz.js`, `macrel.js`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `engine.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09487179487179487 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `solveeq.js`, `rowopswiz.js`, `autoseries.js`, `texOf`, `topic6b.js`, `topic1318.js`, `Supbar954 — project notes`, `topic1b.js`, `demodel.js`, `color`, `asciifix.js`, `de.js`, `macrel.js`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._