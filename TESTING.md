# Supbar954 — testing guide (iPad + desktop)

## 1. Start the app
**Desktop (Windows):** double-click `start.bat` (or run `npm run dev` in this folder). It serves http://localhost:5173/ and opens it in your browser.

**iPad (same Wi-Fi as the PC):** with the dev server running, open Safari and go to `http://<PC address>:5173/`. This PC's address was `192.168.1.12` on 2026-11-30 (check with `ipconfig`, the "IPv4 Address" line). A firewall rule allowing Node.js inbound on this Wi-Fi network (profile "Public") already exists and the server answered on the LAN address when checked. If the page still does not load on the iPad, check that both are on the same Wi-Fi (not a guest network or the 2.4/5 GHz split with client isolation) and that the IP address has not changed.
- Plain HTTP works for testing but **cannot be installed or used offline**. "Add to Home Screen" and offline need HTTPS hosting (not set up on purpose, see NOTES.md).
- Best test setups: iPad Pro 13 **landscape** (docked form), then **portrait** (form in the big area).
- First load takes a few seconds: the CAS engine (about 14 MB) is downloaded once per session.

## 2. Open a wizard
Supbar954 has one mode (the old MyInspire mode was removed on 2026-12-01). The app opens on **Topics**: tap a term, a chapter, then a wizard or the formula page. **Calculator** (top) opens the keypad and output screen; its A− / A+ make the text bigger or smaller.

## 3. What to look at in every wizard
1. The form opens above the keys (landscape) or in the big area (portrait) and the keypad shows only the keys that wizard needs.
2. Tap **Example**, then **Start**. The steps open in the large area; the keypad turns into Back / Next / Show all / Restart / Edit values / Close.
3. In the step list (landscape) tap a step to jump.
5. Nothing should need the iPad's own keyboard: the keypad is the only way to type (tell me if the iPad keyboard appears).
6. **Class panel > A− / A+** makes the steps bigger (projector).

## 4. Quick checks by topic (all start from Topics)
| Topic | Wizard to try | What to check |
|---|---|---|
| 1 | Equations by type (`sin x = cos x`, `6x^2 = x+2`, `3^(x+1) = 7`, `sqrt(x+3) = x-3`) | steps as taught in school; 4 s.f. beside exact answers; trig interval in degrees or radians |
| 2 | Sequences: explicit, recursive, induction | terms by substitution, limit, constants then proof; keys n, u, a, b, c |
| 1 | Inequality `(x+1)/(x-2) >= 3` | interval answer |
| 1 | Remainder theorem `2x^3 - x + 4` by `2x + 1` | long division step |
| 3 | Matrix arithmetic | A and B side by side, − row/+ row, ▲▼ between rows and matrices |
| 3 | Determinant, Inverse by the adjoint | 3 × 3 / 2 × 2 buttons, step list |
| 3 | Solve with the inverse | 3×3 grid + column b |
| 3 | Row operations | Next step, Auto, Undo, typing a multiplier, back substitution |
| 4 | De Moivre | Argand diagram |
| 5 | Conics | graph |
| 6 | Position of two lines | vector boxes (x y z), 3D graph: drag to rotate, pinch/scroll to zoom |
| 7–8 | Limit, Differentiation (rules), Stationary points | rule names, graph |
| 9–10 | Substitution, By parts, Area between curves, Separable DE | shaded graph |
| 12 | Newton-Raphson | table + graph |
| 13–18 | Binomial, Normal, Hypothesis test, Regression | distribution graph, shaded areas, critical region |

## 5. Please note and send me
- Anything that looks cut off, overlaps, or needs scrolling it should not.
- Keys that are missing for a wizard (tell me the wizard and the key).
- Wrong or confusing wording in the steps (the syllabus wording matters).
- Anything slow, or an error message in red.
- Screenshots help a lot.

## 6. Automated checks (desktop, optional)
With the dev server running open: `/wizards.html` (456 wizard cases on 2026-12-04, should end with "0 failed"), `/tests.html` (engine checks, should end with "ALL PASSED").

The same checks also run without opening a browser:
- `npm test`: the exam calculator tests (Node, a few seconds).
- `npm run test:browser`: starts its own dev server and runs `/tests.html` and `/wizards.html` in headless Chromium, then prints the result (`npm run test:browser -- wizards` runs one page only). Needs Playwright once: `npm install --no-save playwright` and `npx playwright install chromium`.

## 7. On GitHub (every push)
`.github/workflows/tests.yml` runs these on GitHub after every push, as three groups at the same time (exam calculator, engine, wizards). The result is the tick (passed) or cross (failed) next to the latest commit on the repository page, and the details are on the **Actions** tab; this works from the iPad too. The examples run (`test/examples.browser.js`) and `/audit.html` are not part of it: they are longer runs with known noise, still done by hand.
