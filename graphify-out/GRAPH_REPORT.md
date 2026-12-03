# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 61 files · ~167,233 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 90 files seen (27%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1061 nodes · 3811 edges · 29 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 253 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4d00b12e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- autoseries.js
- stepwizards.js
- topic3b.js
- mathinput.js
- engine.js
- main.js
- common.js
- rowops.js
- latexToGiac
- solveeq.js
- package.json
- explore3d.js
- determinant.js
- keys.js
- topic6b.js
- topic1318.js
- topic1b.js
- deselect
- createMenu
- norm
- Supbar954 — project notes
- renderPad
- [Unreleased]
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- changelog.js
- Supbar954
- createGraph3D

## God Nodes (most connected - your core abstractions)
1. `norm()` - 150 edges
2. `texOf()` - 123 edges
3. `color()` - 100 edges
4. `text()` - 88 edges
5. `numOf()` - 81 edges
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
- `Handover (state at the end of 2026-11-30)` --references--> `stpmKeyWizard()`  [INFERRED]
  NOTES.md → src/main.js

## Import Cycles
- None detected.

## Communities (29 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.08
Nodes (46): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+38 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.12
Nodes (54): Architecture (src/), HANDOVER: start here (end of 2026-12-02), angleIsRad(), preprocess(), texOf(), alignLines(), ap(), badVal() (+46 more)

### Community 2 - "topic3b.js"
Cohesion: 0.15
Nodes (31): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+23 more)

### Community 3 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive, ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 4 - "engine.js"
Cohesion: 0.05
Nodes (61): Board view for step-by-step pages (2026-12-01), BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions() (+53 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (38): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+30 more)

### Community 6 - "common.js"
Cohesion: 0.07
Nodes (53): Term 1 concept pass (2026-12-01, new syllabus only), augTex(), BS, expForm(), expr(), giacMat(), GRAY, GREEN (+45 more)

### Community 7 - "rowops.js"
Cohesion: 0.07
Nodes (70): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+62 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "solveeq.js"
Cohesion: 0.12
Nodes (29): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+21 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (27): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+19 more)

### Community 11 - "explore3d.js"
Cohesion: 0.10
Nodes (53): Teacher layout (2026-12-01), isUserFunction(), add(), BS, COLORS, createExplorer(), addObj(), close() (+45 more)

### Community 12 - "determinant.js"
Cohesion: 0.18
Nodes (24): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+16 more)

### Community 13 - "keys.js"
Cohesion: 0.17
Nodes (16): Direction (decided 2026-11-30), anyDialog(), fitKeys(), fitSoon(), insertTemplate(), onWizStage(), openMenu(), press() (+8 more)

### Community 14 - "topic6b.js"
Cohesion: 0.26
Nodes (26): col3(), parsePlane(), parseVec(), vec3(), addG(), ang(), crossG(), distance() (+18 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (61): splitTop(), CA, CAB, CAUSE, CB, clip(), esc(), fmt() (+53 more)

### Community 17 - "topic1b.js"
Cohesion: 0.15
Nodes (28): BLUE, degreeOf(), div(), k(), numberLine(), buildChart(), cpx(), crossTrap() (+20 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "norm"
Cohesion: 0.05
Nodes (183): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), giac(), parseGiac(), printGiac(), norm(), toFunction(), expr() (+175 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.10
Nodes (17): Casio-style theme (2026-12-01), Decisions, Gotchas learned, Handover (state at the end of 2026-11-30), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Lessons: tried and dropped (2026-12-01), Older notes (kept for reference), Run it (+9 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.14
Nodes (13): [0.50.0] - 2026-12-01, Added, Added, Added, Changed, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+5 more)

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

### Community 32 - "Supbar954"
Cohesion: 0.50
Nodes (3): Licence, Run it, Supbar954

### Community 35 - "createGraph3D"
Cohesion: 0.10
Nodes (30): createGraph3D(), arrowHead(), basis(), draw(), drawPlane(), project(), resize(), setScene() (+22 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `stepwizards.js`, `topic3b.js`, `common.js`, `rowops.js`, `determinant.js`, `topic6b.js`, `topic1318.js`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Gotchas learned`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `autoseries.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `autoseries.js`, `topic3b.js`, `engine.js`, `main.js`, `rowops.js`, `determinant.js`, `topic1b.js`, `norm`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.12218045112781954 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `topic3b.js`, `common.js`, `rowops.js`, `determinant.js`, `topic6b.js`, `topic1318.js`, `topic1b.js`, `norm`, `Supbar954 — project notes`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._