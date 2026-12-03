// Written as by hand: 2x, 2i, 3(x + 1), 5 sin x. The CAS puts a dot there; a student should not.
// Only a dot after a number is removed (2·3, 0·C and x·y keep theirs), and only on screen: the stored maths is untouched.
const AFTER_NUMBER = /(\d\}*)\s*\\cdot(?![a-z])\s*(?=(?:\{?\\textcolor\{[^{}]*\}\{)?(?:[a-z]|\(|\\left|\\sqrt|\\pi|\\theta|\\sin|\\cos|\\tan|\\ln))/g;
export const noDot = (tex) => String(tex).replace(AFTER_NUMBER, '$1{}');
