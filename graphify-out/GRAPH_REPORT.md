# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 63 files · ~173,623 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 92 files seen (26%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1098 nodes · 3954 edges · 39 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c2a66dbd`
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
- color
- package.json
- createStepWiz
- wizard.js
- changelog.js
- topic6b.js
- topic1318.js
- E
- topic1b.js
- topic6b.js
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
- engine.browser.js
- Supbar954
- solveeq.js
- numOf
- implicitstat.js
- integtrig.js
- createGraph
- firstp.js

## God Nodes (most connected - your core abstractions)
1. `norm()` - 155 edges
2. `texOf()` - 126 edges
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
- `HANDOVER: start here (end of 2026-12-03)` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `HANDOVER: start here (end of 2026-12-03)` --references--> `exportSheet()`  [INFERRED]
  NOTES.md → src/stepwiz.js
- `HANDOVER: start here (end of 2026-12-03)` --references--> `inFactors()`  [INFERRED]
  NOTES.md → src/stepwizards.js
- `HANDOVER: start here (end of 2026-12-03)` --references--> `typedFraction()`  [INFERRED]
  NOTES.md → src/stepwizards.js

## Import Cycles
- None detected.

## Communities (39 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.06
Nodes (66): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+58 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (64): Architecture (src/), angleIsRad(), preprocess(), norm(), ap(), badVal(), binomialInt(), binomialSeries() (+56 more)

### Community 2 - "topic3b.js"
Cohesion: 0.10
Nodes (46): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+38 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.14
Nodes (28): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+20 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (38): setAngle(), setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyAngle(), applyGraph(), applyTheme() (+30 more)

### Community 6 - "keys.js"
Cohesion: 0.14
Nodes (13): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), buildWizKeys(), DIGITS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS, fitKeys() (+5 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (38): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+30 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "color"
Cohesion: 0.15
Nodes (36): printGiac(), color(), aTex(), atVar(), atX(), cdotOff(), classifyDiff(), collectTex() (+28 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (28): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+20 more)

### Community 11 - "createStepWiz"
Cohesion: 0.08
Nodes (48): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), breakTex(), RELATIONS, isUserFunction(), b(), BS, createStepWiz() (+40 more)

### Community 12 - "wizard.js"
Cohesion: 0.06
Nodes (64): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+56 more)

### Community 13 - "changelog.js"
Cohesion: 0.60
Nodes (5): esc(), inline(), openChangelog(), parseChangelog(), VERSION

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (47): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+39 more)

### Community 15 - "topic1318.js"
Cohesion: 0.07
Nodes (72): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+64 more)

### Community 16 - "E"
Cohesion: 0.18
Nodes (27): Term 1 concept pass (2026-12-01, new syllabus only), BLUE, E(), isZ(), ORANGE, sel(), splitTop(), abi() (+19 more)

### Community 17 - "topic1b.js"
Cohesion: 0.07
Nodes (47): HANDOVER: start here (end of 2026-12-03), expr(), power(), primary(), term(), unary(), degreeOf(), DOT_X (+39 more)

### Community 18 - "topic6b.js"
Cohesion: 0.24
Nodes (27): col3(), mat(), parsePlane(), parseVec(), vec3(), addG(), ang(), crossG() (+19 more)

### Community 19 - "deselect"
Cohesion: 0.18
Nodes (21): Audit (2026-12-01), Earlier handover (end of 2026-12-01), anyDialog(), closeDialogs(), deselect(), insertTemplate(), keySetOf(), moveSel() (+13 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.14
Nodes (48): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), lines(), wrap(), analyse(), area(), atLimit() (+40 more)

### Community 22 - "de.js"
Cohesion: 0.31
Nodes (18): listItems(), addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV() (+10 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.13
Nodes (14): Casio-style theme (2026-12-01), Decisions, Earlier handover (end of 2026-12-02), Gotchas learned, Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only, Lessons: tried and dropped (2026-12-01), Older notes (kept for reference) (+6 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.13
Nodes (14): [0.50.0] - 2026-12-01, Added, Added, Added, Added and changed (2026-12-03): step pages, examples, PDF, Changed, Changed, Changed (2026-12-02, late) (+6 more)

### Community 26 - "texOf"
Cohesion: 0.27
Nodes (16): giac(), texOf(), factorG(), induction(), inverse2(), isInf(), isZeroIn(), ivlTex() (+8 more)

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
Cohesion: 0.41
Nodes (13): toFunction(), inRadians(), text(), bisection(), fixedPoint(), newton(), plot(), r() (+5 more)

### Community 31 - "engine.browser.js"
Cohesion: 0.17
Nodes (9): CONSTS, FUNCS, tokenize(), BSL, cases, fcases, lcases, rows (+1 more)

### Community 32 - "Supbar954"
Cohesion: 0.50
Nodes (3): Licence, Run it, Supbar954

### Community 33 - "solveeq.js"
Cohesion: 0.21
Nodes (20): angleTex(), callsOf(), checkRows(), classify(), csolveRoots(), dep(), has(), isCx() (+12 more)

### Community 34 - "numOf"
Cohesion: 0.36
Nodes (12): numOf(), buildChart(), crossTrap(), ineq(), member(), realRoots(), setTex(), signAnalysis() (+4 more)

### Community 35 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

### Community 36 - "integtrig.js"
Cohesion: 0.42
Nodes (8): opt(), bad(), integTrig(), powTex(), SPEC, T(), termTex(), trigOdd()

### Community 37 - "createGraph"
Cohesion: 0.29
Nodes (10): COLORS, createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots() (+2 more)

### Community 39 - "firstp.js"
Cohesion: 0.42
Nodes (9): argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine(), plain() (+1 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `solveeq.js`, `topic3b.js`, `implicitstat.js`, `integtrig.js`, `numOf`, `firstp.js`, `color`, `wizard.js`, `topic1318.js`, `E`, `topic1b.js`, `topic6b.js`, `topic910.js`, `de.js`, `texOf`, `text`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Should `autoseries.js` be split into smaller, more focused modules?**
  _Cohesion score 0.055855855855855854 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `texOf` to `stepwizards.js`, `topic3b.js`, `implicitstat.js`, `integtrig.js`, `solveeq.js`, `numOf`, `firstp.js`, `color`, `wizard.js`, `topic1318.js`, `E`, `topic1b.js`, `topic6b.js`, `topic910.js`, `de.js`, `Supbar954 — project notes`, `text`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09803921568627451 - nodes in this community are weakly interconnected._
- **Why does `latexToGiac()` connect `latexToGiac` to `main.js`, `keys.js`, `createStepWiz`, `wizard.js`, `topic6b.js`, `topic910.js`, `engine.browser.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._