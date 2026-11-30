// F1..F5 function menus (TI-89 style). Each item inserts text; "|" marks the caret.
// {h} = section header, {action} = run a command instead of inserting text.
// Every name here was checked against the Giac build.
const i = (l, ins = l) => ({ l, i: ins });
const f = (name, label = name) => ({ l: label, i: `${name}(|)` });
const h = (text) => ({ h: text });

export const MENUS = [
  {
    key: 'F1', name: 'Algebra', items: [
      i('solve', 'solve(|,x)'), i('csolve', 'csolve(|,x)'),
      f('factor'), f('expand'),
      f('simplify'), f('normal'),
      f('partfrac'), f('comDenom', 'comDenom'),
      i('collect', 'collect(|,x)'), i('subst', 'subst(|,x=)'),
      i('zeros', 'zeros(|,x)'), i('coeff', 'coeff(|,x,n)'),
      i('degree', 'degree(|,x)'), i('solve sys', 'solve([|],[x,y])'),
      i('gcd', 'gcd(|,)'), i('lcm', 'lcm(|,)'),
    ],
  },
  {
    key: 'F2', name: 'Calc', items: [
      i('d/dx', 'diff(|,x)'), i('d²/dx²', 'diff(|,x,2)'),
      i('∫ dx', 'integrate(|,x)'), i('∫ a→b', 'integrate(|,x,a,b)'),
      i('limit', 'limit(|,x,0)'), i('limit x→∞', 'limit(|,x,inf)'),
      i('Σ sum', 'sum(|,k,1,n)'), i('∏ product', 'product(|,k,1,n)'),
      i('taylor', 'taylor(|,x=0,5)'), i('desolve', "desolve(|,x,y)"),
      i('extrema', 'extrema(|,x)'), i('arc length', 'arclen(|,x,a,b)'),
    ],
  },
  {
    key: 'F3', name: 'Trig', items: [
      f('sin'), f('cos'), f('tan'),
      f('asin', 'sin⁻¹'), f('acos', 'cos⁻¹'), f('atan', 'tan⁻¹'),
      f('sinh'), f('cosh'), f('tanh'),
      f('exp', 'eˣ'), f('ln'), f('log10', 'log₁₀'),
      f('texpand', 'trig expand'), f('tcollect', 'trig collect'),
      f('tlin', 'linearize'), f('sqrt', '√'),
    ],
  },
  {
    key: 'F4', name: 'Matrix', items: [
      i('[ ] list', '[|]'), i('2×2', '[[|,],[,]]'),
      i('3×3', '[[|,,],[,,],[,,]]'), i('identity', 'idn(|)'),
      f('det'), f('inv'),
      f('trans', 'transpose'), f('rref'),
      f('trace'), f('rank'),
      f('eigenvals', 'eigenvalues'), f('eigenvects', 'eigenvectors'),
      i('charpoly', 'charpoly(|,x)'), f('norm'),
      i('dot', 'dot(|,)'), i('cross', 'cross(|,)'),
    ],
  },
  {
    key: 'F5', name: 'Other', items: [
      h('Number'),
      f('floor'), f('ceil', 'ceiling'),
      i('round', 'round(|,2)'), f('abs'),
      f('sign'), i('n!', '|!'),
      i('nCr', 'nCr(|,)'), i('nPr', 'nPr(|,)'),
      i('quotient', 'iquo(|,)'), i('remainder', 'irem(|,)'),
      f('isprime', 'prime?'), f('ifactor', 'prime factors'),
      f('idivis', 'divisors'), i('random', 'randint(1,6)'),
      h('Complex'),
      f('re', 'real part'), f('im', 'imag part'),
      f('conj', 'conjugate'), f('arg', 'argument'),
      h('Lists & stats'),
      f('mean'), f('stddev', 'std dev'),
      f('sort'), i('seq', 'seq(|,k,1,n)'),
      h('Session'),
      { l: 'Clear variables', action: 'clear' },
    ],
  },
];
