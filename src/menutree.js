// Menu trees for the Menu key (STPM 954 only; the old TI-Nspire style menu was removed):
//   stpm     - follows the STPM 954 Mathematics (T) syllabus: Term 1 / 2 / 3, six topics each
//
// Node kinds
//   { l, items: [...] }      submenu
//   { l, i: 'template' }     inserts a Giac-style template ("|" = caret), via mathinput.js
//   { l, run: 'name' }       runs an app action (see runAction in main.js)
//   { h: 'text' }            non-selectable section header (not numbered)
// Optional on a leaf: t = full test expression used by /menutest.html to prove the
// command works in Giac (needed when the template has several empty argument slots).
const L = (l, i, t) => (t ? { l, i, t } : { l, i });
const f = (name, label = name, t) => L(label, `${name}(|)`, t);
const M = (l, items) => ({ l, items });
const A = (l, run) => ({ l, run });
const H = (h) => ({ h });

const MAT2 = '[[1,2],[3,4]]';
const MAT3 = '[[2,1,0],[1,3,1],[0,1,4]]';


// ---------------------------------------------------------------------------
// STPM 954 profile: numbering follows the syllabus (3 terms x 6 topics)
// STPM 954 menu: every entry is a step-by-step wizard (the answer always comes with its working).
// Topics list only the wizards that exist; the plain-answer functions that used to be here are kept
// below in STPM_PLAIN as the to-do list of wizards still to be written (not shown in any menu).
const W = (label, id) => A(label, 'sw:' + id);
const stpmCalc = [
  M('General', [A('Clear variables', 'clearVars'), A('Clear history', 'clearHistory')]),
  M('Term 1  Algebra & Geometry', [
    M('1  Functions & Equations', [
      H('Equations by type'), W('Linear equation', 'lineareq'), W('Quadratic equation', 'quadratic'), W('Cubic equation', 'cubiceq'), W('Trigonometric equation', 'trigeq'), W('Exponential equation', 'expeq'), W('Logarithmic equation', 'logeq'), W('Fraction and surd equations', 'surdeq'), W('Not sure of the type?', 'solveeq'),
      H('Inequalities & modulus'), W('Inequality  (sign analysis)', 'ineq'), W('Modulus  |A|', 'modulus'),
      H('Polynomials & fractions'), W('Remainder & factor theorem', 'remainder'), W('Unknown constants (remainder / factor theorem)', 'remunknown'), W('Partial fractions', 'partial'),
      H('Functions'), W('Composite functions  f∘g', 'composite'), W('Inverse function  f⁻¹', 'inverse'),
    ]),
    M('2  Sequences & Series', [
      H('Sequences'), W('Explicit formula  uₙ = f(n)', 'seqexp'), W('Recursive formula  uₙ₊₁ = f(uₙ)', 'seqrec'), W('Explicit from recursive  (induction)', 'seqproof'), W('Show uₙ satisfies a recurrence', 'seqshow'),
      H('Progressions'), W('Arithmetic progression', 'ap'), W('Geometric progression', 'gp'), W('Find a and d (or r) from two terms', 'twoterms'), W('Sₙ given: uₙ, AP or GP', 'seqsum'),
      H('Series'), W('Proof by mathematical induction', 'induction'),
      H('Binomial expansion'), W('(a + b)ⁿ  for whole n', 'binomialint'), W('Binomial series  (a + bx)ⁿ', 'binomialseries'), W('Series of a quotient or product  (binomial)', 'binomquot'), W('Find a and p in (1 + ax)ᵖ', 'binomfind'),
    ]),
    M('3  Matrices', [
      H('Determinant & inverse'),
      A('Determinant  (step by step)', 'determinant'),
      A('Inverse by the adjoint  (step by step)', 'adjoint'),
      W('Deduce A⁻¹ from a matrix equation', 'invdeduce'),
      H('Arithmetic'), W('Matrix arithmetic  (A×B, A±B, kA, Aᵀ)', 'matops'),
      H('Systems of equations'), W('Solve using the inverse', 'matsolve'), W('System with a constant k  (number of solutions)', 'syscases'),
      A('Row operations  (step by step)', 'rowops'),
      A('Row operations  (with variables)', 'rowopsym'),
    ]),
    M('4  Complex Numbers', [
      H('Arithmetic'), W('z ± w, zw, z/w', 'cxarith'), W('Square root of a complex number', 'cxsqrt'),
      H('Polar form'), W('Modulus-argument form  (Argand diagram)', 'cxpolar'), W('De Moivre: powers  zⁿ', 'cxpower'), W('De Moivre: roots  zⁿ = w', 'cxroots'),
    ]),
    M('5  Analytic Geometry', [
      H('Conics'), W('Conic section  (completing the square)', 'conic'), W('Tangent and normal to a curve', 'ctangent'),
      H('Parametric & polar'), W('Parametric equations', 'parametric'), W('Polar curve  r = f(θ)', 'polarcurve'), W('Polar ↔ Cartesian', 'polarconv'),
    ]),
    M('6  Vectors', [
      H('Vectors'), W('Products and projection  (a·b, a×b, ...)', 'vecops'),
      H('Lines and planes'), W('Vector equation of a line  (3D graph)', 'vecline'), W('Vector equation of a plane  (3D graph)', 'vecplane'),
      W('Position of two lines', 'linerel'), W('Dividing a line in a ratio', 'vecratio'), W('A line and a plane', 'lineplane'), W('Two planes', 'planeplane'), W('Distances', 'vecdist'),
      A('Explore lines and planes in 3D', 'explore3d'),
    ]),
  ]),
  M('Term 2  Calculus', [
    M('7  Limits & Continuity', [H('Limits'), W('Limit', 'limit'), W('Continuity  (function in two pieces)', 'continuity')]),
    M('8  Differentiation', [
      H('Rules'), W('What are you differentiating?', 'diffrouter'), W('Differentiation  (rules)', 'deriv'), W('Implicit differentiation', 'implicit'), W('From first principles', 'firstprinciples'),
      H('Applications'), W('Tangent and normal  y = f(x)', 'tangent'), W('Stationary points and sketching', 'stationary'), W('Max / min: solids and shapes', 'maxsolid'), W('Max / min: my own problem', 'maxown'), W('Rates of change', 'rates'), W('Related rates of two lengths  (ladder)', 'relrates'), W('Related rates of three quantities  (two ships)', 'relrates3'), W('Tangent and normal  F(x, y) = 0', 'implicittn'), W('Stationary points  F(x, y) = 0', 'implicitstat'),
      H('Enrichment'), W('Parametric differentiation', 'parametricdiff'),
    ]),
    M('9  Integration', [
      H('Techniques'), W('Which technique?  (advisor)', 'integadvice'), W('Standard integrals', 'integbasic'), W('Substitution', 'integsub'), W('By parts', 'integparts'), W('Powers of sin and cos', 'integtrig'),
      H('Applications'), W('Definite integral', 'defint'), W('Find an unknown limit  (integral = given value)', 'unklimit'), W('Area between curves', 'area'), W('Volume of revolution', 'volume'),
    ]),
    M('10  Differential Equations', [H('First order'), W('Which method?  (advisor)', 'deadvice'), W('Separable variables', 'desep'), W('Linear  (integrating factor)', 'delin'), W('By a given substitution  (y = vx, ...)', 'desub'), H('Applied'), W('Rates and modelling  (cooling, growth)', 'demodel')]), M('11  Maclaurin Series', [H('Series'), W('Maclaurin series', 'maclaurin'), W('Series from standard series  (type f(x))', 'autoseries'), W('Combine two standard series  (menus)', 'stdseries'), W('Binomial series  (a + bx)ⁿ', 'binomialmac'), W('Series from a differential equation', 'macode')]), M('12  Numerical Methods', [H('Roots'), W('Newton-Raphson', 'newton'), H('Integration'), W("Trapezium / Simpson's rule", 'trapsimp'), H('Enrichment'), W('Bisection', 'bisection'), W('Fixed-point iteration', 'fixedpoint')]),
  ]),
  M('Term 3  Statistics', [
    M('13  Probability', [H('Counting'), W('Permutations and combinations', 'permcomb'), H('Probability'), W('Two events', 'prob2'), W("Total probability and Bayes' theorem", 'bayes')]), M('14  Discrete Distributions', [W('Table: mean and variance', 'discrete'), W('Binomial B(n, p)', 'binomial'), W('Poisson Po(λ)', 'poisson')]), M('15  Continuous Distributions', [W('Normal distribution', 'normal'), W('Find μ and σ from probabilities', 'normfind'), W('Normal approximation to the binomial', 'normapprox'), W('pdf: k, mean, variance, median', 'pdf')]),
    M('16  Sampling & Estimation', [W('Sampling distribution of a mean or proportion', 'sampling'), W('Unbiased estimates of μ and σ²', 'unbiased'), W('Confidence interval', 'ci'), W('Sample size and confidence level', 'cisize')]), M('17  Hypothesis Testing', [W('Test for a mean or proportion', 'htest'), H('Enrichment'), W('Exact binomial test: critical region, Type I / II', 'bintest')]), M('18  Correlation & Regression', [W('Correlation and regression', 'regression')]),
  ]),
];

const STPM_PLAIN = [
  M('General', [
    L('Define  f(x):=', '|:=', 'f(x):=x^2'),
    A('Clear variables', 'clearVars'),
    A('Clear history', 'clearHistory'),
    f('evalf', 'Decimal value', '1/3'),
    f('simplify', 'Simplify', 'sin(x)^2+cos(x)^2'),
    f('factor', 'Factor', 'x^2-4'), f('expand', 'Expand', '(x+1)^2'),
    L('Substitute', 'subst(|,x=)', 'subst(x^2,x=3)'),
  ]),
  M('Term 1  Algebra & Geometry', [
    M('1  Functions & Equations', [
      H('Functions'),
      L('Define  f(x):=', '|:=', 'f(x):=x^2'),
      L('Composite  f(g(x))', 'subst(f(x),x=|)', 'subst(x^2,x=x+1)'),
      L('Inverse (swap x and y)', 'solve(x=|,y)', 'solve(x=2*y+1,y)'),
      f('abs', 'Modulus |x|', '-3'),
      H('Equations & inequalities'),
      L('Solve equation', 'solve(|,x)', 'solve(x^2-4=0,x)'),
      L('Solve inequality', 'solve(|>0,x)', 'solve(x^2-4>0,x)'),
      L('Remainder (value at x=a)', 'subst(|,x=)', 'subst(x^3-2*x,x=2)'),
      L('Quotient (division)', 'quo(|,)', 'quo(x^3+1,x+1)'), L('Remainder (division)', 'rem(|,)', 'rem(x^3+1,x+2)'),
      f('factor', 'Factor', 'x^3-1'), f('expand', 'Expand', '(x+1)^3'),
      f('exp', 'eˣ', '1'), f('ln', 'ln', '2'), f('log10', 'log₁₀', '100'),
    ]),
    M('2  Sequences & Series', [
      L('Terms of a sequence', 'seq(|,n,1,6)', 'seq(2*n+1,n,1,6)'),
      L('Recurrence solution', 'rsolve(|,u(n),u(0)=)', 'rsolve(u(n+1)=2*u(n)+1,u(n),u(0)=1)'),
      H('Arithmetic'), L('uₙ = a+(n−1)d', '|+(n-1)*d', '2+(5-1)*3'), L('Sₙ = n/2 [2a+(n−1)d]', 'n/2*(2*|+(n-1)*d)', '5/2*(2*2+(5-1)*3)'),
      H('Geometric'), L('uₙ = a rⁿ⁻¹', '|*r^(n-1)', '2*3^(5-1)'), L('Sₙ = a(rⁿ−1)/(r−1)', '|*(r^n-1)/(r-1)', '2*(3^5-1)/(3-1)'), L('S∞ = a/(1−r)', '|/(1-r)', '2/(1-1/3)'),
      H('Series'),
      L('Σ sum', 'sum(|,k,1,n)', 'sum(k^2,k,1,10)'),
      L('Binomial (a+b)ⁿ', 'expand((|+b)^n)', 'expand((a+b)^4)'),
      L('Binomial (1+x)ⁿ series', 'taylor((1+x)^(|),x=0,4)', 'taylor((1+x)^(1/2),x=0,4)'),
    ]),
    M('3  Matrices', [
      H('Create'), L('2×2', '[[|,],[,]]', MAT2), L('3×3', '[[|,,],[,,],[,,]]', MAT3), L('Identity', 'idn(|)', 'idn(3)'),
      H('Operations'), f('det', 'Determinant', MAT3), A('Determinant  (step by step)', 'determinant'), f('inv', 'Inverse', MAT3), f('trans', 'Transpose', MAT3),
      A('Inverse by the adjoint  (step by step)', 'adjoint'),
      L('Adjoint (adj A = det A × A⁻¹)', 'normal(det(|)*inv())', 'normal(det(' + MAT3 + ')*inv(' + MAT3 + '))'),
      H('Systems of equations'),
      A('Row operations  (step by step)', 'rowops'),
      A('Row operations  (with variables)', 'rowopsym'),
      f('rref', 'Row-reduce augmented matrix', '[[2,1,0,1],[1,3,1,2],[0,1,4,3]]'),
      L('Gaussian solve', 'linsolve([|],[x,y,z])', 'linsolve([x+y+z=6,x-y+z=2,2*x+y-z=1],[x,y,z])'),
      L('Matrix equation  A⁻¹B', 'inv(|)*', 'inv(' + MAT3 + ')*[[1],[2],[3]]'),
    ]),
    M('4  Complex Numbers', [
      H('Cartesian form'),
      f('re', 'Real part', '3+4*i'), f('im', 'Imaginary part', '3+4*i'), f('conj', 'Conjugate', '3+4*i'),
      L('Solve polynomial (complex)', 'csolve(|,x)', 'csolve(x^2+2*x+5=0,x)'),
      H('Polar form'),
      f('abs', 'Modulus  r', '3+4*i'), f('arg', 'Argument  θ', '3+4*i'),
      f('polar_complex', 'Polar form  [r, θ]', '3+4*i'),
      L('de Moivre  zⁿ', 'normal((|)^n)', 'normal((1+i)^8)'),
      L('nth roots of w', 'csolve(z^n=|,z)', 'csolve(z^3=8,z)'),
    ]),
    M('5  Analytic Geometry', [
      H('Conics (standard forms)'),
      L('Parabola', '(y-k)^2=4*a*(x-h)'), L('Ellipse', '(x-h)^2/a^2+(y-k)^2/b^2=1'), L('Hyperbola', '(x-h)^2/a^2-(y-k)^2/b^2=1'),
      L('Circle / conic → solve for y', 'solve(|,y)', 'solve(x^2+y^2=4,y)'),
      H('Parametric & polar'),
      L('Eliminate the parameter', 'eliminate([x=|,y=],t)', 'eliminate([x=t^2,y=2*t],t)'),
      L('Polar → Cartesian', 'x=r*cos(θ)'),
    ]),
    M('6  Vectors', [
      H('Vectors in 3D'),
      L('Vector  [x,y,z]', '[|,,]', '[1,2,3]'),
      f('norm', 'Magnitude', '[1,2,2]'), f('unitV', 'Unit vector', '[1,2,2]'),
      L('Scalar (dot) product', 'dot(|,)', 'dot([1,2,3],[4,5,6])'),
      L('Vector (cross) product', 'cross(|,)', 'cross([1,2,3],[4,5,6])'),
      L('Angle between vectors', 'acos(dot(|,)/(norm()*norm()))', 'acos(dot([1,0,0],[1,1,0])/(norm([1,0,0])*norm([1,1,0])))'),
      H('Lines & planes'),
      L('Line  r = a + λb', '[|,,]+t*[,,]', '[1,2,3]+t*[1,0,1]'),
      L('Plane  r·n = d', 'dot([x,y,z],[|,,])=', 'dot([x,y,z],[1,2,3])=4'),
    ]),
  ]),
  M('Term 2  Calculus', [
    M('7  Limits & Continuity', [
      L('Limit  x → a', 'limit(|,x,a)', 'limit(sin(x)/x,x,0)'),
      L('Left limit  x → a⁻', 'limit(|,x,a,-1)', 'limit(1/x,x,0,-1)'),
      L('Right limit  x → a⁺', 'limit(|,x,a,1)', 'limit(1/x,x,0,1)'),
      L('Limit  x → ∞', 'limit(|,x,inf)', 'limit(1/x,x,inf)'),
      L('Limit  x → −∞', 'limit(|,x,-inf)', 'limit(1/x,x,-inf)'),
      L('Piecewise  when(c,a,b)', 'when(|,,)', 'when(1>0,1,2)'),
    ]),
    M('8  Differentiation', [
      L('Derivative', 'diff(|,x)', 'diff(x^3,x)'),
      L('Second derivative', 'diff(|,x,2)', 'diff(x^3,x,2)'),
      L('Implicit  dy/dx  (F(x,y)=0)', 'implicitd(|)', 'implicitd(x^2+y^2-1)'),
      L('Gradient at x = a', 'subst(diff(|,x),x=)', 'subst(diff(x^3,x),x=2)'),
      H('Curve sketching'),
      L('Stationary points  f′=0', 'solve(diff(|,x)=0,x)', 'solve(diff(x^3-3*x,x)=0,x)'),
      L('Increasing  f′>0', 'solve(diff(|,x)>0,x)', 'solve(diff(x^3-3*x,x)>0,x)'),
      L('Inflexion  f″=0', 'solve(diff(|,x,2)=0,x)', 'solve(diff(x^3-3*x,x,2)=0,x)'),
      L('Local max / min', 'extrema(|,x)', 'extrema(x^3-3*x,x)'),
      L('Vertical asymptotes', 'vertical_asymptote(|,x)', 'vertical_asymptote(1/(x-1),x)'),
      L('Horizontal asymptotes', 'horizontal_asymptote(|,x)', 'horizontal_asymptote(1/(x-1),x)'),
      L('Oblique asymptote', 'slant_asymptote(|,x)', 'slant_asymptote((x^2+1)/(x-1),x)'),
      H('Inverse trig'),
      L('d/dx sin⁻¹x', 'diff(asin(x),x)'), L('d/dx cos⁻¹x', 'diff(acos(x),x)'), L('d/dx tan⁻¹x', 'diff(atan(x),x)'),
    ]),
    M('9  Integration', [
      L('Indefinite  ∫ dx', 'integrate(|,x)', 'integrate(x^2,x)'),
      L('Definite  ∫ₐᵇ dx', 'integrate(|,x,a,b)', 'integrate(x^2,x,0,3)'),
      H('Techniques'),
      L('Partial fractions', 'partfrac(|)', 'partfrac(1/(x^2-1))'),
      L('By parts  ∫u dv', 'ibpdv(|,)', 'ibpdv(x*exp(x),exp(x))'),
      L('Trig identities', 'tlin(|)', 'tlin(sin(x)^2)'),
      L('Substitute', 'subst(|,x=)', 'subst(x^2,x=2*u)'),
      H('Applications'),
      L('Area between curves', 'integrate(|-(),x,a,b)', 'integrate(x-(x^2),x,0,1)'),
      L('Volume about x-axis', 'pi*integrate((|)^2,x,a,b)', 'pi*integrate((x)^2,x,0,1)'),
      L('Volume about y-axis', 'pi*integrate((|)^2,y,a,b)', 'pi*integrate((y)^2,y,0,1)'),
    ]),
    M('10  Differential Equations', [
      L('Solve  dy/dx = …', "desolve(y'=|,x,y)", "desolve(y'=x*y,x,y)"),
      L('With initial condition', "desolve([y'=|,y(0)=1],x,y)", "desolve([y'=y,y(0)=1],x,y)"),
      L('Linear: integrating factor', 'exp(integrate(|,x))', 'exp(integrate(2*x,x))'),
    ]),
    M('11  Maclaurin Series', [
      L('Series to n terms', 'taylor(|,x=0,5)', 'taylor(sin(x),x=0,5)'),
      H('Standard series'),
      L('eˣ', 'taylor(exp(x),x=0,5)'), L('ln(1+x)', 'taylor(ln(1+x),x=0,5)'),
      L('sin x', 'taylor(sin(x),x=0,6)'), L('cos x', 'taylor(cos(x),x=0,6)'),
      L('(1+x)ⁿ', 'taylor((1+x)^(|),x=0,4)', 'taylor((1+x)^(1/2),x=0,4)'),
      H('Applications'),
      L('Limit using series', 'limit(|,x,0)', 'limit((exp(x)-1)/x,x,0)'),
      L('Approximate ∫ₐᵇ', 'integrate(taylor(|,x=0,6),x,a,b)', 'integrate(taylor(sin(x),x=0,6),x,0,1)'),
    ]),
    M('12  Numerical Methods', [
      L('Sign change  f(a)·f(b)', 'subst(|,x=a)*subst(,x=b)', 'subst(x^3-x-1,x=1)*subst(x^3-x-1,x=2)'),
      L('Newton–Raphson root', 'newton(|,x,x0)', 'newton(x^3-x-1,x,1.5)'),
      L('Trapezium rule', 'trapezoid(|,x=a..b,n)', 'trapezoid(x^2,x=0..1,4)'),
      L("Simpson's rule", 'simpson(|,x=a..b,n)', 'simpson(x^2,x=0..1,4)'),
      L('Exact integral (compare)', 'integrate(|,x,a,b)', 'integrate(x^2,x,0,1)'),
    ]),
  ]),
  M('Term 3  Statistics', [
    M('13  Probability', [
      L('Factorial  n!', '|!', '5!'), L('Permutations  nPr', 'nPr(|,)', 'nPr(5,2)'), L('Combinations  nCr', 'nCr(|,)', 'nCr(5,2)'),
      L('P(A∪B)', '|+-', '0.4+0.5-0.2'),
      L('P(A|B)', '|/', '0.2/0.5'),
      L("Bayes' theorem", '(|*)/', '(0.9*0.01)/0.05'),
    ]),
    M('14  Discrete Distributions', [
      L('Binomial  P(X=r)', 'binomial(|,,)', 'binomial(10,0.3,3)'),
      L('Binomial  P(X≤r)', 'binomial_cdf(|,,)', 'binomial_cdf(10,0.3,3)'),
      L('Poisson  P(X=r)', 'poisson(|,)', 'poisson(2,3)'),
      L('Poisson  P(X≤r)', 'poisson_cdf(|,)', 'poisson_cdf(2,3)'),
      H('Mean & variance'),
      L('E(X) from table', 'dot([|],[])', 'dot([1,2,3],[0.2,0.5,0.3])'),
      L('E(X²) from table', 'dot([|]^2,[])', 'dot([1,2,3]^2,[0.2,0.5,0.3])'),
      L('Binomial mean  np', '|*', '10*0.3'), L('Binomial variance  npq', '|*(1-)', '10*0.3*(1-0.3)'),
    ]),
    M('15  Continuous Distributions', [
      L('P(a<X<b) from pdf', 'integrate(|,x,a,b)', 'integrate(2*x,x,0,1/2)'),
      L('cdf from pdf', 'integrate(|,t,0,x)', 'integrate(2*t,t,0,x)'),
      L('E(X)', 'integrate(x*(|),x,a,b)', 'integrate(x*(2*x),x,0,1)'),
      H('Normal'),
      L('P(X<x)', 'normald_cdf(μ,σ,|)', 'normald_cdf(0,1,1.96)'),
      L('P(a<X<b)', 'normal_cdf(0,1,|,)', 'normal_cdf(0,1,-1,1)'),
      L('Inverse  P(X<x)=p', 'normald_icdf(0,1,|)', 'normald_icdf(0,1,0.975)'),
      L('Standardise  z', '(|-μ)/σ', '(7-5)/2'),
    ]),
    M('16  Sampling & Estimation', [
      L('Sample mean', 'mean(|)', 'mean([1,2,3,4])'),
      L('Unbiased variance  s²', 'variance([|])*n/(n-1)', 'variance([1,2,3,4])*4/3'),
      L('Sample std deviation  s', 'stddev(|)', 'stddev([1,2,3,4])'),
      H('Confidence interval'),
      L('z critical value', 'normald_icdf(0,1,|)', 'normald_icdf(0,1,0.975)'),
      L('t critical value', 'student_icdf(|,)', 'student_icdf(9,0.975)'),
      L('Margin of error (z)', '|*σ/sqrt(n)', '1.96*2/sqrt(25)'),
      L('Sample size', 'ceil((|*σ/E)^2)', 'ceil((1.96*2/0.5)^2)'),
    ]),
    M('17  Hypothesis Testing', [
      L('z statistic (mean)', '(|-μ)/(σ/sqrt(n))', '(52-50)/(4/sqrt(25))'),
      L('t statistic (mean)', '(|-μ)/(s/sqrt(n))', '(52-50)/(4/sqrt(25))'),
      L('z statistic (proportion)', '(|-p)/sqrt(p*(1-p)/n)', '(0.6-0.5)/sqrt(0.5*(1-0.5)/100)'),
      H('p-value & critical value'),
      L('p-value, upper tail', '1-normald_cdf(0,1,|)', '1-normald_cdf(0,1,1.5)'),
      L('p-value, two-tailed', '2*(1-normald_cdf(0,1,abs(|)))', '2*(1-normald_cdf(0,1,abs(1.5)))'),
      L('z critical value', 'normald_icdf(0,1,|)', 'normald_icdf(0,1,0.95)'),
      L('t critical value', 'student_icdf(|,)', 'student_icdf(9,0.95)'),
    ]),
    M('18  Correlation & Regression', [
      L('Pearson  r', 'correlation(|,)', 'correlation([1,2,3,4],[2,4,5,8])'),
      L('Spearman  rₛ', 'correlation(ranks(|),ranks())', 'correlation(ranks([1,2,3,4]),ranks([2,4,5,8]))'),
      L('Regression  y = a + bx', 'linear_regression(|,)', 'linear_regression([1,2,3,4],[2,4,5,8])'),
      H('Transformations'),
      L('ln y', 'ln(|)', 'ln(2)'), L('1/x', '1/(|)', '1/2'), L('x²', '(|)^2', '2^2'),
    ]),
  ]),
];

const stpmGraph = [
  M('Analyze graph', [A('Zero', 'g:gZero'), A('Minimum', 'g:gMin'), A('Maximum', 'g:gMax'), A('Intersection', 'g:gInt')]),
  M('View', [A('Zoom in', 'g:gIn'), A('Zoom out', 'g:gOut'), A('Fit', 'g:gFit'), A('Reset', 'g:gReset')]),
  A('Trace', 'g:gTrace'),
  A('Edit functions', 'g:gEdit'),
];

export { STPM_PLAIN };

for (const term of stpmCalc.slice(1)) for (const ch of term.items) { const n = parseInt(ch.l, 10); ch.items.unshift(A('Formula page', 'formulas:' + n)); }
stpmCalc[0].items.push(A('Formula booklet  (all chapters)', 'formulas:0'));

export const PROFILES = {
  stpm: { name: 'STPM954', calc: { l: 'Calculator  ·  STPM 954', items: stpmCalc }, graph: { l: 'Graphs  ·  STPM 954', items: stpmGraph } },
};

/** All leaves of a tree with their breadcrumb path (used by menutest.html). */
export function* leaves(items, path = []) {
  for (const it of items) {
    if (it.h) continue;
    if (it.items) yield* leaves(it.items, [...path, it.l]);
    else if (it.i) yield { path: [...path, it.l].join(' › '), i: it.i, t: it.t };
  }
}
