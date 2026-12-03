# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 62 files · ~171,531 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 91 files seen (26%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1088 nodes · 3921 edges · 29 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 253 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e847f731`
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
- topic6b.js
- package.json
- createStepWiz
- wizard.js
- changelog.js
- topic6b.js
- topic1318.js
- topic1b.js
- keys.js
- deselect
- createMenu
- norm
- Supbar954 — project notes
- renderPad
- [Unreleased]
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- Supbar954
- solveeq.js

## God Nodes (most connected - your core abstractions)
1. `norm()` - 154 edges
2. `texOf()` - 125 edges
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
- `HANDOVER: start here (end of 2026-12-02)` --references--> `isHeavy()`  [INFERRED]
  NOTES.md → src/wiz/macrel.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `setWizardLimits()`  [INFERRED]
  NOTES.md → src/wizard.js

## Import Cycles
- None detected.

## Communities (29 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.08
Nodes (47): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+39 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.12
Nodes (50): Architecture (src/), angleIsRad(), preprocess(), ap(), badVal(), binomialInt(), binomialSeries(), BS (+42 more)

### Community 2 - "topic3b.js"
Cohesion: 0.10
Nodes (46): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+38 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.06
Nodes (50): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+42 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (36): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+28 more)

### Community 6 - "keys.js"
Cohesion: 0.33
Nodes (4): DIGITS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (39): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+31 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "topic6b.js"
Cohesion: 0.24
Nodes (27): col3(), mat(), parsePlane(), parseVec(), vec3(), addG(), ang(), crossG() (+19 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (28): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+20 more)

### Community 11 - "createStepWiz"
Cohesion: 0.07
Nodes (53): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), isUserFunction(), b(), BS, createStepWiz(), cardsInto(), close() (+45 more)

### Community 12 - "wizard.js"
Cohesion: 0.07
Nodes (55): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+47 more)

### Community 13 - "changelog.js"
Cohesion: 0.60
Nodes (5): esc(), inline(), openChangelog(), parseChangelog(), VERSION

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (47): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+39 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (64): expr(), CA, CAB, CAUSE, CB, clip(), esc(), fmt() (+56 more)

### Community 17 - "topic1b.js"
Cohesion: 0.07
Nodes (61): expr(), power(), primary(), term(), unary(), BLUE, degreeOf(), DOT_X (+53 more)

### Community 18 - "keys.js"
Cohesion: 0.15
Nodes (18): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), buildWizKeys(), anyDialog(), fitKeys(), fitSoon(), insertTemplate(), onWizStage() (+10 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "norm"
Cohesion: 0.05
Nodes (193): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), Term 1 concept pass (2026-12-01, new syllabus only), giac(), parseGiac(), printGiac(), norm(), texOf() (+185 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.12
Nodes (15): Casio-style theme (2026-12-01), Decisions, Gotchas learned, HANDOVER: start here (end of 2026-12-02), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Later on 2026-12-03: two-column working, landscape only, Lessons: tried and dropped (2026-12-01), Older notes (kept for reference) (+7 more)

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

### Community 32 - "Supbar954"
Cohesion: 0.50
Nodes (3): Licence, Run it, Supbar954

### Community 33 - "solveeq.js"
Cohesion: 0.08
Nodes (42): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+34 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `stepwizards.js`, `topic3b.js`, `solveeq.js`, `topic6b.js`, `wizard.js`, `topic1318.js`, `topic1b.js`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Gotchas learned`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `autoseries.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07617051013277429 - nodes in this community are weakly interconnected._
- **Why does `latexToGiac()` connect `latexToGiac` to `engine.js`, `main.js`, `createStepWiz`, `wizard.js`, `topic6b.js`, `keys.js`, `norm`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11809923130677848 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `norm` to `stepwizards.js`, `topic3b.js`, `solveeq.js`, `topic6b.js`, `wizard.js`, `topic1318.js`, `topic1b.js`, `Supbar954 — project notes`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._