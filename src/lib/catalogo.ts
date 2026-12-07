import { getCollection, type CollectionEntry } from "astro:content";
import { FAMILIAS } from "../content.config";

export type Test = CollectionEntry<"tests">;
export type Concepto = CollectionEntry<"conceptos">;

// Peso del test en la literatura publicada, leído desde la revisión por pares.
export const USO = ["", "Raro", "De nicho", "Habitual", "Estándar", "Esperado"];
export const USO_DESC = [
  "",
  "Poco visto en revistas. Explica por qué lo eliges y cita la fuente; es probable que un revisor proponga una alternativa conocida.",
  "Conocido dentro de su campo. Fuera de él, justifica la elección en la sección de métodos.",
  "Aparece con regularidad en su campo y se acepta citando la referencia, sin más explicación.",
  "Opción por defecto en muchas disciplinas; los revisores lo reconocen sin necesidad de justificarlo.",
  "Los revisores cuentan con él: si tu diseño lo pide y falta, o lo sustituyes sin justificarlo, te lo devolverán.",
];

export const SECCIONES = {
  fundamentos: "Fundamentos",
  decisiones: "Decisiones y buenas prácticas",
  panorama: "Panorama",
} as const;

export async function tests() {
  const t = await getCollection("tests");
  return t.sort(
    (a, b) => a.data.orden - b.data.orden || a.data.corto.localeCompare(b.data.corto, "es"),
  );
}

export async function testsPorFamilia() {
  const t = await tests();
  return (Object.keys(FAMILIAS) as (keyof typeof FAMILIAS)[])
    .map((f) => ({ clave: f, nombre: FAMILIAS[f], tests: t.filter((x) => x.data.familia === f) }))
    .filter((g) => g.tests.length);
}

export async function conceptos() {
  const c = await getCollection("conceptos");
  return c.sort((a, b) => a.data.orden - b.data.orden);
}

export async function conceptosPorSeccion() {
  const c = await conceptos();
  return (Object.keys(SECCIONES) as (keyof typeof SECCIONES)[])
    .map((s) => ({
      clave: s,
      nombre: SECCIONES[s],
      conceptos: c.filter((x) => x.data.seccion === s),
    }))
    .filter((g) => g.conceptos.length);
}

export const base = import.meta.env.BASE_URL.replace(/\/$/, "");
export const url = (p: string) => `${base}${p.startsWith("/") ? p : "/" + p}`;
