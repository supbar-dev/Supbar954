# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 63 files · ~173,816 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 92 files seen (26%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1102 nodes · 3920 edges · 38 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 262 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c7f845cf`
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
- determinant.js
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
- texOf
- Supbar954
- solveeq.js
- menutree.js
- wrap
- createGraph
- firstp.js

## God Nodes (most connected - your core abstractions)
1. `norm()` - 135 edges
2. `texOf()` - 112 edges
3. `color()` - 105 edges
4. `text()` - 90 edges
5. `numOf()` - 84 edges
6. `E()` - 74 edges
7. `wrap()` - 64 edges
8. `isZ()` - 57 edges
9. `giac()` - 57 edges
10. `inRadians()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Earlier handover (end of 2026-12-01)` --references--> `inverse()`  [INFERRED]
  NOTES.md → src/stepwizards.js
- `Earlier handover (end of 2026-12-02)` --references--> `isHeavy()`  [INFERRED]
  NOTES.md → src/wiz/macrel.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `HANDOVER: start here (end of 2026-12-03)` --references--> `exportSheet()`  [INFERRED]
  NOTES.md → src/stepwiz.js

## Import Cycles
- None detected.

## Communities (38 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.09
Nodes (40): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+32 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (57): Architecture (src/), HANDOVER: start here (end of 2026-12-03), angleIsRad(), ap(), badVal(), binomialInt(), binomialSeries(), BS (+49 more)

### Community 2 - "topic3b.js"
Cohesion: 0.15
Nodes (31): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+23 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.10
Nodes (35): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+27 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (39): setAngle(), setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyAngle(), applyGraph(), applyTheme() (+31 more)

### Community 6 - "press"
Cohesion: 0.16
Nodes (17): Direction (decided 2026-11-30), anyDialog(), fitKeys(), fitSoon(), insertTemplate(), onWizStage(), openMenu(), press() (+9 more)

### Community 7 - "rowops.js"
Cohesion: 0.09
Nodes (60): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+52 more)

### Community 8 - "latexToGiac"
Cohesion: 0.08
Nodes (45): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+37 more)

### Community 9 - "color"
Cohesion: 0.15
Nodes (36): color(), aTex(), atVar(), atX(), cdotOff(), classifyDiff(), collectTex(), continuity() (+28 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (31): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+23 more)

### Community 11 - "createStepWiz"
Cohesion: 0.08
Nodes (48): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), breakTex(), RELATIONS, isUserFunction(), b(), BS, createStepWiz() (+40 more)

### Community 12 - "determinant.js"
Cohesion: 0.18
Nodes (24): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+16 more)

### Community 13 - "changelog.js"
Cohesion: 0.60
Nodes (5): esc(), inline(), openChangelog(), parseChangelog(), VERSION

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (66): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+58 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (64): expr(), CA, CAB, CAUSE, CB, clip(), esc(), fmt() (+56 more)

### Community 16 - "E"
Cohesion: 0.21
Nodes (27): norm(), BLUE, GREEN, isZ(), sel(), splitTop(), text(), abi() (+19 more)

### Community 17 - "topic1b.js"
Cohesion: 0.13
Nodes (35): degreeOf(), isRat(), subTex(), cpx(), crossTrap(), endTex(), explog(), explogLog() (+27 more)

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
Cohesion: 0.11
Nodes (53): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), printGiac(), SPEC, signedG(), analyse(), area() (+45 more)

### Community 22 - "de.js"
Cohesion: 0.16
Nodes (30): addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV(), holds() (+22 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.09
Nodes (20): Casio-style theme (2026-12-01), Decisions, Earlier handover (end of 2026-12-02), Gotchas learned, Handover (state at the end of 2026-11-30), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only, Lessons: tried and dropped (2026-12-01) (+12 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.13
Nodes (14): [0.50.0] - 2026-12-01, Added, Added, Added, Added and changed (2026-12-03): step pages, examples, PDF, Changed, Changed, Changed (2026-12-02, late) (+6 more)

### Community 26 - "texOf"
Cohesion: 0.22
Nodes (23): Term 1 concept pass (2026-12-01, new syllabus only), giac(), lines(), listItems(), numOf(), csolveRoots(), buildChart(), realRoots() (+15 more)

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
Cohesion: 0.22
Nodes (20): CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term(), unary() (+12 more)

### Community 31 - "texOf"
Cohesion: 0.18
Nodes (22): texOf(), termTex(), augTex(), DOT_X, expForm(), giacMat(), GRAY, joinTerms() (+14 more)

### Community 32 - "Supbar954"
Cohesion: 0.50
Nodes (3): Licence, Run it, Supbar954

### Community 33 - "solveeq.js"
Cohesion: 0.19
Nodes (21): ORANGE, PURPLE, angleTex(), callsOf(), checkRows(), classify(), dep(), has() (+13 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "wrap"
Cohesion: 0.23
Nodes (17): BS, opt(), wrap(), bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned() (+9 more)

### Community 37 - "createGraph"
Cohesion: 0.29
Nodes (10): COLORS, createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots() (+2 more)

### Community 39 - "firstp.js"
Cohesion: 0.42
Nodes (9): argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine(), plain() (+1 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `E` to `autoseries.js`, `stepwizards.js`, `topic3b.js`, `wrap`, `engine.js`, `solveeq.js`, `rowops.js`, `firstp.js`, `color`, `determinant.js`, `topic6b.js`, `topic1318.js`, `de.js`, `texOf`, `text`, `texOf`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Should `autoseries.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `autoseries.js`, `topic3b.js`, `main.js`, `rowops.js`, `createStepWiz`, `determinant.js`, `topic910.js`, `de.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10109289617486339 - nodes in this community are weakly interconnected._
- **Why does `latexToGiac()` connect `latexToGiac` to `engine.js`, `main.js`, `press`, `createStepWiz`, `topic6b.js`, `topic910.js`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._