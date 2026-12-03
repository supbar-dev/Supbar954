# Graph Report - myinspire  (2026-12-04)

## Corpus Check
- 77 files · ~195,060 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 106 files seen (23%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1255 nodes · 4270 edges · 50 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6e173a6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- common.js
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
- text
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
- autoseries.js
- topic3b.js
- renderPad
- [Unreleased]
- determinant.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- de.js
- solveeq.js
- Supbar954
- isZ
- menutree.js
- changelog.js
- E
- Supbar954 — project notes
- katex
- electron
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- macrel.js
- formulasheet.js
- keys.js
- createGraph
- walk
- implicitstat.js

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
- `Earlier handover (end of 2026-12-02)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (50 total, 0 thin omitted)

### Community 0 - "common.js"
Cohesion: 0.10
Nodes (27): createPlot2D(), BLUE, DOT_X, expForm(), expr(), GREEN, joinTerms(), mat() (+19 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.08
Nodes (63): Architecture (src/), angleIsRad(), preprocess(), ap(), badVal(), binomialInt(), binomialSeries(), BS (+55 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.15
Nodes (30): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+22 more)

### Community 3 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive, ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (36): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+28 more)

### Community 5 - "main.js"
Cohesion: 0.06
Nodes (38): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+30 more)

### Community 6 - "press"
Cohesion: 0.21
Nodes (15): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), buildWizKeys(), anyDialog(), hint(), insertTemplate(), onWizStage(), openMenu() (+7 more)

### Community 7 - "rowops.js"
Cohesion: 0.07
Nodes (68): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+60 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (31): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+23 more)

### Community 9 - "texOf"
Cohesion: 0.17
Nodes (33): texOf(), termTex(), aTex(), atVar(), atX(), cdotOff(), collectTex(), continuity() (+25 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, description, devDependencies, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0, keywords, license (+7 more)

### Community 11 - "text"
Cohesion: 0.22
Nodes (23): Term 1 concept pass (2026-12-01, new syllabus only), giac(), listItems(), numOf(), text(), closedRanges(), factorG(), induction() (+15 more)

### Community 12 - "firstp.js"
Cohesion: 0.42
Nodes (9): argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine(), plain() (+1 more)

### Community 13 - "integtrig.js"
Cohesion: 0.42
Nodes (8): BS, bad(), integTrig(), powTex(), SPEC, T(), termTex(), trigOdd()

### Community 14 - "topic6b.js"
Cohesion: 0.08
Nodes (70): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+62 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (55): CA, CAB, CAUSE, CB, clip(), esc(), fmt(), tree() (+47 more)

### Community 16 - "createStepWiz"
Cohesion: 0.06
Nodes (66): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), asciiFix(), brackets(), BS, byHand(), closing(), ePower() (+58 more)

### Community 17 - "numOf"
Cohesion: 0.09
Nodes (51): Earlier handover (end of 2026-12-03), expr(), power(), primary(), term(), unary(), degreeOf(), GRAY (+43 more)

### Community 18 - "demodel.js"
Cohesion: 0.19
Nodes (20): sel(), bad(), build(), limitGrowth(), logistic(), okLine(), plainOf(), plot() (+12 more)

### Community 19 - "deselect"
Cohesion: 0.22
Nodes (17): Audit (2026-12-01), Earlier handover (end of 2026-12-01), clearAll(), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant() (+9 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.12
Nodes (52): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), lines(), wrap(), analyse(), area(), atLimit() (+44 more)

### Community 22 - "autoseries.js"
Cohesion: 0.08
Nodes (42): printGiac(), add(), gcd(), grouped(), handForm(), isSum(), mul(), numberOf() (+34 more)

### Community 23 - "topic3b.js"
Cohesion: 0.32
Nodes (16): augTex(), color(), giacMat(), matTexOf(), parseMat(), texRows(), await_k(), cramer() (+8 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.04
Nodes (47): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.0] - 2026-12-03 (+39 more)

### Community 26 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.17
Nodes (22): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+14 more)

### Community 30 - "de.js"
Cohesion: 0.16
Nodes (30): addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV(), holds() (+22 more)

### Community 31 - "solveeq.js"
Cohesion: 0.27
Nodes (14): angleTex(), checkRows(), csolveRoots(), isCx(), piForm(), plot(), r4(), residual() (+6 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "isZ"
Cohesion: 0.35
Nodes (16): norm(), isZ(), abi(), argand(), cxArith(), cxDeMoivre(), cxPolar(), cxSqrt() (+8 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 36 - "E"
Cohesion: 0.28
Nodes (16): CONSTS, FUNCS, toFunction(), tokenize(), E(), inRadians(), bisection(), fixedPoint() (+8 more)

### Community 37 - "Supbar954 — project notes"
Cohesion: 0.05
Nodes (36): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Coverage limits, Findings to fix (+28 more)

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

### Community 44 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.20
Nodes (8): BESIDE_UP, COMPARE, DIGITS, INVERSE, POWERS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

### Community 47 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 48 - "walk"
Cohesion: 0.47
Nodes (6): callsOf(), classify(), dep(), has(), isExpX(), walk()

### Community 49 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `isZ` to `common.js`, `stepwizards.js`, `rowopsym.js`, `rowops.js`, `texOf`, `text`, `firstp.js`, `integtrig.js`, `topic6b.js`, `topic1318.js`, `createStepWiz`, `numOf`, `demodel.js`, `topic910.js`, `autoseries.js`, `topic3b.js`, `determinant.js`, `de.js`, `solveeq.js`, `E`, `macrel.js`, `implicitstat.js`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `common.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09915966386554621 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `texOf` to `common.js`, `stepwizards.js`, `rowopsym.js`, `rowops.js`, `text`, `firstp.js`, `integtrig.js`, `topic6b.js`, `topic1318.js`, `numOf`, `demodel.js`, `topic910.js`, `autoseries.js`, `topic3b.js`, `determinant.js`, `de.js`, `solveeq.js`, `isZ`, `E`, `Supbar954 — project notes`, `macrel.js`, `implicitstat.js`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08488612836438923 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `katex` to `stepwizards.js`, `rowopsym.js`, `main.js`, `rowops.js`, `package.json`, `formulasheet.js`, `createStepWiz`, `numOf`, `topic910.js`, `determinant.js`, `de.js`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._