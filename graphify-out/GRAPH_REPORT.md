# Graph Report - myinspire  (2026-12-02)

## Corpus Check
- 61 files · ~165,494 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 90 files seen (27%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1057 nodes · 3796 edges · 33 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 250 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2cdcf704`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- autoseries.js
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
- keys.js
- common.js
- topic1318.js
- adjoint.js
- topic1b.js
- macrel.js
- deselect
- createMenu
- numOf
- deadvice.js
- Supbar954 — project notes
- renderPad
- [Unreleased]
- keys.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- changelog.js
- Supbar954
- createGraph

## God Nodes (most connected - your core abstractions)
1. `norm()` - 157 edges
2. `texOf()` - 125 edges
3. `color()` - 99 edges
4. `text()` - 87 edges
5. `numOf()` - 80 edges
6. `E()` - 74 edges
7. `giac()` - 70 edges
8. `wrap()` - 63 edges
9. `isZ()` - 57 edges
10. `inRadians()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Earlier handover (end of 2026-12-01)` --references--> `inverse()`  [INFERRED]
  NOTES.md → src/stepwizards.js
- `Earlier handover (end of 2026-12-01)` --references--> `factorG()`  [INFERRED]
  NOTES.md → src/wiz/topic1c.js
- `Architecture (src/)` --references--> `cancel()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `clearVars()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (33 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.11
Nodes (67): Architecture (src/), HANDOVER: start here (end of 2026-12-02), angleIsRad(), giac(), preprocess(), norm(), texOf(), alignLines() (+59 more)

### Community 2 - "topic3b.js"
Cohesion: 0.15
Nodes (31): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+23 more)

### Community 3 - "topic910.js"
Cohesion: 0.10
Nodes (67): Board view for step-by-step pages (2026-12-01), Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), color(), lines(), listItems(), addTerms(), bad(), deLin() (+59 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (36): BS, checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine(), KNOWN (+28 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (37): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+29 more)

### Community 6 - "createStepWiz"
Cohesion: 0.09
Nodes (41): Teacher layout (2026-12-01), isUserFunction(), BS, createStepWiz(), cardsInto(), close(), drawBoard(), drawDock() (+33 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (39): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+31 more)

### Community 8 - "latexToGiac"
Cohesion: 0.08
Nodes (45): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+37 more)

### Community 9 - "solveeq.js"
Cohesion: 0.07
Nodes (49): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+41 more)

### Community 10 - "package.json"
Cohesion: 0.06
Nodes (37): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+29 more)

### Community 11 - "topic6b.js"
Cohesion: 0.09
Nodes (47): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+39 more)

### Community 12 - "determinant.js"
Cohesion: 0.18
Nodes (25): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+17 more)

### Community 13 - "keys.js"
Cohesion: 0.14
Nodes (19): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), cancel(), buildWizKeys(), anyDialog(), fitKeys(), fitSoon(), insertTemplate() (+11 more)

### Community 14 - "common.js"
Cohesion: 0.08
Nodes (67): augTex(), BLUE, BS, col3(), expForm(), giacMat(), GRAY, isZ() (+59 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (65): expr(), text(), CA, CAB, CAUSE, CB, clip(), esc() (+57 more)

### Community 16 - "adjoint.js"
Cohesion: 0.20
Nodes (20): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+12 more)

### Community 17 - "topic1b.js"
Cohesion: 0.15
Nodes (27): degreeOf(), joinTerms(), div(), k(), numberLine(), buildChart(), cpx(), endTex() (+19 more)

### Community 18 - "macrel.js"
Cohesion: 0.29
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "numOf"
Cohesion: 0.06
Nodes (93): Term 1 concept pass (2026-12-01, new syllabus only), parseGiac(), printGiac(), CONSTS, FUNCS, toFunction(), expr(), power() (+85 more)

### Community 22 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.17
Nodes (11): Casio-style theme (2026-12-01), Decisions, Gotchas learned, Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Integration advisor and rational integrals (2026-12-01), Lessons: tried and dropped (2026-12-01), Older notes (kept for reference), Run it (+3 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.15
Nodes (12): [0.50.0] - 2026-12-01, Added, Added, Added, Changed, Changed, Changed (2026-12-02, late), Changed (+4 more)

### Community 26 - "keys.js"
Cohesion: 0.33
Nodes (4): DIGITS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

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

### Community 35 - "createGraph"
Cohesion: 0.29
Nodes (10): COLORS, createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots() (+2 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `topic3b.js`, `topic910.js`, `solveeq.js`, `determinant.js`, `common.js`, `topic1318.js`, `adjoint.js`, `topic1b.js`, `numOf`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Gotchas learned`) actually correct?**
  _`texOf()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11026156941649899 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `topic3b.js`, `topic910.js`, `solveeq.js`, `determinant.js`, `common.js`, `topic1318.js`, `adjoint.js`, `topic1b.js`, `numOf`, `Supbar954 — project notes`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `topic910.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09803921568627451 - nodes in this community are weakly interconnected._
- **Why does `latexToGiac()` connect `latexToGiac` to `topic910.js`, `engine.js`, `main.js`, `createStepWiz`, `topic6b.js`, `keys.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._