# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 61 files · ~169,698 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 90 files seen (27%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1077 nodes · 3870 edges · 40 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 253 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3cf34cb8`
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
- createStepWiz
- wizard.js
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
- changelog.js
- numOf
- Supbar954
- text
- de.js
- macrel.js
- firstp.js
- E
- menutree.js
- implicitstat.js

## God Nodes (most connected - your core abstractions)
1. `norm()` - 150 edges
2. `texOf()` - 122 edges
3. `color()` - 102 edges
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
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Earlier handover (end of 2026-12-01)` --references--> `inverse()`  [INFERRED]
  NOTES.md → src/stepwizards.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `closeDialogs()`  [INFERRED]
  NOTES.md → src/main.js

## Import Cycles
- None detected.

## Communities (40 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.07
Nodes (47): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+39 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.11
Nodes (57): Architecture (src/), HANDOVER: start here (end of 2026-12-02), angleIsRad(), preprocess(), texOf(), alignLines(), ap(), badVal() (+49 more)

### Community 2 - "topic3b.js"
Cohesion: 0.15
Nodes (31): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+23 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.06
Nodes (56): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+48 more)

### Community 5 - "main.js"
Cohesion: 0.08
Nodes (35): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+27 more)

### Community 6 - "keys.js"
Cohesion: 0.33
Nodes (4): DIGITS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (39): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+31 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "common.js"
Cohesion: 0.17
Nodes (22): augTex(), BLUE, expForm(), giacMat(), joinTerms(), lines(), mat(), matTexOf() (+14 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (28): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+20 more)

### Community 11 - "createStepWiz"
Cohesion: 0.08
Nodes (52): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), isUserFunction(), b(), BS, createStepWiz(), cardsInto(), close() (+44 more)

### Community 12 - "wizard.js"
Cohesion: 0.07
Nodes (54): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+46 more)

### Community 13 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (64): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+56 more)

### Community 15 - "topic1318.js"
Cohesion: 0.10
Nodes (47): CA, CAB, CAUSE, CB, clip(), esc(), fmt(), tree() (+39 more)

### Community 16 - "color"
Cohesion: 0.15
Nodes (38): printGiac(), color(), aTex(), atVar(), atX(), cdotOff(), classifyDiff(), collectTex() (+30 more)

### Community 17 - "topic1b.js"
Cohesion: 0.12
Nodes (38): GRAY, isRat(), div(), k(), numberLine(), buildChart(), cpx(), crossTrap() (+30 more)

### Community 18 - "keys.js"
Cohesion: 0.13
Nodes (20): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), buildWizKeys(), anyDialog(), fitKeys(), fitSoon(), insertTemplate(), moveSel() (+12 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.11
Nodes (54): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), wrap(), bad(), integTrig(), powTex(), SPEC (+46 more)

### Community 22 - "norm"
Cohesion: 0.20
Nodes (26): Term 1 concept pass (2026-12-01, new syllabus only), norm(), isZ(), opt(), ORANGE, abi(), argand(), cxArith() (+18 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.13
Nodes (14): Casio-style theme (2026-12-01), Decisions, Gotchas learned, Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only, Lessons: tried and dropped (2026-12-01), Older notes (kept for reference), Run it (+6 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.14
Nodes (13): [0.50.0] - 2026-12-01, Added, Added, Added, Changed, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+5 more)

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

### Community 30 - "changelog.js"
Cohesion: 0.60
Nodes (5): esc(), inline(), openChangelog(), parseChangelog(), VERSION

### Community 31 - "numOf"
Cohesion: 0.22
Nodes (19): giac(), degreeOf(), numOf(), subTex(), polyWorking(), factorG(), induction(), inverse2() (+11 more)

### Community 32 - "Supbar954"
Cohesion: 0.50
Nodes (3): Licence, Run it, Supbar954

### Community 33 - "text"
Cohesion: 0.30
Nodes (18): expr(), text(), ans(), binTest(), cc(), ciSize(), normApprox(), normFind() (+10 more)

### Community 34 - "de.js"
Cohesion: 0.31
Nodes (18): listItems(), addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV() (+10 more)

### Community 35 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 36 - "firstp.js"
Cohesion: 0.32
Nodes (11): BS, GREEN, argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX() (+3 more)

### Community 37 - "E"
Cohesion: 0.44
Nodes (11): E(), inRadians(), bisection(), fixedPoint(), newton(), plot(), r(), SPECS (+3 more)

### Community 38 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 39 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `stepwizards.js`, `topic3b.js`, `de.js`, `firstp.js`, `E`, `text`, `implicitstat.js`, `common.js`, `wizard.js`, `topic6b.js`, `topic1318.js`, `color`, `topic910.js`, `solveeq.js`, `numOf`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Gotchas learned`) actually correct?**
  _`texOf()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `autoseries.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06936026936026936 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `topic3b.js`, `de.js`, `firstp.js`, `E`, `implicitstat.js`, `common.js`, `wizard.js`, `topic6b.js`, `topic1318.js`, `color`, `topic1b.js`, `topic910.js`, `norm`, `Supbar954 — project notes`, `solveeq.js`, `numOf`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11299435028248588 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `topic3b.js`, `main.js`, `rowops.js`, `createStepWiz`, `wizard.js`, `deadvice.js`, `topic1b.js`, `topic910.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._