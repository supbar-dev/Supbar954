// Numerical statistics helpers used by the Term 3 wizards (no CAS needed).
export const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
export const nCr = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
export const nPr = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };

export function lgamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
  let s = 1.000000000190015; for (const q of c) s += q / ++y;
  return -t + Math.log((2.5066282746310005 * s) / x);
}
export function erf(x) {
  const t = 1 / (1 + 0.5 * Math.abs(x));
  const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? y : -y;
}
// accurate normal cdf (W. J. Cody style via erfc continued evaluation using series)
export function pnorm(z) {
  if (z < -8) return 0; if (z > 8) return 1;
  // Simpson integration of the pdf from 0 to |z| (high accuracy for teaching use)
  const n = 2000, a = 0, b = Math.abs(z), h = (b - a) / n;
  let s = Math.exp(0) + Math.exp(-b * b / 2);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * Math.exp(-((a + i * h) ** 2) / 2);
  const area = (s * h) / 3 / Math.sqrt(2 * Math.PI);
  return z >= 0 ? 0.5 + area : 0.5 - area;
}
export const dnorm = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
export function qnorm(p) {
  let lo = -10, hi = 10;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (pnorm(m) < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
export const dbinom = (n, p, k) => nCr(n, k) * p ** k * (1 - p) ** (n - k);
export const dpois = (m, k) => Math.exp(-m + k * Math.log(m) - lgamma(k + 1));
// regularised incomplete beta -> Student t cdf
function betacf(a, b, x) {
  let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
  for (let m = 1; m <= 200; m++) {
    const m2 = 2 * m; let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break;
  }
  return h;
}
function ibeta(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
}
export const pt = (t, df) => { const x = df / (df + t * t), p = 0.5 * ibeta(x, df / 2, 0.5); return t > 0 ? 1 - p : p; };
export function qt(p, df) {
  let lo = -200, hi = 200;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (pt(m, df) < p) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export const sdSample = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
export const rank = (a) => {
  const idx = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]); const r = Array(a.length);
  for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = rk; i = j + 1; }
  return r;
};
