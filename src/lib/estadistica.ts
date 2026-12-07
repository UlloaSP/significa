// Utilidades numéricas para generar los datos simulados y las curvas de las gráficas.
// Todo es determinista: la misma semilla produce siempre la misma figura.

export function rng(semilla = 1) {
  let a = semilla >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(u: () => number) {
  let x = 0;
  while (x === 0) x = u();
  return Math.sqrt(-2 * Math.log(x)) * Math.cos(2 * Math.PI * u());
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** n valores ~ Normal(media, de). */
export function normal(n: number, media = 0, de = 1, semilla = 1): number[] {
  const u = rng(semilla);
  return Array.from({ length: n }, () => r2(media + de * gauss(u)));
}

/** n valores log-normales (asimetría a la derecha). */
export function lognormal(n: number, mu = 0, sigma = 0.6, semilla = 1, escala = 1): number[] {
  const u = rng(semilla);
  return Array.from({ length: n }, () => r2(escala * Math.exp(mu + sigma * gauss(u))));
}

export function exponencial(n: number, tasa = 1, semilla = 1): number[] {
  const u = rng(semilla);
  return Array.from({ length: n }, () => r2(-Math.log(1 - u()) / tasa));
}

export function uniforme(n: number, a = 0, b = 1, semilla = 1): number[] {
  const u = rng(semilla);
  return Array.from({ length: n }, () => r2(a + (b - a) * u()));
}

/** Escala Likert 1..k con probabilidades dadas. */
export function likert(n: number, probs: number[], semilla = 1): number[] {
  const u = rng(semilla);
  const total = probs.reduce((s, p) => s + p, 0);
  return Array.from({ length: n }, () => {
    let x = u() * total;
    for (let i = 0; i < probs.length; i++) {
      x -= probs[i];
      if (x <= 0) return i + 1;
    }
    return probs.length;
  });
}

/** Pares (x, y) con correlación aproximada rho. */
export function correlacionados(n: number, rho = 0.6, semilla = 1, mx = 0, sx = 1, my = 0, sy = 1) {
  const u = rng(semilla);
  const x: number[] = [];
  const y: number[] = [];
  for (let i = 0; i < n; i++) {
    const z1 = gauss(u);
    const z2 = gauss(u);
    x.push(r2(mx + sx * z1));
    y.push(r2(my + sy * (rho * z1 + Math.sqrt(1 - rho * rho) * z2)));
  }
  return { x, y };
}

/** Medidas pareadas: antes ~ N(media, de), después = antes + efecto + ruido. */
export function pareados(n: number, media = 50, de = 10, efecto = 5, ruido = 5, semilla = 1) {
  const u = rng(semilla);
  const antes: number[] = [];
  const despues: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = media + de * gauss(u);
    antes.push(r2(a));
    despues.push(r2(a + efecto + ruido * gauss(u)));
  }
  return { antes, despues };
}

/** Tiempos de supervivencia exponenciales con censura uniforme. */
export function supervivencia(n: number, mediana = 12, censuraMax = 36, semilla = 1) {
  const u = rng(semilla);
  const tasa = Math.LN2 / mediana;
  const tiempos: number[] = [];
  const eventos: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = -Math.log(1 - u()) / tasa;
    const c = u() * censuraMax;
    tiempos.push(r2(Math.min(t, c)));
    eventos.push(t <= c ? 1 : 0);
  }
  return { tiempos, eventos };
}

/** Puntuaciones de un clasificador: positivos ~ N(sep,1), negativos ~ N(0,1). */
export function clasificador(nPos: number, nNeg: number, separacion = 1.2, semilla = 1) {
  const u = rng(semilla);
  const puntajes: number[] = [];
  const clases: number[] = [];
  for (let i = 0; i < nPos; i++) {
    puntajes.push(separacion + gauss(u));
    clases.push(1);
  }
  for (let i = 0; i < nNeg; i++) {
    puntajes.push(gauss(u));
    clases.push(0);
  }
  return { puntajes, clases };
}

// ---------- Descriptivos ----------

export const suma = (v: number[]) => v.reduce((s, x) => s + x, 0);
export const media = (v: number[]) => suma(v) / v.length;
export function varianza(v: number[]) {
  const m = media(v);
  return suma(v.map((x) => (x - m) ** 2)) / (v.length - 1);
}
export const de = (v: number[]) => Math.sqrt(varianza(v));

/** Cuantil tipo 7 (el predeterminado de R y NumPy). */
export function cuantil(v: number[], p: number) {
  const s = [...v].sort((a, b) => a - b);
  const h = (s.length - 1) * p;
  const lo = Math.floor(h);
  return s[lo] + (h - lo) * ((s[Math.min(lo + 1, s.length - 1)] ?? s[lo]) - s[lo]);
}

export function cincoNumeros(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  const q1 = cuantil(s, 0.25);
  const q3 = cuantil(s, 0.75);
  const riq = q3 - q1;
  const limInf = q1 - 1.5 * riq;
  const limSup = q3 + 1.5 * riq;
  const dentro = s.filter((x) => x >= limInf && x <= limSup);
  return {
    q1,
    mediana: cuantil(s, 0.5),
    q3,
    bigoteInf: dentro[0] ?? q1,
    bigoteSup: dentro[dentro.length - 1] ?? q3,
    atipicos: s.filter((x) => x < limInf || x > limSup),
  };
}

/** Estimación de densidad por núcleo gaussiano, ancho de banda de Silverman. */
export function kde(v: number[], puntos: number[], h?: number) {
  const n = v.length;
  const s = de(v);
  const riq = cuantil(v, 0.75) - cuantil(v, 0.25);
  const bw = h ?? 0.9 * Math.min(s, riq / 1.34 || s) * n ** -0.2;
  return puntos.map((x) => suma(v.map((xi) => dnorm((x - xi) / bw))) / (n * bw));
}

// ---------- Funciones especiales y distribuciones ----------

export function lgamma(x: number): number {
  const g = 7;
  const c = [
    0.9999999999998099, 676.5203681218851, -1259.1392167224028, 771.3234287776531,
    -176.61503916999186, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6,
    1.5056327351493116e-7,
  ];
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Gamma incompleta regularizada inferior P(a, x). */
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  if (x < a + 1) {
    let sum = 1 / a;
    let del = sum;
    let ap = a;
    for (let n = 0; n < 500; n++) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-14) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
  }
  let b = x + 1 - a;
  let c = 1 / 1e-300;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < 1e-300) d = 1e-300;
    c = b + an / c;
    if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-14) break;
  }
  return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}

function betacf(a: number, b: number, x: number) {
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < 1e-300) d = 1e-300;
  d = 1 / d;
  let h = d;
  for (let m = 1; m < 500; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-300) d = 1e-300;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-300) d = 1e-300;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-14) break;
  }
  return h;
}

/** Beta incompleta regularizada I_x(a, b). */
export function betaI(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x),
  );
  if (x < (a + 1) / (a + b + 2)) return (bt * betacf(a, b, x)) / a;
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

export const dnorm = (x: number, m = 0, s = 1) =>
  Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

export function pnorm(x: number) {
  // Abramowitz–Stegun 7.1.26 mejorado vía erf con gammaP
  return x >= 0 ? 0.5 + 0.5 * gammaP(0.5, (x * x) / 2) : 0.5 - 0.5 * gammaP(0.5, (x * x) / 2);
}

/** Cuantil normal estándar (algoritmo de Acklam). */
export function qnorm(p: number): number {
  const a = [
    -39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716,
    2.506628277459239,
  ];
  const b = [
    -54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972,
    -13.28068155288572,
  ];
  const c = [
    -0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734,
    4.374664141464968, 2.938163982698783,
  ];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (p > 1 - pl) return -qnorm(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return (
    ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
    (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  );
}

export const dt = (x: number, gl: number) =>
  Math.exp(
    lgamma((gl + 1) / 2) -
      lgamma(gl / 2) -
      0.5 * Math.log(gl * Math.PI) -
      ((gl + 1) / 2) * Math.log(1 + (x * x) / gl),
  );

export function pt(x: number, gl: number) {
  const ib = betaI(gl / 2, 0.5, gl / (gl + x * x));
  return x >= 0 ? 1 - 0.5 * ib : 0.5 * ib;
}

export const dchi2 = (x: number, gl: number) =>
  x <= 0 ? 0 : Math.exp((gl / 2 - 1) * Math.log(x) - x / 2 - (gl / 2) * Math.LN2 - lgamma(gl / 2));

export const pchi2 = (x: number, gl: number) => gammaP(gl / 2, x / 2);

export function df(x: number, d1: number, d2: number) {
  if (x <= 0) return 0;
  return Math.exp(
    0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) -
      Math.log(x) -
      (lgamma(d1 / 2) + lgamma(d2 / 2) - lgamma((d1 + d2) / 2)),
  );
}

export const pf = (x: number, d1: number, d2: number) =>
  x <= 0 ? 0 : betaI(d1 / 2, d2 / 2, (d1 * x) / (d1 * x + d2));

/** Inversa genérica por bisección de una CDF monótona. */
export function invertir(cdf: (x: number) => number, p: number, lo: number, hi: number) {
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (cdf(m) < p) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

export const qt = (p: number, gl: number) => invertir((x) => pt(x, gl), p, -200, 200);
export const qchi2 = (p: number, gl: number) => invertir((x) => pchi2(x, gl), p, 0, 1000);
export const qf = (p: number, d1: number, d2: number) => invertir((x) => pf(x, d1, d2), p, 0, 1000);

// ---------- Modelos sencillos ----------

export function regresion(x: number[], y: number[]) {
  const mx = media(x);
  const my = media(y);
  const sxx = suma(x.map((v) => (v - mx) ** 2));
  const sxy = suma(x.map((v, i) => (v - mx) * (y[i] - my)));
  const b1 = sxy / sxx;
  const b0 = my - b1 * mx;
  const ajustados = x.map((v) => b0 + b1 * v);
  const residuos = y.map((v, i) => v - ajustados[i]);
  const n = x.length;
  const s = Math.sqrt(suma(residuos.map((r) => r * r)) / (n - 2));
  const syy = suma(y.map((v) => (v - my) ** 2));
  const r = sxy / Math.sqrt(sxx * syy);
  const tcrit = qt(0.975, n - 2);
  const banda = (x0: number) => tcrit * s * Math.sqrt(1 / n + (x0 - mx) ** 2 / sxx);
  return { b0, b1, r, s, ajustados, residuos, banda };
}

export function pearson(x: number[], y: number[]) {
  return regresion(x, y).r;
}

export function kaplanMeier(tiempos: number[], eventos: number[]) {
  const orden = tiempos.map((t, i) => ({ t, e: eventos[i] })).sort((a, b) => a.t - b.t);
  let enRiesgo = orden.length;
  let s = 1;
  const pasos: { t: number; s: number; censura: boolean }[] = [{ t: 0, s: 1, censura: false }];
  let i = 0;
  while (i < orden.length) {
    const t = orden[i].t;
    let d = 0;
    let c = 0;
    while (i < orden.length && orden[i].t === t) {
      if (orden[i].e) d++;
      else c++;
      i++;
    }
    if (d > 0) s *= 1 - d / enRiesgo;
    pasos.push({ t, s, censura: d === 0 && c > 0 });
    enRiesgo -= d + c;
  }
  return pasos;
}

export function curvaROC(puntajes: number[], clases: number[]) {
  const orden = puntajes.map((p, i) => ({ p, c: clases[i] })).sort((a, b) => b.p - a.p);
  const P = clases.filter((c) => c === 1).length;
  const N = clases.length - P;
  let vp = 0;
  let fp = 0;
  const puntos = [{ fpr: 0, tpr: 0 }];
  for (const o of orden) {
    if (o.c === 1) vp++;
    else fp++;
    puntos.push({ fpr: fp / N, tpr: vp / P });
  }
  let auc = 0;
  for (let i = 1; i < puntos.length; i++)
    auc += ((puntos[i].fpr - puntos[i - 1].fpr) * (puntos[i].tpr + puntos[i - 1].tpr)) / 2;
  return { puntos, auc };
}

/** Distribución de permutación de la diferencia de medias entre dos grupos. */
export function permutacionDifMedias(a: number[], b: number[], veces = 4000, semilla = 7) {
  const u = rng(semilla);
  const todos = [...a, ...b];
  const na = a.length;
  const res: number[] = [];
  for (let k = 0; k < veces; k++) {
    const p = [...todos];
    for (let i = p.length - 1; i > 0; i--) {
      const j = Math.floor(u() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    res.push(media(p.slice(0, na)) - media(p.slice(na)));
  }
  return res;
}

/** Remuestreo bootstrap de un estadístico. */
export function bootstrap(
  v: number[],
  estadistico: (m: number[]) => number = media,
  veces = 4000,
  semilla = 11,
) {
  const u = rng(semilla);
  const res: number[] = [];
  for (let k = 0; k < veces; k++) {
    const m = Array.from({ length: v.length }, () => v[Math.floor(u() * v.length)]);
    res.push(estadistico(m));
  }
  return res;
}
