# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 68 files · ~175,496 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 97 files seen (25%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1143 nodes · 4063 edges · 46 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 263 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8653118f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- autoseries.js
- stepwizards.js
- topic3b.js
- mathinput.js
- engine.js
- main.js
- press
- rowops.js
- latexToGiac
- color
- package.json
- createStepWiz
- adjoint.js
- changelog.js
- topic6b.js
- topic1318.js
- E
- topic1b.js
- demodel.js
- deselect
- createMenu
- topic910.js
- de.js
- Supbar954 — project notes
- renderPad
- [Unreleased]
- texOf
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- text
- common.js
- Supbar954
- wizard.js
- menutree.js
- wrap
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

## God Nodes (most connected - your core abstractions)
1. `norm()` - 182 edges
2. `texOf()` - 142 edges
3. `color()` - 105 edges
4. `text()` - 90 edges
5. `numOf()` - 84 edges
6. `giac()` - 79 edges
7. `E()` - 74 edges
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

## Communities (46 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (70): Architecture (src/), Earlier handover (end of 2026-12-02), HANDOVER: start here (end of 2026-12-03), angleIsRad(), preprocess(), norm(), texOf(), ap() (+62 more)

### Community 2 - "topic3b.js"
Cohesion: 0.08
Nodes (56): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+48 more)

### Community 3 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive, ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 4 - "engine.js"
Cohesion: 0.06
Nodes (50): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+42 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (36): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+28 more)

### Community 6 - "press"
Cohesion: 0.19
Nodes (16): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), buildWizKeys(), anyDialog(), fitKeys(), fitSoon(), insertTemplate(), onWizStage() (+8 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (39): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+31 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "color"
Cohesion: 0.14
Nodes (38): parseGiac(), printGiac(), aTex(), atVar(), atX(), cdotOff(), classifyDiff(), collectTex() (+30 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, description, devDependencies, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0, keywords, license (+7 more)

### Community 11 - "createStepWiz"
Cohesion: 0.07
Nodes (55): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), breakTex(), RELATIONS, isUserFunction(), BS, createStepWiz(), cardsInto() (+47 more)

### Community 12 - "adjoint.js"
Cohesion: 0.20
Nodes (20): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+12 more)

### Community 13 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (64): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+56 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (64): expr(), CA, CAB, CAUSE, CB, clip(), esc(), fmt() (+56 more)

### Community 16 - "E"
Cohesion: 0.23
Nodes (25): Term 1 concept pass (2026-12-01, new syllabus only), E(), isZ(), text(), abi(), argand(), cxArith(), cxDeMoivre() (+17 more)

### Community 17 - "topic1b.js"
Cohesion: 0.10
Nodes (46): expr(), power(), primary(), term(), unary(), degreeOf(), GRAY, isRat() (+38 more)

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
Nodes (50): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), color(), lines(), analyse(), area(), atLimit(), cdu() (+42 more)

### Community 22 - "de.js"
Cohesion: 0.31
Nodes (18): listItems(), addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV() (+10 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.13
Nodes (14): Casio-style theme (2026-12-01), Decisions, Gotchas learned, Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only, Lessons: tried and dropped (2026-12-01), Older notes (kept for reference), Run it (+6 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.11
Nodes (17): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, Added, Added, Added (2026-12-03): Windows app, versions, credits, Added, Added and changed (2026-12-03): step pages, examples, PDF, Changed (+9 more)

### Community 26 - "texOf"
Cohesion: 0.26
Nodes (16): giac(), numOf(), factorG(), induction(), inverse2(), isInf(), isZeroIn(), ivlTex() (+8 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.17
Nodes (21): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+13 more)

### Community 30 - "text"
Cohesion: 0.44
Nodes (11): toFunction(), inRadians(), bisection(), fixedPoint(), newton(), plot(), r(), SPECS (+3 more)

### Community 31 - "common.js"
Cohesion: 0.08
Nodes (47): augTex(), BS, DOT_X, expForm(), giacMat(), GREEN, joinTerms(), mat() (+39 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "wizard.js"
Cohesion: 0.12
Nodes (12): COARSE, installKeyboardGuard(), BS, LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits() (+4 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "wrap"
Cohesion: 0.23
Nodes (17): wrap(), bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation() (+9 more)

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
Cohesion: 0.42
Nodes (9): argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine(), plain() (+1 more)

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

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `autoseries.js`, `topic3b.js`, `wrap`, `deadvice.js`, `macrel.js`, `firstp.js`, `color`, `adjoint.js`, `topic6b.js`, `topic1318.js`, `E`, `topic1b.js`, `demodel.js`, `topic910.js`, `de.js`, `texOf`, `text`, `common.js`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0972972972972973 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `autoseries.js`, `topic3b.js`, `color`, `adjoint.js`, `topic6b.js`, `topic1318.js`, `E`, `topic1b.js`, `demodel.js`, `topic910.js`, `de.js`, `Supbar954 — project notes`, `texOf`, `text`, `common.js`, `wrap`, `deadvice.js`, `macrel.js`, `firstp.js`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `topic3b.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08166969147005444 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `katex` to `stepwizards.js`, `topic3b.js`, `deadvice.js`, `main.js`, `rowops.js`, `package.json`, `createStepWiz`, `adjoint.js`, `topic1b.js`, `topic910.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._