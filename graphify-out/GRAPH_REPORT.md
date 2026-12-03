# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 62 files · ~170,597 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 91 files seen (26%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1085 nodes · 3902 edges · 41 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 254 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ab5edfee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- autoseries.js
- stepwizards.js
- topic3b.js
- mathinput.js
- engine.js
- main.js
- keys.js
- rowops.js
- latexToGiac
- common.js
- package.json
- stepwiz.js
- determinant.js
- deadvice.js
- topic6b.js
- topic1318.js
- color
- topic1b.js
- keys.js
- deselect
- createMenu
- topic910.js
- norm
- Supbar954 — project notes
- renderPad
- [Unreleased]
- solveeq.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- createStepWiz
- numOf
- Supbar954
- demodel.js
- de.js
- macrel.js
- BS
- text
- createGraph
- implicitstat.js
- createWizard

## God Nodes (most connected - your core abstractions)
1. `norm()` - 150 edges
2. `texOf()` - 123 edges
3. `color()` - 105 edges
4. `text()` - 90 edges
5. `numOf()` - 84 edges
6. `E()` - 74 edges
7. `giac()` - 66 edges
8. `wrap()` - 63 edges
9. `isZ()` - 57 edges
10. `inRadians()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Earlier handover (end of 2026-12-01)` --references--> `inverse()`  [INFERRED]
  NOTES.md → src/stepwizards.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Board view for step-by-step pages (2026-12-01)` --references--> `colorUDU()`  [INFERRED]
  NOTES.md → src/wiz/topic910.js

## Import Cycles
- None detected.

## Communities (41 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.09
Nodes (82): Architecture (src/), HANDOVER: start here (end of 2026-12-02), angleIsRad(), giac(), preprocess(), norm(), texOf(), ap() (+74 more)

### Community 2 - "topic3b.js"
Cohesion: 0.15
Nodes (31): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+23 more)

### Community 3 - "mathinput.js"
Cohesion: 0.27
Nodes (9): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), pasteResult(), splitTop(), STRUCT (+1 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (37): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+29 more)

### Community 5 - "main.js"
Cohesion: 0.08
Nodes (35): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+27 more)

### Community 6 - "keys.js"
Cohesion: 0.17
Nodes (10): Handover (state at the end of 2026-11-30), buildWizKeys(), DIGITS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS, fitKeys(), fitSoon() (+2 more)

### Community 7 - "rowops.js"
Cohesion: 0.07
Nodes (69): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+61 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "common.js"
Cohesion: 0.17
Nodes (22): augTex(), expForm(), giacMat(), joinTerms(), lines(), mat(), matTexOf(), opt() (+14 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (31): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+23 more)

### Community 11 - "stepwiz.js"
Cohesion: 0.12
Nodes (21): Board view for step-by-step pages (2026-12-01), isUserFunction(), b(), BS, ALL_TESTS, STEP_WIZARDS, DE_PAINT, LINKS (+13 more)

### Community 12 - "determinant.js"
Cohesion: 0.18
Nodes (24): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+16 more)

### Community 13 - "deadvice.js"
Cohesion: 0.29
Nodes (14): expr(), bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation() (+6 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (47): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+39 more)

### Community 15 - "topic1318.js"
Cohesion: 0.07
Nodes (70): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+62 more)

### Community 16 - "color"
Cohesion: 0.10
Nodes (49): parseGiac(), printGiac(), inRadians(), argOf(), bad(), cdotOff(), classify(), firstPrinciples() (+41 more)

### Community 17 - "topic1b.js"
Cohesion: 0.13
Nodes (34): GRAY, isRat(), mainLine(), sideStep(), crossTrap(), endTex(), explog(), explogLog() (+26 more)

### Community 18 - "keys.js"
Cohesion: 0.21
Nodes (13): Direction (decided 2026-11-30), anyDialog(), insertTemplate(), openMenu(), press(), run(), setVal(), setView() (+5 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.11
Nodes (55): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), wrap(), bad(), integTrig(), powTex(), SPEC, T() (+47 more)

### Community 22 - "norm"
Cohesion: 0.23
Nodes (25): color(), E(), isZ(), splitTop(), abi(), argand(), cxArith(), cxDeMoivre() (+17 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.13
Nodes (14): Casio-style theme (2026-12-01), Decisions, Gotchas learned, Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only, Lessons: tried and dropped (2026-12-01), Older notes (kept for reference), Run it (+6 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.12
Nodes (18): [0.50.0] - 2026-12-01, Added, Added, Added, Changed, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+10 more)

### Community 26 - "solveeq.js"
Cohesion: 0.21
Nodes (20): angleTex(), callsOf(), checkRows(), classify(), csolveRoots(), dep(), has(), isCx() (+12 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.17
Nodes (21): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+13 more)

### Community 30 - "createStepWiz"
Cohesion: 0.26
Nodes (21): Teacher layout (2026-12-01), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawEntry(), drawPresent() (+13 more)

### Community 31 - "numOf"
Cohesion: 0.18
Nodes (23): Term 1 concept pass (2026-12-01, new syllabus only), listItems(), numOf(), sel(), subTex(), buildChart(), cpx(), realRoots() (+15 more)

### Community 32 - "Supbar954"
Cohesion: 0.50
Nodes (3): Licence, Run it, Supbar954

### Community 33 - "demodel.js"
Cohesion: 0.20
Nodes (19): bad(), build(), limitGrowth(), logistic(), okLine(), plainOf(), plot(), readData() (+11 more)

### Community 34 - "de.js"
Cohesion: 0.31
Nodes (17): addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV(), holds() (+9 more)

### Community 35 - "macrel.js"
Cohesion: 0.29
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 36 - "BS"
Cohesion: 0.32
Nodes (10): BLUE, BS, degreeOf(), coeffs(), el(), k(), longDivisionSteps(), poly() (+2 more)

### Community 37 - "text"
Cohesion: 0.21
Nodes (19): CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term(), unary() (+11 more)

### Community 38 - "createGraph"
Cohesion: 0.29
Nodes (10): COLORS, createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots() (+2 more)

### Community 39 - "implicitstat.js"
Cohesion: 0.40
Nodes (9): GREEN, bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation() (+1 more)

### Community 40 - "createWizard"
Cohesion: 0.62
Nodes (7): createWizard(), buildField(), close(), key(), move(), open(), submit()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `topic3b.js`, `de.js`, `text`, `rowops.js`, `implicitstat.js`, `common.js`, `determinant.js`, `topic1318.js`, `color`, `topic910.js`, `norm`, `solveeq.js`, `numOf`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Gotchas learned`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09456635318704285 - nodes in this community are weakly interconnected._
- **Why does `latexToGiac()` connect `latexToGiac` to `engine.js`, `main.js`, `rowops.js`, `createWizard`, `stepwiz.js`, `topic6b.js`, `keys.js`, `topic910.js`, `createStepWiz`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `engine.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09146341463414634 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `topic3b.js`, `de.js`, `BS`, `text`, `rowops.js`, `implicitstat.js`, `common.js`, `determinant.js`, `topic1318.js`, `color`, `topic1b.js`, `topic910.js`, `norm`, `Supbar954 — project notes`, `solveeq.js`, `numOf`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._