# Graph Report - myinspire  (2026-12-03)

## Corpus Check
- 77 files · ~194,719 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .woff2 20, (none) 2, .css 1)
- WARNING: 24 of 106 files seen (23%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1253 nodes · 4268 edges · 49 communities (48 shown, 1 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 261 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `654c9d1a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- audit.browser.js
- stepwizards.js
- rowopsym.js
- mathinput.js
- engine.js
- main.js
- press
- rowops.js
- latex.js
- texOf
- package.json
- latexToGiac
- firstp.js
- integtrig.js
- topic6b.js
- topic1318.js
- createStepWiz
- numOf
- demodel.js
- deselect
- createMenu
- topic910.js
- autoseries.js
- topic3b.js
- renderPad
- [Unreleased]
- wizard.js
- Supbar954 — testing guide (iPad + desktop)
- feedback.js
- giactex.js
- de.js
- stepwiz.js
- Supbar954
- isZ
- menutree.js
- changelog.js
- text
- Supbar954 — project notes
- giac.worker.js
- devDependencies
- release.mjs
- main.cjs
- build-desktop.mjs
- scripts
- createWizard
- formulasheet.js
- keys.js
- examples.browser.js
- implicitstat.js

## God Nodes (most connected - your core abstractions)
1. `norm()` - 185 edges
2. `texOf()` - 142 edges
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

## Communities (49 total, 1 thin omitted)

### Community 0 - "audit.browser.js"
Cohesion: 0.17
Nodes (12): Board view for step-by-step pages (2026-12-01), b(), ALL_TESTS, STEP_WIZARDS, LINKS, withLinks(), PAINT, paintSteps() (+4 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.08
Nodes (72): Architecture (src/), angleIsRad(), giac(), preprocess(), norm(), ap(), badVal(), binomialInt() (+64 more)

### Community 2 - "rowopsym.js"
Cohesion: 0.15
Nodes (30): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+22 more)

### Community 3 - "mathinput.js"
Cohesion: 0.27
Nodes (9): ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), pasteResult(), splitTop(), STRUCT (+1 more)

### Community 4 - "engine.js"
Cohesion: 0.06
Nodes (55): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), initEngine() (+47 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (35): setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme(), BS, buildFnList() (+27 more)

### Community 6 - "press"
Cohesion: 0.20
Nodes (16): Direction (decided 2026-11-30), anyDialog(), clearAll(), hint(), insertTemplate(), openMenu(), pasteSelected(), press() (+8 more)

### Community 7 - "rowops.js"
Cohesion: 0.06
Nodes (81): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+73 more)

### Community 8 - "latex.js"
Cohesion: 0.16
Nodes (15): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+7 more)

### Community 9 - "texOf"
Cohesion: 0.13
Nodes (43): texOf(), addD(), ask(), aTex(), atVar(), atX(), cdotOff(), collectTex() (+35 more)

### Community 10 - "package.json"
Cohesion: 0.15
Nodes (15): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, mathlive@^0.111.4, description, keywords, license (+7 more)

### Community 11 - "latexToGiac"
Cohesion: 0.42
Nodes (16): latexToGiac(), atom(), bigOp(), command(), derivative(), factor(), fence(), identifier() (+8 more)

### Community 12 - "firstp.js"
Cohesion: 0.42
Nodes (9): argOf(), bad(), cdotOff(), classify(), firstPrinciples(), hasX(), okLine(), plain() (+1 more)

### Community 13 - "integtrig.js"
Cohesion: 0.50
Nodes (7): bad(), integTrig(), powTex(), SPEC, T(), termTex(), trigOdd()

### Community 14 - "topic6b.js"
Cohesion: 0.09
Nodes (62): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+54 more)

### Community 15 - "topic1318.js"
Cohesion: 0.07
Nodes (67): expr(), splitTop(), CA, CAB, CAUSE, CB, clip(), esc() (+59 more)

### Community 16 - "createStepWiz"
Cohesion: 0.26
Nodes (22): Teacher layout (2026-12-01), noDot(), createStepWiz(), cardsInto(), close(), drawBoard(), drawDock(), drawEntry() (+14 more)

### Community 17 - "numOf"
Cohesion: 0.06
Nodes (76): HANDOVER: start here (end of 2026-12-03), BLUE, BS, degreeOf(), DOT_X, expForm(), GRAY, isRat() (+68 more)

### Community 18 - "demodel.js"
Cohesion: 0.08
Nodes (47): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+39 more)

### Community 19 - "deselect"
Cohesion: 0.35
Nodes (12): Audit (2026-12-01), Earlier handover (end of 2026-12-01), closeDialogs(), deselect(), keySetOf(), openAdjoint(), openDeterminant(), openExplorer() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 21 - "topic910.js"
Cohesion: 0.11
Nodes (56): Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass), Integration advisor and rational integrals (2026-12-01), parseGiac(), printGiac(), color(), lines(), okLine(), signedG() (+48 more)

### Community 22 - "autoseries.js"
Cohesion: 0.18
Nodes (20): autoSeries(), AUTOSERIES_SPEC, AUTOSERIES_TESTS, bad(), cdotOff(), FACT(), fmt(), hasX() (+12 more)

### Community 23 - "topic3b.js"
Cohesion: 0.32
Nodes (15): augTex(), giacMat(), matTexOf(), parseMat(), texRows(), await_k(), cramer(), dims() (+7 more)

### Community 24 - "renderPad"
Cohesion: 0.19
Nodes (12): renderPad(), termsOf(), buildTeacherActions(), buildTeacherBar(), buildTeacherKeys(), FN, key(), NUM (+4 more)

### Community 25 - "[Unreleased]"
Cohesion: 0.04
Nodes (46): [0.50.0] - 2026-12-01, [0.51.0] - 2026-12-03, [0.51.1] - 2026-12-03, [0.52.0] - 2026-12-03, [0.52.1] - 2026-12-03, [0.53.0] - 2026-12-03, [0.54.0] - 2026-12-03, [0.55.0] - 2026-12-03 (+38 more)

### Community 26 - "wizard.js"
Cohesion: 0.12
Nodes (12): COARSE, installKeyboardGuard(), BS, LABELS, limits, OPS_SINGLE, parseTpl(), setWizardLimits() (+4 more)

### Community 27 - "Supbar954 — testing guide (iPad + desktop)"
Cohesion: 0.25
Nodes (7): 1. Start the app, 2. Open a wizard, 3. What to look at in every wizard, 4. Quick checks by topic (all start from Topics), 5. Please note and send me, 6. Automated checks (desktop, optional), Supbar954 — testing guide (iPad + desktop)

### Community 28 - "feedback.js"
Cohesion: 0.52
Nodes (6): audio(), initFeedback(), playFor(), reduced(), SCALE, tone()

### Community 29 - "giactex.js"
Cohesion: 0.12
Nodes (31): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+23 more)

### Community 30 - "de.js"
Cohesion: 0.11
Nodes (39): listItems(), ORANGE, addTerms(), bad(), DE_PAINT, deLin(), deSep(), deSub() (+31 more)

### Community 31 - "stepwiz.js"
Cohesion: 0.20
Nodes (11): asciiFix(), brackets(), BS, byHand(), closing(), ePower(), watchExp(), breakTex() (+3 more)

### Community 32 - "Supbar954"
Cohesion: 0.33
Nodes (5): Licence, Run it, Supbar954, Versions, Windows app

### Community 33 - "isZ"
Cohesion: 0.41
Nodes (12): isZ(), abi(), argand(), cxArith(), cxDeMoivre(), cxPolar(), cxSqrt(), fix() (+4 more)

### Community 34 - "menutree.js"
Cohesion: 0.22
Nodes (9): A(), f(), L(), leaves(), PROFILES, STPM_PLAIN, stpmCalc, stpmGraph (+1 more)

### Community 35 - "changelog.js"
Cohesion: 0.33
Nodes (9): esc(), inline(), openChangelog(), parseChangelog(), VERSION, el(), link(), openCredits() (+1 more)

### Community 36 - "text"
Cohesion: 0.17
Nodes (30): Term 1 concept pass (2026-12-01, new syllabus only), E(), GREEN, inRadians(), joinTerms(), opt(), text(), bisection() (+22 more)

### Community 37 - "Supbar954 — project notes"
Cohesion: 0.05
Nodes (35): 1. High — Plain-text sine gives a symbolic product, 2. High — Graph angle indicator and plotted sine disagree, 3. Medium — “Show all” means different things in two worked solutions, 4. Medium — A quadratic validation message stays visible after the field is filled, 5. Medium — The differentiated result is hard to read in dark mode, 6. Low — Bayes numbered examples are easy to miss, Coverage limits, Findings to fix (+27 more)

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

### Community 44 - "createWizard"
Cohesion: 0.62
Nodes (7): createWizard(), buildField(), close(), key(), move(), open(), submit()

### Community 45 - "formulasheet.js"
Cohesion: 0.21
Nodes (10): CHAPTERS, BS, chapterPage(), el(), fit(), math(), openFormulas(), show() (+2 more)

### Community 46 - "keys.js"
Cohesion: 0.17
Nodes (10): Handover (state at the end of 2026-11-30), BESIDE_UP, buildWizKeys(), COMPARE, DIGITS, INVERSE, POWERS, STEP_ICONS (+2 more)

### Community 47 - "examples.browser.js"
Cohesion: 0.60
Nodes (5): isUserFunction(), misread(), parts(), runExamples(), wait()

### Community 49 - "implicitstat.js"
Cohesion: 0.45
Nodes (9): wrap(), bad(), cdotOff(), implicitSecond(), implicitStationary(), joinSigned(), plain(), secondRelation() (+1 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `stepwizards.js` to `isZ`, `rowopsym.js`, `text`, `rowops.js`, `texOf`, `firstp.js`, `integtrig.js`, `topic6b.js`, `topic1318.js`, `examples.browser.js`, `numOf`, `demodel.js`, `implicitstat.js`, `topic910.js`, `autoseries.js`, `topic3b.js`, `de.js`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `texOf()` (e.g. with `Architecture (src/)` and `Earlier handover (end of 2026-12-02)`) actually correct?**
  _`texOf()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08471275559883155 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `texOf` to `stepwizards.js`, `rowopsym.js`, `isZ`, `text`, `Supbar954 — project notes`, `rowops.js`, `firstp.js`, `integtrig.js`, `topic6b.js`, `topic1318.js`, `numOf`, `demodel.js`, `implicitstat.js`, `topic910.js`, `autoseries.js`, `topic3b.js`, `de.js`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `numOf()` (e.g. with `refresh()` and `nums()`) actually correct?**
  _`numOf()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `engine.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06174863387978142 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `audit.browser.js`, `rowopsym.js`, `main.js`, `rowops.js`, `formulasheet.js`, `numOf`, `topic910.js`, `de.js`, `stepwiz.js`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._