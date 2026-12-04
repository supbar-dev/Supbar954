# Graph Report - myinspire  (2026-12-04)

## Corpus Check
- 78 files · ~197,618 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 107 files seen (22%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1287 nodes · 4325 edges · 61 communities (46 shown, 15 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 262 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9940fd4a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- adjoint.js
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
- devDependencies
- [0.56.0] - 2026-12-03
- [0.51.1] - 2026-12-03
- topic6b.js
- topic1318.js
- createStepWiz
- topic1b.js
- demodel.js
- press
- createMenu
- color
- [0.52.1] - 2026-12-03
- [0.53.0] - 2026-12-03
- renderPad
- Changelog
- [0.55.0] - 2026-12-03
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- [0.55.4] - 2026-12-03
- text
- solveeq.js
- Supbar954
- wizard.js
- menutree.js
- changelog.js
- [0.56.1] - 2026-12-03
- [0.57.0] - 2026-12-03
- giac.worker.js
- [0.58.2] - 2026-12-04
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- [0.60.0] - 2026-12-04
- formulasheet.js
- keys.js
- [0.51.0] - 2026-12-03
- Supbar954 — project notes
- [0.54.0] - 2026-12-03
- determinant.js
- deadvice.js
- runAction
- [0.58.3] - 2026-12-04
- [0.50.0] - 2026-12-01
- [0.58.0] - 2026-12-04
- [0.55.3] - 2026-12-03
- [0.57.1] - 2026-12-03
- createGraph
- [0.55.1] - 2026-12-03
- [0.59.0] - 2026-12-04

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

## Communities (61 total, 15 thin omitted)

### Community 0 - "adjoint.js"
Cohesion: 0.21
Nodes (19): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+11 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.08
Nodes (82): Architecture (src/), Earlier handover (end of 2026-12-02), angleIsRad(), giac(), preprocess(), norm(), texOf(), ap() (+74 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.08
Nodes (54): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+46 more)

### Community 3 - "mathinput.js"
Cohesion: 0.31
Nodes (8): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop(), STRUCT, templateToTex()

### Community 4 - "engine.js"
Cohesion: 0.10
Nodes (34): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+26 more)

### Community 5 - "main.js"
Cohesion: 0.06
Nodes (38): setAngle(), COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyAngle() (+30 more)

### Community 6 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (38): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+30 more)

### Community 8 - "latexToGiac"
Cohesion: 0.15
Nodes (31): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+23 more)

### Community 9 - "texOf"
Cohesion: 0.06
Nodes (78): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+70 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, keywords, license (+7 more)

### Community 11 - "devDependencies"
Cohesion: 0.22
Nodes (8): { contextBridge, ipcRenderer }, devDependencies, electron@45.6.0, @electron/packager@20.3.1, vite@^8.4.0, electron, @electron/packager, vite

### Community 12 - "[0.56.0] - 2026-12-03"
Cohesion: 0.67
Nodes (3): [0.56.0] - 2026-12-03, Added (2026-12-03): fast keys on the wizard keypad, Fixed

### Community 14 - "topic6b.js"
Cohesion: 0.13
Nodes (38): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+30 more)

### Community 15 - "topic1318.js"
Cohesion: 0.08
Nodes (66): expr(), splitTop(), CA, CAB, CAUSE, CB, clip(), esc() (+58 more)

### Community 16 - "createStepWiz"
Cohesion: 0.05
Nodes (75): Teacher layout (2026-12-01), Update 2026-12-04, later: v0.59.0 and v0.60.0, asciiFix(), brackets(), BS, byHand(), closing(), ePower() (+67 more)

### Community 17 - "topic1b.js"
Cohesion: 0.11
Nodes (44): Earlier handover (end of 2026-12-03), degreeOf(), isRat(), mainLine(), sideStep(), twoColumns(), undot(), div() (+36 more)

### Community 18 - "demodel.js"
Cohesion: 0.20
Nodes (19): bad(), build(), limitGrowth(), logistic(), okLine(), plainOf(), plot(), readData() (+11 more)

### Community 19 - "press"
Cohesion: 0.21
Nodes (15): Direction (decided 2026-11-30), Handover (state at the end of 2026-11-30), buildWizKeys(), anyDialog(), hint(), insertTemplate(), onWizStage(), openMenu() (+7 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "color"
Cohesion: 0.07
Nodes (89): Board view for step-by-step pages (2026-12-01), Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), BS, color(), lines(), listItems(), wrap() (+81 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "Changelog"
Cohesion: 0.15
Nodes (13): [0.52.0] - 2026-12-03, [0.55.2] - 2026-12-03, [0.57.2] - 2026-12-03, [0.58.1] - 2026-12-04, [0.60.1] - 2026-12-04, Added and fixed (2026-12-03): examples, Changed (2026-12-03): teacher review, Changed (2026-12-04) (+5 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 30 - "text"
Cohesion: 0.07
Nodes (96): Term 1 concept pass (2026-12-01, new syllabus only), CONSTS, FUNCS, toFunction(), expr(), power(), primary(), term() (+88 more)

### Community 31 - "solveeq.js"
Cohesion: 0.13
Nodes (29): createPlot2D(), draw(), fit(), polyline(), resize(), setScene(), css(), fmt() (+21 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "wizard.js"
Cohesion: 0.12
Nodes (13): COARSE, installKeyboardGuard(), BS, getWizardLimits(), LABELS, limits, OPS_SINGLE, parseTpl() (+5 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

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

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.20
Nodes (8): BESIDE_UP, COMPARE, DIGITS, INVERSE, POWERS, STEP_ICONS, WIZ_EXTRA, WIZ_STEP_KEYS

### Community 47 - "[0.51.0] - 2026-12-03"
Cohesion: 0.20
Nodes (10): [0.51.0] - 2026-12-03, Added, Added (2026-12-03): Windows app, versions, credits, Added, Added and changed (2026-12-03): step pages, examples, PDF, Changed, Changed (2026-12-02, late), Changed (2026-12-03): Term 1 concept pass, quadratic and inequality (+2 more)

### Community 48 - "Supbar954 — project notes"
Cohesion: 0.05
Nodes (36): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Coverage limits, Findings to fix (+28 more)

### Community 50 - "determinant.js"
Cohesion: 0.19
Nodes (23): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+15 more)

### Community 51 - "deadvice.js"
Cohesion: 0.27
Nodes (14): opt(), bad(), deAdvice(), hasV(), linearBlock(), linearParts(), plain(), readEquation() (+6 more)

### Community 52 - "runAction"
Cohesion: 0.22
Nodes (17): Audit (2026-12-01), Earlier handover (end of 2026-12-01), clearAll(), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant() (+9 more)

### Community 54 - "[0.50.0] - 2026-12-01"
Cohesion: 0.50
Nodes (4): [0.50.0] - 2026-12-01, Added, Changed, Fixed

### Community 56 - "[0.58.0] - 2026-12-04"
Cohesion: 0.67
Nodes (3): [0.58.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04)

### Community 63 - "createGraph"
Cohesion: 0.46
Nodes (8): createGraph(), analyze(), bisect(), draw(), niceStep(), resize(), roots(), zoomAt()

### Community 68 - "[0.59.0] - 2026-12-04"
Cohesion: 0.50
Nodes (4): [0.59.0] - 2026-12-04, Added (2026-12-04), Changed (2026-12-04), Fixed (2026-12-04)

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Changelog` connect `Changelog` to `[0.56.0] - 2026-12-03`, `[0.51.1] - 2026-12-03`, `[0.52.1] - 2026-12-03`, `[0.53.0] - 2026-12-03`, `[0.55.0] - 2026-12-03`, `[0.55.4] - 2026-12-03`, `[0.56.1] - 2026-12-03`, `[0.57.0] - 2026-12-03`, `[0.58.2] - 2026-12-04`, `[0.60.0] - 2026-12-04`, `[0.51.0] - 2026-12-03`, `Supbar954 — project notes`, `[0.54.0] - 2026-12-03`, `[0.58.3] - 2026-12-04`, `[0.50.0] - 2026-12-01`, `[0.58.0] - 2026-12-04`, `[0.55.3] - 2026-12-03`, `[0.57.1] - 2026-12-03`, `[0.55.1] - 2026-12-03`, `[0.59.0] - 2026-12-04`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07890137328339576 - nodes in this community are weakly interconnected._
- **Why does `norm()` connect `stepwizards.js` to `adjoint.js`, `rowopsym.js`, `autoseries.js`, `texOf`, `topic1318.js`, `createStepWiz`, `topic1b.js`, `determinant.js`, `deadvice.js`, `demodel.js`, `color`, `text`, `solveeq.js`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `rowopsym.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0768361581920904 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `adjoint.js`, `stepwizards.js`, `rowopsym.js`, `main.js`, `rowops.js`, `formulasheet.js`, `createStepWiz`, `topic1b.js`, `determinant.js`, `deadvice.js`, `color`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._