# Graph Report - myinspire  (2026-11-30)

## Corpus Check
- 42 files · ~88,858 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: .woff2 20, .css 1)
- WARNING: 21 of 68 files seen (31%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 764 nodes · 2562 edges · 23 communities (22 shown, 1 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 211 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- norm
- stepwizards.js
- topic3b.js
- menutree.js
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
- statlib.js
- panels.js
- keys.js
- mathinput.js
- deselect
- createMenu
- menus.js
- unary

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
- `Architecture (src/)` --references--> `evaluate()`  [INFERRED]
  NOTES.md → src/engine.js

## Import Cycles
- None detected.

## Communities (23 total, 1 thin omitted)

### Community 0 - "norm"
Cohesion: 0.06
Nodes (138): parseGiac(), printGiac(), createPlot2D(), norm(), texOf(), termTex(), CONSTS, FUNCS (+130 more)

### Community 1 - "stepwizards.js"
Cohesion: 0.10
Nodes (55): Architecture (src/), angleIsRad(), giac(), preprocess(), b(), ALL_TESTS, ap(), badVal() (+47 more)

### Community 2 - "topic3b.js"
Cohesion: 0.10
Nodes (46): applyOp(), bad(), BS, coef(), createRowOpsSym(), autoAll(), autoStep(), close() (+38 more)

### Community 3 - "menutree.js"
Cohesion: 0.07
Nodes (43): createGraph3D(), arrowHead(), basis(), draw(), drawPlane(), project(), resize(), setScene() (+35 more)

### Community 4 - "engine.js"
Cohesion: 0.09
Nodes (38): BS, cancel(), checkBalanced(), clearVars(), compileFn(), evaluate(), formatSolutions(), giacToTex() (+30 more)

### Community 5 - "main.js"
Cohesion: 0.07
Nodes (38): isUserFunction(), COLORS, CURVES, setCurveTheme(), adjoint, analyzeBtn(), ANS_OPS, applyGraph() (+30 more)

### Community 6 - "explore3d.js"
Cohesion: 0.12
Nodes (38): add(), BS, COLORS, createExplorer(), addObj(), close(), drawAll(), example() (+30 more)

### Community 7 - "rowops.js"
Cohesion: 0.16
Nodes (39): add(), applyOp(), babs(), BS, clone(), createRowOps(), close(), drawEntry() (+31 more)

### Community 8 - "latexToGiac"
Cohesion: 0.12
Nodes (36): BS, buildTree(), delim(), items(), matrix(), FUNCS, IGNORE, isAlpha() (+28 more)

### Community 9 - "wizard.js"
Cohesion: 0.10
Nodes (28): BS, buildSteps(), color(), createAdjoint(), close(), drawEntry(), drawSteps(), example() (+20 more)

### Community 10 - "package.json"
Cohesion: 0.08
Nodes (25): author, dependencies, @basthon/xcas-wasm@^0.1.5, katex@^0.19.1, description, devDependencies, vite@^8.4.0, vite-plugin-pwa@^2.0.0 (+17 more)

### Community 11 - "topic6b.js"
Cohesion: 0.27
Nodes (25): col3(), parsePlane(), parseVec(), addG(), ang(), crossG(), distance(), dotG() (+17 more)

### Community 12 - "determinant.js"
Cohesion: 0.18
Nodes (24): bestLine(), BS, buildSteps(), color(), createDeterminant(), close(), drawEntry(), drawSteps() (+16 more)

### Community 13 - "press"
Cohesion: 0.13
Nodes (23): Decisions, Direction (decided 2026-11-30), Gotchas learned, Ideas / next steps (rough priority), MyInspire CAS — project notes, Run it, anyDialog(), insertTemplate() (+15 more)

### Community 14 - "giactex.js"
Cohesion: 0.17
Nodes (21): bin(), BS, call(), FUNC, giacToLatex(), GREEK, isMatrix(), isScalarList() (+13 more)

### Community 15 - "statlib.js"
Cohesion: 0.15
Nodes (19): betacf(), dbinom(), dnorm(), dpois(), fact(), ibeta(), lgamma(), mean() (+11 more)

### Community 16 - "panels.js"
Cohesion: 0.12
Nodes (14): buildBlock2(), EXTRA, GREEK, secondFunctions(), TERMS, BS, buildPanels(), draw() (+6 more)

### Community 17 - "keys.js"
Cohesion: 0.23
Nodes (10): ALPHA, buildKeys(), current(), onKey(), paint(), HP_ROWS, keyKind(), LAYOUTS (+2 more)

### Community 18 - "mathinput.js"
Cohesion: 0.24
Nodes (10): mathlive@^0.111.4, mathlive, ALIAS, argTex(), BS, LATEX_FUNCS, mathPress(), splitTop() (+2 more)

### Community 19 - "deselect"
Cohesion: 0.36
Nodes (11): closeDialogs(), deselect(), moveSel(), openAdjoint(), openDeterminant(), openExplorer(), openRowOps(), openRowOpsSym() (+3 more)

### Community 20 - "createMenu"
Cohesion: 0.50
Nodes (7): createMenu(), choose(), close(), draw(), key(), open(), openPath()

### Community 22 - "unary"
Cohesion: 0.50
Nodes (5): expr(), power(), primary(), term(), unary()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `norm()` connect `norm` to `stepwizards.js`, `topic3b.js`, `wizard.js`, `topic6b.js`, `determinant.js`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `texOf()` (e.g. with `texAll()` and `pass()`) actually correct?**
  _`texOf()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `norm` be split into smaller, more focused modules?**
  _Cohesion score 0.06434855467113532 - nodes in this community are weakly interconnected._
- **Why does `katex` connect `package.json` to `stepwizards.js`, `topic3b.js`, `main.js`, `explore3d.js`, `rowops.js`, `wizard.js`, `determinant.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `stepwizards.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10225988700564972 - nodes in this community are weakly interconnected._
- **Why does `texOf()` connect `norm` to `stepwizards.js`, `topic3b.js`, `wizard.js`, `topic6b.js`, `determinant.js`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `topic3b.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10460992907801418 - nodes in this community are weakly interconnected._