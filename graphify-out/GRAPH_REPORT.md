# Graph Report - myinspire  (2026-12-06)

## Corpus Check
- 95 files · ~240,355 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 27 file(s) not represented in the graph (top: .woff2 20, (none) 3, .cache 1)

## Summary
- 1585 nodes · 5486 edges · 83 communities (70 shown, 13 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 274 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fc8b9935`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- E
- norm
- press
- mathinput.js
- engine.js
- main.js
- latexToGiac
- rowops.js
- continuity.js
- solveeq.js
- color
- paint.js
- createStepWiz
- optimise.js
- explore3d.js
- text
- numOf
- matdet.js
- isZ
- autoseries.js
- createMenu
- texOf
- Findings to fix
- color
- renderPad
- Changelog
- layout.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- continuity.js
- signs.js
- wizard.js
- Supbar954
- rowopswiz.js
- [0.60.1] - 2026-12-04
- changelog.js
- [Unreleased]
- rowopsym.js
- giac.worker.js
- createGraph
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- package.json
- formulasheet.js
- keys.js
- [0.51.0] - 2026-12-03
- Supbar954 — project notes
- asciifix.js
- macrel.js
- deadvice.js
- [0.59.0] - 2026-12-04
- devDependencies
- [0.50.0] - 2026-12-01
- [0.62.0] - 2026-12-04
- [0.58.0] - 2026-12-04
- [0.56.0] - 2026-12-03
- [0.61.0] - 2026-12-04
- [Unreleased]
- noones.js
- build-installer.mjs
- [0.55.4] - 2026-12-03
- [Unreleased]
- [0.57.1] - 2026-12-03
- [0.58.1] - 2026-12-04
- [0.68.0] - 2026-12-05
- common.js
- [0.62.3] - 2026-12-04
- [Unreleased]
- [0.62.1] - 2026-12-04
- [Unreleased]
- examples.browser.js
- [Unreleased]
- [0.69.0] - 2026-12-05
- [0.60.2] - 2026-12-04
- [0.63.0] - 2026-12-04
- [0.73.0] - 2026-12-05
- [0.74.0] - 2026-12-06
- [0.55.0] - 2026-12-03
- [0.65.1] - 2026-12-05
- [0.55.3] - 2026-12-03
- [0.64.0] - 2026-12-04

## God Nodes (most connected - your core abstractions)
1. `norm()` - 240 edges
2. `texOf()` - 191 edges
3. `color()` - 159 edges
4. `text()` - 128 edges
5. `numOf()` - 121 edges
6. `giac()` - 111 edges
7. `E()` - 96 edges
8. `wrap()` - 89 edges
9. `isZ()` - 73 edges
10. `lines()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `Gotchas learned` --references--> `texOf()`  [INFERRED]
  NOTES.md → src/rowopsym.js
- `HANDOVER: start here (2026-12-06, v0.74.0 live and pushed)` --references--> `drawEntry()`  [INFERRED]
  NOTES.md → src/stepwiz.js
- `Earlier handover (end of 2026-12-02)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)` --references--> `asciiFix()`  [INFERRED]
  NOTES.md → src/asciifix.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (83 total, 13 thin omitted)

### Community 0 - "E"
Cohesion: 0.08
Nodes (56): Earlier handover (2026-12-04, late: equations by type and sequences), AFTER, BEFORE, bin(), BS, call(), FACTOR, FUNC (+48 more)

### Community 1 - "norm"
Cohesion: 0.08
Nodes (91): Architecture (src/), Earlier handover (end of 2026-12-02), angleIsRad(), preprocess(), norm(), texOf(), ap(), badVal() (+83 more)

### Community 2 - "press"
Cohesion: 0.13
Nodes (27): Audit (2026-12-01), Direction (decided 2026-11-30), Earlier handover (end of 2026-12-01), anyDialog(), clearAll(), closeDialogs(), deselect(), hint() (+19 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (36): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+28 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (33): COLORS, CURVES, setCurveTheme(), buildWizKeys(), analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+25 more)

### Community 6 - "latexToGiac"
Cohesion: 0.15
Nodes (31): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+23 more)

### Community 7 - "rowops.js"
Cohesion: 0.23
Nodes (25): add(), applyOp(), babs(), BS, clone(), dec(), div(), echelonOp() (+17 more)

### Community 8 - "continuity.js"
Cohesion: 0.09
Nodes (44): createPlot2D(), draw(), fit(), polyline(), resize(), setScene(), css(), fmt() (+36 more)

### Community 9 - "solveeq.js"
Cohesion: 0.08
Nodes (57): approx4(), joinTerms(), sf4(), baseTex(), direct(), exponentialSteps(), hasX(), lnTex() (+49 more)

### Community 10 - "color"
Cohesion: 0.35
Nodes (11): Term 1 concept pass (2026-12-01, new syllabus only), isZ(), conic(), conicCoeffs(), fociTex(), fx(), parametric(), plot() (+3 more)

### Community 11 - "paint.js"
Cohesion: 0.13
Nodes (19): Board view for step-by-step pages (2026-12-01), b(), ALL_TESTS, STEP_WIZARDS, DE_PAINT, LINKS, withLinks(), esc() (+11 more)

### Community 12 - "createStepWiz"
Cohesion: 0.18
Nodes (28): Earlier handover (2026-12-05, v0.72.0 live and pushed), Teacher layout (2026-12-01), createStepWiz(), cardsInto(), choiceButtons(), close(), drawBoard(), drawDock() (+20 more)

### Community 13 - "optimise.js"
Cohesion: 0.19
Nodes (15): CARDS, cdotOff(), hand(), has(), lettersOf(), optimiseSteps(), own(), positive() (+7 more)

### Community 14 - "explore3d.js"
Cohesion: 0.09
Nodes (47): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+39 more)

### Community 15 - "text"
Cohesion: 0.09
Nodes (64): splitTop(), text(), CA, CAB, CAUSE, CB, clip(), esc() (+56 more)

### Community 16 - "numOf"
Cohesion: 0.05
Nodes (103): Earlier handover (end of 2026-12-03), giac(), degreeOf(), listItems(), mainLine(), numOf(), sideStep(), subTex() (+95 more)

### Community 17 - "matdet.js"
Cohesion: 0.20
Nodes (23): Earlier handover (end of 2026-12-04, v0.63.0), isRat(), texRows(), adjoint(), cofactorWorking(), cross(), DCOL, determinant() (+15 more)

### Community 18 - "isZ"
Cohesion: 0.20
Nodes (23): augTex(), apart(), colTex(), deduce(), friendly(), fromPolynomial(), fromProduct(), identity() (+15 more)

### Community 19 - "autoseries.js"
Cohesion: 0.12
Nodes (32): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), BINOMQUOT_SPEC, cdotOff(), cell(), collectionTable() (+24 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "texOf"
Cohesion: 0.05
Nodes (99): parseGiac(), printGiac(), add(), gcd(), grouped(), handForm(), isSum(), mul() (+91 more)

### Community 22 - "Findings to fix"
Cohesion: 0.10
Nodes (17): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Coverage limits, Findings to fix (+9 more)

### Community 23 - "color"
Cohesion: 0.06
Nodes (97): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), color(), inRadians(), lines(), wrap(), argOf(), bad() (+89 more)

### Community 24 - "renderPad"
Cohesion: 0.16
Nodes (15): Earlier on 2026-12-06 (written before the 0.74.0 release), renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key() (+7 more)

### Community 25 - "Changelog"
Cohesion: 0.06
Nodes (33): [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.1] - 2026-12-03, [0.55.2] - 2026-12-03, [0.56.1] - 2026-12-03 (+25 more)

### Community 26 - "layout.js"
Cohesion: 0.28
Nodes (18): areaTex(), continuityTex(), curves(), defintTex(), delinTex(), demodelTex(), dyTex(), g() (+10 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "continuity.js"
Cohesion: 0.20
Nodes (18): expr(), opt(), sel(), cdotOff(), continuity(), continuitySpec(), infinite(), letters() (+10 more)

### Community 30 - "signs.js"
Cohesion: 0.60
Nodes (5): groupEnd(), negFrac(), oneTerm(), tidy(), tidySigns()

### Community 31 - "wizard.js"
Cohesion: 0.10
Nodes (22): Home screen (2026-12-03, 0.55.0), COARSE, installKeyboardGuard(), noKeyboard(), fields(), BS, createWizard(), buildField() (+14 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "rowopswiz.js"
Cohesion: 0.19
Nodes (11): GREEN, matTexOf(), boardTex(), isNumber(), leads(), LETTERS, NUMBERS, session() (+3 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 36 - "[Unreleased]"
Cohesion: 0.33
Nodes (6): [0.66.0] - 2026-12-05, Added (matrices, as the exam asks), Changed (determinant), Changed (matrices), Changed (matrix product), Fixed

### Community 37 - "rowopsym.js"
Cohesion: 0.19
Nodes (16): applyOp(), bad(), bracketLogPowers(), BS, coef(), echelonOp(), isAtom(), isNum() (+8 more)

### Community 39 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 40 - "release.mjs"
Cohesion: 0.17
Nodes (6): vite-plugin-pwa@^2.0.0, vite-plugin-pwa, date, log, now, pkg

### Community 41 - "main.cjs"
Cohesion: 0.25
Nodes (7): { app, BrowserWindow, protocol, shell, ipcMain, dialog }, createWindow(), fs, outside(), path, ROOT, TYPES

### Community 42 - "build-desktop.mjs"
Cohesion: 0.28
Nodes (6): at(), collect(), json(), root, seen, staging

### Community 43 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, desktop, dev, installer, preview, release, test

### Community 44 - "package.json"
Cohesion: 0.15
Nodes (15): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, keywords, license (+7 more)

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.18
Nodes (9): BESIDE_UP, COMPARE, DIGITS, INVERSE, OPS_KEYS, POWERS, STEP_ICONS, WIZ_EXTRA (+1 more)

### Community 47 - "[0.51.0] - 2026-12-03"
Cohesion: 0.20
Nodes (10): [0.51.0] - 2026-12-03, Added (2026-12-03): Windows app, versions, credits, Added, Added, Added and changed (2026-12-03): step pages, examples, PDF, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality, Changed (+2 more)

### Community 48 - "Supbar954 — project notes"
Cohesion: 0.09
Nodes (23): Casio-style theme (2026-12-01), Decisions, Earlier (2026-12-05): v0.66.0 published and pushed, Earlier handover (2026-12-04, v0.57.2), Earlier handover (2026-12-05: Topic 2 against the class work), Earlier handover (2026-12-05, v0.73.0 live), Examples (2026-12-03, 0.52.0), Formula pages (2026-12-03, 0.53.0) (+15 more)

### Community 49 - "asciifix.js"
Cohesion: 0.18
Nodes (13): asciiFix(), brackets(), BS, byHand(), closing(), ePower(), watchExp(), breakTex() (+5 more)

### Community 50 - "macrel.js"
Cohesion: 0.32
Nodes (13): badG(), dN(), firstOrderForm(), gcd(), hasX(), outerHead(), relationSteps(), rootForm() (+5 more)

### Community 51 - "deadvice.js"
Cohesion: 0.30
Nodes (13): bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation(), SPECS (+5 more)

### Community 52 - "[0.59.0] - 2026-12-04"
Cohesion: 0.50
Nodes (4): [0.59.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04), Fixed (2026-12-04)

### Community 53 - "devDependencies"
Cohesion: 0.22
Nodes (8): { contextBridge, ipcRenderer }, devDependencies, electron@45.6.0, @electron/packager@20.3.1, vite@^8.4.0, electron, @electron/packager, vite

### Community 54 - "[0.50.0] - 2026-12-01"
Cohesion: 0.50
Nodes (4): [0.50.0] - 2026-12-01, Added, Changed, Fixed

### Community 55 - "[0.62.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.62.0] - 2026-12-04, Changed (2026-12-04), Fixed (2026-12-04)

### Community 56 - "[0.58.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.58.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04)

### Community 57 - "[0.56.0] - 2026-12-03"
Cohesion: 0.67
Nodes (3): [0.56.0] - 2026-12-03, Added (2026-12-03): fast keys on the wizard keypad, Fixed

### Community 58 - "[0.61.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.61.0] - 2026-12-04, Added (2026-12-04), Fixed (2026-12-04)

### Community 59 - "[Unreleased]"
Cohesion: 0.67
Nodes (3): [0.71.0] - 2026-12-05, Changed (more room for two-lane working), Fixed (integration by parts)

### Community 60 - "noones.js"
Cohesion: 0.43
Nodes (6): bare(), noOnes(), ONE, sides(), START, tidySteps()

### Community 61 - "build-installer.mjs"
Cohesion: 0.20
Nodes (8): electron-builder@^26.18.0, electron-builder, icon, licence, out, packaged, pkg, root

### Community 63 - "[Unreleased]"
Cohesion: 0.12
Nodes (16): [0.65.0] - 2026-12-05, Added, Added (equations by type, stage 2), Added (sequences), Added (Topic 2 question types), Changed, Changed, Changed (decimals) (+8 more)

### Community 66 - "[0.68.0] - 2026-12-05"
Cohesion: 0.50
Nodes (4): [0.68.0] - 2026-12-05, Added, Added (maximum and minimum problems), Changed (curve sketching, as the exam asks)

### Community 67 - "common.js"
Cohesion: 0.15
Nodes (19): Handover (state at the end of 2026-11-30), BLUE, BS, DOT_X, giacMat(), mat(), ORANGE, parseMat() (+11 more)

### Community 73 - "[Unreleased]"
Cohesion: 0.67
Nodes (3): [0.67.0] - 2026-12-05, Changed (continuity, as the exam asks), Fixed (limits)

### Community 74 - "examples.browser.js"
Cohesion: 0.60
Nodes (5): isUserFunction(), misread(), parts(), runExamples(), wait()

### Community 75 - "[Unreleased]"
Cohesion: 0.40
Nodes (5): [0.70.0] - 2026-12-05, Added (differential equations), Changed, Fixed, Fixed (working shown as on the board)

### Community 76 - "[0.69.0] - 2026-12-05"
Cohesion: 0.50
Nodes (4): [0.69.0] - 2026-12-05, Added, Added (integration, as the exam asks), Fixed

### Community 79 - "[0.63.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.63.0] - 2026-12-04, Changed (2026-12-04), Removed (2026-12-04)

### Community 80 - "[0.73.0] - 2026-12-05"
Cohesion: 0.67
Nodes (3): [0.73.0] - 2026-12-05, Added, Changed

### Community 81 - "[0.74.0] - 2026-12-06"
Cohesion: 0.50
Nodes (4): [0.74.0] - 2026-12-06, Added, Changed, Fixed

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changelog` connect `Changelog` to `Findings to fix`, `[0.60.1] - 2026-12-04`, `[Unreleased]`, `[0.51.0] - 2026-12-03`, `[0.59.0] - 2026-12-04`, `[0.50.0] - 2026-12-01`, `[0.62.0] - 2026-12-04`, `[0.58.0] - 2026-12-04`, `[0.56.0] - 2026-12-03`, `[0.61.0] - 2026-12-04`, `[Unreleased]`, `[0.55.4] - 2026-12-03`, `[Unreleased]`, `[0.57.1] - 2026-12-03`, `[0.58.1] - 2026-12-04`, `[0.68.0] - 2026-12-05`, `[0.62.3] - 2026-12-04`, `[Unreleased]`, `[0.62.1] - 2026-12-04`, `[Unreleased]`, `[Unreleased]`, `[0.69.0] - 2026-12-05`, `[0.60.2] - 2026-12-04`, `[0.63.0] - 2026-12-04`, `[0.73.0] - 2026-12-05`, `[0.74.0] - 2026-12-06`, `[0.55.0] - 2026-12-03`, `[0.65.1] - 2026-12-05`, `[0.55.3] - 2026-12-03`, `[0.64.0] - 2026-12-04`?**
  _High betweenness centrality (0.185) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `norm()` (e.g. with `parseVec()` and `reduce()`) actually correct?**
  _`norm()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `E` be split into smaller, more focused modules?**
  _Cohesion score 0.08287961282516637 - nodes in this community are weakly interconnected._
- **Why does `norm()` connect `norm` to `E`, `continuity.js`, `solveeq.js`, `color`, `optimise.js`, `text`, `numOf`, `matdet.js`, `isZ`, `autoseries.js`, `texOf`, `color`, `continuity.js`, `rowopswiz.js`, `rowopsym.js`, `macrel.js`, `deadvice.js`, `common.js`, `examples.browser.js`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (2026-12-04, late: equations by type and sequences)`) actually correct?**
  _`texOf()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Should `norm` be split into smaller, more focused modules?**
  _Cohesion score 0.07656565656565656 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `norm` to `E`, `continuity.js`, `solveeq.js`, `color`, `optimise.js`, `text`, `numOf`, `matdet.js`, `isZ`, `autoseries.js`, `texOf`, `color`, `renderPad`, `continuity.js`, `rowopswiz.js`, `rowopsym.js`, `Supbar954 — project notes`, `macrel.js`, `deadvice.js`, `common.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._