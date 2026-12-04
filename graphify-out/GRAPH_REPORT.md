# Graph Report - myinspire  (2026-12-04)

## Corpus Check
- 78 files · ~196,602 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 107 files seen (22%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1273 nodes · 4304 edges · 69 communities (57 shown, 12 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 262 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `54be134a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- common.js
- stepwizards.js
- rowopsym.js
- mathinput.js
- engine.js
- main.js
- press
- rowops.js
- latexToGiac
- texOf
- package.json
- wizard.js
- [0.56.0] - 2026-12-03
- [0.52.0] - 2026-12-03
- topic6b.js
- topic1318.js
- createStepWiz
- numOf
- demodel.js
- deselect
- createMenu
- color
- giactex.js
- [0.52.1] - 2026-12-03
- renderPad
- Changelog
- determinant.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- [0.53.0] - 2026-12-03
- text
- solveeq.js
- Supbar954
- [0.56.1] - 2026-12-03
- menutree.js
- changelog.js
- [0.57.2] - 2026-12-03
- [0.58.1] - 2026-12-04
- mathlive
- electron
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- [0.58.2] - 2026-12-04
- formulasheet.js
- keys.js
- [0.51.0] - 2026-12-03
- Supbar954 — project notes
- norm
- de.js
- deadvice.js
- adjoint.js
- drawSteps
- [0.50.0] - 2026-12-01
- Findings to fix
- [Unreleased]
- Teacher suggestions for Supbar954
- createAdjoint
- createDeterminant
- BS
- firstp.js
- implicitstat.js
- toFunction
- [0.55.0] - 2026-12-03
- [0.55.3] - 2026-12-03
- [0.55.4] - 2026-12-03
- [0.57.1] - 2026-12-03
- [Unreleased]

## God Nodes (most connected - your core abstractions)
1. `norm()` - 185 edges
2. `texOf()` - 143 edges
3. `color()` - 105 edges
4. `text()` - 90 edges
5. `numOf()` - 85 edges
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

## Communities (69 total, 12 thin omitted)

### Community 0 - "common.js"
Cohesion: 0.10
Nodes (36): augTex(), BLUE, degreeOf(), DOT_X, expForm(), giacMat(), GRAY, GREEN (+28 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.09
Nodes (63): Architecture (src/), Earlier handover (end of 2026-12-02), Earlier handover (end of 2026-12-03), angleIsRad(), texOf(), ap(), badVal(), binomialInt() (+55 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.15
Nodes (30): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+22 more)

### Community 3 - "mathinput.js"
Cohesion: 0.27
Nodes (9): ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT (+1 more)

### Community 4 - "engine.js"
Cohesion: 0.07
Nodes (48): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+40 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (31): setAngle(), setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyAngle(), applyGraph(), applyTheme() (+23 more)

### Community 6 - "press"
Cohesion: 0.17
Nodes (18): Direction (decided 2026-11-30), anyDialog(), fitKeys(), fitSoon(), goTo(), hint(), insertTemplate(), onWizStage() (+10 more)

### Community 7 - "rowops.js"
Cohesion: 0.22
Nodes (26): add(), applyOp(), babs(), BS, clone(), dec(), div(), gcd() (+18 more)

### Community 8 - "latexToGiac"
Cohesion: 0.12
Nodes (38): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+30 more)

### Community 9 - "texOf"
Cohesion: 0.07
Nodes (67): parseGiac(), printGiac(), add(), gcd(), grouped(), handForm(), isSum(), mul() (+59 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, description, devDependencies, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0, keywords, license (+7 more)

### Community 11 - "wizard.js"
Cohesion: 0.14
Nodes (11): BS, getWizardLimits(), LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits(), SPECIAL (+3 more)

### Community 12 - "[0.56.0] - 2026-12-03"
Cohesion: 0.67
Nodes (3): [0.56.0] - 2026-12-03, Added (2026-12-03): fast keys on the wizard keypad, Fixed

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (62): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+54 more)

### Community 15 - "topic1318.js"
Cohesion: 0.06
Nodes (74): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+66 more)

### Community 16 - "createStepWiz"
Cohesion: 0.06
Nodes (67): Board view for step-by-step pages (2026-12-01), Teacher layout (2026-12-01), katex, asciiFix(), brackets(), BS, byHand(), closing() (+59 more)

### Community 17 - "numOf"
Cohesion: 0.12
Nodes (39): giac(), subTex(), div(), k(), numberLine(), buildChart(), cpx(), crossTrap() (+31 more)

### Community 18 - "demodel.js"
Cohesion: 0.20
Nodes (19): bad(), build(), limitGrowth(), logistic(), okLine(), plainOf(), plot(), readData() (+11 more)

### Community 19 - "deselect"
Cohesion: 0.22
Nodes (17): Audit (2026-12-01), Earlier handover (end of 2026-12-01), clearAll(), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant() (+9 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "color"
Cohesion: 0.13
Nodes (51): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), color(), lines(), wrap(), analyse(), area(), atLimit() (+43 more)

### Community 22 - "giactex.js"
Cohesion: 0.09
Nodes (42): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+34 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "Changelog"
Cohesion: 0.18
Nodes (11): [0.51.1] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.1] - 2026-12-03, [0.55.2] - 2026-12-03, [0.57.0] - 2026-12-03, Changed (2026-12-03), Changed (2026-12-03): derivative answers as written by hand, Changelog (+3 more)

### Community 26 - "determinant.js"
Cohesion: 0.31
Nodes (13): bestLine(), BS, buildSteps(), color(), giacMat(), isNum(), isZ(), mat() (+5 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 30 - "text"
Cohesion: 0.18
Nodes (31): Term 1 concept pass (2026-12-01, new syllabus only), E(), inRadians(), numOf(), text(), bisection(), fixedPoint(), newton() (+23 more)

### Community 31 - "solveeq.js"
Cohesion: 0.21
Nodes (20): angleTex(), callsOf(), checkRows(), classify(), csolveRoots(), dep(), has(), isCx() (+12 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 38 - "mathlive"
Cohesion: 0.20
Nodes (8): dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, @basthon/xcas-wasm, mathlive, alerts, boot

### Community 39 - "electron"
Cohesion: 0.50
Nodes (3): { contextBridge, ipcRenderer }, electron@45.6.0, electron

### Community 40 - "release.mjs"
Cohesion: 0.20
Nodes (4): date, log, now, pkg

### Community 41 - "main.cjs"
Cohesion: 0.25
Nodes (7): { app, BrowserWindow, protocol, shell, ipcMain, dialog }, createWindow(), fs, outside(), path, ROOT, TYPES

### Community 42 - "build-desktop.mjs"
Cohesion: 0.28
Nodes (6): at(), collect(), json(), root, seen, staging

### Community 43 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, desktop, dev, preview, release, test

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.17
Nodes (10): Handover (state at the end of 2026-11-30), BESIDE_UP, buildWizKeys(), COMPARE, DIGITS, INVERSE, POWERS, STEP_ICONS (+2 more)

### Community 47 - "[0.51.0] - 2026-12-03"
Cohesion: 0.20
Nodes (10): [0.51.0] - 2026-12-03, Added, Added (2026-12-03): Windows app, versions, credits, Added, Added and changed (2026-12-03): step pages, examples, PDF, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+2 more)

### Community 48 - "Supbar954 — project notes"
Cohesion: 0.11
Nodes (19): Casio-style theme (2026-12-01), Decisions, Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, HANDOVER: start here (2026-12-04), Home screen (2026-12-03, 0.55.0), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so) (+11 more)

### Community 49 - "norm"
Cohesion: 0.21
Nodes (25): norm(), isZ(), sel(), abi(), argand(), cxArith(), cxDeMoivre(), cxPolar() (+17 more)

### Community 50 - "de.js"
Cohesion: 0.31
Nodes (18): listItems(), addTerms(), bad(), deLin(), deSep(), deSub(), dint(), hasV() (+10 more)

### Community 51 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 52 - "adjoint.js"
Cohesion: 0.24
Nodes (11): BS, buildSteps(), color(), giacMat(), isZ(), mat(), subs(), texAll() (+3 more)

### Community 53 - "drawSteps"
Cohesion: 0.38
Nodes (12): createRowOps(), close(), drawEntry(), drawSteps(), fillRandom(), key(), open(), start() (+4 more)

### Community 54 - "[0.50.0] - 2026-12-01"
Cohesion: 0.50
Nodes (4): [0.50.0] - 2026-12-01, Added, Changed, Fixed

### Community 55 - "Findings to fix"
Cohesion: 0.18
Nodes (10): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Coverage limits, Findings to fix (+2 more)

### Community 56 - "[Unreleased]"
Cohesion: 0.67
Nodes (3): [0.58.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04)

### Community 57 - "Teacher suggestions for Supbar954"
Cohesion: 0.20
Nodes (7): 1. Before class · Find an example by what I want students to learn, 2. During class · Let students reason before the reveal, 3. During discussion · Make each representation teach something, 4. After class · Give pupils something they can use independently, Live classroom walkthrough on v0.57.1, Suggested order of work, Teacher suggestions for Supbar954

### Community 58 - "createAdjoint"
Cohesion: 0.49
Nodes (10): createAdjoint(), close(), drawEntry(), drawSteps(), example(), fill(), key(), open() (+2 more)

### Community 59 - "createDeterminant"
Cohesion: 0.49
Nodes (10): createDeterminant(), close(), drawEntry(), drawSteps(), example(), fill(), key(), open() (+2 more)

### Community 60 - "BS"
Cohesion: 0.36
Nodes (9): BS, opt(), bad(), integTrig(), powTex(), SPEC, T(), termTex() (+1 more)

### Community 61 - "firstp.js"
Cohesion: 0.42
Nodes (9): argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine(), plain() (+1 more)

### Community 62 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

### Community 63 - "toFunction"
Cohesion: 0.67
Nodes (6): toFunction(), expr(), power(), primary(), term(), unary()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `common.js`, `stepwizards.js`, `rowopsym.js`, `engine.js`, `texOf`, `topic6b.js`, `topic1318.js`, `createStepWiz`, `numOf`, `demodel.js`, `color`, `giactex.js`, `determinant.js`, `text`, `solveeq.js`, `de.js`, `deadvice.js`, `adjoint.js`, `createAdjoint`, `createDeterminant`, `BS`, `firstp.js`, `implicitstat.js`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `common.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09988385598141696 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `stepwizards.js` to `common.js`, `rowopsym.js`, `texOf`, `topic6b.js`, `topic1318.js`, `numOf`, `demodel.js`, `color`, `giactex.js`, `determinant.js`, `text`, `solveeq.js`, `Supbar954 — project notes`, `norm`, `de.js`, `deadvice.js`, `adjoint.js`, `BS`, `firstp.js`, `implicitstat.js`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09462915601023018 - nodes in this community are weakly interconnected._
- **Why does `Changelog` connect `Changelog` to `[0.55.0] - 2026-12-03`, `[0.55.3] - 2026-12-03`, `[0.55.4] - 2026-12-03`, `[0.56.1] - 2026-12-03`, `[0.57.1] - 2026-12-03`, `[0.57.2] - 2026-12-03`, `[0.58.1] - 2026-12-04`, `[Unreleased]`, `[0.56.0] - 2026-12-03`, `[0.52.0] - 2026-12-03`, `[0.58.2] - 2026-12-04`, `[0.51.0] - 2026-12-03`, `[0.50.0] - 2026-12-01`, `[0.52.1] - 2026-12-03`, `[Unreleased]`, `Teacher suggestions for Supbar954`, `[0.53.0] - 2026-12-03`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._