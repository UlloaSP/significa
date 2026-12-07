// Valida páginas MDX: frontmatter, sintaxis MDX, fórmulas KaTeX, importaciones y enlaces internos.
// Uso: node scripts/validar.mjs [ruta.mdx ...]   (sin argumentos valida todo src/content)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve, basename } from "node:path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMdx from "remark-mdx";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkFrontmatter from "remark-frontmatter";
import { visit } from "unist-util-visit";
import YAML from "yaml";
import katex from "katex";

const raiz = resolve(
  dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")),
  "..",
);
const plan = JSON.parse(readFileSync(join(raiz, "src/data/plan.json"), "utf8"));
const FAMILIAS = [
  "supuestos",
  "una-muestra",
  "dos-independientes",
  "dos-pareados",
  "k-independientes",
  "k-relacionados",
  "factoriales",
  "post-hoc",
  "categoricos",
  "correlacion",
  "concordancia",
  "regresion",
  "supervivencia",
  "remuestreo",
  "equivalencia-bayes",
  "diagnostico",
  "series",
];
const ESCALAS = [
  "continua",
  "ordinal",
  "binaria",
  "nominal",
  "recuento",
  "tiempo",
  "multivariante",
  "serie",
  "efectos",
  "valores-p",
  "cualquiera",
];
const TIPOS = [
  "paramétrico",
  "no paramétrico",
  "exacto",
  "remuestreo",
  "modelo",
  "bayesiano",
  "robusto",
  "diagnóstico",
  "ajuste de multiplicidad",
];

let archivos = process.argv.slice(2);
if (!archivos.length) {
  for (const c of ["tests", "conceptos"]) {
    const d = join(raiz, "src/content", c);
    if (existsSync(d))
      archivos.push(
        ...readdirSync(d)
          .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
          .map((f) => join(d, f)),
      );
  }
}

let errores = 0;
let avisos = 0;
const err = (f, m) => {
  errores++;
  console.log(`ERROR  ${basename(f)}: ${m}`);
};
const aviso = (f, m) => {
  avisos++;
  console.log(`aviso  ${basename(f)}: ${m}`);
};

for (const f of archivos) {
  const ruta = resolve(f);
  const fuente = readFileSync(ruta, "utf8");
  const esTest = ruta.replace(/\\/g, "/").includes("/content/tests/");
  const slug = basename(ruta, ".mdx");
  let fm = {};
  const m = fuente.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) err(ruta, "falta el frontmatter");
  else {
    try {
      fm = YAML.parse(m[1]);
    } catch (e) {
      err(ruta, "YAML inválido: " + e.message);
    }
  }
  if (esTest) {
    const req = [
      "titulo",
      "corto",
      "familia",
      "tipo",
      "anio",
      "autores",
      "pregunta",
      "resumen",
      "respuesta",
      "escala",
      "predictor",
      "diseno",
      "uso",
      "usoNota",
      "requisitos",
      "efecto",
    ];
    for (const k of req)
      if (fm[k] === undefined || fm[k] === "") err(ruta, `falta "${k}" en el frontmatter`);
    if (fm.familia && !FAMILIAS.includes(fm.familia))
      err(ruta, `familia desconocida "${fm.familia}"`);
    if (fm.escala && (!Array.isArray(fm.escala) || !fm.escala.every((e) => ESCALAS.includes(e))))
      err(ruta, `escala desconocida (usa una o dos de: ${ESCALAS.join(", ")})`);
    if (fm.tipo && !TIPOS.includes(fm.tipo))
      err(ruta, `tipo desconocido "${fm.tipo}" (usa uno de: ${TIPOS.join(", ")})`);
    if (typeof fm.anio !== "number") err(ruta, "anio debe ser un número");
    if (typeof fm.uso !== "number" || fm.uso < 1 || fm.uso > 5)
      err(ruta, "uso debe ser un número de 1 a 5");
    for (const r of fm.requisitos ?? [])
      for (const k of ["texto", "comprobar", "siFalla"])
        if (!r[k]) err(ruta, `requisito sin "${k}"`);
    for (const a of fm.alternativas ?? [])
      if (!plan.tests[a]) err(ruta, `alternativa "${a}" no existe en el plan`);
    if (!plan.tests[slug]) aviso(ruta, `el slug "${slug}" no está en src/data/plan.json`);
  } else {
    for (const k of ["titulo", "corto", "seccion", "resumen"])
      if (!fm[k]) err(ruta, `falta "${k}" en el frontmatter`);
    if (fm.seccion && !["fundamentos", "decisiones", "panorama"].includes(fm.seccion))
      err(ruta, `seccion inválida "${fm.seccion}"`);
  }

  let arbol;
  try {
    arbol = unified()
      .use(remarkParse)
      .use(remarkFrontmatter)
      .use(remarkMath)
      .use(remarkGfm)
      .use(remarkMdx)
      .parse(fuente);
  } catch (e) {
    err(ruta, `MDX no válido: ${e.message} (línea ${e.line ?? e.place?.line ?? "?"})`);
    continue;
  }
  const importados = new Set();
  visit(arbol, "mdxjsEsm", (n) => {
    for (const im of n.value.matchAll(
      /import\s+(?:(\w+)|\{([^}]+)\})\s+from\s+["']([^"']+)["']/g,
    )) {
      if (im[1]) importados.add(im[1]);
      if (im[2])
        im[2].split(",").forEach((x) =>
          importados.add(
            x
              .trim()
              .split(/\s+as\s+/)
              .pop(),
          ),
        );
      const destino = resolve(dirname(ruta), im[3]);
      if (im[3].startsWith(".") && !existsSync(destino) && !existsSync(destino + ".ts"))
        err(ruta, `importación inexistente: ${im[3]}`);
    }
    for (const ex of n.value.matchAll(/export\s+const\s+(\w+)/g)) importados.add(ex[1]);
  });
  visit(arbol, ["mdxJsxFlowElement", "mdxJsxTextElement"], (n) => {
    if (
      n.name &&
      n.name !== "Fragment" &&
      /^[A-Z]/.test(n.name) &&
      !importados.has(n.name.split(".")[0])
    )
      err(ruta, `componente <${n.name}> usado sin importar (línea ${n.position?.start.line})`);
  });
  visit(arbol, ["math", "inlineMath"], (n) => {
    try {
      katex.renderToString(n.value, {
        displayMode: n.type === "math",
        throwOnError: true,
        strict: false,
      });
    } catch (e) {
      err(ruta, `LaTeX inválido en línea ${n.position?.start.line}: ${e.message.split("\n")[0]}`);
    }
  });
  visit(arbol, "link", (n) => {
    const u = n.url;
    const t = u.match(/^\/tests\/([^/#]+)\/?/);
    const c = u.match(/^\/conceptos\/([^/#]+)\/?/);
    if (t && !plan.tests[t[1]]) err(ruta, `enlace a test inexistente: ${u}`);
    if (c && !plan.conceptos[c[1]]) err(ruta, `enlace a concepto inexistente: ${u}`);
  });
  const palabras = fuente
    .replace(/^---[\s\S]*?---/, "")
    .replace(/```[\s\S]*?```/g, "")
    .split(/\s+/).length;
  console.log(`ok     ${basename(ruta)}: ${palabras} palabras aprox.`);
}
console.log(`\n${archivos.length} archivo(s), ${errores} error(es), ${avisos} aviso(s).`);
process.exit(errores ? 1 : 0);
