// Lesson: integration by parts (STPM 954, Term 2, topic 9). Plain data, rendered by viewer.js.
// In maths strings '@' stands for a backslash (the build tooling in this project mangles literal backslashes).
// Inline maths goes between $ signs. Colours match the by-parts wizard: u blue, dv orange, du purple, v teal.
import { partsAreas, CU, CDV, CDU, CV } from './figures.js';

const u = (t) => `@textcolor{${CU}}{${t}}`, dv = (t) => `@textcolor{${CDV}}{${t}}`, du = (t) => `@textcolor{${CDU}}{${t}}`, v = (t) => `@textcolor{${CV}}{${t}}`;
const wiz = (f, uu, a = '', b = '') => ({ id: 'integparts', preset: { f, u: uu, a, b } });

export const IBP = {
  id: 'ibp',
  term: 2, topic: '9  Integration',
  title: 'Integration by parts',
  blurb: 'Integrate a product by undoing the product rule.',
  minutes: 35,
  blocks: [
    { t: 'h', text: '1. The problem' },
    { t: 'p', text: 'You can integrate $x^{2}$, $e^{x}$ and $@sin x$ one at a time. But what about the **product** $x e^{x}$?' },
    { t: 'p', text: 'No standard result fits, and substitution does not help: there is no bracket whose derivative is also sitting in the integrand. We need a new idea.' },
    { t: 'idea', title: 'The idea', text: 'Differentiating a product gives **two** terms (the product rule). So integrating a product should mean **undoing the product rule**.' },

    { t: 'h', text: '2. Where the formula comes from' },
    { t: 'p', text: 'Take two functions $u$ and $v$ of $x$. Follow the lines one at a time.' },
    {
      t: 'derive', steps: [
        { tex: `@dfrac{d}{dx}(${u('u')}${v('v')}) = ${u('u')}@dfrac{d${v('v')}}{dx} + ${v('v')}@dfrac{d${u('u')}}{dx}`, why: 'The product rule.' },
        { tex: `${u('u')}${v('v')} = @int ${u('u')}@dfrac{d${v('v')}}{dx}@,dx + @int ${v('v')}@dfrac{d${u('u')}}{dx}@,dx`, why: 'Integrate both sides with respect to $x$. Integrating undoes differentiating, so the left side gives back $uv$.' },
        { tex: `${u('u')}${v('v')} = @int ${u('u')}@,d${v('v')} + @int ${v('v')}@,d${u('u')}`, why: 'Write $dv = (dv/dx)\\,dx$ and $du = (du/dx)\\,dx$.' },
        { tex: `@boxed{@int ${u('u')}@,${dv('dv')} = ${u('u')}${v('v')} - @int ${v('v')}@,${du('du')}}`, why: 'Move the second integral across: this is **integration by parts**.' },
      ],
    },
    { t: 'p', text: 'It also has a picture. Plot $u$ against $v$. The curve cuts a rectangle of area $uv$ into two pieces: the area under the curve is $@int u\\,dv$, and the area to the left of it is $@int v\\,du$.' },
    { t: 'figure', build: partsAreas(), caption: 'Rectangle = (area under the curve) + (area to the left of the curve): $uv = @int u\\,dv + @int v\\,du$.' },
    { t: 'idea', title: 'The trade', text: 'We swap the integral we **cannot** do, $@int u\\,dv$, for another one, $@int v\\,du$. It only helps if the new integral is **simpler**. So the whole skill is choosing $u$ well.' },

    { t: 'h', text: '3. Choosing u and dv' },
    { t: 'p', text: 'Split the integrand into two parts. Call one part $u$ (you will **differentiate** it) and the rest $dv$ (you will **integrate** it). Two rules:' },
    { t: 'list', items: ['You must be able to **integrate** $dv$.', 'Differentiating $u$ should make it **simpler**.'] },
    { t: 'p', text: 'A handy order of preference for $u$ is **LIATE**: take $u$ from the first type you see in this list.' },
    {
      t: 'table', head: ['', 'Type', 'Example', 'Why it is a good u'], rows: [
        ['L', 'Logarithm', '$@ln x$', 'derivative $1/x$ is algebraic'],
        ['I', 'Inverse trig', '$@tan^{-1}x$', 'derivative is a fraction'],
        ['A', 'Algebraic (polynomial)', '$x^{2}$', 'each derivative lowers the power'],
        ['T', 'Trigonometric', '$@sin x$', 'cycles, never gets simpler'],
        ['E', 'Exponential', '$e^{x}$', 'stays the same'],
      ],
    },
    { t: 'warn', title: 'What goes wrong with the wrong choice?', text: 'For $@int x e^{x}\\,dx$ try $u = e^{x}$ and $dv = x\\,dx$. Then $du = e^{x}dx$ and $v = x^{2}/2$, so the new integral is $@int @tfrac{1}{2}x^{2}e^{x}\\,dx$: **worse** than we started (the power of $x$ went **up**). With $u = x$ the power goes **down** and the integral becomes easy.' },
    { t: 'choose', id: 'ibp-c1', q: 'For $@int x@cos x\\,dx$, which part should be $u$?', options: [
      { label: '$u = x$', ok: true, why: 'Yes. $x$ is algebraic (A) and comes before trigonometric (T) in LIATE. Its derivative is just 1, and $@cos x$ is easy to integrate.' },
      { label: '$u = @cos x$', ok: false, why: 'Then $dv = x\\,dx$ and $v = x^{2}/2$: the new integral has $x^{2}@sin x$, which is harder. Differentiate the polynomial instead.' },
    ] },
    { t: 'choose', id: 'ibp-c2', q: 'For $@int @ln x\\,dx$ there seems to be only one part. What do we do?', options: [
      { label: '$u = @ln x$ and $dv = dx$ (that is, $dv = 1\\,dx$)', ok: true, why: 'Yes. Any function can be written as $1\\times$ itself. $@ln x$ is L, so it is $u$; then $v = x$ and $du = dx/x$.' },
      { label: '$u = 1$ and $dv = @ln x\\,dx$', ok: false, why: 'We cannot integrate $@ln x$ yet: that is the very integral we are trying to find.' },
    ] },
    { t: 'choose', id: 'ibp-c3', q: 'For $@int x^{2}e^{x}\\,dx$, which is the better $u$, and what happens?', options: [
      { label: '$u = x^{2}$; we will need to use parts **twice**', ok: true, why: 'Yes. Differentiating $x^{2}$ gives $2x$, then $2$: each round the power drops, so it takes two rounds.' },
      { label: '$u = e^{x}$', ok: false, why: 'Then $dv = x^{2}dx$ and the power of $x$ goes up to $x^{3}$. Always pick the polynomial as $u$ when the other part is $e^{x}$.' },
    ] },

    { t: 'h', text: '4. Worked examples' },
    {
      t: 'example', title: 'Example 1: a polynomial times an exponential',
      problem: '@int x e^{2x}\\,dx',
      outline: [
        { tex: `${u('u = x')},@qquad ${dv('dv = e^{2x}@,dx')}`, why: 'LIATE: $x$ is A, $e^{2x}$ is E, so $u = x$.' },
        { tex: `${du('du = dx')},@qquad ${v('v = @tfrac{1}{2}e^{2x}')}`, why: 'Differentiate $u$; integrate $dv$ (no constant needed).' },
        { tex: `@int x e^{2x}dx = ${u('x')}${v('@cdot @tfrac{1}{2}e^{2x}')} - @int ${v('@tfrac{1}{2}e^{2x}')}${du('dx')}`, why: 'Put the four pieces into $uv - @int v\\,du$.' },
        { tex: `= @tfrac{1}{2}xe^{2x} - @tfrac{1}{4}e^{2x} + C`, why: 'The new integral is standard. Do not forget $+C$.' },
        { tex: `@dfrac{d}{dx}@left(@tfrac{1}{2}xe^{2x} - @tfrac{1}{4}e^{2x}@right) = @tfrac{1}{2}e^{2x} + xe^{2x} - @tfrac{1}{2}e^{2x} = xe^{2x}`, why: '**Check** by differentiating: we get the original integrand back.' },
      ],
      wizard: wiz('x*exp(2*x)', 'x'),
    },
    {
      t: 'example', title: 'Example 2: a definite integral',
      problem: '@int_{0}^{@pi} x@sin x\\,dx',
      outline: [
        { tex: `${u('u = x')},@qquad ${dv('dv = @sin x@,dx')}`, why: '$x$ is A, $@sin x$ is T: $u = x$.' },
        { tex: `${du('du = dx')},@qquad ${v('v = -@cos x')}`, why: 'Differentiate $u$; integrate $dv$.' },
        { tex: `@int_{0}^{@pi} x@sin x\\,dx = @Big[${u('x')}(${v('-@cos x')})@Big]_{0}^{@pi} - @int_{0}^{@pi}(${v('-@cos x')})${du('dx')}`, why: 'The limits go on the $uv$ bracket **and** on the new integral.' },
        { tex: `= (@pi - 0) + @int_{0}^{@pi}@cos x\\,dx = @pi + [@sin x]_{0}^{@pi} = @pi`, why: '$-x@cos x$ at $@pi$ is $@pi$; at $0$ it is $0$. Then $@sin @pi - @sin 0 = 0$.' },
      ],
      wizard: wiz('x*sin(x)', 'x', '0', 'pi'),
    },
    {
      t: 'example', title: 'Example 3: a single function (the "times 1" trick)',
      problem: '@int @ln x\\,dx',
      outline: [
        { tex: `${u('u = @ln x')},@qquad ${dv('dv = 1@,dx')}`, why: 'Write $@ln x = @ln x\\times 1$. $@ln x$ is L, so it is $u$.' },
        { tex: `${du('du = @tfrac{1}{x}dx')},@qquad ${v('v = x')}`, why: 'Differentiate $u$; integrate $dv$.' },
        { tex: `@int @ln x\\,dx = ${u('@ln x')}${v('@cdot x')} - @int ${v('x')}@cdot ${du('@tfrac{1}{x}dx')} = x@ln x - @int 1\\,dx`, why: 'The $x$ cancels with the $1/x$: the new integral is trivial.' },
        { tex: `= x@ln x - x + C`, why: 'Done. Check: $@frac{d}{dx}(x@ln x - x) = @ln x + 1 - 1 = @ln x$.' },
      ],
      wizard: wiz('ln(x)', 'ln(x)'),
    },
    {
      t: 'example', title: 'Example 4: parts twice',
      problem: '@int x^{2}e^{x}\\,dx',
      outline: [
        { tex: `${u('u = x^{2}')},@ ${dv('dv = e^{x}dx')}@qquad@Rightarrow@qquad ${du('du = 2x@,dx')},@ ${v('v = e^{x}')}`, why: 'Polynomial first (A before E).' },
        { tex: `@int x^{2}e^{x}dx = x^{2}e^{x} - 2@int xe^{x}dx`, why: 'The new integral still has a product, but the power has **dropped** from 2 to 1: use parts again.' },
        { tex: `@int xe^{x}dx = xe^{x} - e^{x}`, why: 'Second round: $u = x$, $dv = e^{x}dx$.' },
        { tex: `@int x^{2}e^{x}dx = x^{2}e^{x} - 2(xe^{x} - e^{x}) + C = e^{x}(x^{2} - 2x + 2) + C`, why: 'Put it together and take out the common factor $e^{x}$.' },
      ],
      wizard: wiz('x^2*exp(x)', 'x^2'),
    },

    { t: 'h', text: '5. Common mistakes' },
    { t: 'warn', title: 'The minus sign', text: 'The formula is $uv$ **minus** $@int v\\,du$. The minus sign is the most often forgotten step. When $v$ is itself negative (like $-@cos x$) the two minus signs combine to a plus: watch Example 2.' },
    { t: 'warn', title: 'Limits in a definite integral', text: 'The limits apply to $uv$ as well as to the new integral. Write $[uv]_{a}^{b} - @int_{a}^{b} v\\,du$.' },
    { t: 'warn', title: 'Forgetting to check', text: 'Differentiating the answer takes one minute and catches nearly every slip. If you do not get the original integrand back, look at the signs first.' },

    { t: 'h', text: '6. Your turn' },
    { t: 'p', text: 'Type your answer using the keys on the left, then press **Check**. Stuck? Use **Hint**. **Show solution** opens the wizard so you can see every step.' },
    {
      t: 'exercise', id: 'ibp-1', q: 'Find $@int x e^{3x}\\,dx$.', kind: 'antiderivative', f: 'x*exp(3*x)',
      hints: ['Which part gets simpler when you differentiate it? That is $u$.', 'Take $u = x$ and $dv = e^{3x}dx$. Then $du = dx$ and $v = @tfrac{1}{3}e^{3x}$.', 'Answer shape: $@tfrac{1}{3}xe^{3x} - @tfrac{1}{9}e^{3x}$.'],
      solution: wiz('x*exp(3*x)', 'x'), sample: 'x*exp(3*x)/3-exp(3*x)/9', wrong: ['x*exp(3*x)/3', 'x*exp(3*x)'],
    },
    {
      t: 'exercise', id: 'ibp-2', q: 'Find $@int x@sin 2x\\,dx$.', kind: 'antiderivative', f: 'x*sin(2*x)',
      hints: ['$u = x$ (A before T). So $dv = @sin 2x\\,dx$.', 'Integrating $@sin 2x$ gives $-@tfrac{1}{2}@cos 2x$. Remember the minus sign in the formula.'],
      solution: wiz('x*sin(2*x)', 'x'), sample: '-x*cos(2*x)/2+sin(2*x)/4', wrong: ['-x*cos(2*x)/2', 'x*cos(2*x)/2-sin(2*x)/4'],
    },
    {
      t: 'exercise', id: 'ibp-3', q: 'Find $@int x^{2}@ln x\\,dx$.', kind: 'antiderivative', f: 'x^2*ln(x)',
      hints: ['LIATE: logarithm comes first, so $u = @ln x$ and $dv = x^{2}dx$. (Here the polynomial is $dv$!)', '$du = @tfrac{1}{x}dx$ and $v = @tfrac{1}{3}x^{3}$. In $@int v\\,du$ the $x$ cancels.'],
      solution: wiz('x^2*ln(x)', 'ln(x)'), sample: 'x^3*ln(x)/3-x^3/9', wrong: ['x^3*ln(x)/3', 'x^3*ln(x)/3-x^3/3'],
    },
    {
      t: 'exercise', id: 'ibp-4', q: 'Evaluate $@int_{0}^{1} x e^{x}\\,dx$. Give the exact value.', kind: 'value', value: '1',
      hints: ['$u = x$, $dv = e^{x}dx$. The antiderivative is $xe^{x} - e^{x}$.', 'Substitute the limits: $(e - e) - (0 - 1)$.'],
      solution: wiz('x*exp(x)', 'x', '0', '1'), sample: '1', wrong: ['exp(1)', '0'],
    },
    {
      t: 'exercise', id: 'ibp-5', q: 'Challenge: find $@int x^{2}@sin x\\,dx$ (you will use parts twice).', kind: 'antiderivative', f: 'x^2*sin(x)',
      hints: ['$u = x^{2}$, $dv = @sin x\\,dx$. After the first round you get $-x^{2}@cos x + 2@int x@cos x\\,dx$.', 'Use parts again on $@int x@cos x\\,dx$ (that was a choose question earlier).'],
      solution: wiz('x^2*sin(x)', 'x^2'), sample: '-x^2*cos(x)+2*x*sin(x)+2*cos(x)', wrong: ['-x^2*cos(x)', '-x^2*cos(x)+2*x*sin(x)'],
    },

    { t: 'h', text: '7. Exam-style question' },
    { t: 'p', text: '**Question.** (a) Find $@int x e^{-x}\\,dx$. [3 marks]  (b) Hence evaluate $@int_{0}^{1} x e^{-x}\\,dx$, giving your answer in terms of $e$. [2 marks]' },
    {
      t: 'exercise', id: 'ibp-6a', q: '(a) Find $@int x e^{-x}\\,dx$.', kind: 'antiderivative', f: 'x*exp(-x)',
      hints: ['$u = x$, $dv = e^{-x}dx$, so $v = -e^{-x}$. Two minus signs appear.'],
      solution: wiz('x*exp(-x)', 'x'), sample: '-x*exp(-x)-exp(-x)', wrong: ['-x*exp(-x)', 'x*exp(-x)+exp(-x)'],
    },
    {
      t: 'exercise', id: 'ibp-6b', q: '(b) Hence evaluate $@int_{0}^{1} x e^{-x}\\,dx$. Type the exact value (use $e$ for the number $e$).', kind: 'value', value: '1-2*exp(-1)',
      hints: ['"Hence" means: use your answer to (a). Put the limits 1 and 0 into $-xe^{-x} - e^{-x}$.', 'At 1: $-e^{-1} - e^{-1} = -2e^{-1}$. At 0: $-1$. Subtract.'],
      solution: wiz('x*exp(-x)', 'x', '0', '1'), sample: '1-2*exp(-1)', wrong: ['1-exp(-1)', '2*exp(-1)'],
    },

    { t: 'h', text: 'Summary' },
    { t: 'idea', title: 'Integration by parts', text: '$@int u\\,dv = uv - @int v\\,du$' },
    { t: 'list', items: ['**Choose** $u$ (LIATE) so that $du$ is simpler; the rest is $dv$ and must be integrable.', '**Find** $du$ by differentiating and $v$ by integrating.', '**Apply** the formula, with limits on both parts for a definite integral.', '**Finish** the new integral. If a product remains, repeat.', '**Check** by differentiating.'] },
    { t: 'cta', text: 'Try the wizard on an integral of your own: it asks for $u$ and shows every step.', wizard: { id: 'integparts', preset: {} }, label: 'Open the by-parts wizard' },
  ],
};
