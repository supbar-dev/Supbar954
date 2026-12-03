# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 62 files · ~172,661 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 91 files seen (26%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1094 nodes · 3941 edges · 42 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 254 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `95f48c11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- autoseries.js
- stepwizards.js
- topic3b.js
- mathinput.js
- engine.js
- main.js
- topic78.js
- rowops.js
- latexToGiac
- giac
- package.json
- createStepWiz
- determinant.js
- changelog.js
- topic6b.js
- topic1318.js
- de.js
- topic1b.js
- adjoint.js
- deselect
- createMenu
- color
- demodel.js
- Supbar954 — project notes
- renderPad
- [Unreleased]
- macrel.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- E
- drawSteps
- Supbar954
- solveeq.js
- wizard.js
- noKeyboard
- createDeterminant
- createGraph
- menutree.js
- firstp.js
- wrap
- BS

## God Nodes (most connected - your core abstractions)
1. `norm()` - 155 edges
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
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Earlier handover (end of 2026-12-01)` --references--> `inverse()`  [INFERRED]
  NOTES.md → src/stepwizards.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `parsePlane()`  [INFERRED]
  NOTES.md → src/wiz/common.js

## Import Cycles
- None detected.

## Communities (42 total, 0 thin omitted)

### Community 0 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (71): Architecture (src/), HANDOVER: start here (end of 2026-12-02), angleIsRad(), preprocess(), norm(), texOf(), ap(), badVal() (+63 more)

### Community 2 - "topic3b.js"
Cohesion: 0.10
Nodes (46): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+38 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (37): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+29 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (50): Direction (decided 2026-11-30), setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, anyDialog(), applyGraph(), applyTheme() (+42 more)

### Community 6 - "topic78.js"
Cohesion: 0.14
Nodes (38): parseGiac(), printGiac(), aTex(), atVar(), atX(), cdotOff(), classifyDiff(), collectTex() (+30 more)

### Community 7 - "rowops.js"
Cohesion: 0.25
Nodes (23): add(), applyOp(), babs(), BS, clone(), dec(), div(), gcd() (+15 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (29): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+21 more)

### Community 9 - "giac"
Cohesion: 0.24
Nodes (17): giac(), inRadians(), subTex(), factorG(), induction(), inverse2(), isInf(), isZeroIn() (+9 more)

### Community 10 - "package.json"
Cohesion: 0.06
Nodes (41): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, devDependencies, vite@^8.4.0 (+33 more)

### Community 11 - "createStepWiz"
Cohesion: 0.07
Nodes (55): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), isUserFunction(), b(), BS, createStepWiz(), cardsInto(), close() (+47 more)

### Community 12 - "determinant.js"
Cohesion: 0.31
Nodes (13): bestLine(), BS, buildSteps(), color(), giacMat(), isNum(), isZ(), mat() (+5 more)

### Community 13 - "changelog.js"
Cohesion: 0.60
Nodes (5): esc(), inline(), openChangelog(), parseChangelog(), VERSION

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (66): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+58 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (65): expr(), text(), CA, CAB, CAUSE, CB, clip(), esc() (+57 more)

### Community 16 - "de.js"
Cohesion: 0.31
Nodes (18): listItems(), addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV() (+10 more)

### Community 17 - "topic1b.js"
Cohesion: 0.07
Nodes (55): BLUE, degreeOf(), DOT_X, expForm(), GRAY, isRat(), mainLine(), sideStep() (+47 more)

### Community 18 - "adjoint.js"
Cohesion: 0.24
Nodes (11): BS, buildSteps(), color(), giacMat(), isZ(), mat(), subs(), texAll() (+3 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "color"
Cohesion: 0.14
Nodes (46): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), color(), lines(), analyse(), area(), atLimit(), cdu(), cdv() (+38 more)

### Community 22 - "demodel.js"
Cohesion: 0.13
Nodes (27): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+19 more)

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.08
Nodes (21): Casio-style theme (2026-12-01), Decisions, Gotchas learned, Handover (state at the end of 2026-11-30), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so), Integration advisor and rational integrals (2026-12-01), Later on 2026-12-03: two-column working, landscape only, Lessons: tried and dropped (2026-12-01) (+13 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.14
Nodes (13): [0.50.0] - 2026-12-01, Added, Added, Added, Changed, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+5 more)

### Community 26 - "macrel.js"
Cohesion: 0.29
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.17
Nodes (21): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+13 more)

### Community 30 - "E"
Cohesion: 0.31
Nodes (14): Term 1 concept pass (2026-12-01, new syllabus only), E(), isZ(), joinTerms(), conic(), conicCoeffs(), curveTangent(), fx() (+6 more)

### Community 31 - "drawSteps"
Cohesion: 0.30
Nodes (15): createRowOps(), close(), drawEntry(), drawSteps(), fillRandom(), key(), open(), send() (+7 more)

### Community 32 - "Supbar954"
Cohesion: 0.50
Nodes (3): Licence, Run it, Supbar954

### Community 33 - "solveeq.js"
Cohesion: 0.10
Nodes (38): CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term(), unary() (+30 more)

### Community 34 - "wizard.js"
Cohesion: 0.14
Nodes (11): BS, getWizardLimits(), LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits(), SPECIAL (+3 more)

### Community 35 - "noKeyboard"
Cohesion: 0.41
Nodes (12): createAdjoint(), close(), drawEntry(), drawSteps(), example(), fill(), key(), open() (+4 more)

### Community 36 - "createDeterminant"
Cohesion: 0.45
Nodes (11): createDeterminant(), close(), drawEntry(), drawSteps(), example(), fill(), key(), open() (+3 more)

### Community 37 - "createGraph"
Cohesion: 0.29
Nodes (10): COLORS, createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots() (+2 more)

### Community 38 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 39 - "firstp.js"
Cohesion: 0.36
Nodes (10): GREEN, argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine() (+2 more)

### Community 40 - "wrap"
Cohesion: 0.45
Nodes (9): wrap(), bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation() (+1 more)

### Community 41 - "BS"
Cohesion: 0.36
Nodes (9): BS, opt(), bad(), integTrig(), powTex(), SPEC, T(), termTex() (+1 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `solveeq.js`, `topic3b.js`, `noKeyboard`, `createDeterminant`, `topic78.js`, `firstp.js`, `wrap`, `giac`, `BS`, `determinant.js`, `topic6b.js`, `topic1318.js`, `de.js`, `topic1b.js`, `adjoint.js`, `color`, `E`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Gotchas learned`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09649122807017543 - nodes in this community are weakly interconnected._
- **Why does `latexToGiac()` connect `latexToGiac` to `wizard.js`, `engine.js`, `main.js`, `createStepWiz`, `topic6b.js`, `color`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `topic3b.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10460992907801418 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `solveeq.js`, `topic3b.js`, `topic78.js`, `firstp.js`, `wrap`, `giac`, `BS`, `determinant.js`, `topic6b.js`, `topic1318.js`, `de.js`, `topic1b.js`, `adjoint.js`, `color`, `Supbar954 — project notes`, `E`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._