# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 70 files · ~183,281 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 99 files seen (24%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1156 nodes · 4098 edges · 51 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 263 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `81857044`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createStepWiz
- stepwizards.js
- topic3b.js
- mathinput.js
- engine.js
- main.js
- press
- rowops.js
- latex.js
- color
- package.json
- paint.js
- determinant.js
- changelog.js
- topic6b.js
- topic1318.js
- norm
- topic1b.js
- demodel.js
- deselect
- createMenu
- topic910.js
- de.js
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
- wizard.js
- menutree.js
- implicitstat.js
- deadvice.js
- macrel.js
- katex
- firstp.js
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- keys.js
- electron
- latexToGiac
- createGraph
- BS
- createWizard
- walk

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
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `loadPrelude()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `cancel()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `giac()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (51 total, 0 thin omitted)

### Community 0 - "createStepWiz"
Cohesion: 0.28
Nodes (20): Teacher layout (2026-12-01), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawEntry(), drawPresent() (+12 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.05
Nodes (86): Architecture (src/), Board view for step-by-step pages (2026-12-01), Casio-style theme (2026-12-01), Decisions, Earlier handover (end of 2026-12-02), Examples (2026-12-03, 0.52.0), Gotchas learned, HANDOVER: start here (end of 2026-12-03) (+78 more)

### Community 2 - "topic3b.js"
Cohesion: 0.08
Nodes (55): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+47 more)

### Community 3 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive, ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (37): BS, checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine(), KNOWN (+29 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (37): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+29 more)

### Community 6 - "press"
Cohesion: 0.17
Nodes (17): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), cancel(), buildWizKeys(), anyDialog(), fitKeys(), fitSoon(), insertTemplate() (+9 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (39): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+31 more)

### Community 8 - "latex.js"
Cohesion: 0.17
Nodes (14): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+6 more)

### Community 9 - "color"
Cohesion: 0.16
Nodes (38): parseGiac(), printGiac(), texOf(), aTex(), atVar(), atX(), cdotOff(), collectTex() (+30 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, description, devDependencies, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0, keywords, license (+7 more)

### Community 11 - "paint.js"
Cohesion: 0.13
Nodes (19): start(), ALL_TESTS, STEP_WIZARDS, ORANGE, DE_PAINT, LINKS, withLinks(), esc() (+11 more)

### Community 12 - "determinant.js"
Cohesion: 0.09
Nodes (45): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+37 more)

### Community 13 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (62): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+54 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (66): expr(), splitTop(), CA, CAB, CAUSE, CB, clip(), esc() (+58 more)

### Community 16 - "norm"
Cohesion: 0.40
Nodes (13): norm(), termTex(), abi(), argand(), cxArith(), cxDeMoivre(), cxPolar(), cxSqrt() (+5 more)

### Community 17 - "topic1b.js"
Cohesion: 0.09
Nodes (42): expr(), power(), primary(), term(), unary(), degreeOf(), isRat(), subTex() (+34 more)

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
Nodes (52): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), color(), lines(), wrap(), analyse(), area(), atLimit() (+44 more)

### Community 22 - "de.js"
Cohesion: 0.31
Nodes (18): listItems(), addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV() (+10 more)

### Community 23 - "stepwiz.js"
Cohesion: 0.21
Nodes (11): breakTex(), RELATIONS, isUserFunction(), BS, matrixField(), COARSE, guardMathfield(), misread() (+3 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.10
Nodes (19): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, [0.51.1] - 2026-12-03, Added, Added, Added (2026-12-03): Windows app, versions, credits, Added, Added and changed (2026-12-03): step pages, examples, PDF (+11 more)

### Community 26 - "text"
Cohesion: 0.17
Nodes (36): Term 1 concept pass (2026-12-01, new syllabus only), giac(), BLUE, E(), isZ(), numOf(), sel(), text() (+28 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.09
Nodes (41): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+33 more)

### Community 30 - "text"
Cohesion: 0.29
Nodes (14): CONSTS, FUNCS, toFunction(), tokenize(), inRadians(), bisection(), fixedPoint(), newton() (+6 more)

### Community 31 - "solveeq.js"
Cohesion: 0.25
Nodes (15): angleTex(), callsOf(), checkRows(), csolveRoots(), isCx(), piForm(), plot(), r4() (+7 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "wizard.js"
Cohesion: 0.15
Nodes (10): BS, LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits(), SPECIAL, splitTop() (+2 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

### Community 36 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 37 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 38 - "katex"
Cohesion: 0.20
Nodes (8): dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, @basthon/xcas-wasm, katex, alerts, boot

### Community 39 - "firstp.js"
Cohesion: 0.36
Nodes (10): GREEN, argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine() (+2 more)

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

### Community 44 - "keys.js"
Cohesion: 0.33
Nodes (4): DIGITS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

### Community 45 - "electron"
Cohesion: 0.50
Nodes (3): { contextBridge, ipcRenderer }, electron@45.6.0, electron

### Community 46 - "latexToGiac"
Cohesion: 0.43
Nodes (15): latexToGiac(), atom(), bigOp(), command(), derivative(), factor(), fence(), identifier() (+7 more)

### Community 47 - "createGraph"
Cohesion: 0.29
Nodes (10): COLORS, createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots() (+2 more)

### Community 48 - "BS"
Cohesion: 0.36
Nodes (9): BS, opt(), bad(), integTrig(), powTex(), SPEC, T(), termTex() (+1 more)

### Community 49 - "createWizard"
Cohesion: 0.62
Nodes (7): createWizard(), buildField(), close(), key(), move(), open(), submit()

### Community 50 - "walk"
Cohesion: 0.60
Nodes (5): classify(), dep(), has(), isExpX(), walk()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `stepwizards.js`, `topic3b.js`, `engine.js`, `color`, `determinant.js`, `topic6b.js`, `topic1318.js`, `topic1b.js`, `demodel.js`, `topic910.js`, `de.js`, `stepwiz.js`, `text`, `giactex.js`, `text`, `solveeq.js`, `implicitstat.js`, `deadvice.js`, `macrel.js`, `firstp.js`, `BS`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05467856325783574 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `color` to `stepwizards.js`, `topic3b.js`, `determinant.js`, `topic6b.js`, `topic1318.js`, `norm`, `topic1b.js`, `demodel.js`, `topic910.js`, `de.js`, `text`, `giactex.js`, `text`, `solveeq.js`, `implicitstat.js`, `deadvice.js`, `macrel.js`, `firstp.js`, `BS`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `topic3b.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07650273224043716 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `katex` to `stepwizards.js`, `topic3b.js`, `deadvice.js`, `main.js`, `rowops.js`, `package.json`, `paint.js`, `determinant.js`, `topic1b.js`, `topic910.js`, `stepwiz.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._