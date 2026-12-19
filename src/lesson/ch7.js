// Chapter 7 lesson: limits and continuity. Written for STPM Mathematics (T) Semester 2, original examples.
// `chk: [f, a, value]` (examples and practice) is checked numerically by test/lesson.node.mjs: f(x) as x -> a from both sides.
const r = String.raw;
const BLUE = '#1769c9', GREEN = '#1e8e3e', ORANGE = '#e8590c';

export const CH7 = {
  n: 7,
  title: 'Limits and Continuity',
  intro: r`Read the sections in order. Each one starts with a very simple idea, then adds one new difficulty at a time. Try every example yourself before you tap **Show solution**, then do the practice questions.`,
  sections: [
    // ---------------------------------------------------------------------------------------------------------------------
    {
      h: 'What does a limit mean?',
      blocks: [
        { p: r`Take the function $f(x) = 2x + 1$. What happens to $f(x)$ when $x$ gets very close to $3$? Try numbers just below $3$ and just above $3$.` },
        { table: { f: (x) => 2 * x + 1, a: 3, below: [2.9, 2.99, 2.999], above: [3.1, 3.01, 3.001], caption: r`$f(x)$ gets closer and closer to $7$ from both sides.` } },
        { p: r`We say: **the limit of $f(x)$ as $x$ tends to $3$ is $7$**, and write` },
        { tex: r`\lim_{x \to 3} (2x + 1) = 7` },
        { rule: { title: 'Limit', note: r`$\displaystyle\lim_{x \to a} f(x) = L$ means: $f(x)$ can be made as close to $L$ as we like by taking $x$ close enough to $a$ (on **both** sides of $a$, but not equal to $a$).` } },
        { ex: { level: 'Simplest', q: r`Complete the table to estimate $\displaystyle\lim_{x \to 1} (3x - 1)$.`, chk: [(x) => 3 * x - 1, 1, 2],
          steps: [
            [r`x = 0.9:\ 3(0.9) - 1 = 1.7 \qquad x = 1.1:\ 3(1.1) - 1 = 2.3`, 'Start a little below and a little above 1.'],
            [r`x = 0.99:\ 1.97 \qquad x = 1.01:\ 2.03`, 'Get closer to 1.'],
            [r`x = 0.999:\ 1.997 \qquad x = 1.001:\ 2.003`, 'Closer again.'],
            [r`\text{the values close in on } 2`, 'Both sides head for the same number.'],
          ], ans: r`\displaystyle\lim_{x \to 1} (3x - 1) = 2` } },
        { p: r`**A function does not have to be defined at $a$.** Now look at $f(x) = \dfrac{x^2 - 4}{x - 2}$. At $x = 2$ it becomes $\dfrac{0}{0}$, which has no value. But we can still look at what happens near $2$.` },
        { table: { f: (x) => (x * x - 4) / (x - 2), a: 2, below: [1.9, 1.99, 1.999], above: [2.1, 2.01, 2.001], caption: r`The values close in on $4$, although $f(2)$ does not exist.` } },
        { p: r`The reason: for $x \neq 2$ we can cancel, $\dfrac{x^2-4}{x-2} = \dfrac{(x-2)(x+2)}{x-2} = x + 2$, so the graph is the line $y = x + 2$ with one point (a **hole**) missing at $x = 2$.` },
        { graph: { curves: [{ f: (x) => (Math.abs(x - 2) < 1e-9 ? NaN : x + 2), color: BLUE }], points: [{ p: [2, 4], open: true, label: 'hole  (2, 4)', color: ORANGE }], view: { xmin: -2, xmax: 6, ymin: -1, ymax: 8 }, caption: r`The graph of $y = \dfrac{x^2-4}{x-2}$. The limit as $x \to 2$ is the height of the hole, $4$.` } },
        { rule: { title: 'The key idea', note: r`The limit only looks at values of $f$ **near** $a$. It does not care what $f(a)$ is, or whether $f(a)$ exists at all.` } },
        { ex: { level: 'Easy', q: r`The function $g$ is given by $g(x) = x + 2$ for $x \neq 2$ and $g(2) = 7$. Find $\displaystyle\lim_{x \to 2} g(x)$ and $g(2)$.`, chk: [(x) => x + 2, 2, 4],
          steps: [
            [r`\text{near } x = 2 \text{ (but } x \neq 2):\quad g(x) = x + 2`, 'Only values near 2 matter, so use the rule x + 2.'],
            [r`x + 2 \to 4`, 'As x gets close to 2, x + 2 gets close to 4.'],
            [r`g(2) = 7`, 'The value AT 2 is given separately.'],
          ], ans: r`\displaystyle\lim_{x \to 2} g(x) = 4, \qquad g(2) = 7 \quad (\text{different})` } },
        { mistake: r`Writing $\lim_{x \to a} f(x) = f(a)$ every time. This is true only for some functions (you will see which in section 3 and in the continuity sections).` },
        { practice: [
          { q: r`Use values of $x$ close to $4$ to estimate $\displaystyle\lim_{x \to 4} (4x - 3)$.`, a: r`13`, why: 'At x = 3.99 and 4.01 the values are 12.96 and 13.04.', chk: [(x) => 4 * x - 3, 4, 13] },
          { q: r`For $f(x) = \dfrac{x^2 - 9}{x - 3}$, estimate $\displaystyle\lim_{x \to 3} f(x)$. Does $f(3)$ exist?`, a: r`6; \quad f(3)\ \text{does not exist}`, why: r`For $x \neq 3$, $f(x) = x + 3$, which is close to $6$ near $x = 3$. At $x=3$ it is $\frac00$.`, chk: [(x) => (x * x - 9) / (x - 3), 3, 6] },
          { q: r`$h(x) = x^2$ for $x \neq 1$ and $h(1) = 5$. Find $\displaystyle\lim_{x \to 1} h(x)$ and $h(1)$.`, a: r`\lim = 1,\quad h(1) = 5`, why: 'Near 1 (not at 1) the values are x², close to 1. The value at 1 is not used.', chk: [(x) => x * x, 1, 1] },
        ] },
      ],
    },
    // ---------------------------------------------------------------------------------------------------------------------
    {
      h: 'Reading limits from a graph',
      blocks: [
        { p: r`To find $\displaystyle\lim_{x \to a} f(x)$ from a graph, put a finger on the curve a little to the left of $a$ and slide it towards $x = a$: note the height it heads for. Do the same from the right. A **filled** dot is a value the function really takes; an **open** circle (a hole) is not.` },
        { rule: { title: 'Left and right', tex: [r`\lim_{x \to a^-} f(x) \quad \text{(from the left, } x < a)`, r`\lim_{x \to a^+} f(x) \quad \text{(from the right, } x > a)`], note: r`The limit $\displaystyle\lim_{x \to a} f(x)$ **exists** only when the left and right limits are **equal**. That common value is the limit.` } },
        { p: r`**Case 1: a hole, with the point somewhere else.** Here $g(x) = x + 2$ for $x \neq 2$ and $g(2) = 1$.` },
        { graph: { curves: [{ f: (x) => (Math.abs(x - 2) < 1e-9 ? NaN : x + 2), color: BLUE }], points: [{ p: [2, 4], open: true, label: 'hole (2, 4)', color: ORANGE }, { p: [2, 1], label: 'g(2) = 1', color: GREEN }], view: { xmin: -2, xmax: 6, ymin: -1, ymax: 8 }, caption: r`Left limit $4$, right limit $4$, so $\displaystyle\lim_{x \to 2} g(x) = 4$, but $g(2) = 1$.` } },
        { p: r`**Case 2: a jump.** The curve arrives at one height from the left and leaves from a different height on the right.` },
        { graph: { curves: [{ f: (x) => (x < 1 ? x : NaN), color: ORANGE }, { f: (x) => (x >= 1 ? x * x + 1 : NaN), color: GREEN }], points: [{ p: [1, 1], open: true, label: '(1, 1)', color: ORANGE }, { p: [1, 2], label: '(1, 2)', color: GREEN }], view: { xmin: -2, xmax: 3, ymin: -1, ymax: 6 }, caption: r`Left limit $1$, right limit $2$. They differ, so $\displaystyle\lim_{x \to 1} h(x)$ **does not exist**, although $h(1) = 2$.` } },
        { p: r`**Case 3: a vertical asymptote.** The curve shoots off upwards or downwards.` },
        { graph: { curves: [{ f: (x) => (Math.abs(x) < 0.04 ? NaN : 1 / (x * x)), color: BLUE }], view: { xmin: -4, xmax: 4, ymin: -1, ymax: 9 }, caption: r`$y = \dfrac{1}{x^2}$: on both sides the values grow without bound. We write $\displaystyle\lim_{x \to 0} \dfrac{1}{x^2} = \infty$ (there is no finite limit).` } },
        { ex: { level: 'Easy', q: r`$f(x) = \begin{cases} x + 1, & x < 2 \\ 5 - x, & x > 2 \end{cases}$ and $f(2) = 0$. Find $\displaystyle\lim_{x \to 2^-} f(x)$, $\displaystyle\lim_{x \to 2^+} f(x)$, $\displaystyle\lim_{x \to 2} f(x)$ and say how $f(2)$ compares.`, chk: [(x) => (x < 2 ? x + 1 : 5 - x), 2, 3],
          steps: [
            [r`\lim_{x \to 2^-} (x + 1) = 3`, 'Just below 2 the rule is x + 1.'],
            [r`\lim_{x \to 2^+} (5 - x) = 3`, 'Just above 2 the rule is 5 − x.'],
            [r`3 = 3 \ \Rightarrow\ \lim_{x \to 2} f(x) = 3`, 'Left = right, so the limit exists.'],
            [r`f(2) = 0 \neq 3`, 'The value at 2 is separate: it is a hole with the point moved.'],
          ], ans: r`3, 3, 3;\quad f(2) = 0 \text{ is different from the limit}` } },
        { ex: { level: 'Medium', q: r`$f(x) = \begin{cases} x^2, & x < 1 \\ 4 - x, & x \ge 1 \end{cases}$. Does $\displaystyle\lim_{x \to 1} f(x)$ exist?`,
          steps: [
            [r`\lim_{x \to 1^-} x^2 = 1`, 'Left of 1 use x².'],
            [r`\lim_{x \to 1^+} (4 - x) = 3`, 'Right of 1 (and at 1) use 4 − x.'],
            [r`1 \neq 3`, 'The two sides head for different heights: a jump.'],
          ], ans: r`\text{The limit does not exist (left } 1, \text{ right } 3)` } },
        { mistake: r`Saying the limit does not exist because $f(a)$ is missing. A hole is fine. The limit fails to exist only when the two sides **disagree** (a jump) or grow without bound (an asymptote).` },
        { practice: [
          { q: r`$f(x) = 2x$ for $x < 1$, $f(1) = 3$, $f(x) = x + 1$ for $x > 1$. Find the left limit, the right limit and $\displaystyle\lim_{x \to 1} f(x)$.`, a: r`2,\ 2,\ 2`, why: 'Both sides tend to 2; f(1) = 3 plays no part.', chk: [(x) => (x < 1 ? 2 * x : x + 1), 1, 2] },
          { q: r`$f(x) = x^2$ for $x < 2$ and $f(x) = 7 - x$ for $x \ge 2$. Does $\displaystyle\lim_{x \to 2} f(x)$ exist?`, a: r`\text{No: left } 4,\ \text{right } 5`, why: 'The graph jumps by 1 at x = 2.' },
          { q: r`$f(x) = x + 3$ for $x < -1$ and $f(x) = 1 - x$ for $x \ge -1$. Find $\displaystyle\lim_{x \to -1} f(x)$.`, a: r`2`, why: 'Left: −1 + 3 = 2. Right: 1 − (−1) = 2. They agree.', chk: [(x) => (x < -1 ? x + 3 : 1 - x), -1, 2] },
          { q: r`Describe what happens to $\dfrac{1}{(x-1)^2}$ as $x \to 1$.`, a: r`\text{grows without bound: } \lim = \infty`, why: 'The bottom tends to 0 from the positive side on both sides of 1.' },
        ] },
      ],
    },
    // ---------------------------------------------------------------------------------------------------------------------
    {
      h: 'Limit laws and direct substitution',
      blocks: [
        { p: r`Reading tables and graphs is slow. Fortunately limits obey rules that let us calculate them. Suppose $\displaystyle\lim_{x \to a} f(x) = L$ and $\displaystyle\lim_{x \to a} g(x) = M$, and $k$ is a constant.` },
        { rule: { title: 'Limit laws', tex: [r`\lim_{x \to a} k = k \qquad \lim_{x \to a} x = a`, r`\lim_{x \to a} \big[ f(x) \pm g(x) \big] = L \pm M \qquad \lim_{x \to a} k f(x) = kL`, r`\lim_{x \to a} f(x)\,g(x) = LM \qquad \lim_{x \to a} \frac{f(x)}{g(x)} = \frac{L}{M} \ \ (M \neq 0)`, r`\lim_{x \to a} \big[ f(x) \big]^n = L^n \qquad \lim_{x \to a} \sqrt[n]{f(x)} = \sqrt[n]{L} \ \ (\text{when the root exists})`] } },
        { p: r`Putting these together: for a polynomial, or any function built from them with $+$, $-$, $\times$, $\div$ and roots, **just substitute $x = a$**, as long as the result is a proper number (the bottom of a fraction is not $0$, and a root is not of a negative number).` },
        { rule: { title: 'Direct substitution', tex: r`\lim_{x \to a} f(x) = f(a)`, note: r`Use this first. It works whenever $f(a)$ is a proper value.` } },
        { ex: { level: 'Simplest', q: r`Find $\displaystyle\lim_{x \to 4} (x + 3)$.`, chk: [(x) => x + 3, 4, 7],
          steps: [[r`\lim_{x \to 4} (x + 3) = 4 + 3`, 'Substitute x = 4.'], [r`= 7`, '']], ans: r`7` } },
        { ex: { level: 'Easy', q: r`Find $\displaystyle\lim_{x \to 2} (3x^2 - 2x + 1)$.`, chk: [(x) => 3 * x * x - 2 * x + 1, 2, 9],
          steps: [[r`\lim_{x \to 2} (3x^2 - 2x + 1) = 3(2)^2 - 2(2) + 1`, 'A polynomial: substitute.'], [r`= 12 - 4 + 1`, ''], [r`= 9`, '']], ans: r`9` } },
        { ex: { level: 'Easy', q: r`Find $\displaystyle\lim_{x \to 0} \dfrac{x^2 + 5}{x - 2}$.`, chk: [(x) => (x * x + 5) / (x - 2), 0, -2.5],
          steps: [[r`\lim_{x \to 0} \frac{x^2 + 5}{x - 2} = \frac{0^2 + 5}{0 - 2}`, 'Substitute. The bottom is −2, not 0, so we may.'], [r`= -\frac{5}{2}`, '']], ans: r`-\dfrac{5}{2}` } },
        { ex: { level: 'Medium', q: r`Find $\displaystyle\lim_{x \to -1} \dfrac{x^3 + 2x}{x + 4}$.`, chk: [(x) => (x ** 3 + 2 * x) / (x + 4), -1, -1],
          steps: [[r`\lim_{x \to -1} \frac{x^3 + 2x}{x + 4} = \frac{(-1)^3 + 2(-1)}{-1 + 4}`, 'Check the bottom first: −1 + 4 = 3, not 0.'], [r`= \frac{-1 - 2}{3} = \frac{-3}{3}`, ''], [r`= -1`, '']], ans: r`-1` } },
        { ex: { level: 'Medium', q: r`Find $\displaystyle\lim_{x \to 3} \sqrt{x^2 + 7}$.`, chk: [(x) => Math.sqrt(x * x + 7), 3, 4],
          steps: [[r`\lim_{x \to 3} \sqrt{x^2 + 7} = \sqrt{3^2 + 7}`, 'The limit of a root is the root of the limit.'], [r`= \sqrt{16}`, 'The inside is positive, so the root exists.'], [r`= 4`, '']], ans: r`4` } },
        { ex: { level: 'Harder', q: r`Find $\displaystyle\lim_{x \to 1} \left( \dfrac{2x + 1}{x^2 + 3} \right)^2$.`, chk: [(x) => ((2 * x + 1) / (x * x + 3)) ** 2, 1, 9 / 16],
          steps: [[r`\lim_{x \to 1} \frac{2x + 1}{x^2 + 3} = \frac{2 + 1}{1 + 3} = \frac{3}{4}`, 'First the fraction inside. The bottom is 4, not 0.'], [r`\left( \frac{3}{4} \right)^2`, 'The limit of a power is the power of the limit.'], [r`= \frac{9}{16}`, '']], ans: r`\dfrac{9}{16}` } },
        { p: r`**What if substitution fails?** Try $\displaystyle\lim_{x \to 2} \dfrac{x^2 - 4}{x - 2}$. Substituting gives $\dfrac{0}{0}$. This is called an **indeterminate form**. It does not mean the limit does not exist: in section 1 we saw this exact limit equals $4$. It only means we must first simplify. That is the next section.` },
        { mistake: r`Cancelling or substituting without checking the bottom. If the bottom becomes $0$ and the top does not, the fraction is not a number (it blows up); if both are $0$, it is $\frac{0}{0}$ and needs simplifying first. Always check the bottom.` },
        { practice: [
          { q: r`$\displaystyle\lim_{x \to -2} (x^2 + 3x - 1)$`, a: r`-3`, why: '4 − 6 − 1 = −3.', chk: [(x) => x * x + 3 * x - 1, -2, -3] },
          { q: r`$\displaystyle\lim_{x \to 1} \dfrac{2x + 1}{x^2 + 3}$`, a: r`\dfrac{3}{4}`, why: 'Top 3, bottom 4.', chk: [(x) => (2 * x + 1) / (x * x + 3), 1, 0.75] },
          { q: r`$\displaystyle\lim_{x \to 5} \sqrt{2x - 1}$`, a: r`3`, why: '√9 = 3.', chk: [(x) => Math.sqrt(2 * x - 1), 5, 3] },
          { q: r`$\displaystyle\lim_{x \to 0} \dfrac{x^3 - 2x + 4}{x + 2}$`, a: r`2`, why: 'Top 4, bottom 2.', chk: [(x) => (x ** 3 - 2 * x + 4) / (x + 2), 0, 2] },
          { q: r`$\displaystyle\lim_{x \to 1} \dfrac{(3x + 2)^2}{x + 1}$`, a: r`\dfrac{25}{2}`, why: 'Top 5² = 25, bottom 2.', chk: [(x) => (3 * x + 2) ** 2 / (x + 1), 1, 12.5] },
          { q: r`Why can you not just substitute in $\displaystyle\lim_{x \to 3} \dfrac{x^2 - 9}{x - 3}$? What do you get if you try?`, a: r`\dfrac{0}{0}`, why: 'Top and bottom both become 0: an indeterminate form, so simplify first (next section).' },
        ] },
      ],
    },
  ],
};
