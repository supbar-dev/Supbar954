# Supbar954 — testing guide (iPad + desktop)

## 1. Start the app
**Desktop (Windows):** double-click `start.bat` (or run `npm run dev` in this folder). It serves http://localhost:5173/ and opens it in your browser.

**iPad (same Wi-Fi as the PC):** with the dev server running, open Safari and go to `http://<PC address>:5173/`. This PC's address was `192.168.1.12` on 2026-11-30 (check with `ipconfig`, the "IPv4 Address" line). A firewall rule allowing Node.js inbound on this Wi-Fi network (profile "Public") already exists and the server answered on the LAN address when checked. If the page still does not load on the iPad, check that both are on the same Wi-Fi (not a guest network or the 2.4/5 GHz split with client isolation) and that the IP address has not changed.
- Plain HTTP works for testing but **cannot be installed or used offline**. "Add to Home Screen" and offline need HTTPS hosting (not set up on purpose, see NOTES.md).
- Best test setups: iPad Pro 13 **landscape** (docked form), then **portrait** (form in the big area).
- First load takes a few seconds: the CAS engine (about 14 MB) is downloaded once per session.

## 2. Open a wizard
Supbar954 has one mode (the old MyInspire mode was removed on 2026-12-01). Tap one of the topic buttons beside the keypad (1 Func … 18 Reg), then a wizard. The two symbol rows above the keypad hold the operations, variables and constants; A− / A+ make the working text bigger or smaller.

## 3. What to look at in every wizard
1. The form opens above the keys (landscape) or in the big area (portrait) and the keypad shows only the keys that wizard needs.
2. Tap **Example**, then **Start**. The steps open in the large area; the keypad turns into Back / Next / Show all / Restart / Edit values / To history / Close.
3. In the step list (landscape) tap a step to jump.
4. **To history** puts the working into the calculator history.
5. Nothing should need the iPad's own keyboard: the keypad is the only way to type (tell me if the iPad keyboard appears).
6. **Class panel > A− / A+** makes the steps bigger (projector).

## 4. Quick checks by topic (all start from Topics)
| Topic | Wizard to try | What to check |
|---|---|---|
| 1 | Solve any equation (`2 sin x = 1`, `sqrt(x+3) = x-3`, `x/(x-1) = 2/(x+1)`) | steps, check column, graph; trig interval/degrees |
| 1 | Inequality `(x+1)/(x-2) >= 3` | interval answer |
| 1 | Remainder theorem `2x^3 - x + 4` by `2x + 1` | long division step |
| 3 | Matrix arithmetic | grid inputs, − row/+ row, ▲▼ between rows and matrices |
| 3 | Cramer / solve with inverse | 3×3 grid + column b |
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
With the dev server running open: `/wizards.html` (196 wizard cases, about 3.5 minutes, should end with "196 ok, 0 failed"), `/tests.html` (116 engine checks).
