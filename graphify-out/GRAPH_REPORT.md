# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 73 files · ~189,131 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 102 files seen (24%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1192 nodes · 4152 edges · 46 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4ab488b5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createStepWiz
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
- text
- firstp.js
- topic6b.js
- topic1318.js
- walk
- numOf
- demodel.js
- deselect
- createMenu
- topic910.js
- adjoint.js
- renderPad
- [Unreleased]
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- norm
- solveeq.js
- Supbar954
- inRadians
- menutree.js
- createGraph
- de.js
- Supbar954 — project notes
- katex
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- wizard.js
- formulasheet.js
- implicitstat.js
- integtrig.js
- electron

## God Nodes (most connected - your core abstractions)
1. `norm()` - 184 edges
2. `texOf()` - 142 edges
3. `color()` - 105 edges
4. `text()` - 90 edges
5. `numOf()` - 84 edges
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

## Communities (46 total, 0 thin omitted)

### Community 0 - "createStepWiz"
Cohesion: 0.06
Nodes (66): Board view for step-by-step pages (2026-12-01), Earlier handover (end of 2026-12-02), Teacher layout (2026-12-01), katex, asciiFix(), brackets(), BS, byHand() (+58 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.08
Nodes (65): Architecture (src/), angleIsRad(), preprocess(), ap(), badVal(), binomialInt(), binomialSeries(), BS (+57 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.11
Nodes (45): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+37 more)

### Community 3 - "mathinput.js"
Cohesion: 0.27
Nodes (9): ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT (+1 more)

### Community 4 - "engine.js"
Cohesion: 0.08
Nodes (40): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+32 more)

### Community 5 - "main.js"
Cohesion: 0.06
Nodes (37): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+29 more)

### Community 6 - "press"
Cohesion: 0.20
Nodes (16): Direction (decided 2026-11-30), anyDialog(), hint(), insertTemplate(), openMenu(), pasteSelected(), press(), render() (+8 more)

### Community 7 - "rowops.js"
Cohesion: 0.09
Nodes (62): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+54 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "texOf"
Cohesion: 0.16
Nodes (35): texOf(), aTex(), atVar(), atX(), cdotOff(), collectTex(), continuity(), deriv() (+27 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, description, devDependencies, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0, keywords, license (+7 more)

### Community 11 - "numOf"
Cohesion: 0.31
Nodes (23): col3(), numOf(), addG(), ang(), crossG(), distance(), dotG(), finite() (+15 more)

### Community 12 - "text"
Cohesion: 0.25
Nodes (18): giac(), listItems(), text(), closedRanges(), factorG(), induction(), inverse2(), isInf() (+10 more)

### Community 13 - "firstp.js"
Cohesion: 0.36
Nodes (10): GREEN, argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine() (+2 more)

### Community 14 - "topic6b.js"
Cohesion: 0.13
Nodes (38): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+30 more)

### Community 15 - "topic1318.js"
Cohesion: 0.07
Nodes (67): expr(), splitTop(), CA, CAB, CAUSE, CB, clip(), esc() (+59 more)

### Community 16 - "walk"
Cohesion: 0.60
Nodes (5): classify(), dep(), has(), isExpX(), walk()

### Community 17 - "numOf"
Cohesion: 0.07
Nodes (58): HANDOVER: start here (end of 2026-12-03), expr(), power(), primary(), term(), unary(), degreeOf(), DOT_X (+50 more)

### Community 18 - "demodel.js"
Cohesion: 0.13
Nodes (27): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+19 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.13
Nodes (52): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), printGiac(), color(), lines(), wrap(), analyse(), area() (+44 more)

### Community 22 - "adjoint.js"
Cohesion: 0.21
Nodes (19): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+11 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.06
Nodes (40): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.0] - 2026-12-03 (+32 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.07
Nodes (58): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+50 more)

### Community 30 - "norm"
Cohesion: 0.21
Nodes (27): Term 1 concept pass (2026-12-01, new syllabus only), norm(), termTex(), E(), isZ(), ORANGE, abi(), argand() (+19 more)

### Community 31 - "solveeq.js"
Cohesion: 0.19
Nodes (18): BLUE, PURPLE, sel(), angleTex(), callsOf(), checkRows(), csolveRoots(), isCx() (+10 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "inRadians"
Cohesion: 0.44
Nodes (11): toFunction(), inRadians(), bisection(), fixedPoint(), newton(), plot(), r(), SPECS (+3 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 36 - "de.js"
Cohesion: 0.16
Nodes (30): addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV(), holds() (+22 more)

### Community 37 - "Supbar954 — project notes"
Cohesion: 0.08
Nodes (23): Casio-style theme (2026-12-01), Decisions, Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, Handover (state at the end of 2026-11-30), Home screen (2026-12-03, 0.55.0), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so) (+15 more)

### Community 38 - "katex"
Cohesion: 0.20
Nodes (8): dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, @basthon/xcas-wasm, mathlive, alerts, boot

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

### Community 44 - "wizard.js"
Cohesion: 0.12
Nodes (12): COARSE, installKeyboardGuard(), BS, LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits() (+4 more)

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 47 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

### Community 48 - "integtrig.js"
Cohesion: 0.36
Nodes (9): BS, opt(), bad(), integTrig(), powTex(), SPEC, T(), termTex() (+1 more)

### Community 50 - "electron"
Cohesion: 0.50
Nodes (3): { contextBridge, ipcRenderer }, electron@45.6.0, electron

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `createStepWiz`, `stepwizards.js`, `rowopsym.js`, `rowops.js`, `texOf`, `numOf`, `text`, `firstp.js`, `topic1318.js`, `numOf`, `demodel.js`, `topic910.js`, `adjoint.js`, `giactex.js`, `solveeq.js`, `inRadians`, `de.js`, `implicitstat.js`, `integtrig.js`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `createStepWiz` be split into smaller, more focused modules?**
  _Cohesion score 0.05964912280701754 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `createStepWiz` to `stepwizards.js`, `rowopsym.js`, `de.js`, `main.js`, `katex`, `rowops.js`, `package.json`, `formulasheet.js`, `numOf`, `topic910.js`, `adjoint.js`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08294209702660407 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `texOf` to `createStepWiz`, `stepwizards.js`, `rowopsym.js`, `rowops.js`, `numOf`, `text`, `firstp.js`, `topic1318.js`, `numOf`, `demodel.js`, `topic910.js`, `adjoint.js`, `giactex.js`, `norm`, `solveeq.js`, `inRadians`, `de.js`, `Supbar954 — project notes`, `implicitstat.js`, `integtrig.js`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._