# Graph Report - myinspire  (2026-12-04)

## Corpus Check
- 77 files · ~195,880 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 106 files seen (23%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1261 nodes · 4279 edges · 60 communities (53 shown, 7 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 262 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3c289a45`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- macrel.js
- stepwizards.js
- rowopsym.js
- mathinput.js
- engine.js
- main.js
- press
- rowops.js
- latexToGiac
- texOf
- package.json
- numOf
- firstp.js
- integtrig.js
- topic6b.js
- topic1318.js
- createStepWiz
- numOf
- demodel.js
- deselect
- createMenu
- topic910.js
- giactex.js
- autoseries.js
- renderPad
- Changelog
- determinant.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- inRadians
- de.js
- solveeq.js
- Supbar954
- text
- menutree.js
- changelog.js
- createGraph
- unary
- katex
- electron
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- deadvice.js
- formulasheet.js
- keys.js
- [0.51.0] - 2026-12-03
- Supbar954 end-user test report
- [0.51.1] - 2026-12-03
- Findings to fix
- Teacher suggestions for Supbar954
- [0.55.1] - 2026-12-03
- [0.55.2] - 2026-12-03
- [0.50.0] - 2026-12-01
- [0.55.3] - 2026-12-03
- [Unreleased]
- [0.55.4] - 2026-12-03
- [0.57.1] - 2026-12-03
- [0.57.0] - 2026-12-03

## God Nodes (most connected - your core abstractions)
1. `norm()` - 185 edges
2. `texOf()` - 142 edges
3. `color()` - 105 edges
4. `text()` - 90 edges
5. `numOf()` - 85 edges
6. `giac()` - 79 edges
7. `E()` - 76 edges
8. `wrap()` - 64 edges
9. `isZ()` - 57 edges
10. `inRadians()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Home screen (2026-12-03, 0.55.0)` --references--> `noKeyboard()`  [INFERRED]
  NOTES.md → src/touch.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `loadPrelude()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (60 total, 7 thin omitted)

### Community 0 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.09
Nodes (66): Architecture (src/), angleIsRad(), preprocess(), norm(), ap(), badVal(), binomialInt(), binomialSeries() (+58 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.09
Nodes (50): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+42 more)

### Community 3 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive, ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 4 - "engine.js"
Cohesion: 0.08
Nodes (40): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+32 more)

### Community 5 - "main.js"
Cohesion: 0.06
Nodes (39): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+31 more)

### Community 6 - "press"
Cohesion: 0.20
Nodes (16): Direction (decided 2026-11-30), anyDialog(), hint(), insertTemplate(), openMenu(), pasteSelected(), press(), render() (+8 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (38): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+30 more)

### Community 8 - "latexToGiac"
Cohesion: 0.08
Nodes (48): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+40 more)

### Community 9 - "texOf"
Cohesion: 0.13
Nodes (48): parseGiac(), printGiac(), texOf(), color(), addD(), ask(), aTex(), atVar() (+40 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, description, devDependencies, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0, keywords, license (+7 more)

### Community 11 - "numOf"
Cohesion: 0.14
Nodes (33): Integration advisor and rational integrals (2026-12-01), Term 1 concept pass (2026-12-01, new syllabus only), giac(), BLUE, listItems(), numOf(), sel(), bad() (+25 more)

### Community 12 - "firstp.js"
Cohesion: 0.36
Nodes (10): GREEN, argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine() (+2 more)

### Community 13 - "integtrig.js"
Cohesion: 0.42
Nodes (8): opt(), bad(), integTrig(), powTex(), SPEC, T(), termTex(), trigOdd()

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (62): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+54 more)

### Community 15 - "topic1318.js"
Cohesion: 0.06
Nodes (74): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+66 more)

### Community 16 - "createStepWiz"
Cohesion: 0.05
Nodes (72): Board view for step-by-step pages (2026-12-01), Casio-style theme (2026-12-01), Decisions, Earlier handover (end of 2026-12-02), Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, HANDOVER: start here (2026-12-04) (+64 more)

### Community 17 - "numOf"
Cohesion: 0.06
Nodes (67): Earlier handover (end of 2026-12-03), augTex(), DOT_X, expForm(), giacMat(), GRAY, isRat(), joinTerms() (+59 more)

### Community 18 - "demodel.js"
Cohesion: 0.19
Nodes (20): BS, bad(), build(), limitGrowth(), logistic(), okLine(), plainOf(), plot() (+12 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.13
Nodes (49): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), lines(), wrap(), analyse(), area(), atLimit(), cdu(), cdv() (+41 more)

### Community 22 - "giactex.js"
Cohesion: 0.12
Nodes (31): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+23 more)

### Community 23 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "Changelog"
Cohesion: 0.10
Nodes (20): [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.0] - 2026-12-03, [0.56.0] - 2026-12-03, [0.56.1] - 2026-12-03, [0.57.2] - 2026-12-03 (+12 more)

### Community 26 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "inRadians"
Cohesion: 0.44
Nodes (11): toFunction(), inRadians(), bisection(), fixedPoint(), newton(), plot(), r(), SPECS (+3 more)

### Community 30 - "de.js"
Cohesion: 0.31
Nodes (17): addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV(), holds() (+9 more)

### Community 31 - "solveeq.js"
Cohesion: 0.13
Nodes (28): ORANGE, DE_PAINT, esc(), paintGivens(), pc(), Q, skipGroup(), split() (+20 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "text"
Cohesion: 0.24
Nodes (24): E(), isZ(), text(), abi(), argand(), cxArith(), cxDeMoivre(), cxPolar() (+16 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 36 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 37 - "unary"
Cohesion: 0.50
Nodes (5): expr(), power(), primary(), term(), unary()

### Community 38 - "katex"
Cohesion: 0.20
Nodes (8): dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, @basthon/xcas-wasm, katex, alerts, boot

### Community 39 - "electron"
Cohesion: 0.50
Nodes (3): { contextBridge, ipcRenderer }, electron@45.6.0, electron

### Community 40 - "release.mjs"
Cohesion: 0.20
Nodes (4): date, log, now, pkg

### Community 41 - "main.cjs"
Cohesion: 0.25
Nodes (7): { app, BrowserWindow, protocol, shell, ipcMain, dialog }, createWindow(), fs, outside(), path, ROOT, TYPES

### Community 42 - "build-desktop.mjs"
Cohesion: 0.28
Nodes (6): at(), collect(), json(), root, seen, staging

### Community 43 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, desktop, dev, preview, release, test

### Community 44 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.17
Nodes (10): Handover (state at the end of 2026-11-30), BESIDE_UP, buildWizKeys(), COMPARE, DIGITS, INVERSE, POWERS, STEP_ICONS (+2 more)

### Community 47 - "[0.51.0] - 2026-12-03"
Cohesion: 0.20
Nodes (10): [0.51.0] - 2026-12-03, Added, Added, Added (2026-12-03): Windows app, versions, credits, Added and changed (2026-12-03): step pages, examples, PDF, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+2 more)

### Community 48 - "Supbar954 end-user test report"
Cohesion: 0.29
Nodes (3): Coverage limits, Spot checks that passed, Supbar954 end-user test report

### Community 50 - "Findings to fix"
Cohesion: 0.29
Nodes (7): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Findings to fix

### Community 51 - "Teacher suggestions for Supbar954"
Cohesion: 0.29
Nodes (7): 1. Before class · Find an example by what I want students to learn, 2. During class · Let students reason before the reveal, 3. During discussion · Make each representation teach something, 4. After class · Give pupils something they can use independently, Live classroom walkthrough on v0.57.1, Suggested order of work, Teacher suggestions for Supbar954

### Community 54 - "[0.50.0] - 2026-12-01"
Cohesion: 0.50
Nodes (4): [0.50.0] - 2026-12-01, Added, Changed, Fixed

### Community 56 - "[Unreleased]"
Cohesion: 0.67
Nodes (3): [0.58.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04)

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `macrel.js`, `rowopsym.js`, `texOf`, `numOf`, `firstp.js`, `integtrig.js`, `topic6b.js`, `topic1318.js`, `createStepWiz`, `numOf`, `demodel.js`, `topic910.js`, `autoseries.js`, `determinant.js`, `inRadians`, `de.js`, `solveeq.js`, `text`, `deadvice.js`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0898021308980213 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `katex` to `stepwizards.js`, `rowopsym.js`, `main.js`, `rowops.js`, `package.json`, `deadvice.js`, `formulasheet.js`, `createStepWiz`, `numOf`, `topic910.js`, `determinant.js`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `rowopsym.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08748114630467571 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `texOf` to `macrel.js`, `stepwizards.js`, `rowopsym.js`, `numOf`, `firstp.js`, `integtrig.js`, `topic6b.js`, `topic1318.js`, `createStepWiz`, `numOf`, `demodel.js`, `topic910.js`, `autoseries.js`, `determinant.js`, `inRadians`, `de.js`, `solveeq.js`, `text`, `deadvice.js`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._