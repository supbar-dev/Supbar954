# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 73 files · ~189,703 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 102 files seen (24%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1208 nodes · 4173 edges · 53 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c5043b0d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- paint.js
- stepwizards.js
- rowopsym.js
- mathinput.js
- engine.js
- main.js
- press
- rowops.js
- latex.js
- texOf
- package.json
- text
- wizard.js
- determinant.js
- topic6b.js
- topic1318b.js
- createStepWiz
- numOf
- demodel.js
- deselect
- createMenu
- topic910.js
- autoseries.js
- latexToGiac
- renderPad
- [Unreleased]
- topic1318.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- de.js
- solveeq.js
- Supbar954
- stepwiz.js
- menutree.js
- changelog.js
- E
- Supbar954 — project notes
- katex
- createWizard
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- examples.browser.js
- formulasheet.js
- keys.js
- text
- probvis.js
- implicitstat.js
- createGraph
- createPlot2D
- toFunction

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
- `Earlier handover (end of 2026-12-02)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (53 total, 0 thin omitted)

### Community 0 - "paint.js"
Cohesion: 0.17
Nodes (12): Board view for step-by-step pages (2026-12-01), b(), ALL_TESTS, STEP_WIZARDS, LINKS, withLinks(), PAINT, paintSteps() (+4 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.07
Nodes (91): Architecture (src/), Earlier handover (end of 2026-12-02), angleIsRad(), giac(), preprocess(), norm(), texOf(), ap() (+83 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.08
Nodes (52): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+44 more)

### Community 3 - "mathinput.js"
Cohesion: 0.27
Nodes (9): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), pasteResult(), splitTop(), STRUCT (+1 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (37): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+29 more)

### Community 5 - "main.js"
Cohesion: 0.06
Nodes (38): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+30 more)

### Community 6 - "press"
Cohesion: 0.22
Nodes (15): Direction (decided 2026-11-30), anyDialog(), hint(), insertTemplate(), openMenu(), pasteSelected(), press(), render() (+7 more)

### Community 7 - "rowops.js"
Cohesion: 0.09
Nodes (58): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+50 more)

### Community 8 - "latex.js"
Cohesion: 0.17
Nodes (14): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+6 more)

### Community 9 - "texOf"
Cohesion: 0.14
Nodes (39): color(), addD(), aTex(), atVar(), atX(), cdotOff(), classifyDiff(), collectTex() (+31 more)

### Community 10 - "package.json"
Cohesion: 0.12
Nodes (18): { contextBridge, ipcRenderer }, author, description, devDependencies, electron@45.6.0, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0 (+10 more)

### Community 11 - "text"
Cohesion: 0.18
Nodes (27): Term 1 concept pass (2026-12-01, new syllabus only), BLUE, E(), inRadians(), joinTerms(), numOf(), opt(), sel() (+19 more)

### Community 12 - "wizard.js"
Cohesion: 0.15
Nodes (10): BS, LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits(), SPECIAL, splitTop() (+2 more)

### Community 13 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (62): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+54 more)

### Community 15 - "topic1318b.js"
Cohesion: 0.15
Nodes (29): betacf(), dbinom(), dnorm(), dpois(), fact(), ibeta(), lgamma(), nCr() (+21 more)

### Community 16 - "createStepWiz"
Cohesion: 0.26
Nodes (22): Teacher layout (2026-12-01), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawEntry(), drawPresent() (+14 more)

### Community 17 - "numOf"
Cohesion: 0.11
Nodes (45): HANDOVER: start here (end of 2026-12-03), degreeOf(), isRat(), mainLine(), sideStep(), subTex(), twoColumns(), undot() (+37 more)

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
Cohesion: 0.10
Nodes (64): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), printGiac(), BS, lines(), wrap(), bad() (+56 more)

### Community 22 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 23 - "latexToGiac"
Cohesion: 0.44
Nodes (15): latexToGiac(), atom(), bigOp(), command(), derivative(), factor(), fence(), identifier() (+7 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.05
Nodes (40): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.0] - 2026-12-03 (+32 more)

### Community 26 - "topic1318.js"
Cohesion: 0.25
Nodes (23): splitTop(), ans(), await_texS(), bayes(), bell(), binomial(), ci(), CONTEXTS (+15 more)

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
Cohesion: 0.11
Nodes (39): listItems(), ORANGE, addTerms(), bad(), DE_PAINT, deLin(), deSep(), deSub() (+31 more)

### Community 31 - "solveeq.js"
Cohesion: 0.21
Nodes (20): angleTex(), callsOf(), checkRows(), classify(), csolveRoots(), dep(), has(), isCx() (+12 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "stepwiz.js"
Cohesion: 0.24
Nodes (10): asciiFix(), brackets(), BS, byHand(), closing(), ePower(), watchExp(), breakTex() (+2 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 36 - "E"
Cohesion: 0.41
Nodes (12): isZ(), abi(), argand(), cxArith(), cxDeMoivre(), cxPolar(), cxSqrt(), fix() (+4 more)

### Community 37 - "Supbar954 — project notes"
Cohesion: 0.11
Nodes (17): Casio-style theme (2026-12-01), Decisions, Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, Home screen (2026-12-03, 0.55.0), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only (+9 more)

### Community 38 - "katex"
Cohesion: 0.18
Nodes (9): dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, @basthon/xcas-wasm, katex, mathlive, alerts (+1 more)

### Community 39 - "createWizard"
Cohesion: 0.62
Nodes (7): createWizard(), buildField(), close(), key(), move(), open(), submit()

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

### Community 44 - "examples.browser.js"
Cohesion: 0.60
Nodes (5): isUserFunction(), misread(), parts(), runExamples(), wait()

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.15
Nodes (11): Handover (state at the end of 2026-11-30), BESIDE_UP, buildWizKeys(), COMPARE, DIGITS, INVERSE, POWERS, STEP_ICONS (+3 more)

### Community 47 - "text"
Cohesion: 0.16
Nodes (21): expr(), PURPLE, text(), num1(), num1(), closedRanges(), factorG(), induction() (+13 more)

### Community 48 - "probvis.js"
Cohesion: 0.27
Nodes (10): CA, CAB, CAUSE, CB, clip(), esc(), fmt(), tree() (+2 more)

### Community 49 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

### Community 50 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 51 - "createPlot2D"
Cohesion: 0.33
Nodes (8): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep()

### Community 52 - "toFunction"
Cohesion: 0.33
Nodes (9): CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term(), unary() (+1 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `rowopsym.js`, `E`, `rowops.js`, `texOf`, `text`, `examples.browser.js`, `determinant.js`, `topic6b.js`, `topic1318b.js`, `text`, `implicitstat.js`, `demodel.js`, `numOf`, `topic910.js`, `autoseries.js`, `topic1318.js`, `de.js`, `solveeq.js`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0696969696969697 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `katex` to `paint.js`, `stepwiz.js`, `rowopsym.js`, `stepwizards.js`, `main.js`, `rowops.js`, `package.json`, `formulasheet.js`, `determinant.js`, `numOf`, `topic910.js`, `de.js`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `rowopsym.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08045977011494253 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `rowopsym.js`, `E`, `Supbar954 — project notes`, `rowops.js`, `texOf`, `text`, `determinant.js`, `topic6b.js`, `text`, `numOf`, `demodel.js`, `implicitstat.js`, `topic910.js`, `autoseries.js`, `topic1318.js`, `de.js`, `solveeq.js`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._