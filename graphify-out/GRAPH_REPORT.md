# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 75 files · ~192,762 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 104 files seen (23%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1241 nodes · 4247 edges · 47 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bf4d1398`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- determinant.js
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
- inRadians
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
- adjoint.js
- renderPad
- [Unreleased]
- wizard.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- deadvice.js
- solveeq.js
- Supbar954
- macrel.js
- menutree.js
- changelog.js
- E
- Supbar954 — project notes
- katex
- Findings to fix
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- formulasheet.js
- keys.js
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

## Communities (47 total, 0 thin omitted)

### Community 0 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.08
Nodes (93): Architecture (src/), Earlier handover (end of 2026-12-02), angleIsRad(), preprocess(), norm(), texOf(), ap(), badVal() (+85 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.10
Nodes (46): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+38 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.07
Nodes (46): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+38 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (33): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+25 more)

### Community 6 - "press"
Cohesion: 0.19
Nodes (14): Handover (state at the end of 2026-11-30), buildWizKeys(), anyDialog(), fitKeys(), fitSoon(), goTo(), insertTemplate(), onWizStage() (+6 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (38): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+30 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (31): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+23 more)

### Community 9 - "texOf"
Cohesion: 0.12
Nodes (47): parseGiac(), printGiac(), color(), addD(), ask(), aTex(), atVar(), atX() (+39 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (18): { contextBridge, ipcRenderer }, author, description, devDependencies, electron@45.6.0, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0 (+10 more)

### Community 11 - "inRadians"
Cohesion: 0.21
Nodes (19): CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term(), unary() (+11 more)

### Community 12 - "firstp.js"
Cohesion: 0.36
Nodes (10): GREEN, argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine() (+2 more)

### Community 13 - "integtrig.js"
Cohesion: 0.42
Nodes (8): opt(), bad(), integTrig(), powTex(), SPEC, T(), termTex(), trigOdd()

### Community 14 - "topic6b.js"
Cohesion: 0.13
Nodes (38): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+30 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (66): expr(), text(), CA, CAB, CAUSE, CB, clip(), esc() (+58 more)

### Community 16 - "createStepWiz"
Cohesion: 0.07
Nodes (59): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), asciiFix(), brackets(), BS, byHand(), closing(), ePower() (+51 more)

### Community 17 - "numOf"
Cohesion: 0.06
Nodes (90): HANDOVER: start here (end of 2026-12-03), giac(), degreeOf(), DOT_X, expForm(), GRAY, isRat(), joinTerms() (+82 more)

### Community 18 - "demodel.js"
Cohesion: 0.13
Nodes (27): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+19 more)

### Community 19 - "deselect"
Cohesion: 0.22
Nodes (17): Audit (2026-12-01), Earlier handover (end of 2026-12-01), clearAll(), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant() (+9 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.12
Nodes (50): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), lines(), analyse(), area(), atLimit(), cdu(), cdv() (+42 more)

### Community 22 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 23 - "adjoint.js"
Cohesion: 0.21
Nodes (19): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+11 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.04
Nodes (44): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.0] - 2026-12-03 (+36 more)

### Community 26 - "wizard.js"
Cohesion: 0.13
Nodes (14): Direction (decided 2026-11-30), COARSE, installKeyboardGuard(), BS, LABELS, limits, OPS_SINGLE, parseTpl() (+6 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.12
Nodes (31): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+23 more)

### Community 30 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 31 - "solveeq.js"
Cohesion: 0.13
Nodes (28): ORANGE, DE_PAINT, esc(), paintGivens(), pc(), Q, skipGroup(), split() (+20 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 36 - "E"
Cohesion: 0.20
Nodes (25): Term 1 concept pass (2026-12-01, new syllabus only), E(), isZ(), sel(), abi(), argand(), cxArith(), cxDeMoivre() (+17 more)

### Community 37 - "Supbar954 — project notes"
Cohesion: 0.11
Nodes (17): Casio-style theme (2026-12-01), Decisions, Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, Home screen (2026-12-03, 0.55.0), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only (+9 more)

### Community 38 - "katex"
Cohesion: 0.18
Nodes (9): dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, @basthon/xcas-wasm, katex, mathlive, alerts (+1 more)

### Community 39 - "Findings to fix"
Cohesion: 0.18
Nodes (10): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Coverage limits, Findings to fix (+2 more)

### Community 40 - "release.mjs"
Cohesion: 0.20
Nodes (4): date, log, now, pkg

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
Cohesion: 0.20
Nodes (8): BESIDE_UP, COMPARE, DIGITS, INVERSE, POWERS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

### Community 49 - "implicitstat.js"
Cohesion: 0.45
Nodes (9): wrap(), bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation() (+1 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `determinant.js`, `macrel.js`, `rowopsym.js`, `E`, `texOf`, `inRadians`, `firstp.js`, `integtrig.js`, `topic1318.js`, `createStepWiz`, `numOf`, `demodel.js`, `implicitstat.js`, `topic910.js`, `autoseries.js`, `adjoint.js`, `deadvice.js`, `solveeq.js`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.075713453698311 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `katex` to `determinant.js`, `stepwizards.js`, `rowopsym.js`, `main.js`, `rowops.js`, `package.json`, `formulasheet.js`, `createStepWiz`, `numOf`, `topic910.js`, `adjoint.js`, `deadvice.js`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `rowopsym.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10283687943262411 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `determinant.js`, `macrel.js`, `rowopsym.js`, `E`, `Supbar954 — project notes`, `texOf`, `inRadians`, `firstp.js`, `integtrig.js`, `topic1318.js`, `numOf`, `demodel.js`, `implicitstat.js`, `topic910.js`, `autoseries.js`, `adjoint.js`, `deadvice.js`, `solveeq.js`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._