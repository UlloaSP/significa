// Escalas, marcas de eje y trazados para las gráficas SVG generadas en compilación.

export const SERIES = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"] as const;
export const serie = (i: number) => SERIES[i % SERIES.length];

export function ticksBonitos(min: number, max: number, n = 5): number[] {
  if (min === max) return [min];
  const paso0 = (max - min) / n;
  const mag = 10 ** Math.floor(Math.log10(paso0));
  const r = paso0 / mag;
  const paso = (r >= 5 ? 10 : r >= 2 ? 5 : r >= 1 ? 2 : 1) * mag;
  const ini = Math.ceil(min / paso - 1e-9) * paso;
  const t: number[] = [];
  for (let v = ini; v <= max + paso * 1e-9; v += paso) t.push(Math.round(v / paso) * paso);
  return t.map((v) => Number(v.toPrecision(12)));
}

/** Amplía un dominio a valores redondos. */
export function dominio(valores: number[], { cero = false, pad = 0.04 } = {}): [number, number] {
  let lo = Math.min(...valores);
  let hi = Math.max(...valores);
  if (cero) {
    lo = Math.min(0, lo);
    hi = Math.max(0, hi);
  }
  const r = hi - lo || Math.abs(hi) || 1;
  lo -= r * pad;
  hi += r * pad;
  if (cero && Math.min(...valores) >= 0) lo = 0;
  const t = ticksBonitos(lo, hi, 5);
  const paso = t.length > 1 ? t[1] - t[0] : 1;
  return [Math.min(lo, Math.floor(lo / paso) * paso), Math.max(hi, Math.ceil(hi / paso) * paso)];
}

export function fmt(v: number, dec?: number) {
  if (!Number.isFinite(v)) return "";
  if (dec !== undefined) return v.toFixed(dec);
  const a = Math.abs(v);
  if (a !== 0 && (a >= 1e5 || a < 1e-3)) return v.toExponential(1);
  return String(Number(v.toPrecision(4)));
}

export type Eje = {
  dominio?: [number, number];
  etiqueta?: string;
  ticks?: number[];
  categorias?: string[];
  formato?: (v: number) => string;
  log?: boolean;
};

export type Marco = ReturnType<typeof crearMarco>;

export function crearMarco(opc: {
  ancho?: number;
  alto?: number;
  x: Eje;
  y: Eje;
  margen?: Partial<{ arriba: number; derecha: number; abajo: number; izquierda: number }>;
}) {
  const ancho = opc.ancho ?? 640;
  const alto = opc.alto ?? 340;
  const m = {
    arriba: 16,
    derecha: 20,
    abajo: opc.x.etiqueta ? 52 : 34,
    izquierda: opc.y.etiqueta ? 64 : 48,
    ...opc.margen,
  };
  const x0 = m.izquierda;
  const x1 = ancho - m.derecha;
  const y0 = alto - m.abajo;
  const y1 = m.arriba;

  const lineal = (d: [number, number], r0: number, r1: number) => (v: number) =>
    r0 + ((v - d[0]) / (d[1] - d[0])) * (r1 - r0);

  const banda = (cats: string[], r0: number, r1: number) => {
    const paso = (r1 - r0) / cats.length;
    return {
      centro: (c: string | number) =>
        r0 + paso * ((typeof c === "number" ? c : cats.indexOf(c)) + 0.5),
      paso,
    };
  };

  const xd = opc.x.dominio ?? [0, 1];
  const yd = opc.y.dominio ?? [0, 1];
  const sx = lineal(xd, x0, x1);
  const sy = lineal(yd, y0, y1);
  const bx = opc.x.categorias ? banda(opc.x.categorias, x0, x1) : null;
  const by = opc.y.categorias ? banda(opc.y.categorias, y0, y1) : null;

  return { ancho, alto, m, x0, x1, y0, y1, sx, sy, bx, by, x: opc.x, y: opc.y, xd, yd };
}

export function ruta(puntos: [number, number][]) {
  return puntos
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`)
    .join("");
}

/** Barra con extremo de datos redondeado (4px) y base recta. */
export function barraVertical(x: number, ancho: number, yBase: number, yTope: number, r = 4) {
  const h = yBase - yTope;
  if (Math.abs(h) < 0.5) return "";
  const rr = Math.min(r, Math.abs(h), ancho / 2);
  if (h > 0)
    return `M${x},${yBase}V${yTope + rr}Q${x},${yTope} ${x + rr},${yTope}H${x + ancho - rr}Q${x + ancho},${yTope} ${x + ancho},${yTope + rr}V${yBase}Z`;
  return `M${x},${yBase}V${yTope - rr}Q${x},${yTope} ${x + rr},${yTope}H${x + ancho - rr}Q${x + ancho},${yTope} ${x + ancho},${yTope - rr}V${yBase}Z`;
}

export function rango(a: number, b: number, n: number) {
  return Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
}

let contador = 0;
export const uid = (p = "g") => `${p}${++contador}`;
