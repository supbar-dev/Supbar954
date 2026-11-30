# Graph Report - myinspire  (2026-11-30)

## Corpus Check
- 42 files · ~90,662 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .woff2 20, (none) 1, .css 1)
- WARNING: 22 of 69 files seen (32%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 777 nodes · 2594 edges · 25 communities (24 shown, 1 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 211 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c1c85ef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- norm
- stepwizards.js
- topic3b.js
- createGraph3D
- engine.js
- main.js
- explore3d.js
- rowops.js
- latexToGiac
- wizard.js
- package.json
- topic6b.js
- determinant.js
- press
- giactex.js
- topic1318.js
- panels.js
- keys.js
- mathinput.js
- deselect
- createMenu
- menus.js
- unary
- Supbar954 — project notes
- renderPad2

## God Nodes (most connected - your core abstractions)
1. `norm()` - 112 edges
2. `texOf()` - 92 edges
3. `color()` - 54 edges
4. `text()` - 50 edges
5. `E()` - 49 edges
6. `numOf()` - 47 edges
7. `giac()` - 43 edges
8. `wrap()` - 39 edges
9. `isZ()` - 33 edges
10. `inRadians()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Architecture (src/)` --references--> `t()`  [INFERRED]
  NOTES.md → src/keys.js
- `Architecture (src/)` --references--> `isUserFunction()`  [INFERRED]
  NOTES.md → src/engine.js
- `Direction (decided 2026-11-30)` --references--> `loadPrelude()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `cancel()`  [INFERRED]
  NOTES.md → src/engine.js
- `Architecture (src/)` --references--> `giac()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (25 total, 1 thin omitted)

### Community 0 - "norm"
Cohesion: 0.07
Nodes (130): giac(), parseGiac(), printGiac(), norm(), texOf(), termTex(), toFunction(), augTex() (+122 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (54): Architecture (src/), angleIsRad(), preprocess(), b(), ALL_TESTS, ap(), badVal(), binomialInt() (+46 more)

### Community 2 - "topic3b.js"
Cohesion: 0.09
Nodes (41): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+33 more)

### Community 3 - "createGraph3D"
Cohesion: 0.18
Nodes (21): createGraph3D(), arrowHead(), basis(), draw(), drawPlane(), project(), resize(), setScene() (+13 more)

### Community 4 - "engine.js"
Cohesion: 0.05
Nodes (56): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), giacToTex() (+48 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (36): COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph(), applyTheme() (+28 more)

### Community 6 - "explore3d.js"
Cohesion: 0.33
Nodes (17): add(), BS, COLORS, refresh(), cross(), deg(), dot(), lineLine() (+9 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (39): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+31 more)

### Community 8 - "latexToGiac"
Cohesion: 0.08
Nodes (58): isUserFunction(), createExplorer(), addObj(), close(), drawAll(), example(), key(), natBox() (+50 more)

### Community 9 - "wizard.js"
Cohesion: 0.20
Nodes (20): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+12 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (25): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, description, devDependencies, vite@^8.4.0, vite-plugin-pwa@^2.0.0 (+17 more)

### Community 11 - "topic6b.js"
Cohesion: 0.24
Nodes (27): col3(), mat(), parsePlane(), parseVec(), vec3(), addG(), ang(), crossG() (+19 more)

### Community 12 - "determinant.js"
Cohesion: 0.18
Nodes (24): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+16 more)

### Community 13 - "press"
Cohesion: 0.20
Nodes (15): Direction (decided 2026-11-30), anyDialog(), insertTemplate(), openMenu(), panelPress(), press(), run(), setProfile() (+7 more)

### Community 14 - "giactex.js"
Cohesion: 0.17
Nodes (21): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+13 more)

### Community 15 - "topic1318.js"
Cohesion: 0.10
Nodes (46): createPlot2D(), draw(), polyline(), resize(), setScene(), css(), fmt(), niceStep() (+38 more)

### Community 16 - "panels.js"
Cohesion: 0.12
Nodes (15): buildBlock2(), EXTRA, GREEK, secondFunctions(), TERMS, LAYOUTS, BS, buildPanels() (+7 more)

### Community 17 - "keys.js"
Cohesion: 0.17
Nodes (12): ALPHA, buildKeys(), current(), onKey(), paint(), DIGITS, HP_ROWS, keyKind() (+4 more)

### Community 18 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive@^0.111.4, mathlive, ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 19 - "deselect"
Cohesion: 0.32
Nodes (12): closeDialogs(), deselect(), keySetOf(), moveSel(), openAdjoint(), openDeterminant(), openExplorer(), openRowOps() (+4 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 22 - "unary"
Cohesion: 0.50
Nodes (5): expr(), power(), primary(), term(), unary()

### Community 23 - "Supbar954 — project notes"
Cohesion: 0.25
Nodes (7): Decisions, Gotchas learned, Ideas / next steps (rough priority), Run it, Supbar954 — project notes, buildWizKeys(), onWizStage()

### Community 24 - "renderPad2"
Cohesion: 0.33
Nodes (7): fitKeys(), fitSoon(), openTopic(), renderPad(), renderPad2(), termsOf(), updWizOpen()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `stepwizards.js`, `topic3b.js`, `wizard.js`, `topic6b.js`, `determinant.js`, `topic1318.js`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `texOf()` (e.g. with `texAll()` and `pass()`) actually correct?**
  _`texOf()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `norm` be split into smaller, more focused modules?**
  _Cohesion score 0.07226107226107226 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `stepwizards.js`, `topic3b.js`, `main.js`, `rowops.js`, `latexToGiac`, `wizard.js`, `determinant.js`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09994155464640561 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `norm` to `stepwizards.js`, `topic3b.js`, `wizard.js`, `topic6b.js`, `determinant.js`, `topic1318.js`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `topic3b.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08603145235892692 - nodes in this community are weakly interconnected._