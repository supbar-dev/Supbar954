# Supbar954 — project notes

Mobile-web CAS calculator in the spirit of the TI-Nspire CX CAS II. Last updated 2026-12-19 (v0.77.0 live; Chapter 7 lesson on branch `lesson-chapter7`, not released). **Start with the section 'HANDOVER: start here' just below.**

## HANDOVER: start here (end of 2026-12-10, v0.77.0 live and pushed)

**State.** v0.77.0 is live at https://supbar954.web.app and pushed with its tag. It has the Exam calc tab, the De Moivre roots fix (k = 0 to n − 1) and the earlier Calculator tab hidden (the `hidden` attribute on `#vCalc` in `index.html`; its code is all still there). The `.exe` is still 0.65.0. The repo is public: use original example data, keep student data and exam material out of Git, ask before pushing and publishing. A dev server was left running on port 5173.

**Newest work (2026-12-19).** Chapter 7 (Limits and Continuity) now has a lesson page, committed on branch `lesson-chapter7` (commits a663bf3, cd15c57; not merged, not pushed, not released; under Unreleased in CHANGELOG.md). See 'Lesson pages' below. The user approved the style; next is another chapter, suggested Chapter 8 (Differentiation) because Term 2 starts in January 2027. Ask before merging, pushing or releasing. The dev server may still be running on port 5173.

**Resume here.** The user is testing the exam calculator end to end against their own fx-570EX and will report refinements (best form: the keys pressed, plus a photo of their screen). Wait for that list. Nothing is half built.

**Checks at release.** `/wizards.html` 511 ok, 0 failed; `/tests.html` all passed; `node test/exam.node.mjs`, `exam2`, `exam3`: 61, 38, 61 passed.

**Still open from before today.** Term 2 comes first (schools open January 2027): shading on the two-sided volume region picture; "hence" chaining (waiting for the user's view of the class wording); the extra surd line 3/(1 + √3). Then the Term 1 concept pass, the Term 3 remainder and a real-iPad pass (now including the exam calculator by touch).

**Noticed, not acted on.** The committed `graphify-out/graph.json` in the public repo holds section headings from the local files `End User Comments.md` and `Teacher Suggestions.md` (told to the user 2026-12-10).

## Lesson pages (started 2026-12-19, Chapter 7 done)
**What the user wants.** A fully detailed textbook-style page per chapter: concept first, examples from very simple to harder, then practice. Not a wizard (a wizard version was tried and dropped the same day). Format chosen: a scrollable printable page, examples with the working hidden behind Show solution (Show all solutions in the bar for projector and print), practice answers hidden behind Show answer. Content is original (fresh questions; no trial-paper material). The user read sections 1 to 3, said "Looks okay", and the other six were written in the same style.

**Code.**
- `src/lesson/lesson.js`: renderer; reuses the `#fsheet` frame and print rules of the formula page. Block kinds: p, rule, tex, graph, table, ex, mistake, practice. In text, `$tex$` is maths, `**bold**` is bold (maths may sit inside bold), `<br>` breaks a line.
- `src/lesson/ch7.js`: the content as data (9 sections, 47 examples, 47 practice questions). `src/lesson/chapters.js`: chapter number to content (lazy import). `src/lesson/lesson.css`.
- Menu: `A('Lesson: ...', 'lesson:N')` placed after the Formula page tile; `runAction` in main.js handles `lesson:`. Only chapter 7 is wired (menutree.js, the loop that adds the Formula page tile).
- `chk: [f, a, value]` on an example or practice item is checked by `node test/lesson.node.mjs` (69 checked, 0 wrong); `a` may be a number, 'inf' or '-inf'. Items without `chk` (answers that are not a limit value) were checked by hand.
- `plot2d.js` now reads its colours from its own container (`styleHost`), so a page can restyle a plot with CSS variables; the lesson graphs are light for print. Points accept `open: true` for a hole.

**To add a chapter.** Write `src/lesson/chN.js` in the same shape, register it in chapters.js, add the menu action for that chapter. Keep the ladder: simplest, easy, medium, harder; a Common slip; practice with hidden answers. Follow the earlier rules (limit working says which terms tend to 0; no coefficient 1; cis notation; syllabus methods only). A KaTeX check of every formula in the content is quick: render each `$...$`, `tex` and step string with `throwOnError`.

**Not done / watch.** Not tried on a real iPad. The last practice question of section 9 (repeated root, discriminant) is a stretch; remove if beyond the syllabus. The wizard test suite (`/wizards.html`, `/tests.html`) was not rerun after the plot2d change; the Limit and Continuity wizards' graphs were not rechecked. Obscura blocks localhost; test pages with Claude in Chrome (reopen a page by importing the module and calling it, since HMR closes dialogs on every edit).

## Exam calculator (built and released 2026-12-10, v0.77.0)

**Aim (user's words and choices).** Like the Casio ClassWiz 570, because it is allowed in exams, so teachers can demonstrate its use. Model: fx-570EX. 4 to 5 decimal places is accurate enough; showing which keys to press matters most. No Casio name or logo (Claude's choice).

**Code, all in `src/exam/`, independent of Giac.**
- `num.js` real values with exact fractions, surds and π, and their display; `ops.js` complex, matrix and vector arithmetic.
- `editor.js` the input line and its templates; `evaluate.js` order of operations.
- `calc.js` keys, menus and state (no DOM, so it is tested in Node); `modes.js` the screens of the other modes; `maths.js` equations, inequalities, statistics, distributions; `numeric.js` integral, derivative, solve.
- `view.js` + `exam.css` the calculator, the enlarged screen and the keys-pressed strip; `menus.js` the menu screens on a 170 by 63 grid.

**What has been seen on the real thing.** Only Casio's product photo (body and key labels), the first icon menu page and the RECALL screen. The user said the keypad is right (2026-12-10); the menus were redrawn after that and the user then said it works.

**Built from memory, to be checked.** Icons 9 to C; SETUP pages 2 to 4; OPTN and reset screens; cursor order in the integral and sum templates; the fraction key taking the number before it; SOLVE, Table Range and every screen and prompt order of the Complex, Matrix, Vector, Statistics, Distribution, Equation, Inequality and Ratio modes; whether an integral shows as a fraction.

**Claude's choices the user has not confirmed.** Matrices and simultaneous equations stop at 3 (the user's 3 × 3 rule; the calculator offers 4). Matrices show square brackets and polar form shows r∠θ, as the calculator does, unlike the app's own working.

**Not built.** Base-N, Spreadsheet, CONST, CONV, QR, INS and UNDO, multi-statement (:), ÷R, RanInt, Pol, Rec, Rnd, Engineer Symbol, Input/Output setting, binomial and Poisson lists, statistics variables (x̄, σx …) inside calculations.

## Earlier handover (end of 2026-12-06, v0.76.1 live and pushed)

**State.** v0.76.1 is live at https://supbar954.web.app and pushed with its tag (0.75.6 to 0.76.1 were all released today). The `.exe` is still 0.65.0. The repo is public: use original example data, keep student data and exam material out of Git, ask before pushing and publishing. The dev server reads the version label at start: restart it after a release (kill the old process first, Vite refuses a second one).

**Resume here (end of 2026-12-06).** Nothing is half done: v0.76.1 is live, pushed and tested, and the dev server was shut down. Next candidates, in order: the shading on the two-sided volume region picture; "hence" chaining (waiting for the user's view of the class wording); the extra surd line 3/(1 + √3); then Term 1 concept pass, Term 3 remainder, real-iPad pass. Obscura blocks localhost (SSRF guard): test the dev server with Claude in Chrome, or start Obscura with `--allow-private-network`.

**v0.76.1:** the series product grid (`cell` and `productCollection` in `wiz/autoseries.js`, also used by the Maclaurin product step) has smaller cells (2.4em by 3.4em). Wizards 511 ok, 0 failed; tests all passed.

**v0.76.0 (fine tuning).** "✓ Finished" is now a button that closes the wizard (`finishedEl` in `stepwiz.js`). Breadcrumb line `.wcrumb` above the title (Term › Chapter › Wizard), built from the menu tree by `crumbFor` in `main.js` and cached on the spec; not shown in the landscape dock or Present mode, nor for wizards missing from the menu. Limit wizard: optional `f2` (rule for x > a) gives a piecewise limit (`pieceLimit` in `wiz/topic78.js`, finite point only, ignores the side choice); two examples (exists / does not exist). Checks: `/wizards.html` 511 ok, 0 failed; `/tests.html` all passed. Local skill `.claude/skills/release/SKILL.md` exists but `.gitignore` line `release/` hides it from Git (user chose to leave it).

**Focus.** Term 2 (Chapters 7 to 12) before January 2027, working down the gap list in `Term 2 Coverage.md` (local, git-excluded). The user says "go on", then "publish and push". Closed today: series from a differential equation (`wiz/macode.js`), f' continuous / f discontinuous in the continuity wizard, percentage error, unknown integral limit (`wiz/unklimit.js`), three-quantity related rates (`wiz/rates3.js`), "then find x when y has a value" in the separable DE (`wiz/de.js`), volume regions on both sides of the axis (`wiz/topic910.js`), a second relation (surface area) for "my own relation" rates (`wiz/rates.js`), trapezium/Simpson estimate in exact form with "hence deduce" (`wiz/topic12.js`, choice `exactform` and `deduce`).

**Still open in Term 2.** "Hence" chaining between parts of a question: the user wants to come back to it later (needs their view of how it is worded in class). Exact surd answer prints 3(√3 − 1)/2 after the plain quotient; the paper writes 3/(1 + √3): add that line if the mark scheme asks. The picture of a two-sided volume region has no shading.

**Changes to the form engine.**
- `egFn` on a field in `layout.js` makes the "e.g." text change live (used by the volume wizard: sqrt(y), y^2 for x = f(y)).
- Forms with a list of examples no longer have an Example button; the drop-down is the way. A form with one example keeps the button.
- Bug fixed: choosing from the example list fired `input` before `change`, and the form refresh reset the list before the sample loaded. The refresh now ignores `input` from `.wexsel`. Scripts that only dispatch `change` do not reproduce it: test with the keyboard (focus the select, press ArrowDown).
- Term 1, inverse function (`wiz/topic1c.js`): the working starts "Let f⁻¹(x) = y, so f(y) = x" instead of "Swap x and y". An older unused copy of the inverse code in `stepwizards.js` still says "Swap x and y".

**Syllabus audit (0.75.13).** Every wizard was checked against the three Yearly Plans (`Dropbox\RPT Maths T - New Syllabus\Yearly Plan Semester 1/2/3.docx`). Removed as off syllabus: complex square roots, curve tangent, bisection and fixed point, vector distance, rref, induction divisibility, Poisson approximation of the normal, conic eccentricity, the vector form of a plane. Kept on purpose: limit of a sum (Sem 2 plan 9.1(d)), exact binomial test, parametric differentiation. Check the plan before removing anything.

**Checks at the end.** `/wizards.html` 509 ok, 0 failed; `/tests.html` all passed; examples runner per wizard 0 failures (the full run was last done earlier; baseline 8 known read-back flags: partial 4 and 10, limit 6, 9 and 10, deadvice 2 to 4).

## Earlier handover (2026-12-06, v0.74.0 live and pushed)

**State.** v0.74.0 is live at https://supbar954.web.app and pushed with its tag. The `.exe` is still 0.65.0. Use original example data, keep student data and exam material out of Git, ask before pushing and publishing.

**Focus.** Term 2 before schools open in January 2027. Started: a coverage table of 954/2 question types for Chapters 7 to 12, kept in `Term 2 Coverage.md` in the project folder (local only, not committed).

**Branch `input-pages` (not merged, not pushed).** Input-page revamp. Engine in `drawEntry` (`stepwiz.js`): `showIf`, `group`, `row`, `wide`, `more`, `labelFn`, `hintFn`, `preview`; choice buttons when 4 or fewer options (or 12 or fewer short ones); example picker `.wexsel` replaces the numbered chips (`test/examples.browser.js` uses it). The per-wizard data is in `src/wiz/layout.js` (merged in `stepwizards.js`; an unknown wizard or field throws). Hidden boxes are read as empty, so a wrong `showIf` changes the working: compare a build with all values against one with the hidden boxes blanked for every example. Done and checked: all Term 2 wizards, the Term 3 ones with mode-dependent boxes, matops and binomialint. Not done: the other Term 1 and 3 wizards keep every box visible (they still get the example picker, rows where set, and choice buttons).

## Earlier on 2026-12-06 (written before the 0.74.0 release)

**State.** Today's changes are committed locally, **not pushed, not deployed**; the version is still 0.73.0 (the live site) and the changes are under `## [Unreleased]` in CHANGELOG.md. The repository is public: ask before pushing. The `.exe` is still 0.65.0. `graphify-out/` and the untracked files in the project folder are left out of commits.

**Done.** Matrix multiplication colours and wording. Series products are now a grid coloured by power (`productCollection` in `wiz/autoseries.js`, used by `autoseries` and `stdseries`); the user asked for the written-out exam layout under it to be removed. Steps may carry `stages` (part-revealed `blocks`), which Next / Back walk through in `stepwiz.js`; Show all and Save PDF use `blocks`. `pq` without a dot and `(ln x)^2` brackets are applied to all wizards (`texOf` in `rowopsym.js`, `giactex.js`, `asciifix.js`). Examples 1, 2, 6 of `autoseries` are now e^x cos 2x, e^x ln(1+x), (ln(1+x))^2.

**Open.**
- Not tried: the reveal with Save PDF, Show all and Try first; iPad and projector. In Present mode the top of the grid can scroll off once the sums appear (A- makes it smaller; sums beside the grid is the offered fix).
- The linear DE change has not been looked at on screen.
- Offered, not answered: write ln(1 + x) in that order (it shows as ln(x + 1) in later lines).

**Later on 2026-12-06 (not committed).** Term 2 has its own binomial series entry `binomialmac` (own title, examples; calculation shared with `binomialseries`, Term 1). The user accepts shared presentation; topic content stays separate; say which chapters a shared change reaches and test them. `binomquot` (Ch 2) keeps the grid (my choice, offered to reverse). Fixed: "Calculator value: undefined" after `pdf` example 10 (Giac integrator returns two estimates); grid colours no longer repeat; light-mode colours all the same weight; no pq-joining after d or for a letter times itself.
Last checks: `/tests.html` all passed; `/wizards.html` 516 ok; all 1110 examples 0 failures, 8 boxes read differently (as before); Next, Back, Show all, Save PDF preview and Try first driven on 105 wizards with no failures.

Topics screen now shows a work-in-progress notice for Terms 1 and 3 (`unfinishedNote` in `teacherkeys.js`; remove a term from `UNFINISHED` when it is ready). Focus for the coming weeks: Term 2. Proposed, awaiting the user: coverage table from the 954/2 trial papers, then fix gaps chapter by chapter in teaching order, then classroom checks and release before school opens.

- Example 8 of `autoseries`: the series and calculator values of the integral agree to 4 decimal places only.

## Earlier handover (2026-12-05, v0.73.0 live)

**State.** v0.73.0 is live at https://supbar954.web.app. Firebase Hosting deployment succeeded, and the live homepage and bundle responded with HTTP 200 and the new version. Local `main` contains the STPM practice commit `c1306cb` and release commit `221c9f6`, tagged `v0.73.0`. The v0.73.0 release tag and the handover on `main` have been pushed to GitHub. The repository is public. Use original example data, keep student data and exam papers out of Git, and ask before pushing. The Windows executable and installer are still v0.65.0. Build them only on request. Use PowerShell for workspace commands.

**Term 2.** Examples across Chapters 7–12 were reviewed against the current MPM syllabus, specimen and trials. Added negative-infinity and continuity-sketch practice, restricted-interval derivative sketches, definite integrals from right-endpoint sums, first-order DE substitution practice, Maclaurin limits with a separate denominator expansion, Newton-Raphson failure cases, and trapezium refinement. Chapter 11 uses Maclaurin about zero in the app. Series collection grids preserve the source factors, simplified products and column totals, with colour coding and cell padding. Parametric differentiation, bisection and fixed-point iteration are under Enrichment.

**Term 3.** Examples across Chapters 13–18 were reviewed against the syllabus, specimen and local 2026 papers. Added inclusive binomial and Poisson ranges, Poisson rate scaling, two-unknown probability tables and linear transformations of a discrete variable, two-piece densities and CDFs, sampling distributions, significance thresholds and regression transformations. Regression can exclude a known erroneous observation, and Spearman with ties uses the Pearson correlation of average ranks. Exact binomial testing is under Enrichment. The numbered normal approximation examples focus on the binomial.

**Verification.** `/wizards.html` passed 515 cases. The real entry-form runner completed all 369 Term 2 and 180 Term 3 examples with no solve or render failures. Term 3 had no readback flags. Term 2 had six readback flags involving infinity notation or `dy/dx` in the DE advisor. Restricted-interval critical points are located numerically. Projector readability and the latest table layout on a real iPad still need classroom verification.

**Resume here.** When the user resumes, review the remaining classroom follow-ups below. Chapter 9's limit-of-a-sum work is complete. The Term 2 teaching priority remains January 2027. Graphify output and unrelated local files were kept outside the release commits.

- Chapter 10: review the substitution layout and solution sketch, including “show that it reduces to” wording.
- Chapter 9: finding an unknown limit of integration.
- Check the example runner’s partial-fraction readbacks for examples 4 and 10.

## Earlier handover (2026-12-05, v0.72.0 live and pushed)

**State.** v0.72.0 is live at https://supbar954.web.app (one address, no login; publish only after a yes). Source and tags pushed to GitHub. The repository is PUBLIC: no personal data, student data or exam material (wizard examples use our own numbers); ask before pushing. The Windows `.exe` and installer are still 0.65.0: build only when the user says "build". Last full runs (on 0.71.0): `/wizards.html` 497 ok, 0 failed; `/tests.html` all passed. 0.72.0 changed only the placing of the folded labels; the examples of the seven two-column wizards were rerun.

**Priority.** Term 2 first (students start it in January 2027). Wizards and examples follow how the topic is taught in class and asked in exams.

**Done since 0.66.0 (detail in CHANGELOG.md).**
- Chapters 7 to 10 brought into line with class and exam question types, with new examples.
- `wiz/noones.js` tidies every wizard's working: no coefficient 1, no power 1 or 0, no repeated side. Applied to all builds in `stepwizards.js`.
- Two-column wizards are stacked: main equation on top, side working below. Folded labels sit on the arrow line between the main lines; tap to open. "Wider" button hides the step list (setting `cas-slim`). See `flowInto` in `stepwiz.js`. Show all and Save PDF print everything.
- The user checked the stacked layout on the iPad and likes it.

**Next (when the user says).** Chapter 11 (Maclaurin), then chapter 12 (numerical methods; re-read the Semester 2 yearly plan before judging bisection and fixed point).

**Open (offered, not answered).**
- Chapter 10: layout of the substitution working; whether the sketch is enough; comparing with a "show that it reduces to" form.
- Chapter 9: limit of a sum; finding an unknown limit of integration.
- The example runner reports partial fractions #4 and #10 boxes as read differently.

## Earlier (2026-12-05): v0.66.0 published and pushed

- Chapter 3 matched to class notes and Sem 1 papers: `syscases` and `invdeduce` (src/wiz/matexam.js), "hence solve" with equations in any order, det A first in the adjoint, new examples; Present mode Done fixed.
- Confirmed by the user: unique solution argued with det A != 0; free unknown z = t.
- Not covered: two constants among the coefficients; conditions such as "A^2 upper triangular, det 81".
- The Windows .exe and installer are still 0.65.0.

## Earlier handover (2026-12-05: Topic 2 against the class work)

**Done.** Topic 2 examples replaced to match the syllabus and classroom question types (966d69f). Five question types added: `seqsum`, `seqshow`, `binomfind` (in `wiz/sequences.js`), "Hence" in `binomialint`, root estimate (box `est`) in the quotient series. Last runs: `/wizards.html` 491 ok, 0 failed; `/tests.html` all passed; all examples 1001 run, the 2 cube-root failures then fixed and rerun. v0.65.0 released and built (`.exe` not opened after the build; setup installer `release/installer/Supbar954-Setup-0.65.0.exe` rebuilt, not run). Committed and tagged locally, **not pushed**.

**Open (waiting for the user).**
- Decided 2026-12-05: no limits of sequences (removed); no Maclaurin or integrals in Term 1. The Term 1 quotient series is `binomquot`; Term 2 keeps `autoseries` (same working in wiz/autoseries.js, flag `binomial`). Check where a wizard id is used in menutree.js before changing it: one id can serve two terms. `/wizards.html` 489 ok.
- The user will send more information on how AP and GP are asked.
- The six example boxes the runner reports as read differently (partial #4/#10, limit #6, deadvice #2-4) are in other topics, not investigated here.

## Earlier handover (2026-12-04, late: equations by type and sequences)

**State.** Everything is under `## [Unreleased]` in CHANGELOG.md (version still 0.64.0); committed and pushed; nothing deployed. **The repository is PUBLIC**: keep personal data, student data and exam material out of it (this includes wizard examples: use our own numbers), and ask before pushing. Older sections below that say "private" are history. Last runs: `/wizards.html` 482 ok, 0 failed; `/tests.html` all passed. The `.exe` has not been rebuilt since the binomial fix: build only when the user says "build". While testing, run the dev server.

**How the user works now.** They try the wizards one by one on the test server and ask for changes. They want methods as taught in Malaysian schools: check the syllabus, their notes and trial papers BEFORE designing a wizard, and answer the question that is asked (no extra commentary, no automatic extras).

**Done since 0.64.0 (detail in CHANGELOG.md).**
- Equations by type: Linear, Quadratic (factorise when possible, completing the square, formula), Cubic (trial and error, long division, factorise), Trigonometric, Exponential, Logarithmic, Fraction and surd, and "Not sure of the type?". Files: `wiz/solveeq.js`, `solvequad.js`, `solvecubic.js`, `solvetrig.js`, `expeq.js`; logarithms in `topic1b.js`.
- No "check the answer" steps in any wizard (`isAnswerCheck` in stepwiz.js; a failed check still shows).
- Display rules: 4 significant figures beside fractional or irrational answers (`sf4`, `approx4` in wiz/common.js); `mergeFractions` and `tidySurds` in giactex.js (applied by `texOf`); e^1 written e.
- Determinant by Sarrus only (cofactors remain for the adjoint). Modulus conditions worked line by line.
- Topic 2: sigma notation removed. `wiz/sequences.js`: `seqexp` (terms, u(n+1), limit), `seqrec` (successive terms, limit by L = f(L)), `seqproof` (find constants, prove by induction). Keypad set `seq` in keys.js.

**Decided.** The modulus wizard stays as it is (cases and number line). Terms of a sequence are u_n everywhere (AP, GP, sequences); the binomial general term stays T_(r+1). The induction wording in `seqproof` is accepted.

**Open (offered, waiting for the user).**
- Fraction and surd equations take the roots of the resulting quadratic from the CAS without showing the factorisation.
- Degree answers are shown to 4 decimal places (not 4 s.f.); constant fractions stay as (1/2)x.
- The repeated "The solutions" step; `(1+(-3x))^4` in binomial expansion; one partial-fractions example reports "Could not find the remaining constants" when built directly (not investigated).
- Not tried on screen: the new entry forms and keypad keys; iPad.
- `graphify-out/` is left uncommitted on purpose: a rebuilt manifest names local untracked files.

## Earlier handover (end of 2026-12-04, v0.63.0)

**State.** v0.63.0, released, built (`release/Supbar954-win32-x64/Supbar954.exe`) and pushed to the private repo; nothing deployed. Last runs on the final code: `/wizards.html` 456 ok, 0 failed; `/tests.html` all passed. The full examples run (`test/examples.browser.js`) was not repeated for all wizards; the matrix examples were run through the app screen. The user now continues checking the wizards one by one: do not change wizards unasked.

**Done after v0.61.0: the matrix chapter (detail in CHANGELOG.md).**
- All matrix tools are in the step frame. `adjoint.js` and `determinant.js` are gone: `src/wiz/matdet.js` (ids `det`, `adjoint`; `detWorking` / `cofactorWorking` also serve `matsolve`). The old Random button of those two forms was not carried over.
- Row operations: `src/wiz/rowopswiz.js`. A spec with `work` instead of `build` gets the ordinary entry form and its own work screen (stage 'ops' in stepwiz.js, `OPS_KEYS` in keys.js). `rowops.js` / `rowopsym.js` hold only the arithmetic. `/wizards.html` does not cover these two (no fixed steps).
- Matrix field options (`mat()` in wiz/common.js): `square` (size buttons 3 x 3, 2 x 2), `rowsFrom` (column b follows A), `beside` (side by side), `augBy` (augmented: square brackets and bar), `max` (default 3), `maxCols`.
- Removed: Cramer's rule, inverse by row operations (and the Gauss-Jordan proposer).

**The user's rules for matrices (keep to them).**
- At most 3 x 3 (STPM limit); 3 x 3 first and most examples; square only where the maths needs it.
- Square brackets for augmented [A | b], round brackets for other matrices.
- Only new-syllabus methods: no Cramer; inverse by the adjoint only; systems by Gaussian elimination to row-echelon form (or the inverse of the coefficient matrix). Source: `Dropbox\RPT Maths T - New Syllabus\Yearly Plan Semester 1.docx`, topic 3.
- Numbers centred in narrow cells (three digits); A and B side by side.

**My choices the user has not commented on.** Echelon pivots are not forced to 1; rows are combined with whole numbers (R2 -> 3R2 - 2R1); back substitution appears under the matrix once echelon form is reached; the Adjoint wizard is renamed "Inverse by the adjoint"; Matrix arithmetic still allows smaller and non-square matrices.

**Open (offered, not asked for).**
- Row operations with k: only "provided k - 3 != 0" is stated; the case k = 3 is not worked through, though exam questions often ask for it.
- With letters, the status line can write 1/2a + 1/2b, which could be misread.
- At 1366 x 768 the Determinant and Row operations entry forms need scrolling to reach the numbered examples.
- Not tried: iPad, portrait, a saved PDF of the matrix wizards.

**Testing the Windows app without Chrome.** Build the app plus the test pages into a scratch folder with Vite (add wizards.html and tests.html to `rollupOptions.input`), put that in `resources/app` of a copy of the release folder (delete `app.asar`), start it with `--remote-debugging-port=9333` and its own `--user-data-dir`, and drive it from node over CDP. `npm run desktop` fails while the user has the app open: ask them to close it.

## Update 2026-12-03: Term 1 concept pass started
Quadratic and inequality wizards done (see CHANGELOG). `/wizards.html` 427 ok / 0 failed. Next in the same pass: modulus, exponential/log, composite, then AP, GP, sigma, matrices, complex numbers.
Gotchas: `/wizards.html` does not run step widgets (a missing import left a graph blank while all tests passed), so check graphs in the app. Obscura cannot load the Giac module worker: use Chrome for this project.

## Later on 2026-12-03: two-column working, landscape only
User's idea, being trialled on explog: main equation on the left, every side operation (law, substitution, check) on the right, its result becoming the next main line. A wizard opts in by giving each step lane 'main' or 'side' (flowInto in stepwiz.js; styles .frow/.fmain/.fside). Candidates next, if the user likes it in class: substitution in integration, partial fractions, differential equations.
Decision: landscape only, also on iPad (#rotate overlay). Ignore portrait from now on.

## Watch list (user liked these on 2026-12-03; not to be built until asked)
1. Choose the move: offer buttons such as Substitute / Take logs / Factorise; a wrong choice shows why it does not help.
2. Highlight the part about to be replaced in the main line before the side working appears.
3. Exam view: hide the side column, leaving the clean answer a student should write.
4. (In progress, see the handover below) The two-column layout in every wizard that benefits.

## Examples (2026-12-03, 0.52.0)

- All numbered examples live in `src/wiz/examples.js` (85 wizards, at least 10 each, labelled by question type). They replace each spec's `example` / `examples`.
- Check them with `test/examples.browser.js` on the dev server app page: `(await import('/test/examples.browser.js')).runExamples()`; it fills the real entry form and also reports boxes that read back differently (partial #4/#10, limit oo and dy/dx are known to be equivalent). Last run: 863 run, 0 failed.
- In an example write infinity as `oo` (the input box reads `inf` as i*n*f).
- Noticed, not changed: remainder-theorem inequalities with >= show "x < -2 or x = -2" instead of x <= -2; large factorials print as 8.07e+67; GP with a ratio like 21/20 gives huge fractions.

## Formula pages (2026-12-03, 0.53.0)

- Data in `src/formulas.js` (`F(name, tex, [[symbol, meaning]], note)`); page, fitting and printing in `src/formulasheet.js`. A too-wide line is split at `\quad` / `\qquad`, so separate equations with those.
- The screen column is as wide as the printed one (875px of content), so what is seen is what prints.
- Written from standard results, not copied from the syllabus document: the user should check chapter by chapter.
- Interval notation is allowed where needed (user, 2026-12-03).

## Home screen (2026-12-03, 0.55.0)

- `body[data-view]` is `home` (Topics, the start), `calc` or `graph`. Keys show on home only while `body.wiz-open` (anything in `#rowops` / `#wiz`).
- The matrix tools and 3D explorer are typed with the main keypad (`noKeyboard` boxes), so it must stay available to them.
- "To history" was removed (user: an annoyance). The calculator history belongs to the Calculator screen only.

## Windows app and versions (2026-12-03, latest)

User's decision: test with the compiled Windows app first; the browser version later.

- `npm run desktop` -> `release/Supbar954-win32-x64/Supbar954.exe` (Electron 45.6.0; shell in `desktop/`, script in `scripts/build-desktop.mjs`; files served on app://; no service worker). About 4 s once Electron is cached, folder about 374 MB, unsigned, default Electron icon.
- Save PDF in the app goes through `window.desktop.savePdf` (printToPDF); the save dialog itself has not been clicked through by hand.
- Versions: list work under [Unreleased], commit, `npm run release -- x.y.z` (commit + tag), then `npm run desktop`.
- Credits page: `src/credits.js`, chip in the top bar. Shows the name "Supbar".
- The app can be driven for tests by starting the exe with `--remote-debugging-port=9333` and using CDP from node.

## Update 2026-12-04, later: v0.59.0 and v0.60.0

- De Moivre is two wizards (`cxpower`, `cxroots`). The roots Argand diagram shows circle, arrows, angle, Re / Im.
- plot2d equal-scale views are widened to fit, never cropped (they used to cut off top and bottom).
- Smaller step keys; Next greyed out at the end; a Finished mark; smaller single-column text (Present and PDF unchanged).
- `isCasVerdict` (stepwiz.js) hides 'Check' steps that only say the CAS agrees; failed checks still show. Other one-line machine checks ('Agrees with adding the terms' and the like) are still shown: the user has not said.
- Tested: `/wizards.html` 447 ok; examples 874 run, 0 failed.

## Update 2026-12-04: v0.58.0 (read with the handover below)

- Question sheet in the Save PDF preview (`questionSheet` in stepwiz.js). It prints the data from the entry form, not a worded question: the teacher can retype the instruction and remove lines. No diagram on it.
- `solve` says "no real roots"; `csolve` gives the complex roots (this answers the open question below).
- Present footer: Reveal / Next step.
- `Teacher Suggestions.md` has now been read. Still open: examples described by teaching purpose, prompts tied to each decision, follow-up questions, saved lesson sets, formula conditions.
- Fixed in 0.58.1: the quadratic wrote x - (-5)/2 (wrong, not just untidy); complex division and unbiased estimates wrote -4^2 for (-4)^2.
- 0.58.2: signs tidied on screen by `src/signs.js` (display only, like nodot.js); the one "+ -" left is a partial-fraction numerator, which is right. Calculator output and the question sheet are not tidied.
- Tested in a copy of the Windows app (CDP): examples run not repeated; `/tests.html` 121 ok, `/wizards.html` 447 ok.

## Earlier handover (2026-12-04, v0.57.2)

**State.** v0.57.2, released, built (`release/Supbar954-win32-x64/Supbar954.exe`) and pushed to the private repo; nothing deployed. Last runs: examples 863 run, 0 failed; `/wizards.html` 447 ok, 0 failed. The MIS notes in the examples run (partial #4/#10, limit #6, deadvice #2-4) are equivalent forms.

**Since 0.50.0 (detail in CHANGELOG.md).** exp(x) written as e^x; fast keys on the wizard keypad; derivative answers as written by hand (`handform.js`); the six fixes from the end-user report (0.57.1); the six fixes from the teacher review (0.57.2: Try first key, Show all in every wizard and unfaded, ln x kept, no dot after a number (`nodot.js`, display only), amber errors).

**Decisions.**
- The graph and trig calculus stay in radians whatever the Deg / Rad button says; both say so on screen.
- A trig example has either a multiple angle or a power, never both (the specimen paper is an exception).

**Teacher review, still open (2026-12-04).**
- Long italic explanations; no short / full choice. Sketching a cubic takes 14 steps.
- At 1366 x 768 there is a lot of scrolling and the sketch graph starts partly off screen.
- No way to save own questions as a lesson set, no student worksheet, no method marks, nothing on common mistakes.
- Calculator: an equation entered without `solve(...)` is echoed back; `solve` with complex roots gives `[]` (asked: show the complex roots or say 'no real roots'; no answer yet).

**Suggested next.** Try it with one or two colleagues and one real lesson, then choose one bigger feature (suggested: worksheets).

**Only the user can do.** Check the formula pages and the working, chapter by chapter.

**Not checked.** Real projector, real printer / Save dialog, iPad, sound, keyboard-only use.

**In the project folder, not in git.** `End User Comments.md` (the report behind 0.57.1) and `Teacher Suggestions.md` (not yet read or acted on).

**Testing.** `graphify query` first. The test and screenshot scripts live in the session scratchpad, not in the repo. In dev, switch the browser cache off or stale modules are run.

## Earlier handover (end of 2026-12-03)

**State.** v0.50.0, everything under `## [Unreleased]` in CHANGELOG.md. All committed and pushed to the private repo; nothing deployed (the repo holds no auto-deploy config). Last full `/wizards.html`: 447 ok, 0 failed (before the PDF and line-breaking work, which changed display only). The line breaker was run over all test formulas: 4949 blocks, 1761 breakable, 0 failing to render.

**How the user works now.** They check the wizards one by one and say what bothers them. Do not convert or polish wizards unasked.

**Done 2026-12-03.**
- Two-column working (main equation | side working): quadratic, inequality, modulus, explog, partial fractions, integration by substitution, by parts. Helpers `mainLine` / `sideStep` / `twoColumns` (wiz/common.js); a step may carry `then` (the main line it produces) or `isMain`. `fold` = in-between picture, hidden once passed; `keep` = widget stays drawn on the board. Arrange columns where the wizard is registered, not inside functions that others reuse (partial, integSub).
- Long division set out as by hand (`wiz/longdiv.js`), in the remainder theorem wizard and for improper partial fractions.
- Modulus: plain inequalities only. Interval notation stays elsewhere until the user finds another form better.
- Partial fractions: keeps the fraction as typed (`typedFraction`, `inFactors` in stepwizards.js); a common factor is cancelled in its own step; ten examples.
- Entry forms: example above the box, large buttons, 'you can type your own question' note, numbered example buttons (any wizard with `examples`), example number in the working's heading.
- Save PDF (`exportSheet` in stepwiz.js, `SW:pdf` key): white preview, then the browser's print. A4 portrait with side working stacked under each main line.
- Long formulas break at = and + / - (`breaktex.js`), then shrink if still too wide. Bigger step-page text; solid labels for the reason between steps. Landscape only on screen.

**Not checked yet.** The real print window / saved PDF file and page breaks; printing and everything else on a real iPad; dark theme and board view after the label change; definite integrals in the two-column view on screen.

**Open offers (not asked for yet).**
- By parts: show `- (-3/2 ...)` once, then tidy to `+ 3/2 ...` in the next line (asked 2026-12-03, no answer).
- Partial fractions: an example with two different repeated factors (four unknowns), if that is what 'two repeated' meant.

**Next batches of the two-column rollout, when the user says.** (3) differential equations; (4) composite, inverse, remainder, unknown constants, parametric, conics; (5) differentiation, limits, Maclaurin; (6) Term 3 where there is a chain. Matrix row operations, graph tools and advisors do not need it.

**Gotchas from 2026-12-03.**
- `/wizards.html` does not run step widgets: check anything drawn by a widget on screen.
- `texOf` writes brackets as plain `(`, not `\left(`; regexes on its output must allow both.
- Typed input reaches a wizard as `((top)/(bottom))`; test through the UI as well as by calling `build` directly (strings without `*` parse differently).
- Obscura cannot load the Giac module worker: use Claude in Chrome for this app. Long browser scripts time out after 45 s: start them and poll.
- Do not call `window.print()` from browser automation; check the preview instead.

## Earlier handover (end of 2026-12-02)

**Two projects now.** (1) **Supbar954** (this repo, syllabus-bound, step-by-step first). (2) **SupbarMath**, a NEW separate repo at `C:\Users\User\ClaudeProjects\SupbarMath` (answer first, optional Show steps, Nspire-style numbered menus, HP Prime style keypad, every multi-input function is a wizard, graphs with slope fields). SupbarMath has its own `README.md` and `NOTES.md` (read that one when working on it). It has **no git remote yet**: ask the user before creating a GitHub repo.

**State of Supbar954.** v0.50.0, everything under `## [Unreleased]` in CHANGELOG.md. Repo private, nothing deployed. Everything up to the Maclaurin work is committed and pushed (origin/main). `/wizards.html` was 421 ok / 0 failed at the last full run; `/audit.html` 686 cases (known noise only: stdseries/polarconv/maclaurin example-format artefacts, and two sailboat 'huge fraction' flags that are exact values). Dev servers: Supbar954 `npm run dev` on 5173; SupbarMath `npx vite --port 5180` (or its `start.bat`).

**Done on 2026-12-02 in Supbar954.**
- DE 'Which method?' advisor (`wiz/deadvice.js`): type y' / dy/dx equation, tests separable / linear / substitution, warns when a linear equation has no closed form (still recommends linear), opens the wizard with values filled in. DE keypad keys: dy/dx, prime, =, v. Math field accepts the prime; handed-over values like 2/x^2 keep their meaning (`asciiFix` brackets denominators with powers).
- 'Rates and modelling' wizard (`wiz/demodel.js`, topic 10, menu 'Applied'): cooling/warming and boat-to-wind-speed (y = S + A e^(mt)), growth/decay, limited growth (logistic, partial fractions). Gives model, show-that, A, k, value at a time, time and FURTHER time, integral (distance), sketch, check. Checked by hand against Kedah Q6 (40 min), the sailboat (v = 20 - 20(3/4)^t, s(8) = 97.44) and a logistic example. Trial-paper survey is in the memory file `reference-trial-papers`.
- Series wizards: 'Multiply the two series' shows the working power by power; standard-series steps show u put in, then each power worked out; squares/cubes and reciprocal/root-of-bracket steps show the constant taken out and put back; 'Combine two standard series' hands over to 'type f(x)' when the inside is not a polynomial (e^(sin x)).
- Maclaurin: when the derivatives get long (`isHeavy`) the wizard names the function y and differentiates a short relation (`wiz/macrel.js`): roots/powers (y^2 = sin^2 x + 9, 2yy' = sin 2x ...) and first-order relations found by substituting y into f' (e^(sin x): y' = y cos x; tan x: y' = 1 + y^2; ln(1 + sin x): (1 + sin x)y' = cos x). Direct method kept for short functions and Taylor about a != 0. **The Maclaurin work (macrel.js, stepwizards.js, autoseries.js power/quotient steps, CHANGELOG) is committed in the commit that carries this note.**

**Later on 2026-12-02 (UI polish, all committed).** (a) Entry-box placeholders ('e.g. 2k^2 + 3k') are converted to natural notation in `stepwiz.js` `drawEntry` (a temporary math-field converts the ascii; words of 4+ letters stay `	ext`). (b) The step keypad (`WIZ_STEP_KEYS`, `STEP_ICONS` in `keys.js`; classes `sk sk-*` styled in the last block of `style.css`) has a colour and symbol per function; the Board key is the longest label, so `nowrap` and a smaller font keep it aligned. (c) 'Clear' renamed 'Clear history' (header chip `#clear` and teacher key `.tclear`) and hidden under `body.wiz-open`. These were not looked at on a real iPad; the Light theme colours of the step keys were not checked.

**Next steps for Supbar954, in order** (unchanged list from before, still open): Term 1 older wizards concept pass; Term 3 remainder (specimen Q6/Q7/Q8, binomial 'between'); Term 2 leftovers; real-iPad pass; hosting only when told. Ideas raised today: the steps that still jump from a long expression to a result (look for more, as with the multiply step); the Maclaurin y-method could also be offered as a button on the direct wizard.

**Gotchas learned today (add to the list below).**
- Tooling: the Bash tool chokes on heredocs that contain many quotes/backslashes ('unexpected EOF'): write files with the editor tool, or write a .py script with the editor tool and run it. Python `str.replace` scripts lose backslashes unless raw strings are used; JS regexes written through them silently break (`\(` in a template literal is `(`): build regexes with `new RegExp('...[(]...')`. Files may contain real unicode characters where I wrote `\uXXXX`.
- The browser JS tool blocks output that looks like a query string (strip `= & ?`). Chrome windows change size between sessions: re-screenshot before clicking coordinates.
- Giac `simplify` rewrites trig/exp into half-angle tan(x/2) forms: use plain `diff` + `normal`/`tcollect` when a relation must stay readable. `texOf` prints, it does not evaluate. MathLive stores y' as a superscript prime and y(0) as `y\left(0\right)` (read as a product: fix with a regex).
- Giac `arcLen` crashed the wasm engine (use the integral of sqrt(1 + f'^2)); assigning `y=...` inside Giac makes `y` assigned and breaks `desolve` ('Dependent variable assigned').

## Earlier handover (end of 2026-12-01)

**State.** Supbar954 v0.50.0 (everything is under `## [Unreleased]` in CHANGELOG.md). Repo is private, nothing deployed. **Seven commits are local only and not pushed** (95fd2a7 .. ee74601 on `main`): push when the user says so. Tests all pass: `/wizards.html` 386 ok, `/tests.html` 116 engine checks (last run earlier today), `/audit.html` 655 cases (the only reports are known example-format artefacts, see below). Dev server: `npm run dev` (http://localhost:5173/, iPad on the same Wi-Fi: http://192.168.1.17:5173/ at the time of writing).

**User's standing rules (also in the memory files).** (1) Use ONLY the new STPM 954 syllabus: the `Sem 1/2/3 New Syllabus` folders in Dropbox/Maths T Trial Papers, never the Old Syllabus. (2) Teach the concept and the link between steps, using exam questions as examples; not coverage of every question type. (3) The interactive 'Lessons' idea was piloted and dropped: do not propose it again. (4) Hosting/login/making the repo public only when the user says go. (5) The user checks results visually in the app, so test with the browser tools and report what was verified.

**Done today (all committed).**
- Cleanup and speed: dead files/helpers removed; `stepwizards.js` and `explore3d.js` load on first use (main.js `openStepWiz`, `openExplorer`).
- Bug audit: `/audit.html` (test/audit.browser.js) runs every test case and Example input in Deg and Rad, again with `exp(u)` written as `e^(u)` (keypad form), and scans for failed checks / NaN / huge rationals. It found: vecline angles converted to degrees twice, parametric wizard in Deg mode, series wizard refusing `e^(x)`. `E()` in wiz/common.js now rewrites `e^u` as `exp(u)`.
- 3D graphs: x left/right, y up, z toward the viewer; planes drawn as a rectangle patch.
- Standard-integral and definite-integral wizards refuse non-standard integrands (message points to 'Which technique?'); the advisor recognises `e^x` typed with the keypad; wizard tiles all one size; step forms can preset dropdowns.
- Term 3 (topic1318b.js + topic1318.js + probvis.js): normal approximation (continuity correction on the bars), find mu/sigma from probabilities, sample size and CI level, unbiased estimates (table of all samples from {1,2,3}), binomial test (critical region, Type I/II), hypothesis test with a second sample size; Two events rebuilt with Venn diagram, two-way table (with 'out of 1000'), tree; Bayes rebuilt as a two-stage tree (situations: machines, medical test, two draws; accepts P(A|Bi) or the joint P(Bi and A)).
- Term 1 (topic1c.js, topic5.js): inverse function with domain/range/one-to-one/mirror graph, proof by induction (sums, divisibility), unknown constants from the remainder/factor theorem (then roots and sign), section formula for vectors, parametric wizard (table of points, direction arrows, squaring step, conic hand-over), conic wizard accepts fractions.

**Next steps, in order.**
1. Push the 7 local commits when the user says.
2. Term 1, older wizards still on the old formula-then-number style: quadratic, inequality, modulus, exponential/log, composite, AP, GP, sigma, matrix wizards, complex numbers (the De Moivre roots wizard now shows exact values). Same concept-first pass: a `link` sentence per step, consistent colours, derive the formula from something known, a check at the end. Also left from Sem 1 papers: vector figure questions (build position vectors from a picture), three planes with a common line.
3. Term 3 remainder: discrete table with two unknowns and E(aX+b), Var(aX+b) (specimen Q6); Poisson over several time periods, lambda to lambda t, and 'between' ranges (Q7); binomial 'between'; piecewise pdf with F(x) (Q8); concept pass on the older permcomb, binomial, poisson, ci, regression wizards. Check the normal-approximation guideline numbers (np > 5, nq > 5; Poisson mean > 10) against the syllabus text.
4. Term 2 leftovers (older list below in 'Handover: the Term 2 polish session'): differentiation wizard wording, old `stdseries` wizard, applied problems are deliberately postponed.
5. A real-iPad pass (touch, portrait, key sizes at projector distance): never done.
6. Then hosting, only when told (plan below).

**Where things are.** Wizard specs live in `src/wiz/*.js` (each module exports SPECS and TESTS, registered in `MODULES` at the bottom of `src/stepwizards.js`; a later module overrides an earlier spec with the same id, which is how topic1c replaced `inverse`). Menu entries: `src/menutree.js` (`W(label, id)`). Pictures: `probvis.js` (SVG Venn/tree), `plot2d.js`, `graph3d.js`. To add a wizard: write the spec, add it to a module's SPECS and TESTS, add `W(...)` to the menu, run `/wizards.html` then `/audit.html`.

**Gotchas learned (new today).**
- `norm()` (normal(exact())) re-expands factored results and merges fractions: use raw `factor` (`factorG` in topic1c.js) to show a factorisation and clear denominators before `coeff()`.
- Giac prints large integers as `n=n`: split on `=` and use BigInt for exact divisibility tests. `normal` cannot simplify exponentials: use `simplify` or test exact values.
- plot2d `curves[].dash` must be an array (a boolean throws and silently drops everything drawn after it); `scene.equal` gives equal x/y scales.
- A `\text{..}` directly followed by maths needs `\;` or the words touch the symbols; a raw `%` in LaTeX starts a comment (use `\%`).
- Tooling: write literal backslashes as `BS`/`@` placeholders; bash heredocs with quotes fail: write scripts with the editor tool and run them; the browser tool blocks output that looks like a query string (strip `= & ?` from printed text); HMR closes an open wizard on every edit; to start a wizard from a script dispatch `pointerdown` then `click` on its Start button; screenshot coordinates are about 0.816 of CSS pixels in this browser window; clicking the header chips by accident can toggle 'Sound' (check it is off).
- Known audit noise (not bugs): `demodel` sailboat examples flag 'huge fraction' for v(8) = 294875/16384, which is the exact value (3/4)^8 times 20 minus 20; and examples are fed raw, so `maclaurin {f:'e^x sin x'}`, `stdseries {u1:'2x'}` (partial preset) and `polarconv {a:'r 2*cos(theta)'}` (no mode) report errors that do not happen in the app.

## Run it
- `npm run dev` → http://localhost:5173/ (iPad/phone on the same Wi-Fi: http://<PC IPv4>:5173/, was 192.168.1.12 on 2026-11-30; plain HTTP so no install/offline). `start.bat` starts it; **`TESTING.md` is the iPad/desktop test guide**
- Engine + converter tests run **in the browser**: open `/tests.html` on the dev server (currently 116 checks, all passing; takes ~30 s because one test deliberately hangs the engine to prove the timeout works). Cases may carry `{ angle: 'rad' }`; the default angle unit in tests is degrees
- Menu tests: `/menutest.html` was removed with the MyInspire menu (the STPM954 menu holds wizards, i.e. `run` actions, so there were no expressions left to test).
- `npm run build` → `dist/` (PWA, ~15 MB precached incl. the 14 MB Giac wasm). Needs HTTPS hosting for "Add to Home Screen"/offline. **Not deployed yet — user said not yet.**
- If the dev server shows a blank page after adding/removing a dependency: stop it, delete `node_modules/.vite`, restart.
- If `localhost:4173` (preview) looks stale: an old service worker is cached; unregister it in DevTools/clear site data.

## Architecture (src/)
| File | Role |
|---|---|
| `engine.js` | Public CAS API: `evaluate`, `compileFn`, `clearVars`, `cancel`, `isUserFunction`. Talks to the worker, cleans Giac's KhiCAS-style output (`list[..]`, `exact=approx`), 20 s timeout → kill worker, restart, replay user definitions |
| `giac.worker.js` | Giac (`@basthon/xcas-wasm`, KhiCAS build) in a Web Worker; shims `window`/`alert` |
| `latex.js` | LaTeX (from MathLive) → Giac text. Handles frac, sqrt, ^, integrals w/ limits, d/dx, Σ, ∏, lim, matrices, TeX braceless args (`\frac12`), implicit `*` |
| `mathinput.js` | Maps keypad text templates (`diff(\|,x)`) to MathLive inserts |
| `keys.js` | Two key layouts in `LAYOUTS`: **Standard** (control row menu/esc/▲/▼, wide orange ↵ bottom-right) and **HP Prime** (nav cross, function column left, number block right, Home/Plot/Menu/Esc top row). 2nd (shift), α (once / lock), 2nd+α = caps; labels top-left = 2nd function, top-right = letter. Key `w:2` spans two columns. Colour classes `num`/`opk`/`enterk` come from `keyKind()` |
| `menutree.js` | Menu data (STPM954 only: syllabus Term 1/2/3 x 6 topics; `STPM_PLAIN` is the to-do list of wizards). Each leaf may carry a test expression `t` |
| `menu.js` | Nspire-style numbered nested menu: Menu key, digit/letter jumps, arrows+Enter, Esc/back; `openPath([nodes])` opens straight at a submenu |
| `wizard.js` | Pop-up input form for multi-argument functions. `specFor(template)` decides the fields: typed (vector / matrix / list / equations) for dot, cross, det, mean, regression, linsolve ...; generic labelled text fields when a template has 2+ empty arguments (integrate limits, binomial, nCr ...); a few exact-template specials (angle between vectors, area/volume, Spearman). `setWizardLimits({maxVec,maxMat})` caps sizes per profile |
| `rowops.js` | **Matrix row operations wizard, numbers only** (exact BigInt fractions): enter matrix (optionally augmented), then Swap / Scale / Add / Combine (`R2 → 3R2 − 4R1`), Next step / Auto → reduced (Gauss-Jordan), Undo, New random, result message (unique / none / infinite). Row names show in the labels. Orange = changed row. Free-text "Type it" row exists but is hidden (`SHOW_TYPED = false`). Send to history. Exports `parseQ`, `parseOp`, `randomSystem`, `matGiac`, `matTex` |
| `rowopsym.js` | Same wizard **with variables** (entries and multipliers are Giac expressions, ops done by the CAS via `giac()`). Pivots that are expressions are assumed non-zero and listed ("assuming k−3 ≠ 0"). Exports `norm` (normal(exact())) and `texOf` (latex with the `exact=decimal` tail stripped) used by the next two files |
| `adjoint.js` | **Adjoint step by step**: per-entry minor and cofactor (A shown with the crossed-out row/column grey, minor blue, "C so far" matrix), cofactor matrix of A, adjoint = Cᵀ, det A by row-1 expansion, A⁻¹ = adj A / det A. Numbers or letters, size 2..3 (4 in MyInspire) |
| `determinant.js` | **Determinant step by step**: 2×2 `ad − bc`; 3×3 default **Sarrus' rule** (write c₁, c₂ after c₃, sum₁ = down diagonals, sum₂ = up diagonals, det = sum₁ − sum₂, diagonals colour-coded) or **cofactor expansion** along the row/column with most zeros (or a chosen one); ends with the invertible / singular conclusion. The syllabus text only says "evaluate the determinant"; Sarrus is the method the user said the new syllabus uses |
| `giactex.js` | Giac input text -> LaTeX (own small parser/printer) so lines that were not typed in the entry line (the pop-up input forms, wizards) show in natural notation: integrals, limits, sums, derivatives, vectors as columns for dot/cross/norm, matrices, nCr, and distributions as `P(X = 3), X ~ B(10, 0.3)`. Unknown functions print as `\operatorname{f}(...)`; unparsable text stays plain monospace. Result cached in `it.nat` |
| `graph3d.js` | **3D plotting widget** (plain canvas, no library): perspective projection with an orbit camera, floor grid, axes with ticks and labels, lines clipped to the box, point/vector arrows with dashed drop lines, translucent planes (`{n,d}` for n·r = d, already supported, not used yet), drag to rotate, wheel/pinch zoom, buttons Reset / Top / Front / Side. `createGraph3D(container).setScene({lines, points, vectors, planes})`. Step wizards show it through a step's `widget(container)` callback (stepwiz.js) |
| `explore3d.js` | **Explore lines and planes on one 3D graph**: add up to 6 objects (line = point + direction, plane = Cartesian equation, natural-input boxes), the graph updates as you type, a list says how every pair relates (lines: same / parallel with distance / intersect at a point with angle / skew with shortest distance; line-plane: lies in / parallel / meets at a point with angle; plane-plane: same / parallel with distance / meet in a line with angle between the planes) and the intersections are drawn in red. Float arithmetic in JS with tidy-fraction display (`show`), parsing through Giac (`parseVec`, `parsePlane` exported from stepwizards.js). Menu action `explore3d`, Shortcuts button "Explore 3D" |
| `stepwiz.js` | **Generic step-by-step wizard** for the STPM954 menu: a spec `{title, intro, fields:[{key,label,type:'expr'|'select',placeholder,hint}], example, build(values) -> steps}` gives an entry form (Example button) then one explained step at a time (Back / Next / Show all / Restart / Edit / Send to history). Step = `{title, note?, blocks:[LaTeX], text, tex}`. Same frame (`#rowops`) and CSS as the matrix wizards |
| `stepwizards.js` | The wizard specs, registered in `STEP_WIZARDS` and opened by menu actions named `sw:<id>`. Done: `quadratic` (standard form, discriminant, nature, formula, roots, sum/product check), `remainder` (remainder + factor theorem, division, factorised form), `composite` (f∘g and g∘f), `inverse` (swap, solve for y, check). Also `partial` (partial fractions: improper fractions divided first, denominator factorised with Giac `factors`, assumed form A/(..), repeated powers, (Bx+C)/(quadratic), multiply through, cover-up substitution for the highest power of each linear factor, equate coefficients for the rest, textbook-style answer, check by recombining; factors of degree > 2 are refused). Topic 6 also has `vecplane` (plane from a point + normal, three points, a point + two directions, or the Cartesian equation: normal by cross product, r·n = d, Cartesian equation, vector form, intercepts, unit normal, distance from the origin, 3D graph with the normal arrow). Topic 6: `vecline` (vector equation of a line r = a + λb, given a point and a direction or two points; vectors typed as (x,y,z), [x,y,z], a column, or i + 2j − k; steps: direction vector from two points, vector / parametric / Cartesian equations, points for λ = −1..2, intersections with the coordinate planes, length / unit vector / angles with the axes, and a 3D graph step). Numbers only for the graph (letters still give the other steps). Topic 2 wizards: `ap` (nth term, sum of n terms, check), `gp` (nth term, sum, sum to infinity when |r|<1, r=1 case, check), `twoterms` (a and d, or a and r with both signs when the root is even, from two terms), `binomialint` ((a+b)^n, n=1..12: theorem, coefficients, substitute, simplify, optional coefficient of x^r, check). Beware `coeff()` treats 2^k or sin(k) as a constant, so polynomial detection also checks the coefficients are free of k. Series wizards (all run in radian mode through `inRadians`, which restores the user's angle unit): `maclaurin` (successive differentiation, values at x=a, formula, simplified series; a=0 Maclaurin, otherwise Taylor; refuses when f or a derivative is undefined at a), `binomialseries` ((a+bx)^n for rational n: formula, take out a^n, coefficients, substitute, validity |x|<|a/b|), `stdseries` (e^u, sin u, cos u, ln(1+u), 1/(1-u), 1/(1+u) with u a polynomial in x with u(0)=0; optional second series multiplied; then differentiate or integrate term by term; ends with a check against repeated differentiation). In menus: topic 11 (all three) and topic 2 (binomial). Helpers: `norm`/`texOf` from rowopsym.js, `subTex` (show a substitution inside LaTeX), `listItems` |
| `graph.js` | Canvas grapher: pan/pinch/wheel, trace, zero/min/max/intersection, 4 functions |
| `tofn.js` | Tiny expression→JS-function compiler used for plotting (no Giac round-trip) |
| `main.js` | UI wiring: Calc/Graph views, history, MathLive field, keypad, menus |

## Direction (decided 2026-11-30)
- Scope shrunk: NOT a rich notebook / ink app (Notability on the iPad stays for handwritten working). Instead a TI-Nspire CX CAS style calculator app for teaching STPM 954 Mathematics (T).
- Layout: key body on the left, screen on the right (tablet/desktop landscape; stacks on phones).
- **One mode only (decided 2026-12-01)**: the MyInspire (Nspire-style) mode, its menu tree, its panels (Shortcuts, Symbols, Vars, Class, Matrix tools, Topics tab) and the profile chip were removed; only STPM954 remains and is fine-tuned from here (`profile` in main.js is a constant 'stpm', `body.prof-stpm` is set in index.html). STPM954 (topics from the school's yearly plans: Term 1 Algebra & Geometry, Term 2 Calculus, Term 3 Statistics; `Menu 3 3` = Integration). Source: the three "Yearly Plan Semester N.docx" files.
- Menu key: F2 or Ctrl+M on a physical keyboard; while open, digits/letters pick items.
- Entry line works like the Nspire: no input box/button, the entry line sits directly under the last result inside the scrolling work area. ▲/▼ select earlier entries/results, ↵ pastes the selection into the entry line, esc deselects/clears/cancels a running calculation. An operator typed on an empty line continues from the last answer (`+5` -> `ans+5`; the (−) key does not). Light/Dark theme chip in the header (light = Casio ClassPad-like).
- Plan: desktop app via Electron later (Open/Save, PDF); iPad uses the PWA (needs HTTPS hosting). Not started.
- **Angle unit**: Deg/Rad chip (default Deg, saved in `cas-angle`). Uses Giac `angle_radian(0|1)`; re-applied after every engine restart/clear in `loadPrelude`. The grapher still plots in radians.
- **Key layouts**: chip Standard / HP Prime (`cas-keys`; the first layout used to be called MyInspire). HP Prime look = gunmetal body, light digit keys, dark function keys, blue 2nd, orange α and Enter, legends printed above keys. In HP layout the keypad stays visible under the graph (`body.kb-hp`). MyInspire layout lost the csolve and 2×2 keys to make room for the wide ↵ (still in the menus).
- **Wide layout** now starts at `min-width:760px` and aspect ratio >= 1/1 (was 820px, 5/4). Header wraps; no sideways page scroll.
- **Input wizard** (menu leaves and Shortcuts panel): in STPM954 vectors are limited to 3 components and matrices to 3x3 (`setWizardLimits` in main.js). The wizard runs the built expression directly (`runInput`) and shows it as plain text in the history. Keypad and ↵/esc/▲/▼ work inside the form.
- Entry line is **bottom-up**: `#history` is a flex column, `#rows` has `margin-top:auto`, the entry line is pinned under the last result.
- **STPM954 menu = wizards only (decided 2026-11-30)**: this mode is for teaching, so every answer must come with its working. The old plain-answer items are kept in `STPM_PLAIN` in menutree.js as the to-do list of wizards still to write (not shown anywhere). Topics without a wizard show "Step-by-step wizards for this topic are coming". Order agreed with the user: syllabus order (Term 1 topics 1-6, then Term 2 calculus, then Term 3 statistics). Done so far: topic 1 (5 wizards: quadratic, remainder/factor, partial fractions, composite, inverse), topic 2 (sequences, AP, GP, two terms, binomial expansion, binomial series), topic 6 (vector equation of a line + 3D graph), topic 11 (Maclaurin/Taylor, standard series, binomial series), topic 3 (determinant incl. Sarrus, adjoint, row operations x2). Topics 2, 4, 5, 6 and all of Terms 2-3 still to do. To add a wizard: write a spec in stepwizards.js, add `W('label', 'id')` to the topic in `stpmCalc`.
- **Every function with more than one input opens a form** (wizard.js `specFor`: any template `name(a,b,...)` with 2+ arguments, plus typed vector/matrix/list forms), from the menus, the keypad (`press` in main.js), the second key block and the Shortcuts panel. Prefilled parts such as the variable `x` stay editable. Single-input keys (sin, ln, sqrt, abs ...) still insert directly. In STPM954 mode keys that have a step-by-step wizard (taylor, det, inv) open that wizard first (`stpmKeyWizard`); the rest open the input form until their step-by-step wizard exists. The forms use natural-input boxes (MathLive `math-field.wfm`, converted with `latexToGiac`) for expressions, equations and data lists; vector/matrix cells are still small plain boxes (numbers or fractions). Single-input *operations* also get a form (`OPS_SINGLE` in wizard.js: expand, factor, simplify, normal, ifactor, partfrac, propfrac, tcollect, texpand, tlin, evalf, approx, idn) and square/typed matrix operations (det, inv, trace, rank, rref, eigenvals, eigenvects, comatrix) get matrix forms; ordinary function keys (sin, ln, sqrt, abs ...) still insert directly because they are building blocks inside an expression.
- **Wizards** (all open in the shared `#rowops` frame; `closeDialogs()` in main.js keeps one open): Menu actions `rowops`, `rowopsym`, `adjoint`, `determinant` (leaves with `run`, listed in both menu profiles under Matrices) plus buttons in the Shortcuts panel (Row ops, Row ops (letters), Adjoint, Det). Vector/matrix **create** forms have an optional "Store as" name box (`a:=[1,2,3]`). STPM954 limits: vectors 3 components, matrices 3x3 (rowops allows 3 rows x 4 columns for [A|b]).
- **2nd + ↵** = this answer as a decimal (`ENTERAPPROX`, runs one line in approx mode); Ctrl/Shift+Enter on a physical keyboard. The Exact/Approx chip is separate.
- **Calculus always runs in radians**: `evaluate` switches Giac to radian mode when the expression contains limit/taylor/series/integrate/diff/desolve/... (`CALCULUS_RE` in engine.js) and restores the user's unit. Without this Giac errors ("works only in radian mode") or returns 180/pi factors in Deg mode.
- **log**: plain `log(x)` = base 10 (preprocess turns `log(` into `log10(`), `ln` natural, `log_b x` = `logb(x,b)`. MathLive's default shortcut `log` -> `\log_{#?}` is overridden in main.js (`entry.inlineShortcuts`).
- **Layouts by screen**: single keypad on phones and small windows; two blocks (main keypad + `#pad2`) when the window is >= 1000x640 and landscape (`--kw` = key column width 640-760px), and on tall portrait tablets (>= 700 wide, >= 900 high) where the blocks sit side by side under the screen. **Keys: left/right** chip (`cas-side`, `body[data-side]`) moves the key column in the wide layouts. Panels default to Copy only on a fresh browser (topics/symbols moved into the second block); an existing browser keeps its saved panel choice. Not yet checked on a real iPad (landscape or portrait).
- **Output window (screen)**: history runs **top to bottom** again (entry line directly under the last row, `#history` has bottom padding so it is not glued to the screen edge; render scrolls to the bottom). Each row is a card: coloured left edge (blue = result, purple = wizard step, red = error), natural-notation input above, large result below. Wizard steps sent to the history have `kind:'step'` and show their title as a label.
- **The key area never scrolls**: in the wide, two-block and iPad-portrait layouts `#keys` is `overflow:hidden` and `fitKeys()` (main.js) shrinks key heights through the CSS variable `--kscale` (down to 0.45) until the blocks fit; below that it adds `#keys.squeezed`, which hides the panel rows. It adds up the children's heights because the keys are pushed to the bottom (`justify-content:flex-end`), so overflow goes upwards and `scrollHeight` cannot see it. Runs on load, resize, orientation change, profile/key-layout change and panel toggles.
- **iPad keyboards** (`src/touch.js`): the calculator has its own keypad, so plain boxes get `inputmode=none` and, when the primary pointer is touch (`(pointer: coarse)`), `readonly` (the keypad still writes into them via `.value`; no caret is shown); MathLive boxes get explicit no-keyboard flags on their hidden typing element (`.ML__keyboard-sink`) and MathLive's own math keyboard is hidden again whenever it appears (`installKeyboardGuard`). **Reported 2026-11-30: a keyboard with math symbols showed on the iPad before this change; not yet re-tested on the iPad.** A Magic Keyboard cannot type into the read-only boxes (the entry line still accepts it).
- Giac helper functions (`implicitd`, `ranks`) are defined in `PRELUDE` in engine.js and reloaded after restart / clear variables.

## Decisions
- Engine: **Giac** (replaced Nerdamer). **GPL-3** → fine for personal use; if the app is ever published/sold the whole app must be GPL-3 with source.
- Natural input: **MathLive** (MIT). Own converter instead of Compute Engine.
- Calc input is 2D; **Graph function rows are still plain text** (keypad inserts text there).
- Multi-letter identifiers are one name (`ab` ≠ a·b), like TI-Nspire. Integrals need a `dx` at the end of the integrand.
- Giac `log` = natural log; `\log` in the editor maps to `log10`.

## Gotchas learned
- After editing CSS the browser may keep an old copy: `touch src/style.css` and hard-refresh (Ctrl+Shift+R). A stray CSS selector once made the history rules light-theme-only; check that comments are not swallowing the next selector.
- Shell: bash heredocs containing quotes/backticks failed here; write files with the editor tool or a script file in the scratchpad instead.
- Giac has no `mod(a,b)` (use `irem`), `fmin` (use `fMin`), and `tangent()` returned nothing — left out of menus.
- Giac errors start with `GIAC_ERROR:`; some errors call `alert()` (shimmed in the worker).
- Re-evaluating a factored result in `latex()` re-multiplies it → wrap in `quote()` (already done).
- To exit an exponent in MathLive use `insert('^{2}', {selectionMode:'after'})`; `moveToNextChar` skips too far.
- Typing on a **physical keyboard** differs from the keypad: MathLive turns `:=` into `\coloneq` and `[` into `\left\lbrack`; latex.js now maps both (`coloneq` -> `:=`, `lbrack/rbrack` -> brackets). Test real typing (browser tool `type`/`key`), not only `executeCommand(['typedText'])`.
- Giac prints numbers as `exact=decimal` also through `latex()`; `texOf` strips the tail.
- Matrix wizards render with KaTeX (`bmatrix`, `vmatrix`, `array{ccc|cc}`, `\textcolor`); colours are hex so they work in both themes.
- Tooling quirk in this environment: literal backslashes written to files can get halved. Code uses `String.fromCharCode(92)` (`BS`) and `@` placeholders in tests instead of writing backslashes.

## Handover (state at the end of 2026-11-30)
**What exists.** Supbar954 (was MyInspire): Vite + vanilla JS CAS calculator (Giac WASM, MathLive, KaTeX, own canvases) for STPM 954 Mathematics (T) teaching, target devices desktop and iPad Pro 13 (PWA first, Electron later). One mode: step-by-step wizards only (the Nspire-style MyInspire mode was removed 2026-12-01). Repo: https://github.com/supbar-dev/Supbar954 (private, `main`; GPL-3 because of Giac, not deployed on purpose).

**Wizards: all 18 syllabus topics done** (196 test cases incl. the general solve wizard `wiz/solveeq.js`: linear/quadratic/polynomial/rational/radical/modulus/exp/log/trig with check and graph; the `solve` key and menu 1 open it; trig uses a numeric scan over an interval, exact values shown as degrees or multiples of π). Registry: `src/stepwizards.js` (`STEP_WIZARDS`, `MODULES` list at the bottom, each module exports `SPECS` + `TESTS`); modules in `src/wiz/`: `common.js` (helpers, `mat()`, `vec3()`), `topic1b` (inequalities, modulus, exp/log), `topic3b` (matrix inverse/arithmetic/solve/Cramer), `topic4` (complex), `topic5` (conics, parametric, polar, implicit tangent), `topic6b` (vector products, distances, line/line, line/plane, plane/plane + 3D), `topic78` (limits, continuity, derivative rules, implicit, first principles, tangent/normal, stationary points), `topic910` (integration, area, volume, differential equations), `topic12` (Newton, bisection, fixed point, trapezium/Simpson), `topic1318` (probability, binomial, Poisson, discrete table, normal, pdf, confidence intervals, hypothesis tests, regression/Spearman), `statlib.js` (distribution maths). Add a wizard = write a spec, register it in a module, add `W(label,id)` in `menutree.js`, add a test, optionally map a key set in `KEYSETS` (main.js) and hook a key in `stpmKeyWizard`.

**Wizard UI.** `stepwiz.js` draws entry form then step viewer (Back/Next/Show all/Restart/Edit/Send to history). Natural-input boxes (MathLive); matrices and 3D vectors are grids of boxes (field type `matrix`, value = Giac text `[[..],[..]]`; empty optional matrix -> ''; blank optional points -> origin in vecplane/vecdist). At width >= 760 px a short wizard keypad replaces the keys (`buildWizKeys` in keys.js, sets num/calc/vec/mat/cx in `WIZ_EXTRA`, keyboard-style arrows above the digits, Start key sends `SW:start`, steps stage Back/Next/... via `SW:*`); "Full keypad" chip returns to the normal keys. Landscape: entry form docked in `#wizdock` above the keys, steps fill the screen area, dock lists the steps. Portrait tablet: form stays in the floating `#rowops` dialog, only the keypad changes. Phones (< 760 px): legacy floating dialog + full keypad (not developed further on purpose: desktop + iPad first). CSS hooks: `body.wiz-open`, `wiz-keys`, `wiz-dock`, `wiz-full`. Class-panel A-/A+ also scales the step viewer (projector use).

**Tests.** Open on the dev server (`npm run dev`, http://localhost:5173/): `/wizards.html` (about 345 cases, ~4 min, `?only=<id prefix>`; also KaTeX-renders every block), `/tests.html` (116 engine checks, ~30 s). All pass. Portrait/any-viewport trick: put the app in an iframe of fixed size on a scratch HTML page (the browser tool cannot rotate the window).

**Not verified / open.** Nothing has been tried on a real iPad (touch, key sizes, up/down moving between matrix rows and vector boxes, projector legibility). Exponential equations that need a substitution (4^x - 3·2^x + 2 = 0) are solved by the CAS without showing the substitution (the Exponentials and logarithms wizard does). Systems of equations are not in the solve wizard. Other keys (factor, expand, simplify) have no wizard. Two-sample and chi-square tests are not in the syllabus wizards (probably not on the 954 syllabus, unchecked). Normal-curve graph for very small sigma not checked. `text()` in common.js breaks KaTeX on `%` and subscript characters (write words instead). Giac has no `together`/`comatrix` (use `normal`, `det*inv`).

**Likely next steps.** (1) Real-iPad pass and fixes. (2) Show the substitution step for exponential equations in the solve wizard; systems of equations. (3) Graph menus per syllabus (transformations, conics, parametric, polar, area/volume visuals). (4) Phone strip-down later. (5) Deploy (HTTPS needed for PWA install) only when the user says go.

## Older notes (kept for reference)
0. Menu work still to do: Graph menus per syllabus (transformations f(x)+c, f(|x|), conics, parametric, polar, area/volume visuals), Newton/trapezium iteration tables (currently Giac `newton`/`trapezoid`/`simpson` return values only), Lists & Spreadsheet / Data & Statistics apps, a per-profile screen look, Documents (pages/problems), Electron wrapper. 
1. Graph: table of values, window settings screen, natural input in the function rows, maybe f(x) tangent/derivative overlay.
2. Variable guard: `x:=3` makes later symbolic work return numbers; warn or auto-clear.
3. History polish: swipe to delete, copy result as LaTeX, scroll-to-edit.
4. More TI-style features: solve with assumptions (`x>0`), exact/approx toggle per line, statistics + regression page, spreadsheet, unit conversion.
5. Test on a real phone: native keyboard suppression (`inputmode="none"`), touch targets, landscape layout.
6. Deploy (GitHub Pages / Netlify) once the user says go; keep GPL-3 in mind.
7. Optional: code-split MathLive/Giac loading to cut first-load time; add an app icon PNG for iOS.


## Integration advisor and rational integrals (2026-12-01)
- `integadvice` (topic910.js, menu: topic 9 > Which technique?; also the integral key) tests an integrand for standard integrals (after expanding / a trig identity via `tlin`), substitution (tries the inside functions, `trySub`), by parts (LIATE, refuses a u whose dv has no closed form: `NONELEM`) and rational functions, recommends one and offers buttons that open the wizard with its fields filled (`hooks.openWizard(id, preset)`, `createStepWiz.open(spec, preset)`).
- Rational integrands (standard integrals wizard, and the integral in u of the substitution wizard) reuse the partial-fractions wizard through `hooks.partial` (set in stepwizards.js), relabelled from x to u, then integrate each fraction. `termWork` is the shared term-by-term helper (standard integrals, definite integral, by parts).
- Entry forms: bigger labels, 'e.g.' placeholders; keypad e^x and log_b keys insert 2D forms (mathinput.js STRUCT); adjacent typed letters are a product (latex.js `identifier`).

## Teacher layout (2026-12-01)
- Third key layout `teacher` (default; chip cycles Teacher > Standard > HP Prime): `src/teacherkeys.js` builds the key panel (#tpad: variables, maths-as-maths keys, numpad, functions; no 2nd/alpha), the topic bar (#tbar: term tabs, 6 topic buttons, wizard tiles from the STPM menu tree) and the class actions (#tactions: Undo, Clear, A-, A+, Copy, Present). CSS under "Teacher layout" in style.css (`body.kb-teacher`; key column `--kw` 27vw, 300-380px). While a wizard is open the usual wizard keypad (#wizpad) replaces the key panel.
- Present mode (`stepwiz.js`: `present()`, `drawPresent()`): wizard steps only; hides header and keys, shows the steps cumulatively with the current one highlighted; Space / arrows / PageDown / tap = next, arrows left / PageUp = back, Esc = exit; "Try first" blurs the working of the current step until tapped. Entry points: the Present key of the step keypad and the Present button of the teacher layout. (The approved mock-up page was deleted in the 2026-12-01 audit.)
- Not verified on a real iPad: touch behaviour, portrait, key sizes at projector distance.

- **Only the Teacher layout remains (2026-12-01)**: the Standard and HP Prime layouts, their second key block, the panel rows (keys2.js, panels.js), the layout chip and `cas-keys` were removed. keys.js now only holds the wizard keypads.

## Board view for step-by-step pages (2026-12-01)
- Specs with `board: true` (integbasic, integsub, integparts, defint) show their steps stacked on one page ("board"): all steps so far, the current one outlined, a connector line between steps (`step.link`, set by `withLinks` in topic910.js from the LINKS table), the goal pinned at the top (`steps[0].goal` or its first block). `Board <-> one step` key / button (`SW:board`, stored as `cas-board`). The one-step view shows the previous step's result faded above (`.adjfrom`) with the connector. Present mode uses the same cards.
- Colour means the same thing on every step: by parts u blue, dv orange, du purple, v teal; substitution u blue, du purple (`paintU`, `colorUDU`; the part of the integrand that becomes u is blue in the first lines).
- To extend the board to another wizard: add `board: true` to its spec and wrap its build with a links table (see `withLinks`); colours are per wizard.
- (2026-12-01, later) The board view is now the default for **every** wizard (`board: false` in a spec keeps the one-step view; only the integration advisor does). Connectors: `src/wiz/links.js` (LINKS, `withLinks`, applied in stepwiz.js `start()`), else the first sentence of the step's note (`connectorOf` in stepwiz.js). The pinned Goal bar shows when step 1 is titled 'The ...' (or has `goal`). Colour coding is so far only in the by-parts and substitution wizards.
- Colour coding for non-integration wizards (2026-12-01): `src/wiz/paint.js` — PAINT[wizard id] = { LaTeX symbol: [colour, meaning] }; `paintSteps` (applied in stepwiz.js `start()` and in test/wizards.browser.js) colours the symbol everywhere in the formulas (not inside 	ext / 	extcolor), the value of a given `a = 3` on step 1, and builds the Colour key shown under the goal bar. Done: quadratic (a b c D; its substituted numbers are coloured in the wizard itself), partial (A B C), ap, gp, twoterms, binomialint, composite, normal, binomial, poisson, cxdemoivre, polarconv. Substituted numbers in other wizards are not coloured (a number has no label); to extend, add an entry to PAINT, and for numbers colour them in the wizard code like quadratic does.

## Hosting plan (decided 2026-12-01, to be done AFTER the app is polished - do not start before the user says so)
**One address only (user, 2026-12-05):** the preview channel was deleted; publish straight to https://supbar954.web.app, after testing on the laptop and only after a yes. The preview lines below are history.

**Published 2026-12-05:** preview of 0.65.0 at https://supbar954--test-ruxuh4cf.web.app (channel `test`, expires 2027-01-04), project `supbar954`, checked online with a quadratic. Later the same day the user asked for the real release: 0.65.0 is live at https://supbar954.web.app (`firebase deploy --only hosting`; publish only after a yes). 0.65.1 (iPad home screen icon, PNGs in public/ drawn from icon.svg) is released and built into dist; publish and push after a yes. Update the preview: `npm run build` then `firebase hosting:channel:deploy test --expires 30d`; publish only after a yes. Source not yet pushed.

**Changed 2026-12-05:** web release now, for testing, WITHOUT login (login dropped for the time being); full version around January 2027. `firebase.json` is ready (public `dist`, noindex, cache headers); `npm run build` then publish. The user creates the Firebase project (Spark) and runs `firebase login`; publish only after they say yes (preview channel first). The login and role bullets below are on hold. Checked: the built app loads and runs a wizard with the server off; first visit about 6 MB (Spark allows about 360 MB a day).
- Licence GPL-3.0-or-later (done: LICENSE, README). Repo is still private; make it public only when the user says.
- Login compulsory: Google sign-in (Gmail) + email-link sign-in (any valid email, no passwords). No Apple for now (needs a paid developer account; can be added later). Session remembered so the app works offline after the first sign-in; no login when running locally without Firebase config.
- Role: an optional one-tap "teacher / student / just looking" with Skip, stored only as a Firebase Analytics user property. No Firestore user records, no admin page: use the Firebase console (Auth user count, Analytics DAU and events).
- Feedback / bug reports: a Feedback button opening a Google Form prefilled with app version, device and the open wizard (answers go to the user's own Google Sheet).
- Firebase: a NEW project (e.g. supbar954) on the free Spark plan in the user's existing account; Firebase CLI is installed (`firebase login` must be run by the user). Hosting on Firebase Hosting (HTTPS, which also enables install/offline on iPad). Add a short privacy notice; collect only sign-in name/email, the role property and usage events; no maths content.

## Versions and the changelog (from 2026-12-01, version 0.50.0)
- The version lives in `package.json` (`version`); vite.config.js injects it as `__APP_VERSION__`; `src/changelog.js` shows it in the top bar chip (tap = changelog dialog, parsed from `CHANGELOG.md`, which is bundled so it also works offline).
- Scheme: below 1.0 a new feature raises MINOR (0.50.0 -> 0.51.0), a fix raises PATCH (0.50.1). 1.0.0 = first hosted release for users.
- To release: add the changes under `## [Unreleased]` in CHANGELOG.md while working; when releasing rename it to `## [x.y.z] - date`, add a fresh empty Unreleased block, bump `package.json`, commit, `git tag -a vX.Y.Z -m "..."` and `git push --tags`.

## Casio-style theme (2026-12-01)
- Last block of src/style.css ("Casio-style theme"): tokens for both themes (`--bezel`, `--k-black`, `--k-white`, `--c-shift` blue, `--c-alpha` red, `--c-term0..2`) override the older variables; key classes `blk` (black: digits, arithmetic, delete, enter), `var` (red letters), `cst` (pi e i), `fn`, `op` (white). Light = the real calculator's colours (from a photo of the fx-CG100: off-white body, black number keys, blue SHIFT, red ALPHA, black bezel); dark = same roles on charcoal. No Casio names or logos are used.

## Handover: the Term 2 polish session (2026-12-01, later; 345 test cases, all pass)
**Direction set by the user.** The app is a *teaching* tool (projector, iPad), not an exam aid (STPM 954/2: scientific calculator only). Aim: teach the concept and the connection between steps, using exam questions as examples; not coverage of every question type. Applied problems (related rates, optimisation, Newton's cooling with symbols) are deliberately postponed; add a simple one only if it teaches one idea. Pitch each wizard like this: why the step follows (a `link` sentence), colours that mean the same thing everywhere, the formula derived from something students know (product rule, tangent line, strips), a check at the end.

**Exam material.** `C:\Users\User\Dropbox\Maths T Trial Papers\Sem 2 New Syllabus` (specimen + ~14 trial papers, questions and answers). Text extraction loses the maths, so render pages: `pip install pymupdf`, then `pymupdf.open(f)[i].get_pixmap(matrix=pymupdf.Matrix(1.4,1.4)).save(png)` and read the PNG (pdftotext exists in /ucrt64/bin but only gives the layout). Paper shape: Q1 limits/continuity, Q2 implicit differentiation or curve sketching, Q3 applied rates, Q4 integration, Q5 area/volume, Q6 differential equations, Q7 Maclaurin, Q8 numerical. The specimen questions are all runnable now except the applied ones.

**New or rewritten wizards (all Term 2).** Differential equations (new `wiz/de.js`: `desep`, `delin`, `desub`; menu topic 10; second order removed, not in the syllabus): separable with log removal and condition, linear with the integrating factor I(x) derived via the product rule (f(x), g(x) as the textbook names), substitution (y = vx etc.; reuses the other two, then puts y back and uses the condition at the end). `integtrig.js` (powers of sin/cos: identity, spare factor, substitution; advisor recommends it). `autoseries.js` (typed f(x), standard series with substitution, product/quotient, log laws, valid range, value/integral/limit "hence"; the old menu-driven `stdseries` is still registered). `implicitstat.js` (second relation and stationary points of F(x,y)=0; `implicit` has a `second` option; `implicittn` = tangent and normal of F(x,y)=0 via implicit differentiation; `ctangent` stays under conics in Term 1). `firstp.js` (first principles per kind: polynomial, fraction, sqrt via conjugate, sin/cos). In `topic78.js`: shared `tnLines` (tangent/normal 4-line working) for y=f(x), implicit and parametric; limit with a modulus (each side), standard trig limits with the angle matched (`trigLimit`), continuity in 2-3 pieces with the limit wizard's technique steps embedded. In `topic910.js`: `quadFraction` (complete the square, ln + tan^-1; used by integbasic, defint, integsub via `rationalIntegral`, advisor says so), `area` (strips, upper-lower, crossings, then `defInt` working), `volume` (slices, discs/washers, either axis, region between curves; limits from `solve` with a check), by parts starts from the product rule. In `topic12.js`: Newton (IVT, tangent derivation, first step), bisection, fixed point, trapezium/Simpson (both, why each works). Maclaurin shows where a_k = f^(k)(0)/k! comes from; binomial series has a check.
**Example button.** A spec may give `examples: [ {...}, ... ]`; each tap fills the next one and clears optional boxes (stepwiz.js `example()`, `asciiFix`). Almost every Term 2 wizard has a list now.

**Gotchas learned this session (new).**
- MathLive's ascii-math reader mis-reads `ln(x)/x` (as ln of x/x), `1/sqrt(x)`, `1/abs(x)`, `log10(x)`. `asciiFix` in stepwiz.js wraps a function call before/after `/` in brackets and writes `log_10(`. A scripted audit (set every example/test input into a math-field, convert back with `latexToGiac`, compare numerically) found 470 inputs fine afterwards; rerun it after adding examples (the script is in the conversation history, not in the repo).
- Giac `latex()` writes sin(x)^2 as `\sin\^{2}x`; `texOf` (rowopsym.js) now turns `\^` into `^`.
- Giac `integrate(f,x,a,b)` can return nonsense (e.g. -infinity for 4-4/(4-x^2)): use F(b)-F(a) with the indefinite integral (done in volume).
- `inRadians` is re-entrant now (wizards that call wizards no longer drop back to degrees).
- `realRoots` (topic1b) solves for x only and can report false roots when the function has a sqrt: solve with Giac and keep roots where the two sides really agree (area, volume).
- Operator-precedence trap in generated Giac strings: always parenthesise numerator and denominator (`(${a})/(${b})`); a missing bracket gave a wrong dy/dx in implicit differentiation (fixed, plus a check against -Fx/Fy).
- Test harness `/wizards.html` only checks that every wizard builds and that KaTeX renders every block; "check failed" lines inside steps are not counted, so search the page text for "check failed|did not agree" after a run. KaTeX does not allow `^`, `∫` or `·` inside `\text{}`; keep `text()` plain words and keep each block short (long lines scroll sideways).
- Browser testing quirks: HMR closes an open wizard on every edit; reopen via `(await import('/src/wiz/hooks.js')).hooks.openWizard(id, preset)`, then click the form's Start by coordinates (a scripted `.click()` does not start it); the viewport height flips between 734 and 790; tool output that looks like a URL query is blocked ("[BLOCKED: Cookie/query string data]"), so print counts and short ids instead.
- Writing code through Python with raw strings (`r'''...'''`, `${BS}` placeholders) works reliably for large edits; the Edit tool is fine for small ones.

**Not verified / open.** Nothing has been tried on a real iPad. The plain differentiation wizard's wording was not revisited after all the changes; the old `stdseries` wizard is not polished. Not built (on purpose): applied rates/optimisation, DE modelling with symbols (Newton's cooling), asymptotes and curve sketching of rational functions, volume about the y-axis for curves given as y = f(x) (the user gives x = F(y)), hence-parts that need a trig identity (Kelantan Q7b). Possible next steps: the same concept-first pass on Term 1 and Term 3 wizards; a regression set built from the specimen/trial mark schemes; the real-iPad pass; then hosting (unchanged plan above).
**Release state.** All of this is under `## [Unreleased]` in CHANGELOG.md (version still 0.50.0); nothing deployed; repo still private.

## Audit (2026-12-01)
- Deleted `src/menus.js` and `public/mockup-teacher.html` plus unused helpers. `stepwizards.js` and `explore3d.js` are now loaded with `import()` on first use in main.js (`openStepWiz`, `openExplorer`), so keep them out of static imports in main.js. The Architecture table above still lists removed files (keys2.js, panels.js) and is out of date.
- `/audit.html` (test/audit.browser.js, dev only, ~1 min): builds every wizard test case and Example-button input in Deg and in Rad (any difference = an angle-mode leak), the same inputs with exp(u) written as e^(u) (the keypad form), and scans for failed checks, NaN/undefined/Infinity, huge rationals and long decimals. Known noise: examples are fed raw, so `maclaurin e^x sin x`, `stdseries {u1}` and `polarconv {a}` (no mode) report errors that do not happen in the app. `E()` in wiz/common.js now rewrites e^u to exp(u); wrap any wizard that evaluates trig in `inRadians`.

## Term 3 concept pass (2026-12-01)
- New `src/wiz/topic1318b.js` (normapprox, normfind, cisize, unbiased, bintest), registered in `MODULES`; menu entries under topics 15, 16, 17. Sem 3 papers: Dropbox/Maths T Trial Papers/Sem 3 New Syllabus (specimen `STPM 2026-3.pdf`: discrete table with unknown p, q; Poisson over several months; piecewise pdf and CDF; normal with unknown mu; normal approximation; unbiased variance; sample size; CI level; one- and two-tail tests; binomial critical region, Type I/II). Colour code in that file: green answer, orange continuity correction / quantity changed.
- Still to do in Term 3: discrete table with two unknowns and E(aX+b), Var(aX+b); Poisson with a time scale (lambda per month -> lambda t) and 'between'; binomial 'between'; piecewise pdf with F(x); concept pass (links, colours, derivations) on the older wizards permcomb, prob2, bayes, binomial, poisson, ci, regression. The normal-approximation rules (np > 5, nq > 5; Poisson mean > 10) are the usual guidelines: check them against the syllabus text.

## Lessons: tried and dropped (2026-12-01)
- An interactive-lessons layer on top of the wizards (lesson text, worked examples opening the wizard, CAS-checked exercises) was piloted with integration by parts, then dropped by the user: it did not add enough over the wizards and existing textbooks. Do not propose it again unless asked. The code is in git history (commit e4e7026, reverted).

## Term 1 concept pass (2026-12-01, new syllabus only)
- Source: new-syllabus Sem 1 trial papers (Muar, Seremban) in Dropbox/Maths T Trial Papers/Sem 1 New Syllabus/2026. New module `src/wiz/topic1c.js`: `inverse` (overrides the old one: domain, one-to-one, range, f-inverse domain/range, axis points, mirror graph), `induction` (sums and divisibility), `remunknown`, `vecratio`. `parametric` (topic5.js) now: table of points, sketch with direction arrows, squaring step for a sqrt relation, then the conic wizard's identify/standard form/properties steps. `conicCoeffs` clears denominators first.
- Gotchas: `norm()` re-expands factored results, so use `factorG` (raw `factor`) to show a factorisation; Giac prints big integers as `n=n`, so split on `=` and use BigInt for exact divisibility tests; plot2d `curves[].dash` must be an array (a boolean aborts the whole draw).
- Not done in Term 1 (exam items seen but left): vector figure questions where the student builds position vectors from a picture (only the section formula and perpendicular condition are automated), three planes with a common line, matrices (adjoint, inverse and solve exist), and a concept pass on the older wizards quadratic, ineq, modulus, explog, composite, ap, gp, sigma, matops, cx*.
