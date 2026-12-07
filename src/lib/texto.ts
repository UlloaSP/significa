// Formato ligero para los textos que no pasan por Markdown (frontmatter y props de gráficas):
// $…$ sencillos, subíndices tipo r_pb o η²_G, superíndices tipo n^0.6 y **negrita**.
import { texSencillo, aHtml } from "./mates.mjs";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Base: una letra (latina o griega, con ² o ³ opcional) o dos mayúsculas (SS, SC, BP).
const SUB =
  /(^|[^\p{L}\p{N}_:.])(\p{Lu}{2}|\p{L}[²³]?)_(\{[^}]+\}|[\p{L}\p{N}·]{1,4})(?=$|[^\p{L}\p{N}_])/gu;
const SUP = /(\p{L}|\p{N}|\))\^(\{[^}]+\}|[\p{N}.\-−]+|\p{L})/gu;
const quitarLlaves = (s: string) => (s.startsWith("{") ? s.slice(1, -1) : s);

function plano(s: string, sub: (b: string) => string, sup: (b: string) => string) {
  return s
    .replace(SUB, (_, pre, base, ind) => `${pre}${base}${sub(quitarLlaves(ind))}`)
    .replace(SUP, (_, base, exp) => `${base}${sup(quitarLlaves(exp))}`);
}

/** HTML para contextos HTML (fichas, pies de figura, tablas). */
export function rico(s: string | undefined): string {
  if (!s) return "";
  return s
    .split(/(\$[^$]+\$)/g)
    .map((trozo) => {
      if (trozo.startsWith("$") && trozo.endsWith("$") && trozo.length > 2) {
        const r = texSencillo(trozo.slice(1, -1));
        if (r) return `<span class="mat">${aHtml(r)}</span>`;
        trozo = trozo.slice(1, -1);
      }
      return plano(
        esc(trozo),
        (b) => `<sub>${b}</sub>`,
        (b) => `<sup>${b}</sup>`,
      ).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    })
    .join("");
}

/** Texto para SVG: subíndices y superíndices como tspan. */
export function ricoSvg(s: string | undefined): string {
  if (!s) return "";
  const sinDolares = s.replace(/\$([^$]+)\$/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
  return plano(
    esc(sinDolares),
    (b) => `<tspan baseline-shift="sub" font-size="75%">${b}</tspan>`,
    (b) => `<tspan baseline-shift="super" font-size="75%">${b}</tspan>`,
  );
}

/** Texto plano sin marcas (para atributos title y aria-label). */
export function plana(s: string | undefined): string {
  if (!s) return "";
  return s
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(SUB, (_, pre, base, ind) => `${pre}${base}${quitarLlaves(ind)}`);
}
