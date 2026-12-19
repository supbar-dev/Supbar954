# Changelog

All notable changes to Supbar954. The newest version is first. The version number is `version` in `package.json`; the app shows it
in the top bar (tap it to read this list).

Versions are `MAJOR.MINOR.PATCH`. While the app is below 1.0 a new feature raises MINOR and a fix raises PATCH. 1.0.0 will be the
first release that is hosted for users (login, feedback link, privacy notice).

## [Unreleased]

### Added
- Lesson pages: a textbook-style page for Chapter 7 (Term 2, Limits and Continuity), opened from the chapter menu. Each section explains the idea, then gives examples from easy to hard with the working hidden until Show solution (or Show all solutions), common slips and practice questions with hidden answers. Prints or saves as PDF. Chapter 7 is complete in nine sections: what a limit means, reading limits from a graph, limit laws and substitution, 0/0 (factorising and the conjugate), one-sided limits and the modulus, limits at infinity, standard trigonometric limits, continuity at a point, and continuity in pieces with unknown constants.

## [0.77.0] - 2026-12-10

### Added
- Exam calc (new tab): a scientific calculator that works like the one allowed in examinations, for showing how to use it in class. SHIFT and ALPHA, fractions and roots written as on paper, exact answers with S⇔D, memories and replay, ∫, d/dx, Σ, CALC and SOLVE, and the Table, Complex, Matrix, Vector (up to 3 × 3), Statistics, Distribution, Equation, Inequality and Ratio modes. An enlarged copy of the screen and a strip of every key pressed sit beside it. It is still being compared with the real calculator.

### Changed
- The earlier Calculator tab is hidden.

### Fixed
- De Moivre roots: k is now always 0, 1, …, n − 1 (it was chosen around 0, with negative values, for −π < θ ≤ π). In that range an argument greater than π has 2π subtracted in an extra line.

## [0.76.1] - 2026-12-06

### Changed
- Series product grid (multiplying two series): smaller cells, less empty space, so the whole grid and the collected terms fit on screen more easily.

## [0.76.0] - 2026-12-06

### Added
- Limit: a function in two pieces (optional second rule for x > a), with two examples: one where the limit exists and one where it does not.
- A breadcrumb above the title in every wizard (Term › Chapter › Wizard) so the student can see where they are.

### Changed
- The green "Finished" mark at the end of the working is now a button that closes the wizard and goes back to the start.

## [0.75.16] - 2026-12-06

### Changed
- Chapter 1, inverse function: the working now starts with "Let f⁻¹(x) = y, so f(y) = x" (instead of "Swap x and y"), then makes y the subject as before.

### Added
- Chapter 12, trapezium and Simpson's rule: a new choice "Then give: the estimate in exact form". It writes each ordinate exactly (surds, logs), gives the estimate exactly, gives the exact value of the integral, and, if you name a quantity such as ln(3), "hence" deduces its approximation. Example: Simpson with 5 ordinates for the integral of 3^x from 0 to 2 gives 8(1 + √3)/3, the integral is 8/ln 3, so ln 3 ≈ 3(√3 − 1)/2 ≈ 1.0981.

### Added
- Chapter 8, rates of change, "My own relation": the question "Also the rate of the surface area?" now works there too. Type the second relation (for example A = π(6x − x²) beside V = πx²(9 − x)/3) and the wizard gives dA/dt from the same dx/dt.

## [0.75.15] - 2026-12-06

### Fixed
- Choosing a sample from the "Start from an example" list loaded nothing: the list reset itself before the sample was filled in. It now loads (found by picking from the list with the keyboard; this affected every form with a list).

### Changed
- Forms with a list of examples no longer have an Example button: the drop-down "Start from an example" shows each example by name, and choosing one fills the boxes. A form with a single example keeps its Example button.

### Added
- Chapter 9, volume of revolution: a region that lies on both sides of the axis (for example between y = 4 − x and y = −2x) no longer stops with "split the region into two parts". The wizard finds where |f| = |g|, takes the larger radius on each part, integrates each part and adds them.

## [0.75.14] - 2026-12-06

### Added
- Chapter 10, separable differential equations: a new optional question after the particular solution, "Then find x when y has a value" (for example the time for half of the population in a logistic equation: dy/dx = y(100 − y)/1000 with y(0) = 10 gives x = 10 ln 9 ≈ 21.97) or "y when x has a value".

### Fixed
- The question preview on the differential equation forms now shows the spaces in "y = 3 when x = 0".
- Chapter 9, volume of revolution: with "y-axis (curve given as x = f(y))" chosen, the examples above the boxes now show √y and y² instead of √x and x².

## [0.75.13] - 2026-12-06

### Restored
- Chapter 9, definite integral: the "Limit of a sum" method is back. It is listed in the Semester 2 yearly plan (9.1 d), so removing it in 0.75.12 was a mistake.

### Removed (not in the STPM 954 yearly plans)
- Chapter 12: Bisection and Fixed-point iteration wizards (only Newton-Raphson is listed).
- Term 1: Distances in 3D (vecdist), Square root of a complex number, and the Term 1 copy of "Tangent and normal to a curve F(x, y) = 0" (the Chapter 8 one stays).
- Vector equation of a plane: the "point and two direction vectors" input and the vector form r = a + λb + μc (excluded by the plan). The Cartesian form r·n = d stays.
- Conic section: the eccentricity lines (excluded by the plan).
- Proof by induction: the divisibility option (sums of series only).
- Normal approximation: the Poisson option (Poisson approximations are excluded).
- Formulas page: "Line of x on y" and the normal approximation to a Poisson. Calculator: "Row-reduce augmented matrix".

## [0.75.12] - 2026-12-06

### Removed
- Chapter 9, definite integral: the "Limit of a sum" method (right-endpoint sums) is gone, because it is not in the STPM syllabus. The wizard now uses the antiderivative only.

## [0.75.11] - 2026-12-06

### Added
- Chapter 7, continuity of a function in pieces: a new choice "f discontinuous: which values of the constant?". After finding the value that makes f continuous it states that f is discontinuous for every other value (for example r ≠ 12), the way "if f is discontinuous at x = 6, find r" is worded.

## [0.75.10] - 2026-12-06

### Added
- Chapter 8: a new wizard "Related rates of three quantities  (two ships)". Three quantities x, y, z are linked by one relation (z² = x² + y², z = xy, 1/z = 1/x + 1/y, ...); two rates are given and one is wanted. It differentiates each side with respect to t, finds the third value at the instant from the relation, puts the values in and solves. Eleven examples.

## [0.75.9] - 2026-12-06

### Added
- Chapter 9: a new wizard "Find an unknown limit  (integral = given value)". One limit is a letter such as p. It integrates, puts in the limits, solves the equation for p and checks each answer, rejecting any where f(x) is undefined in the range (for example 2/x³ from 1 to p = 3/4 gives p = 2, and rejects p = −2). Eleven examples.

## [0.75.8] - 2026-12-06

### Added
- Chapter 12, trapezium and Simpson's rule: the comparison with the exact value now also gives the percentage error, |estimate − exact| / |exact| × 100, with the working.

## [0.75.7] - 2026-12-06

### Added
- Chapter 7, continuity of a function in pieces: a new choice "f′ continuous at each join (slopes equal)". The wizard shows the slope from the left and from the right and finds the constants from continuity and equal slopes together (for example x² + ax and 2x + b joined at x = 1 gives a = 0, b = −1), or says whether f′ is continuous.

## [0.75.6] - 2026-12-06

### Added
- Chapter 11: a new wizard "Series from a differential equation", for questions such as (1 + x)y' = y + eˣ with y(0) = 1. It finds y(0), y′(0), y″(0), … by putting x = 0 and differentiating the equation (the equation is not solved), writes the Maclaurin series of y and checks it against the equation. First, second and third order equations; eleven examples.

### Fixed
- Typing y″ or y‴ (double and triple prime) in an input box is now understood.

## [0.75.5] - 2026-12-06

### Added
- Series from the standard series: a function divided by a power of x, such as sin x / x, (1 - cos x) / x² or ln(1/(1 - sin x)) / x. The top is expanded one power further, then each term is divided by the power of x, and the result can be used for a value, an integral or a limit. Three examples.

## [0.75.4] - 2026-12-06

### Fixed
- Separable equations with an exponential in x (such as 2xy²√(y²−1)/eˣ²) no longer carry a stray factor e in f(x) and g(y); the numbers now go with f(x).
- A solution of the form k√(a − y) = … is left as a − (…)²/k², not expanded into powers of C.
- The check at the end of a differential-equation solution tries several values of the constant, so a solution that only exists on one branch is no longer reported as failed.

## [0.75.3] - 2026-12-06

### Added
- Chapter 8: a new wizard "Related rates of two lengths (ladder)". A ladder sliding down a wall (x² + y² = L²) or any relation of x and y: differentiate with respect to t, find the other length at the instant, put in the values and solve for the rate wanted, with a sentence for the conclusion. Ten examples.

## [0.75.2] - 2026-12-06

### Added
- Volume of revolution: a new choice "y-axis (curve given as y = f(x))". The curve is typed as in the question, the wizard solves it for x in a first step, and the limits are values of y. Four examples.

## [0.75.1] - 2026-12-06

### Added
- Newton-Raphson: an optional pair of boxes, g(x) and h(x), adds the first step "Sketch both sides on the same axes": the equation f(x) = 0 is written as g(x) = h(x), both curves are drawn and the meeting points are counted, as the exam asks ("show that the equation has exactly one root").

### Changed
- Exact values of definite integrals (and so areas and volumes) now put several logarithms into one: ln 2 + ln 3 - ln 4 + 2 is given as 2 + ln(3/2).

## [0.75.0] - 2026-12-06

### Changed
- Input pages of the wizards: the examples are chosen from a list at the top, each with a short description; boxes that do not apply to the choices made are hidden; related boxes sit side by side under headings; rarely used boxes are tucked under a "+" heading; a few short choices are buttons instead of a drop-down; the main wizards show "Your question" as it will be written while it is typed (continuity, rates, modelling, volume, area, differential equations, limits, Newton, trapezium and Simpson, definite integrals). The working is not changed.

### Fixed
- Volume about the y-axis stopped with an error when a boundary was a fraction such as x = 1/2.

## [0.74.0] - 2026-12-06

### Added
- Terms 1 and 3 show a "still work in progress" notice on the Topics screen. Their modules stay open.
- Term 2 has its own binomial series entry with its own ten examples.
- Multiplying two series is shown as a grid, with one colour for each power of x. Next uncovers one colour at a time with its sum; Back hides it again.

### Changed
- Matrix multiplication colour-codes the entries, with brighter colours in light mode and a shorter explanation.
- Two single letters multiplied are written together (pq, not p·q).
- A power of a logarithm is written with brackets, (ln x)², in the working and when an example fills the entry box.
- Examples 1, 2 and 6 of the series-from-standard-series wizard replaced.
- The linear differential equation working no longer shows the separate I(x)·f(x) and I(x)·g(x) lines.

### Fixed
- A series integral could show "Calculator value: undefined" after some probability density work.
- In light mode all working colours now have the same weight.

## [0.73.0] - 2026-12-05

### Added
- Term 2 practice for limits at negative infinity, restricted curve sketches, definite integrals from sums, Maclaurin quotient limits, Newton-Raphson failures, and trapezium refinement.
- Term 3 practice for inclusive count ranges, Poisson rate scaling, unknown discrete probabilities, piecewise densities and CDFs, sampling distributions, significance thresholds, and regression transformations.

### Changed
- Chapter 11 now teaches Maclaurin expansions about zero. Colour-coded collection tables show the source factors, simplified products, and column totals.
- Parametric differentiation, bisection, fixed-point iteration, and exact binomial tests are marked as enrichment.
- Spearman correlation with ties uses the Pearson correlation of the average ranks.

## [0.72.0] - 2026-12-05

### Changed
- Folded side working now sits on the arrow line between the two main lines it belongs to.

## [0.71.0] - 2026-12-05

### Changed (more room for two-lane working)
- The main equation now runs across the top with its side working underneath; finished working folds into labels that open when tapped.
- A Wider button hides the step list and keeps only the controls.

### Fixed (integration by parts)
- Missing brackets round the new integral, "du = 1 dx", and two steps both called "The answer".

## [0.70.0] - 2026-12-05

### Fixed (working shown as on the board)
- No coefficient 1, power 1 or power 0 in any wizard's working, and no line written twice.
- Powers of sin and cos: the identity step is skipped when there is nothing to convert.

### Added (differential equations)
- Substitutions such as 1/y^2, y^3, ln y, x y^2 or sin y are worked by differentiating the substitution, and you can call the new variable v, u, z or w.
- Linear equations with a starting condition end with a sketch of the particular solution.

### Fixed
- ln y equations gave a wrong answer; a condition with two square-root branches was refused.
- Linear answers are written term by term instead of as one large fraction.

### Changed
- Examples now use our own numbers throughout chapters 7 to 12.

## [0.69.0] - 2026-12-05

### Added (integration, as the exam asks)
- 1/sqrt(quadratic) by completing the square (inverse sine); sec^3 x by parts and sec x tan^2 x.
- Integration examples in the exam style.

### Fixed
- Area between a logarithm and a parabola gave a wrong-looking number; meeting points are now found properly, and one limit (such as the y-axis) can be given alone.

### Added
- Rates of change: conical and pyramid tanks, hemispherical bowl, cylinder, sphere, cube, circle, or your own relation; outflow questions and the rate of the surface area.

## [0.68.0] - 2026-12-05

### Added (maximum and minimum problems)
- Solids and shapes: cylinder, cone, pyramid, cuboid or rectangle inside a cone, sphere, hemisphere, pyramid or semicircle, with the cross-section and the relation written out.
- My own problem: type the quantity and the relation.

### Changed (curve sketching, as the exam asks)
- Asymptotes, cuts with the axes, concavity, values of y with no graph, number of roots of f(x) = k, and a sketch with the asymptotes drawn.
- Parametric differentiation finds the stationary points and their nature. New differentiation examples with inverse trigonometric functions.

### Added
- An Update button appears in the top bar when a new version is ready (installed copies on iPad and phone).

## [0.67.0] - 2026-12-05

### Fixed (limits)
- A limit with a square root keeps the expression as typed and shows the working (conjugate, difference of squares, cancel). Before, it was simplified first and the working disappeared.
- Two square roots at infinity or at a point now have working.
- At infinity the working states which terms tend to 0 and substitutes, as in class. The table of values is gone.

### Changed (continuity, as the exam asks)
- f(a) can be given separately; one or two constants; type of discontinuity; intervals of continuity; sketch with open and solid points.
- Limit and continuity examples follow trial paper questions.

## [0.66.0] - 2026-12-05

### Fixed
- Present mode: the Done button now leaves Present mode.

### Added (matrices, as the exam asks)
- System with a constant: row-echelon form, then the values for one, infinitely many or no solution, with the solutions.
- Deduce the inverse: from AB = kI, or from a matrix equation such as A^2 + mA + nI = 0 (also gives A^3).
- "Hence solve": equations typed in any order are matched to the rows of A (Solve using the inverse, Deduce the inverse).

### Changed (matrices)
- Inverse by the adjoint shows det A first (is A non-singular?).
- Determinant with a constant finds the values for which A is singular.
- Matrix examples replaced to follow class and trial paper questions.

### Changed (determinant)
- Solve using the inverse and Inverse by the adjoint show Sarrus' rule as taught: columns 1 and 2 written again, the diagonals coloured, sum1 - sum2.

### Changed (matrix product)
- The product is shown in the classroom layout: A and B side by side, one matrix of sums, then the answer. The separate list of entries and the repeated product step are gone.

## [0.65.1] - 2026-12-05

### Added
- A proper home screen icon on iPad and other tablets.

## [0.65.0] - 2026-12-05

### Added (Topic 2 question types)
- Sₙ given: find uₙ, then show an AP or GP, whether it is increasing, or find the sum to infinity.
- Show that an explicit formula satisfies a recurrence relation.
- Find a and p from the first terms of (1 + ax)ᵖ.
- (a + b)ⁿ: "Hence" evaluate (a + b)ⁿ ± (a − b)ⁿ at a given x.
- Quotient or product series: estimate a root, showing how the chosen x leads to it.

### Fixed (series check)
- Cube roots no longer give a false "the check did not agree"; the example runner now notices that message.

### Changed (Topic 2 examples)
- The numbered examples of the sequence, progression, induction and binomial wizards now follow the syllabus and classroom question types: no limits of sequences, no divisibility proofs, no Maclaurin-type functions under binomial series.

### Fixed (series)
- Estimating a value from a series with fractional powers no longer fails.
- A product of two expansions states the combined range of validity.

### Changed (notation)
- Arithmetic and geometric progressions write terms as uₙ, like the sequence wizards. Sums stay Sₙ.

### Added (sequences)
- Explicit formula, Recursive formula, and Explicit-from-recursive (find the constants, prove by induction) wizards, each answering the question asked: terms or uₙ₊₁.

### Removed
- Sigma notation wizard.
- Limits of sequences (not in the syllabus).
- Term 1 quotient series: integrals, limits and the other standard series. It is now its own binomial-only wizard; Term 2 keeps the standard-series wizard.

### Changed (modulus)
- "Split into two cases" works out each condition line by line before giving the range of x.

### Changed (fractions)
- e to the power 1 is written e.
- Surd answers are written in the usual order: (3 − √5)/2, not (−(√5) + 3)/2.
- A factor beside an algebraic fraction is written in its numerator: x/(5x + 5), not (1/(5x + 5))·x.

### Changed (decimals)
- Equation answers that are fractions or irrational also show the value to 4 significant figures beside the exact value (linear, quadratic, cubic, exponential, logarithmic, modulus, fraction and surd, and radian angles).

### Added (equations by type, stage 2)
- Exponential equation (same base, taking logarithms, substitution) and Logarithmic equation replace the combined menu entry.
- Fraction and surd equations wizard. "Not sure of the type?" names the type and the wizard for it.

### Changed
- All wizards: the steps that only check the answer are no longer shown (a failed check still is).
- Solve an equation (linear): laid out as in Malaysian schools: multiply by the LCM, expand the brackets, x terms to the left and numbers to the right, divide by the coefficient of x. The equation is shown as typed.

- Solve an equation (cubic): first root by trial and error (factor theorem), long division, then the quadratic is factorised.
- Solve an equation (quadratic): general form, then factorisation by cross multiplication, completing the square or the formula (new "Method" choice; automatic factorises when it can).

### Added
- Equations by type: new Linear equation, Cubic equation and Trigonometric equation wizards, each refusing other types by name; "Solve an equation" is now "Not sure of the type?" in the menu.
- Quadratic equation: Method choice (factorisation whenever possible, completing the square, formula; the old derivation is one choice).
- Solve an equation (trigonometric): written working in place of the general method note: divide to get tan, basic angle and quadrants, quadratic in one ratio, factorising with the double angle and Pythagorean identities, and R sin(angle + α). The working is shown only when it agrees with the numerical search.

### Changed
- Matrices: the determinant is no longer found by cofactor expansion. A 3 × 3 determinant uses Sarrus' rule everywhere (Determinant, Inverse by the adjoint, Solve using the inverse, formula page). Cofactors remain only for the adjoint.

### Fixed
- Binomial expansion `(a + b)ⁿ`: in "Put a and b into the expansion", numbers ran into the coefficients (4 × 1³ showed as 41³). `a` and `b` are now in brackets unless they are a single letter.

## [0.64.0] - 2026-12-04

### Added (2026-12-04)
- Windows setup wizard for giving the app to others (`npm run installer`): licence page, choice of folder, desktop and Start menu shortcuts, uninstaller.
- The Windows app has its own icon.

## [0.63.0] - 2026-12-04

### Removed (2026-12-04)
- Inverse by row operations: the STPM syllabus finds the inverse by the adjoint method only. The Adjoint wizard is now called "Inverse by the adjoint".
- Cramer's rule (wizard and formula page entry): it is not in the STPM syllabus.

### Changed (2026-12-04)
- Row operations: Next step and Auto now do Gaussian elimination to row-echelon form, as the syllabus asks, instead of reducing all the way. The solution is then shown by back substitution, with parameters when there are infinitely many.

## [0.62.3] - 2026-12-04

### Changed (2026-12-04)
- Matrix entry: numbers are centred in narrower cells, and A and B (or A and b) stand side by side.

## [0.62.2] - 2026-12-04

### Changed (2026-12-04)
- Matrices are limited to 3 × 3, the STPM limit, in every matrix wizard. Augmented matrices keep the extra column of constants (3 × 4).

## [0.62.1] - 2026-12-04

### Changed (2026-12-04)
- Determinant, Adjoint, Inverse, Solve using the inverse and Cramer's rule accept square matrices only: choose 3 × 3 (the default), 2 × 2 or 4 × 4. The column b follows the size of A.
- Matrix examples are now mostly 3 × 3, with those first; Matrix arithmetic opens at 3 × 3.

## [0.62.0] - 2026-12-04

### Changed (2026-12-04)
- Matrices: Determinant, Adjoint and both Row operations tools now look and work like the other wizards (entry form above the keypad, ten numbered examples each). Determinant and Adjoint also gain the step list, Show all, Try first, Present, Board and Save PDF.
- Row operations: the operations are listed beside the matrix, with a keypad for Next step, Auto, Undo, New random and typing multipliers. They stay interactive.
- Matrices are written with round brackets; augmented matrices such as [A | I] and [A | b] with square ones.
- Solve using the inverse and Cramer's rule now show how each determinant and cofactor is found.

### Fixed (2026-12-04)
- Matrix arithmetic: the reason before "Check the sizes" no longer says "Check the answer".
- Matrix arithmetic and Cramer's rule no longer pin their first step as the "Goal".

## [0.61.0] - 2026-12-04

### Fixed (2026-12-04)
- With the app in Deg, the decimal value of arg z was wrong for non-standard angles (for example -3 - 4i).

### Added (2026-12-04)
- Modulus-argument form and both De Moivre wizards: choose the range of θ on the input page, −π < θ ≤ π (default) or 0 ≤ θ < 2π. Roots pick k to suit, powers bring nθ into the range, and the argument step shows how θ comes from α.

## [0.60.3] - 2026-12-04

### Changed (2026-12-04)
- Square roots of a complex number: solving the two equations is shown in full (substitute y, solve the quadratic in x², reject the negative value, then find y).

## [0.60.2] - 2026-12-04

### Fixed (2026-12-04)
- Square roots of a complex number: (x + iy)² is now expanded on its own step before the real and imaginary parts are compared.

## [0.60.1] - 2026-12-04

### Changed (2026-12-04)
- Restart now opens a fresh input form for a new question. 'Edit values' keeps the current numbers.

## [0.60.0] - 2026-12-04

### Changed (2026-12-04)
- Step keys are smaller; Next is greyed out on the last step.
- Single-column working uses the same text size as the two-column pages (Present mode stays large).
- The 'agrees with the CAS' check steps are gone; the working ends with a Finished mark. Checks the student can follow stay.

## [0.59.0] - 2026-12-04

### Fixed (2026-12-04)
- Diagrams with equal scales (Argand diagrams, conics) no longer cut off the top and bottom on a wide screen: in the roots example only one of the three roots could be seen.

### Added (2026-12-04)
- Roots Argand diagram: the circle, an arrow and label for every root, the equal angle between neighbours, and Re / Im axes.

### Changed (2026-12-04)
- De Moivre's theorem is now two wizards, one for powers (zⁿ) and one for roots (zⁿ = w), each with its own examples.

## [0.58.3] - 2026-12-04

### Fixed (2026-12-04)
- Conics: foci with a surd are written centre first, (2 − √13, −1), instead of (−(√13) + 2, −1).

## [0.58.2] - 2026-12-04

### Changed (2026-12-04)
- Working is written with signs as by hand: "+ -a" shows as "- a", a double minus gets brackets, 4 - (-2), and a hyperbola's asymptotes read y + 1 rather than y - -1.

## [0.58.1] - 2026-12-04

### Fixed (2026-12-04)
- Quadratic equation: when b/2a was a negative fraction the completed square read x − (−5)/2, which means the opposite of the intended x − 5/2. The sign is now written once.
- Complex division and unbiased estimates: a negative number being squared is now in brackets, (−4)² rather than −4².

## [0.58.0] - 2026-12-04

### Added (2026-12-04)
- Save PDF preview: a **Question sheet** button gives the question and ruled working space, with no working or answers. The instruction line can be retyped and any line of data removed before saving.

### Changed (2026-12-04)
- Calculator: `solve` with no real answer says "no real roots" (it showed `[]` or "no solution"); `csolve` gives the complex roots. Both also work without naming the variable (x).
- Present mode: the footer button reads **Reveal** while the working is blurred and **Next step** otherwise. Two-column pages no longer need a first press that shows nothing.

## [0.57.2] - 2026-12-03

### Changed (2026-12-03): teacher review

- A "Try first" button beside the step controls; the question stays visible, the working waits.
- Show all also works in the technique advisors, and earlier side working is no longer faded.
- ln x stays ln x; it is not rewritten as ln|x|.
- 2x and 2i are written without a dot.
- Error messages are amber, not green.

## [0.57.1] - 2026-12-03

### Fixed (2026-12-03): end-user test report

- Pasted plain text such as sin(30) is read as a function, not s·i·n·(30); "sin x" without brackets gets a message.
- Graph and trig calculus working say that angles are in radians.
- Show all puts the whole solution on one page in every wizard.
- "Please fill in every box" clears when an example is loaded or something is typed.
- Dark theme: coloured maths is lighter and readable.
- The Example button says how many examples there are.

## [0.57.0] - 2026-12-03

### Changed (2026-12-03): derivative answers as written by hand

- Brackets and roots are kept, not expanded or rationalised: 10(2x+1)^4, (x-1)^2 below the line, -x/sqrt(1-x^2).
- Repeated factors cancel in quotients: -12/(2x-1)^3, 4/(x^2+4)^(3/2).
- The check step now also compares the answer shown.

## [0.56.1] - 2026-12-03

### Fixed (2026-12-03): differentiation working

- No more empty "Sum / difference rule" headings (shown when u or v was a sum).
- The working no longer shows "+ 0", factors of 1 or powers such as x^(2-1).

## [0.56.0] - 2026-12-03

### Added (2026-12-03): fast keys on the wizard keypad

- x², x³, sin², cos², tan² (calculus, differential equation and complex number keypads).
- Calculus keypad also: sin⁻¹, cos⁻¹, tan⁻¹, |x|, ∞, =, <, >, ≤, ≥, t and k.

### Fixed

- A power on plain typed brackets, such as (x+1)^2, is now read.
- sin⁻¹, cos⁻¹ and tan⁻¹ are shown that way and read as inverse functions (sin^{-1} was read as 1/sin).

## [0.55.4] - 2026-12-03

### Changed (2026-12-03)

- Powers of sin and cos: the "not for this wizard" message gives sin²x cos x as its example.

## [0.55.3] - 2026-12-03

### Changed (2026-12-03)

- Trig examples use a power or a multiple angle, not both (Integration: which technique?, example 8; Powers of sin and cos, examples 1 and 6, e.g. line and hint).

## [0.55.2] - 2026-12-03

### Fixed (2026-12-03)

- Typing exp on a keyboard no longer leaves an empty power (0.55.1): exp(x) becomes a power of e once you type past it or leave the box.

## [0.55.1] - 2026-12-03

### Fixed (2026-12-03): input boxes show maths as it is written

- exp(x) appears as e to the power x, also when "exp" is typed on a keyboard.
- Examples show 2x rather than 2·x.

## [0.55.0] - 2026-12-03

### Changed (2026-12-03): a home screen for teaching

- The app opens on **Topics**: terms, chapters and wizards across the whole screen, in large lettering.
- The keypad appears only when something open needs typing (a wizard's values, the matrix tools, the 3D explorer).
- The keypad and output screen are behind the new **Calculator** button. Topics, Calculator and Graph close whatever is open.
- The Graph screen no longer leaves an empty column where the keys were.

## [0.54.0] - 2026-12-03

### Changed (2026-12-03)

- "To history" is removed from the step wizards and the matrix tools.
- A fraction of pi is written as one fraction (2π/3).
- Complex numbers: "arg z" is typeset properly.
- Remainder theorem with ≥ or ≤: the answer is written as ranges such as x ≤ -2, not "x < -2 or x = -2".

## [0.53.0] - 2026-12-03

### Added (2026-12-03): formula pages

- Each of the 18 chapters has a formula page (first button of the chapter) with every symbol explained: 201 formulae.
- Print or save one chapter, or all chapters as a booklet (pick "All 18 chapters" at the top of any formula page, or Menu (F2): General > Formula booklet).

## [0.52.1] - 2026-12-03

### Changed (2026-12-03)

- Complex numbers: the short form is written r cis θ (STPM notation), not r e^(iθ).

## [0.52.0] - 2026-12-03

### Added and fixed (2026-12-03): examples

- Every wizard has at least ten numbered examples, each labelled with the kind of question it is.
- Lists of fractions such as 1/6, 1/6, ... are read correctly in the discrete variable, Bayes and other list boxes.
- Series wizard: the CAS value beside an estimated integral showed "undefined".
- Polar curve: in Deg mode, curves symmetric about the line θ = π/2 were said to have no symmetry.

## [0.51.1] - 2026-12-03

### Fixed (2026-12-03)

- Save PDF: the goal and the date are no longer cut off at the edges, and a graph prints in full.
- Small window: the step buttons no longer run off the side of their panel.

## [0.51.0] - 2026-12-03

### Added (2026-12-03): Windows app, versions, credits

- Windows desktop app: runs offline from `Supbar954.exe`; Save PDF asks where to keep the file.
- Credits page, opened from the top bar.
- Numbered releases: each release has a git tag and its own entry here.

### Added and changed (2026-12-03): step pages, examples, PDF

- Integration by parts: a minus in front of a negative term, such as − (−x cos x), is shown once and combined on the next line.
- Save PDF now makes an A4 portrait sheet.
- Long equations break over several lines, lined up at = with one term per line; slightly smaller step-reason labels.
- Bigger, solid labels for the reason between steps.
- Save PDF: once a wizard question is finished, the whole solution opens as a white sheet that can be saved as a PDF.
- Entry forms say that you can type your own question; examples are only samples.
- Partial fractions keeps the fraction as typed; a common factor is cancelled in its own step. Ten examples.
- Wizards with several examples: numbered buttons to pick one, and the number shows on the working.
- Partial fractions: seven examples covering each type of denominator; the form says which type is filled in.
- Partial fractions, integration by substitution and by parts: two-column working. Improper fractions show the long division.
- Remainder and factor theorem: long division is now set out as by hand, built one quotient term per step, with divide / multiply / subtract beside it.

### Changed (2026-12-03): Term 1 concept pass, quadratic and inequality
- Two-column working now also in the quadratic, inequality and modulus wizards; two-column text is a size smaller; side charts stay on screen.
- Exponential and logarithmic wizard: two columns, the main equation line by line with the side working beside it (its own press), a "What could we do next?" prompt, tap an older line to relight its working.
- Fixed: base-10 logarithm equations gave wrong answers (log x + log(x - 3) = 1 now gives x = 5).
- Landscape only: portrait shows a request to turn the device; the installed app asks for landscape.
- Step pages: much larger formulas, headings, reasons, colour key, step list and Present controls, set in the KaTeX serif, italic and sans fonts; a formula too wide for its box shrinks to fit.
- Entry forms: Start, Example and Cancel are much larger and sit under the last field (Start first, Example amber, Cancel apart on the right).
- All wizards: the example is shown above each entry box in amber (it was a grey placeholder that vanished on typing).
- Quadratic: completing the square leads to the formula (letters, then the numbers), the discriminant comes from it, a parabola graph with the turning point, and the sum/product check is explained.
- Inequality: a 'do not just multiply by the denominator' step with a counterexample (when it applies), a link sentence on every step, and a graph of g(x) with the answer shaded.

### Changed (2026-12-02, late)
- Wizard entry boxes show their example (e.g. 2k^2 + 3k) in natural notation instead of plain text.
- Wizard step keypad: each key has a colour and symbol for its job (Next blue, Back grey, Show all teal, Restart amber, Edit violet, To history green, Present magenta, Board sky blue, Close red); icons sit in a fixed slot so keys line up.
- 'Clear' is now 'Clear history' and is hidden while a wizard is open (it never cleared the wizard).

### Added

- **Combine two standard series (menus)**: when the expression inside is not a polynomial in x (for example sin x in e^(sin x)), the wizard now hands over automatically to the 'type the function' wizard, with a first step 'A series inside a series' that says so. This works for one series or the product of two; 'differentiate / integrate term by term' with a non-polynomial inside still gets an explanatory message. Before, it wrongly said the expression 'must be 0 when x = 0'.
- **Maclaurin series: 'substitute y for the expression' when the derivatives get long** (`src/wiz/macrel.js`). When the successive derivatives of f(x) are long, the Maclaurin wizard now names the function y and differentiates a short relation instead, keeping the letters y, y', y'' (clue steps explain each move), then solves for y(0), y'(0), y''(0), ... one at a time. Two kinds of relation: a root or fractional power (sqrt(sin^2 x + 9): y^2 = sin^2 x + 9, 2yy' = sin 2x, 2y'^2 + 2yy'' = 2 cos 2x, ...) and a first-order relation found by replacing the expression by y inside f' (e^(sin x): y' = y cos x; tan x: y' = 1 + y^2; ln(1 + sin x): (1 + sin x)y' = cos x). A final check compares with the direct derivatives. Short functions such as sqrt(1 + x) keep the direct method.
- **Series from standard series: powers and quotients show their working.** 'Multiply out the power' (squares, cubes, fourth powers of a series) now shows each multiplication power by power, like the product step. For a reciprocal or a power of a bracket with a constant (1/(2 - x), sqrt(4 + x)), the step now shows the constant being taken out, (1 + u)^n with u put in and each power of u worked out, and the constant multiplied back in; u is written as -x/2 and signs are merged. This also fixes a wrong line the previous change printed for such cases (it left out the constant).
- **Series from standard series: the 'Multiply the two series' step now shows the working.** Instead of jumping from the two long series to the answer, it takes one power of x at a time and shows which term of the first series meets which term of the second (the powers add up to k), the sum of those coefficients, and the result, so a student can follow where each coefficient comes from. The standard-series steps (e^u, sin u, cos u, ln(1+u), (1+u)^n) also show the substitution in two small stages: u put in with brackets, then each power of u worked out, before the simplified series.
- **Applied: rates and modelling** (topic 10, `src/wiz/demodel.js`, menu 'Rates and modelling (cooling, growth)'): one wizard for the modelling questions of the Sem 2 trial papers, with three situations. (1) Approach a limit: Newton's law of cooling and warming, a boat nearing the wind speed (dy/dt = -k(y - S) or k(y - S)). (2) Growth and decay (dy/dt = ky, the S = 0 case; also gives the doubling time or half-life). (3) Limited growth (dP/dt = kP(M - P) or rP(1 - P/M), with partial fractions). Steps: the model from the words, separate, integrate, remove the logarithm (the 'show that' part), the starting value gives A, a second reading gives k (exact and decimal), the particular solution (also in the (r)^(t/t1) form the mark schemes use), the value at a time, the time to reach a value with the FURTHER time after the second reading, the integral (distance travelled), the sketch with the asymptote, and a check. Checked by hand against Kedah Q6 (further time 40 min), the sailboat question (v = 20 - 20(3/4)^t, s(8) = 97.44 ft) and a limited-growth example.
- **Differential equations: 'Which method?' advisor** (topic 10, `src/wiz/deadvice.js`): type a first-order equation as written (`x y' + 2 x^2 y = 4`, `(1 + x^2) dy/dx = x y`). It solves for dy/dx, tests separable / linear / substitution (homogeneous v = y/x, a function of ax + by, Bernoulli), says which fits and why, and opens that wizard with the values filled in (and the optional condition). The math field now accepts the prime sign in `y'`, and a linear equation whose solution has no closed form gets a warning in the advisor; the DE keypad has dy/dx, ′, = and v keys; handed-over values such as 2/x^2 keep their meaning (they were read as (2/x)^2).

### Changed

- **Bayes' theorem, the STPM way**: the wizard is rebuilt around a two-stage tree (cause, then what is observed). It gives the situation in words (machines and defects, a test for a condition, two draws without replacement, or generic), the tree, 'multiply along each path', total probability P(A) with the A paths highlighted, then the reversal 'given A' as conditional probability with the formula, the numbers and the 'in 10000 trials' version, and a before/after table of every cause. It accepts P(A | Bᵢ) or the joint P(Bᵢ ∩ A) (as in the specimen marbles question).
- **Probability of two events, with pictures**: the wizard now shows a Venn diagram (four regions with their probabilities), a two-way table (probabilities and 'out of 1000 trials'), and a tree diagram (multiply along a path, ends add to 1, the A and B path highlighted), explains conditional probability as 'shrink the sample space' (ringed circle), and the independence test on the tree. New starting points: P(A | B) or P(B | A) given. The dropdowns of a wizard can now be preset by the technique advisor and other callers.
- **Audit fixes**: the parametric wizard now works in radians (x = 3cos t, y = 2sin t gave 'no Cartesian equation' in Deg mode; dy/dx would also have been wrong); every wizard reads e^x typed with the keypad as exp(x) (the series wizard refused `e^(x) sin x`); probability and normal-distribution history text no longer shows float noise or 'Infinity'; the series estimate/integral history text shows decimals. The Area and Volume wizards are not blocked by the new 'not a standard integral' message.
- **De Moivre roots show exact values** (for example −1 + √3 i, with the decimal beside it); roots with no tidy exact form show the decimal only. Fixed: for angles such as π/20 the decimals were worked out in degrees (1 + i, n = 5 gave a wrong first root and 'check failed').
- **3D graphs follow the school picture**: x runs left/right, y up/down and z forward/backward (toward you); the floor grid is the x-z plane. Planes are drawn as a rectangle lying in the plane, not the cut through the axes box. Buttons: Front (x-y), Top (x-z), Side (y-z).
- **Fixed**: the Standard integrals and Definite integral wizards now say so when the integrand is not a standard integral (for example x e^x) instead of showing a misleading working; the technique advisor recognises e^x typed with the e^x key (it recommended nothing for x e^x). The wizard tiles are now all one size.
- **Fixed**: the angles with the axes in the vector-line wizard were converted to degrees twice (2020.5 instead of 35.3).
- **Faster start-up, smaller install**: the wizard code (about 360 KB) and the 3D explorer now load the first time they are opened instead of at start-up. Removed an unused menu file, the design mock-up page and several unused helpers.

### Added

- **Term 1 concept pass (from the new-syllabus Sem 1 papers)**: *Proof by mathematical induction* (sum formulas and divisibility: basis step, assumption, inductive step with the formula kept in the form typed, conclusion; the 'dominoes' idea); *Unknown constants from the remainder / factor theorem* (one equation per condition, solve for p and q, then factorise, count the real roots and solve f(x) > 0); *Dividing a line in a ratio* (the section formula derived from OA + m/(m+n) AB, internal or external, a 3D picture, and the value of an unknown ratio that makes OP perpendicular to AB). The *Inverse function* wizard now takes a domain: it checks f is one-to-one, finds the range, gives the domain and range of f⁻¹, shows where the two graphs meet the axes (the coordinates swap) and sketches f and f⁻¹ as mirror images in y = x. The *Parametric equations* wizard now starts with a table of points and the curve with arrows for the direction of travel, squares a square-root relation (keeping the sign condition), and hands the Cartesian equation to the conic wizard (vertex, focus, centre). The conic wizard accepts fractions such as x²/9 + y²/4 = 1. The series wizard for a quotient or product is also listed under Term 1 (topic 2).
- **Term 3, five concept wizards** (checked against the Sem 3 specimen paper): *Normal approximation* (binomial / Poisson, the continuity correction drawn on the bars, compared with the exact value and with no correction); *Find μ and σ from probabilities* (one or two conditions); *Sample size and confidence level* (least n for a mean or a proportion with a 'what makes n bigger' table, or the confidence level of an interval); *Unbiased estimates of μ and σ²* (with a table of every sample from a tiny population showing why n − 1); *Binomial test* (critical region, 'show that k = …', Type I error, Type II error and power, graph). The hypothesis-test wizard can now compare the conclusion at a second sample size.
- **Press feedback and mild motion**: every button sinks and shows a soft ring when pressed (also on the iPad), the entry line glows when something is inserted, tiles and new steps slide in, the connector arrow before a new step draws, and wizards and dialogs open with a quick fade. Light vibration where the device supports it. Motion follows the device's "reduce motion" setting.
- **Optional key sounds**: the **Sound** chip in the top bar switches them on or off; off by default, remembered. Each kind of key sounds different: every digit is its own soft note of a gentle scale, arithmetic keys are lower, delete falls, Enter / Start / Next rise in two tones, functions are a bright tick, tiles and tabs a soft blip. The sounds are made in the browser (no audio files, works offline).
- Wizards and dialogs fade and slide away when they are closed instead of vanishing.

- **Differential equations (topic 10) are in the menu**, and the two first-order wizards are rewritten in the same connected style as integration. **Separable**: splits dy/dx into f(x) and g(y), separates, integrates both sides, joins them with C, removes the logarithm (also when there are several logarithms, as in dy/dx = y(1 − y)), finds the constant from a given point, and checks the answer in the equation. **Linear**: reads off P and Q, finds the integrating factor μ, shows why μ works with the product rule, integrates, divides by μ, uses the condition and checks the answer. Colours and a connector sentence between the steps.

- **Differential equations by a given substitution**: for dy/dx = F(x, y) with a substitution such as v = y/x, v = x + y or v = 1/y. It writes y in terms of v, differentiates (product or chain rule), replaces y and dy/dx, solves for dv/dx, changes a given condition into v, then solves the equation in v with the separable or linear working and puts y back, with a check in the original equation.

- **The Example button cycles through several examples** (a wizard can list as many as it likes; each tap fills the next one). The differential equation wizards have six to eight each, with different kinds of functions (powers, exponentials, trigonometric, logarithmic results, with and without a given point).

### Changed

- **A graphing-calculator look for the whole app**, in light and dark. Light (also for the projector) follows the real calculator: a pale body, black round number and arithmetic keys, white round function keys, red letters for the variables, a blue main action, and a black "bezel" for the top bar and the headers of the working area. Dark keeps the same roles on a charcoal body with a dark screen.
- Terms are blue, green and orange; the top bar, tiles, steps board, dialogs and the wizard keypad use the same palette.

- **Differentiation applications, polished**: tangent and normal to y = f(x) now shows the point with the numbers put in, the formula y − y₁ = m(x − x₁), the substituted line, the expanded line and the final equation (and the same for the normal, with m × m_normal = −1). Stationary points now has "Solve y′ = 0" (with the factorised form) and "The y-coordinates" as separate steps, and its graph is scaled to the stationary points instead of how high the curve climbs. A constant's derivative 0 no longer appears as "+ 0" in the collected derivative.
- **Tangent and normal to F(x, y) = 0** (topic 8) now uses implicit differentiation, term by term, as in the syllabus (before it used partial derivatives). It handles a vertical tangent, gives the normal too, and checks dy/dx. The Example button cycles through several examples for tangent, stationary points and implicit differentiation.

- **Differentiation from first principles, worked for each kind of function**: polynomials (expand f(x + h)), fractions such as 1/x, 1/(x + 1) and x/(x + 1) (common denominator, expand the top, cancel h), square roots (multiply by the conjugate, cancel h), and sin or cos of kx (compound-angle formula, then the standard limits). Before, every function went through the polynomial steps, which does not work for these. Functions outside these kinds (exponential, logarithmic) get a clear message. Ten examples on the Example button.

- **Tangent and normal now read the same everywhere**: y = f(x), F(x, y) = 0 and parametric curves all show the formula, the numbers in, the expanded line and the answer, for the tangent and for the normal (with a vertical or horizontal tangent handled). Parametric differentiation also shows the gradient with the value of t put in. More examples (parametric: six, plain differentiation: ten).

- **Stationary points of a curve F(x, y) = 0** (topic 8): differentiates the equation, then differentiates the relation again (the "show that 2 + 2y′ + 2(y′)² + (x + 2y)y″ = 0" step, using the product rule), finds the stationary points by putting dy/dx = 0 into the curve, and decides their nature from y″ (with the point put in). The implicit differentiation wizard has a new option to show the second relation.

- **Limits with a modulus** (for example the limit of (x² − 9) / |x − 3| as x → 3): the wizard now shows what |u| means on each side of the point (u when u ≥ 0, −u when u < 0), rewrites the function without the bars for the left and for the right, finds each one-sided limit (−6 and 6), and then says "the limit does not exist" in words. Eight examples on the Example button.

- **Newton-Raphson explained, not only calculated**: it now starts with "Does f(x) = 0 have a root there?" (the Intermediate Value Theorem: f(a) and f(b) have opposite signs and f is continuous), then shows where the formula comes from (the tangent at xₙ meets the x-axis where x = xₙ − f(xₙ)/f′(xₙ)), works the first step with the numbers in, repeats, and stops when two values agree to the decimal places asked for. The interval and the number of decimal places can be given; six examples.

- **Volume of revolution, taught from the slice**: the wizard now shows the region with its reflection, cuts it into thin slices, explains that a slice spins into a disc (or a washer, a disc with a hole), adds the slices as V = π ∫ (R² − r²), reads R and r from the picture, squares and subtracts, then integrates with the full definite-integral working (partial fractions included). It handles a region between a curve and a line or between two curves (the limits are found where they meet), about the x-axis or the y-axis. The specimen question (the region between y = 2 and y = 2/√(4 − x²) about the x-axis) works end to end.

- **Maclaurin series from the standard series, with the function typed as written** (topic 11): for example sin(x³)/(1 + x³), ln((1 + x)/(1 − x)) or sin(3x) cos(3x). The wizard finds the standard series the function is made of (eᵘ, sin u, cos u, ln(1 + u), (1 + u)ⁿ), says how far each part must be expanded (only up to the power asked for), puts the expressions in, multiplies the series (a fraction is a product with (1 + u)⁻¹, a logarithm of a fraction uses the log laws), states where the series is valid, and checks against repeated differentiation. It can then use the series to estimate a value (ln(11/9) from x = 1/10), integrate it term by term (the specimen integral from 0 to 0.4) or find a limit of f(x)/xᵏ. The old menu-driven version is still there as "Combine two standard series".

- **Integrals with a quadratic that does not factorise, done by completing the square** (for example the integral of (2x − 4)/(x² − 2x + 5)): the wizard shows that b² − 4ac < 0 (so partial fractions cannot be used), completes the square to (x − 1)² + 4, writes the numerator as a multiple of the derivative of the denominator plus a constant, integrates the first part to a logarithm and the second to a tan⁻¹, and checks by differentiating. It is used by the standard integral wizard, the definite integral wizard and the substitution wizard, and the integration advisor now recommends it instead of partial fractions for these.

- **Powers of sin x and cos x** (a new integration wizard, for example the integral of sin²2x cos x): it writes everything in sin x and cos x with the double-angle formula, looks for an odd power (the spare cos x that becomes du), splits it off, turns the even power left into sin x with sin²x + cos²x = 1, and then runs the substitution u = sin x (or u = cos x for an odd power of sin x) with the full substitution working, limits and check. The integration advisor recommends it for these integrals, as the mark schemes do.

- **Numerical methods explained** (topic 12): **Trapezium and Simpson's rule** now says why each rule works (one strip is almost a trapezium, so the ends count once and the inner ordinates twice; a parabola through three ordinates gives (h/3)(y₀ + 4y₁ + y₂)), uses the word ordinates (n strips have n + 1), shows the sums being added, can run both rules and compare them with the exact value. **Bisection** starts from the signs of f(a) and f(b), works the first halving in detail, shows the signs in the table, and gives the root with its error. **Fixed-point iteration** explains x = g(x), works the first step, shows the change at each step, and tests |g′(x)| < 1 at the start and at the root.

- **Area between curves, taught from the strip**: the region is drawn first, the limits come from where the curves meet (checked, so a false root is dropped), a thin strip is explained (height = upper − lower, width dx), the upper curve is tested in each part (the curves may cross, as with x³ and x, and the region is then split), and each integral is worked with the full definite-integral working. Seven examples.

- **Continuity of a function in two or three pieces**: starts from what "continuous" means (the left-hand limit, the right-hand limit and f(a) agree), then tests each join in turn. Each one-sided limit is shown (with the factorising or conjugate working when the fraction is 0/0, taken from the limit wizard), then f(a), then either finds the constant k or compares the three values. You say which piece the join point belongs to. Both the specimen-style question (find k) and the Kelantan one (find k, then test the second join) work.

- **Trigonometric limits worked, not only named**: for limits such as sin 3x / x, tan 2x / sin 5x, (1 − cos 2x) / x² and x / sin 2x as x → 0, the wizard lists the standard limits, rewrites the expression so that each angle sits under its trigonometric function (sin 3x / x = 3 · sin 3x / 3x), and lets x → 0 so each standard limit becomes 1.

- **Where the formulas come from**: **Integration by parts** now starts from the product rule (d(uv) = u dv + v du, integrate both sides, rearrange). The **Maclaurin / Taylor series** wizard shows how the coefficients a_k = f⁽ᵏ⁾(0)/k! come out of assuming a power series and differentiating. The **binomial series** wizard ends with a check against repeated differentiation.

- **More examples on the Example button** for the standard integral, substitution, by parts, definite integral, Maclaurin and binomial series wizards (six to eight each, with different kinds of functions), taken partly from the exam papers.

### Fixed

- **Powers of trigonometric functions were drawn wrongly** in many wizards: sin²x showed as sin with a hat over the 2 (Giac's LaTeX used an accent instead of a power). They now show as sin²x.
- **Examples with a function in a fraction were read wrongly**: 1/sqrt(x) became 1/s followed by qrt(x), 1/abs(x) became 1/a followed by bs(x), and log10(x) became log 10 times x. They are now read correctly. 470 distinct typed inputs across the wizards were checked.
- **Examples such as ln(x)/x were read as ln of the fraction x/x** (and sin(x)/x as sin of x/x) when the Example button, or a wizard that opens another one, filled the box. They are now read as the function divided by x. All 234 typed examples in the wizards were checked: each one now means what it says.
- **Implicit differentiation gave a wrong dy/dx** when the top of the fraction had several terms (for example for x² + y² − 4x + 6y − 3 = 0 it gave −2xy − 6x + 2 over y + 3 instead of (2 − x)/(y + 3)), and so a wrong tangent. Fixed, and the wizard now checks dy/dx against −Fx/Fy.
- A wizard that uses another wizard (the substitution one) no longer slips back into degrees halfway through.
- The graph view no longer shows the topic tiles of the Teacher layout on top of the graph.

## [0.50.0] - 2026-12-01

The first numbered version: a complete set of step-by-step wizards for the STPM 954 Mathematics (T) syllabus, a layout made for
teaching, and a board view that keeps the steps connected.

### Added

- **Step-by-step wizards for all 18 syllabus topics**: functions and equations (solve any equation, quadratics, inequalities,
  modulus, exponential and logarithmic, remainder and factor theorem, partial fractions, composite and inverse functions),
  sequences and series, matrices (arithmetic, inverse, row operations, determinant, adjoint, Cramer's rule), complex numbers,
  conics, parametric and polar equations, vectors in 3D (lines, planes, products, distances, intersections) with a 3D graph,
  limits and continuity, differentiation, integration, differential equations, Maclaurin and standard series, numerical methods
  (Newton-Raphson, bisection, fixed point, trapezium and Simpson), probability, distributions, sampling, confidence intervals,
  hypothesis tests and regression. Every answer comes with its working and a check.
- **Differentiation, term by term**: the sum is split, simple terms are done together, and every product, quotient or chain-rule
  term has its own working with u, v, u' and v' in colour. The same working is used by implicit differentiation, tangent and
  normal, stationary points and the new **parametric differentiation** wizard (dy/dx, d2y/dx2, tangent and normal at a value of t).
  First principles shows f(x + h), the expansion, the cancelling of h and the limit.
- **What are you differentiating?**: recognises a function of x, an equation in x and y, or x = ..., y = ... in terms of t, and
  opens the right wizard with the input filled in.
- **Integration, in textbook style**: standard integrals term by term (with trigonometric identities), substitution, by parts
  (repeated rounds, and integrals that return such as e^x sin x), definite integrals with F(b) - F(a) shown, and partial fractions
  for fractions of polynomials. The **integration advisor** tests the four techniques, says which one fits and why, and opens that
  wizard ready to run (also for definite integrals). Both integral keys open the advisor.
- **Board view for every wizard**: all steps so far on one page with a connector line saying why one step leads to the next, a
  pinned Goal bar, and one switch back to one step at a time. In the one-step view the previous result is shown faded above.
- **Colour coding**: the same symbol keeps the same colour on every step (u, dv, du and v in integration; a, b, c and D in the
  quadratic wizard; and the symbols of sequences, composite functions, the normal, binomial and Poisson distributions and complex
  numbers), with a colour key under the Goal bar.
- **Teacher layout**: no 2nd or alpha layers, maths written as maths (fraction, power, root, modulus, inequality signs, pi, e, i),
  term tabs with topic buttons and wizard tiles above the working, and Undo, Clear, A-, A+, Copy and Present buttons.
- **Present mode** for wizard steps: full screen, one step per tap, space or arrow keys (works with a presentation clicker), and
  "Try first", which blurs the working until you reveal it.
- Entry forms with larger labels, "e.g." examples and natural fraction, power and root boxes. The e^x and log keys insert real
  exponents and bases. Letters typed side by side are a product.
- The app works offline once loaded (the CAS engine is cached), and can be installed on an iPad from Safari when it is served
  over HTTPS.
- Free software under the GNU General Public License v3 or later (the Giac CAS is GPL).

### Changed

- The app is now Teacher layout only; the earlier Standard and HP Prime layouts and the MyInspire (Nspire-style) mode were removed.
- Indefinite integrals always end with + C and a tidy antiderivative.
- Wizards show what you typed instead of a rewritten, combined form.

### Fixed

- The quadratic wizard showed `[undef] = [undef]` in its first step.
- A wrong choice of u in by parts (for example u = x for e^x sin x) now gives a clear message instead of a non-elementary
  integral.
- Parametric differentiation briefly replaced the parametric-equations wizard (same id); both exist now.
