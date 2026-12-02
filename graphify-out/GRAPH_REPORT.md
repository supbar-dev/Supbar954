# Graph Report - myinspire  (2026-12-02)

## Corpus Check
- 60 files · ~161,429 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 89 files seen (27%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1037 nodes · 3729 edges · 30 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 248 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cda9a7b5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- stepwizards.js
- topic3b.js
- topic910.js
- engine.js
- main.js
- createStepWiz
- rowops.js
- latexToGiac
- solveeq.js
- package.json
- topic6b.js
- determinant.js
- color
- topic1318.js
- createGraph
- press
- mathinput.js
- deselect
- createMenu
- demodel.js
- Supbar954 — project notes
- renderPad
- [Unreleased]
- numOf
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- changelog.js
- Supbar954
- wizard.js

## God Nodes (most connected - your core abstractions)
1. `norm()` - 157 edges
2. `texOf()` - 124 edges
3. `color()` - 97 edges
4. `text()` - 87 edges
5. `numOf()` - 78 edges
6. `E()` - 74 edges
7. `giac()` - 70 edges
8. `wrap()` - 63 edges
9. `isZ()` - 57 edges
10. `inRadians()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `HANDOVER: start here (end of 2026-12-01)` --references--> `inverse()`  [INFERRED]
  NOTES.md → src/stepwizards.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `HANDOVER: start here (end of 2026-12-01)` --references--> `factorG()`  [INFERRED]
  NOTES.md → src/wiz/topic1c.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `implicit()`  [INFERRED]
  NOTES.md → src/wiz/topic78.js

## Import Cycles
- None detected.

## Communities (30 total, 0 thin omitted)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (78): Architecture (src/), angleIsRad(), giac(), preprocess(), norm(), texOf(), alignLines(), ap() (+70 more)

### Community 2 - "topic3b.js"
Cohesion: 0.08
Nodes (54): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+46 more)

### Community 3 - "topic910.js"
Cohesion: 0.10
Nodes (60): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), printGiac(), lines(), opt(), wrap(), bad() (+52 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (37): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+29 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (38): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+30 more)

### Community 6 - "createStepWiz"
Cohesion: 0.07
Nodes (52): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), isUserFunction(), b(), BS, createStepWiz(), cardsInto(), close() (+44 more)

### Community 7 - "rowops.js"
Cohesion: 0.09
Nodes (60): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+52 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "solveeq.js"
Cohesion: 0.21
Nodes (20): angleTex(), callsOf(), checkRows(), classify(), csolveRoots(), dep(), has(), isCx() (+12 more)

### Community 10 - "package.json"
Cohesion: 0.07
Nodes (28): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+20 more)

### Community 11 - "topic6b.js"
Cohesion: 0.09
Nodes (47): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+39 more)

### Community 12 - "determinant.js"
Cohesion: 0.18
Nodes (24): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+16 more)

### Community 14 - "color"
Cohesion: 0.05
Nodes (133): Term 1 concept pass (2026-12-01, new syllabus only), CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term() (+125 more)

### Community 15 - "topic1318.js"
Cohesion: 0.07
Nodes (72): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+64 more)

### Community 16 - "createGraph"
Cohesion: 0.29
Nodes (10): COLORS, createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots() (+2 more)

### Community 17 - "press"
Cohesion: 0.26
Nodes (12): Direction (decided 2026-11-30), anyDialog(), insertTemplate(), moveSel(), openMenu(), paintSel(), press(), run() (+4 more)

### Community 18 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), HANDOVER: start here (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "demodel.js"
Cohesion: 0.07
Nodes (51): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+43 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.11
Nodes (15): Casio-style theme (2026-12-01), Decisions, Gotchas learned, Handover (state at the end of 2026-11-30), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Lessons: tried and dropped (2026-12-01), Older notes (kept for reference), Run it (+7 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.17
Nodes (11): [0.50.0] - 2026-12-01, Added, Added, Added, Changed, Changed, Changed, Changelog (+3 more)

### Community 26 - "numOf"
Cohesion: 0.17
Nodes (25): div(), k(), numberLine(), buildChart(), cpx(), endTex(), explog(), findAbs() (+17 more)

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

### Community 34 - "wizard.js"
Cohesion: 0.12
Nodes (12): COARSE, installKeyboardGuard(), BS, LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits() (+4 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `topic3b.js`, `topic910.js`, `rowops.js`, `solveeq.js`, `determinant.js`, `color`, `topic1318.js`, `numOf`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Gotchas learned`) actually correct?**
  _`texOf()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10373200117543344 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `topic3b.js`, `topic910.js`, `rowops.js`, `solveeq.js`, `determinant.js`, `color`, `topic1318.js`, `Supbar954 — project notes`, `numOf`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `topic3b.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07595628415300547 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `topic3b.js`, `topic910.js`, `main.js`, `createStepWiz`, `rowops.js`, `determinant.js`, `demodel.js`, `numOf`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._