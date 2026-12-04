# Graph Report - myinspire  (2026-12-04)

## Corpus Check
- 78 files · ~198,764 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 107 files seen (22%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1297 nodes · 4344 edges · 73 communities (63 shown, 10 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 262 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `af588d72`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- giac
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
- electron
- [0.56.0] - 2026-12-03
- createStepWiz
- topic6b.js
- topic1318.js
- paint.js
- topic1b.js
- solveeq.js
- press
- createMenu
- color
- de.js
- giactex.js
- renderPad
- Changelog
- stepwiz.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- norm
- text
- paint.js
- Supbar954
- macrel.js
- menutree.js
- changelog.js
- [0.56.1] - 2026-12-03
- onWizStage
- katex
- firstp.js
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- implicitstat.js
- formulasheet.js
- keys.js
- [0.51.0] - 2026-12-03
- Supbar954 — project notes
- integtrig.js
- determinant.js
- deadvice.js
- runAction
- asciifix.js
- [0.50.0] - 2026-12-01
- Supbar954 end-user test report
- [0.58.0] - 2026-12-04
- Findings to fix
- Teacher suggestions for Supbar954
- examples.browser.js
- unary
- [0.55.2] - 2026-12-03
- [0.57.2] - 2026-12-03
- [0.58.1] - 2026-12-04
- start
- [Unreleased]
- [0.52.0] - 2026-12-03
- [0.54.0] - 2026-12-03
- [0.59.0] - 2026-12-04
- [0.55.0] - 2026-12-03
- [0.55.4] - 2026-12-03
- [0.58.2] - 2026-12-04
- [0.60.1] - 2026-12-04

## God Nodes (most connected - your core abstractions)
1. `norm()` - 186 edges
2. `texOf()` - 144 edges
3. `color()` - 105 edges
4. `text()` - 91 edges
5. `numOf()` - 85 edges
6. `giac()` - 80 edges
7. `E()` - 76 edges
8. `wrap()` - 64 edges
9. `isZ()` - 58 edges
10. `inRadians()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `Home screen (2026-12-03, 0.55.0)` --references--> `noKeyboard()`  [INFERRED]
  NOTES.md → src/touch.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `loadPrelude()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (73 total, 10 thin omitted)

### Community 0 - "giac"
Cohesion: 0.21
Nodes (20): Term 1 concept pass (2026-12-01, new syllabus only), giac(), norm(), termTex(), closedRanges(), factorG(), induction(), inverse2() (+12 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (56): Architecture (src/), angleIsRad(), preprocess(), ap(), badVal(), binomialInt(), binomialSeries(), BS (+48 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.11
Nodes (45): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+37 more)

### Community 3 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive, ALIAS, argTex(), b(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 4 - "engine.js"
Cohesion: 0.07
Nodes (49): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+41 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (29): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+21 more)

### Community 6 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 7 - "rowops.js"
Cohesion: 0.06
Nodes (76): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+68 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (31): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+23 more)

### Community 9 - "texOf"
Cohesion: 0.13
Nodes (45): parseGiac(), printGiac(), texOf(), addD(), ask(), aTex(), atVar(), atX() (+37 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, description, devDependencies, @electron/packager@20.3.1, vite@^8.4.0, vite-plugin-pwa@^2.0.0, keywords, license (+7 more)

### Community 11 - "electron"
Cohesion: 0.50
Nodes (3): { contextBridge, ipcRenderer }, electron@45.6.0, electron

### Community 12 - "[0.56.0] - 2026-12-03"
Cohesion: 0.67
Nodes (3): [0.56.0] - 2026-12-03, Added (2026-12-03): fast keys on the wizard keypad, Fixed

### Community 13 - "createStepWiz"
Cohesion: 0.31
Nodes (18): Teacher layout (2026-12-01), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawPresent(), drawSteps() (+10 more)

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (65): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+57 more)

### Community 15 - "topic1318.js"
Cohesion: 0.07
Nodes (67): expr(), splitTop(), CA, CAB, CAUSE, CB, clip(), esc() (+59 more)

### Community 16 - "paint.js"
Cohesion: 0.15
Nodes (14): Board view for step-by-step pages (2026-12-01), groupEnd(), negFrac(), oneTerm(), tidy(), tidySigns(), ALL_TESTS, STEP_WIZARDS (+6 more)

### Community 17 - "topic1b.js"
Cohesion: 0.07
Nodes (59): Earlier handover (end of 2026-12-03), degreeOf(), DOT_X, expForm(), GRAY, GREEN, isRat(), mainLine() (+51 more)

### Community 18 - "solveeq.js"
Cohesion: 0.08
Nodes (49): createPlot2D(), draw(), fit(), polyline(), resize(), setScene(), css(), fmt() (+41 more)

### Community 19 - "press"
Cohesion: 0.17
Nodes (18): Direction (decided 2026-11-30), anyDialog(), clearAll(), hint(), insertTemplate(), openMenu(), pasteSelected(), press() (+10 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "color"
Cohesion: 0.12
Nodes (53): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), color(), joinTerms(), lines(), wrap(), analyse(), area() (+45 more)

### Community 22 - "de.js"
Cohesion: 0.29
Nodes (20): isZ(), listItems(), addTerms(), bad(), deLin(), deSep(), deSub(), dint() (+12 more)

### Community 23 - "giactex.js"
Cohesion: 0.12
Nodes (31): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+23 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "Changelog"
Cohesion: 0.09
Nodes (23): [0.51.1] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.55.1] - 2026-12-03, [0.55.3] - 2026-12-03, [0.57.0] - 2026-12-03, [0.57.1] - 2026-12-03, [0.58.3] - 2026-12-04 (+15 more)

### Community 26 - "stepwiz.js"
Cohesion: 0.28
Nodes (6): Update 2026-12-04: v0.58.0 (read with the handover below), breakTex(), RELATIONS, noDot(), BS, questionSheet()

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "norm"
Cohesion: 0.21
Nodes (19): BLUE, opt(), ORANGE, abi(), argand(), cxArith(), cxDeMoivre(), cxPolar() (+11 more)

### Community 30 - "text"
Cohesion: 0.23
Nodes (27): toFunction(), E(), inRadians(), numOf(), sel(), text(), bisection(), fixedPoint() (+19 more)

### Community 31 - "paint.js"
Cohesion: 0.31
Nodes (9): DE_PAINT, esc(), PAINT, paintGivens(), paintSteps(), pc(), Q, skipGroup() (+1 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 37 - "onWizStage"
Cohesion: 0.33
Nodes (6): fitKeys(), fitSoon(), goTo(), onWizStage(), setView(), updWizOpen()

### Community 38 - "katex"
Cohesion: 0.20
Nodes (8): dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, @basthon/xcas-wasm, katex, alerts, boot

### Community 39 - "firstp.js"
Cohesion: 0.42
Nodes (9): argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine(), plain() (+1 more)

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

### Community 44 - "implicitstat.js"
Cohesion: 0.47
Nodes (8): bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation(), T()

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
Nodes (18): Casio-style theme (2026-12-01), Decisions, Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0), Gotchas learned, HANDOVER: start here (2026-12-04), Home screen (2026-12-03, 0.55.0), Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so) (+10 more)

### Community 49 - "integtrig.js"
Cohesion: 0.50
Nodes (7): bad(), integTrig(), powTex(), SPEC, T(), termTex(), trigOdd()

### Community 50 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 51 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 52 - "runAction"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 53 - "asciifix.js"
Cohesion: 0.22
Nodes (13): Earlier handover (end of 2026-12-02), asciiFix(), brackets(), BS, byHand(), closing(), ePower(), watchExp() (+5 more)

### Community 54 - "[0.50.0] - 2026-12-01"
Cohesion: 0.50
Nodes (4): [0.50.0] - 2026-12-01, Added, Changed, Fixed

### Community 55 - "Supbar954 end-user test report"
Cohesion: 0.29
Nodes (3): Coverage limits, Spot checks that passed, Supbar954 end-user test report

### Community 56 - "[0.58.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.58.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04)

### Community 57 - "Findings to fix"
Cohesion: 0.29
Nodes (7): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Findings to fix

### Community 58 - "Teacher suggestions for Supbar954"
Cohesion: 0.29
Nodes (7): 1. Before class · Find an example by what I want students to learn, 2. During class · Let students reason before the reveal, 3. During discussion · Make each representation teach something, 4. After class · Give pupils something they can use independently, Live classroom walkthrough on v0.57.1, Suggested order of work, Teacher suggestions for Supbar954

### Community 59 - "examples.browser.js"
Cohesion: 0.60
Nodes (5): isUserFunction(), misread(), parts(), runExamples(), wait()

### Community 60 - "unary"
Cohesion: 0.50
Nodes (5): expr(), power(), primary(), term(), unary()

### Community 64 - "start"
Cohesion: 0.67
Nodes (3): Update 2026-12-04, later: v0.59.0 and v0.60.0, start(), isCasVerdict()

### Community 65 - "[Unreleased]"
Cohesion: 0.67
Nodes (3): Added (2026-12-04), Fixed (2026-12-04), [Unreleased]

### Community 68 - "[0.59.0] - 2026-12-04"
Cohesion: 0.50
Nodes (4): [0.59.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04), Fixed (2026-12-04)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changelog` connect `Changelog` to `[Unreleased]`, `[0.52.0] - 2026-12-03`, `[0.54.0] - 2026-12-03`, `[0.56.1] - 2026-12-03`, `[0.55.0] - 2026-12-03`, `[0.55.4] - 2026-12-03`, `[0.58.2] - 2026-12-04`, `[0.59.0] - 2026-12-04`, `[0.60.1] - 2026-12-04`, `[0.56.0] - 2026-12-03`, `[0.51.0] - 2026-12-03`, `[0.50.0] - 2026-12-01`, `Supbar954 end-user test report`, `[0.58.0] - 2026-12-04`, `[0.55.2] - 2026-12-03`, `[0.57.2] - 2026-12-03`, `[0.58.1] - 2026-12-04`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09783183500793231 - nodes in this community are weakly interconnected._
- **Why does `norm()` connect `giac` to `stepwizards.js`, `rowopsym.js`, `autoseries.js`, `rowops.js`, `texOf`, `topic6b.js`, `topic1318.js`, `topic1b.js`, `solveeq.js`, `color`, `de.js`, `norm`, `text`, `macrel.js`, `firstp.js`, `implicitstat.js`, `integtrig.js`, `determinant.js`, `deadvice.js`, `examples.browser.js`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `rowopsym.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10545790934320073 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `texOf` to `giac`, `stepwizards.js`, `rowopsym.js`, `autoseries.js`, `rowops.js`, `topic6b.js`, `topic1318.js`, `topic1b.js`, `solveeq.js`, `color`, `de.js`, `norm`, `text`, `macrel.js`, `firstp.js`, `implicitstat.js`, `Supbar954 — project notes`, `integtrig.js`, `determinant.js`, `deadvice.js`, `asciifix.js`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._