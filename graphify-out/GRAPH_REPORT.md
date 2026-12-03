# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 72 files · ~188,665 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 101 files seen (24%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1180 nodes · 4123 edges · 53 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 259 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bebc1530`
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
- paint.js
- determinant.js
- changelog.js
- topic6b.js
- topic1318.js
- common.js
- numOf
- demodel.js
- deselect
- createMenu
- topic910.js
- adjoint.js
- stepwiz.js
- renderPad
- [Unreleased]
- text
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- text
- solveeq.js
- Supbar954
- toFunction
- menutree.js
- createGraph
- de.js
- Supbar954 — project notes
- katex
- firstp.js
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- wizard.js
- formulasheet.js
- paint.js
- implicitstat.js
- integtrig.js
- createWizard
- katex
- keys.js
- Board view for step-by-step pages (2026-12-01)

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
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `loadPrelude()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `cancel()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (53 total, 0 thin omitted)

### Community 0 - "createStepWiz"
Cohesion: 0.26
Nodes (22): Teacher layout (2026-12-01), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawEntry(), drawPresent() (+14 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (63): Architecture (src/), HANDOVER: start here (end of 2026-12-03), angleIsRad(), preprocess(), norm(), ap(), badVal(), binomialInt() (+55 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.15
Nodes (30): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+22 more)

### Community 3 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive, ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (37): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+29 more)

### Community 5 - "main.js"
Cohesion: 0.06
Nodes (38): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+30 more)

### Community 6 - "press"
Cohesion: 0.18
Nodes (17): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), buildWizKeys(), anyDialog(), fitKeys(), fitSoon(), goTo(), insertTemplate() (+9 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (38): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+30 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "texOf"
Cohesion: 0.15
Nodes (38): printGiac(), texOf(), aTex(), atVar(), atX(), cdotOff(), classifyDiff(), collectTex() (+30 more)

### Community 10 - "package.json"
Cohesion: 0.13
Nodes (16): { contextBridge, ipcRenderer }, author, description, devDependencies, electron@45.6.0, @electron/packager@20.3.1, vite-plugin-pwa@^2.0.0, keywords (+8 more)

### Community 11 - "paint.js"
Cohesion: 0.20
Nodes (9): ALL_TESTS, STEP_WIZARDS, LINKS, withLinks(), PAINT, cases, res, SUSPECT (+1 more)

### Community 12 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 13 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (62): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+54 more)

### Community 15 - "topic1318.js"
Cohesion: 0.06
Nodes (74): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+66 more)

### Community 16 - "common.js"
Cohesion: 0.11
Nodes (33): augTex(), BLUE, BS, DOT_X, expForm(), giacMat(), GRAY, joinTerms() (+25 more)

### Community 17 - "numOf"
Cohesion: 0.14
Nodes (38): degreeOf(), isRat(), numOf(), subTex(), buildChart(), cpx(), crossTrap(), endTex() (+30 more)

### Community 18 - "demodel.js"
Cohesion: 0.20
Nodes (19): bad(), build(), limitGrowth(), logistic(), okLine(), plainOf(), plot(), readData() (+11 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.13
Nodes (50): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), lines(), wrap(), analyse(), area(), atLimit(), cdu() (+42 more)

### Community 22 - "adjoint.js"
Cohesion: 0.21
Nodes (19): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+11 more)

### Community 23 - "stepwiz.js"
Cohesion: 0.29
Nodes (8): breakTex(), RELATIONS, isUserFunction(), BS, misread(), parts(), runExamples(), wait()

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.07
Nodes (27): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, Added (+19 more)

### Community 26 - "text"
Cohesion: 0.24
Nodes (17): giac(), listItems(), closedRanges(), factorG(), induction(), inverse2(), isInf(), isZeroIn() (+9 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.07
Nodes (57): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+49 more)

### Community 30 - "text"
Cohesion: 0.16
Nodes (38): Term 1 concept pass (2026-12-01, new syllabus only), E(), GREEN, inRadians(), isZ(), opt(), sel(), text() (+30 more)

### Community 31 - "solveeq.js"
Cohesion: 0.21
Nodes (20): angleTex(), callsOf(), checkRows(), classify(), csolveRoots(), dep(), has(), isCx() (+12 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "toFunction"
Cohesion: 0.33
Nodes (9): CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term(), unary() (+1 more)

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
Cohesion: 0.11
Nodes (18): Casio-style theme (2026-12-01), Decisions, Earlier handover (end of 2026-12-02), Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, Home screen (2026-12-03, 0.55.0), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so) (+10 more)

### Community 38 - "katex"
Cohesion: 0.25
Nodes (6): dependencies, @basthon/xcas-wasm@^0.1.5, mathlive@^0.111.4, @basthon/xcas-wasm, alerts, boot

### Community 39 - "firstp.js"
Cohesion: 0.40
Nodes (10): color(), argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine() (+2 more)

### Community 40 - "release.mjs"
Cohesion: 0.29
Nodes (3): date, log, now

### Community 41 - "main.cjs"
Cohesion: 0.22
Nodes (7): { app, BrowserWindow, protocol, shell, ipcMain, dialog }, createWindow(), fs, outside(), path, ROOT, TYPES

### Community 42 - "build-desktop.mjs"
Cohesion: 0.19
Nodes (9): vite@^8.4.0, vite, at(), collect(), json(), root, seen, staging (+1 more)

### Community 43 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, desktop, dev, preview, release, test

### Community 44 - "wizard.js"
Cohesion: 0.12
Nodes (13): COARSE, installKeyboardGuard(), BS, getWizardLimits(), LABELS, limits, OPS_SINGLE, parseTpl() (+5 more)

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "paint.js"
Cohesion: 0.31
Nodes (9): ORANGE, DE_PAINT, esc(), paintGivens(), paintSteps(), pc(), Q, skipGroup() (+1 more)

### Community 47 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

### Community 48 - "integtrig.js"
Cohesion: 0.50
Nodes (7): bad(), integTrig(), powTex(), SPEC, T(), termTex(), trigOdd()

### Community 49 - "createWizard"
Cohesion: 0.62
Nodes (7): createWizard(), buildField(), close(), key(), move(), open(), submit()

### Community 50 - "katex"
Cohesion: 0.47
Nodes (5): katex@^0.19.1, katex, div(), k(), numberLine()

### Community 51 - "keys.js"
Cohesion: 0.33
Nodes (4): DIGITS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

### Community 52 - "Board view for step-by-step pages (2026-12-01)"
Cohesion: 1.00
Nodes (3): Board view for step-by-step pages (2026-12-01), colorUDU(), paintU()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `rowopsym.js`, `texOf`, `determinant.js`, `topic6b.js`, `topic1318.js`, `common.js`, `numOf`, `demodel.js`, `topic910.js`, `adjoint.js`, `stepwiz.js`, `text`, `giactex.js`, `text`, `solveeq.js`, `de.js`, `firstp.js`, `implicitstat.js`, `integtrig.js`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09505541346973571 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `katex` to `rowopsym.js`, `de.js`, `main.js`, `rowops.js`, `package.json`, `paint.js`, `determinant.js`, `formulasheet.js`, `common.js`, `topic910.js`, `adjoint.js`, `stepwiz.js`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `engine.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09146341463414634 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `texOf` to `stepwizards.js`, `rowopsym.js`, `determinant.js`, `topic6b.js`, `topic1318.js`, `common.js`, `numOf`, `demodel.js`, `topic910.js`, `adjoint.js`, `text`, `giactex.js`, `text`, `solveeq.js`, `de.js`, `Supbar954 — project notes`, `firstp.js`, `implicitstat.js`, `integtrig.js`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._