# Graph Report - myinspire  (2026-12-04)

## Corpus Check
- 78 files · ~197,484 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 107 files seen (22%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1283 nodes · 4320 edges · 70 communities (61 shown, 9 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 262 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `997615ee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createStepWiz
- stepwizards.js
- rowopsym.js
- mathinput.js
- engine.js
- main.js
- autoseries.js
- rowops.js
- latexToGiac
- texOf
- package.json
- stepwiz.js
- [0.56.0] - 2026-12-03
- isZ
- topic6b.js
- topic1318b.js
- audit.browser.js
- common.js
- demodel.js
- press
- createMenu
- color
- giactex.js
- asciifix.js
- renderPad
- Changelog
- Supbar954 end-user test report
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- [0.53.0] - 2026-12-03
- text
- solveeq.js
- Supbar954
- [0.56.1] - 2026-12-03
- menutree.js
- changelog.js
- common.js
- examples.browser.js
- giac.worker.js
- devDependencies
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- topic1318.js
- formulasheet.js
- keys.js
- [0.51.0] - 2026-12-03
- Supbar954 — project notes
- text
- determinant.js
- deadvice.js
- runAction
- [0.58.3] - 2026-12-04
- [0.50.0] - 2026-12-01
- Findings to fix
- [0.58.0] - 2026-12-04
- Teacher suggestions for Supbar954
- numOf
- paint.js
- probvis.js
- firstp.js
- toFunction
- createGraph
- [0.55.1] - 2026-12-03
- [0.57.0] - 2026-12-03
- [0.55.4] - 2026-12-03
- [0.58.1] - 2026-12-04
- [0.59.0] - 2026-12-04
- [0.58.2] - 2026-12-04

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

## Communities (70 total, 9 thin omitted)

### Community 0 - "createStepWiz"
Cohesion: 0.27
Nodes (21): Teacher layout (2026-12-01), noDot(), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawPresent() (+13 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.08
Nodes (84): Architecture (src/), Earlier handover (end of 2026-12-02), angleIsRad(), giac(), preprocess(), norm(), texOf(), ap() (+76 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.15
Nodes (30): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+22 more)

### Community 3 - "mathinput.js"
Cohesion: 0.27
Nodes (9): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), pasteResult(), splitTop(), STRUCT (+1 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (37): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+29 more)

### Community 5 - "main.js"
Cohesion: 0.06
Nodes (39): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+31 more)

### Community 6 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 7 - "rowops.js"
Cohesion: 0.06
Nodes (75): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+67 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (31): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+23 more)

### Community 9 - "texOf"
Cohesion: 0.12
Nodes (43): color(), joinTerms(), side(), addD(), ask(), aTex(), atVar(), atX() (+35 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, keywords, license (+7 more)

### Community 11 - "stepwiz.js"
Cohesion: 0.25
Nodes (6): Update 2026-12-04, later: v0.59.0 and v0.60.0, breakTex(), RELATIONS, BS, isCasVerdict(), radiansUsed

### Community 12 - "[0.56.0] - 2026-12-03"
Cohesion: 0.67
Nodes (3): [0.56.0] - 2026-12-03, Added (2026-12-03): fast keys on the wizard keypad, Fixed

### Community 13 - "isZ"
Cohesion: 0.41
Nodes (11): abi(), argand(), cxArith(), cxDeMoivre(), cxPolar(), cxSqrt(), fix(), polarSteps() (+3 more)

### Community 14 - "topic6b.js"
Cohesion: 0.13
Nodes (38): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+30 more)

### Community 15 - "topic1318b.js"
Cohesion: 0.15
Nodes (27): betacf(), dbinom(), dnorm(), dpois(), fact(), ibeta(), lgamma(), nPr() (+19 more)

### Community 16 - "audit.browser.js"
Cohesion: 0.15
Nodes (14): b(), groupEnd(), negFrac(), oneTerm(), tidy(), tidySigns(), ALL_TESTS, STEP_WIZARDS (+6 more)

### Community 17 - "common.js"
Cohesion: 0.11
Nodes (41): Earlier handover (end of 2026-12-03), GRAY, isRat(), mainLine(), sideStep(), twoColumns(), undot(), div() (+33 more)

### Community 18 - "demodel.js"
Cohesion: 0.12
Nodes (29): createPlot2D(), draw(), fit(), polyline(), resize(), setScene(), css(), fmt() (+21 more)

### Community 19 - "press"
Cohesion: 0.22
Nodes (15): Direction (decided 2026-11-30), anyDialog(), hint(), insertTemplate(), openMenu(), pasteSelected(), press(), render() (+7 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "color"
Cohesion: 0.07
Nodes (90): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), printGiac(), BS, lines(), listItems(), wrap() (+82 more)

### Community 22 - "giactex.js"
Cohesion: 0.12
Nodes (31): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+23 more)

### Community 23 - "asciifix.js"
Cohesion: 0.24
Nodes (12): asciiFix(), brackets(), BS, byHand(), closing(), ePower(), watchExp(), drawEntry() (+4 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "Changelog"
Cohesion: 0.10
Nodes (21): [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.0] - 2026-12-03, [0.55.2] - 2026-12-03, [0.55.3] - 2026-12-03, [0.57.1] - 2026-12-03 (+13 more)

### Community 26 - "Supbar954 end-user test report"
Cohesion: 0.29
Nodes (3): Coverage limits, Spot checks that passed, Supbar954 end-user test report

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 30 - "text"
Cohesion: 0.13
Nodes (22): Term 1 concept pass (2026-12-01, new syllabus only), BLUE, expr(), opt(), sel(), subTex(), num1(), num1() (+14 more)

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

### Community 36 - "common.js"
Cohesion: 0.12
Nodes (48): augTex(), col3(), DOT_X, expForm(), giacMat(), isZ(), mat(), matTexOf() (+40 more)

### Community 37 - "examples.browser.js"
Cohesion: 0.60
Nodes (5): isUserFunction(), misread(), parts(), runExamples(), wait()

### Community 39 - "devDependencies"
Cohesion: 0.22
Nodes (8): { contextBridge, ipcRenderer }, devDependencies, electron@45.6.0, @electron/packager@20.3.1, vite@^8.4.0, electron, @electron/packager, vite

### Community 40 - "release.mjs"
Cohesion: 0.17
Nodes (6): vite-plugin-pwa@^2.0.0, vite-plugin-pwa, date, log, now, pkg

### Community 41 - "main.cjs"
Cohesion: 0.22
Nodes (7): { app, BrowserWindow, protocol, shell, ipcMain, dialog }, createWindow(), fs, outside(), path, ROOT, TYPES

### Community 42 - "build-desktop.mjs"
Cohesion: 0.32
Nodes (6): at(), collect(), json(), root, seen, staging

### Community 43 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, desktop, dev, preview, release, test

### Community 44 - "topic1318.js"
Cohesion: 0.23
Nodes (25): splitTop(), nCr(), ans(), await_texS(), bayes(), bell(), binomial(), ci() (+17 more)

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
Cohesion: 0.10
Nodes (22): Board view for step-by-step pages (2026-12-01), Casio-style theme (2026-12-01), Decisions, Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, HANDOVER: start here (2026-12-04), Home screen (2026-12-03, 0.55.0) (+14 more)

### Community 49 - "text"
Cohesion: 0.32
Nodes (14): E(), text(), conic(), conicCoeffs(), curveTangent(), fociTex(), fx(), parametric() (+6 more)

### Community 50 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 51 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 52 - "runAction"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 54 - "[0.50.0] - 2026-12-01"
Cohesion: 0.50
Nodes (4): [0.50.0] - 2026-12-01, Added, Changed, Fixed

### Community 55 - "Findings to fix"
Cohesion: 0.29
Nodes (7): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Findings to fix

### Community 56 - "[0.58.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.58.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04)

### Community 57 - "Teacher suggestions for Supbar954"
Cohesion: 0.29
Nodes (7): 1. Before class · Find an example by what I want students to learn, 2. During class · Let students reason before the reveal, 3. During discussion · Make each representation teach something, 4. After class · Give pupils something they can use independently, Live classroom walkthrough on v0.57.1, Suggested order of work, Teacher suggestions for Supbar954

### Community 58 - "numOf"
Cohesion: 0.44
Nodes (11): inRadians(), numOf(), bisection(), fixedPoint(), newton(), plot(), r(), SPECS (+3 more)

### Community 59 - "paint.js"
Cohesion: 0.27
Nodes (10): ORANGE, DE_PAINT, esc(), PAINT, paintGivens(), paintSteps(), pc(), Q (+2 more)

### Community 60 - "probvis.js"
Cohesion: 0.27
Nodes (10): CA, CAB, CAUSE, CB, clip(), esc(), fmt(), tree() (+2 more)

### Community 61 - "firstp.js"
Cohesion: 0.36
Nodes (10): GREEN, argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine() (+2 more)

### Community 62 - "toFunction"
Cohesion: 0.33
Nodes (9): CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term(), unary() (+1 more)

### Community 63 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 68 - "[0.59.0] - 2026-12-04"
Cohesion: 0.50
Nodes (4): [0.59.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04), Fixed (2026-12-04)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changelog` connect `Changelog` to `[0.55.1] - 2026-12-03`, `[0.56.1] - 2026-12-03`, `[0.55.4] - 2026-12-03`, `[0.57.0] - 2026-12-03`, `[0.58.1] - 2026-12-04`, `[0.58.2] - 2026-12-04`, `[0.59.0] - 2026-12-04`, `[0.56.0] - 2026-12-03`, `[0.51.0] - 2026-12-03`, `[0.58.3] - 2026-12-04`, `[0.50.0] - 2026-12-01`, `[0.58.0] - 2026-12-04`, `Supbar954 end-user test report`, `[0.53.0] - 2026-12-03`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07740086000955566 - nodes in this community are weakly interconnected._
- **Why does `norm()` connect `stepwizards.js` to `rowopsym.js`, `autoseries.js`, `rowops.js`, `texOf`, `isZ`, `topic1318b.js`, `common.js`, `demodel.js`, `color`, `text`, `solveeq.js`, `common.js`, `examples.browser.js`, `topic1318.js`, `text`, `determinant.js`, `deadvice.js`, `numOf`, `firstp.js`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `engine.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09146341463414634 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `stepwizards.js`, `rowopsym.js`, `main.js`, `rowops.js`, `stepwiz.js`, `formulasheet.js`, `audit.browser.js`, `common.js`, `determinant.js`, `deadvice.js`, `color`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._