// Información resumida de cada test para el mapa: nombre y resumen.
import { getCollection } from "astro:content";
import plan from "../data/plan.json";

export type InfoTest = { corto: string; resumen: string; existe: boolean };

export async function infoTests(): Promise<Record<string, InfoTest>> {
  const col = await getCollection("tests");
  const info: Record<string, InfoTest> = {};
  for (const [slug, [corto]] of Object.entries(plan.tests) as [
    string,
    [string, string, number],
  ][]) {
    info[slug] = { corto, resumen: "", existe: false };
  }
  for (const t of col) {
    info[t.id] = {
      corto: t.data.corto,
      resumen: t.data.resumen,
      existe: true,
    };
  }
  return info;
}
