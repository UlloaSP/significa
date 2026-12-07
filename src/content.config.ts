import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const FAMILIAS = {
  supuestos: "Comprobar supuestos",
  "una-muestra": "Una muestra",
  "dos-independientes": "Dos grupos independientes",
  "dos-pareados": "Dos medidas pareadas",
  "k-independientes": "Tres o más grupos independientes",
  "k-relacionados": "Medidas repetidas y bloques",
  factoriales: "Diseños factoriales y multivariantes",
  "post-hoc": "Comparaciones múltiples y post hoc",
  categoricos: "Proporciones y tablas de contingencia",
  correlacion: "Correlación y asociación",
  concordancia: "Concordancia y fiabilidad",
  regresion: "Modelos de regresión",
  supervivencia: "Análisis de supervivencia",
  remuestreo: "Remuestreo",
  "equivalencia-bayes": "Equivalencia y enfoque bayesiano",
  diagnostico: "Pruebas diagnósticas y metaanálisis",
  series: "Aleatoriedad y series temporales",
} as const;

export const ESCALAS = [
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
] as const;

export const TIPOS = [
  "paramétrico",
  "no paramétrico",
  "exacto",
  "remuestreo",
  "modelo",
  "bayesiano",
  "robusto",
  "diagnóstico",
  "ajuste de multiplicidad",
] as const;

const requisito = z.object({
  texto: z.string(),
  critico: z.boolean().default(true),
  comprobar: z.string(),
  siFalla: z.string(),
});

const tests = defineCollection({
  loader: glob({ pattern: "**/[^_]*.mdx", base: "./src/content/tests" }),
  schema: z.object({
    titulo: z.string(),
    corto: z.string(),
    alias: z.array(z.string()).default([]),
    familia: z.enum(Object.keys(FAMILIAS) as [keyof typeof FAMILIAS, ...(keyof typeof FAMILIAS)[]]),
    orden: z.number().default(50),
    tipo: z.enum(TIPOS),
    anio: z.number(),
    autores: z.string(),
    pregunta: z.string(),
    resumen: z.string(),
    respuesta: z.string(),
    escala: z.array(z.enum(ESCALAS)).min(1).max(2),
    predictor: z.string(),
    diseno: z.string(),
    uso: z.number().min(1).max(5),
    usoNota: z.string(),
    requisitos: z.array(requisito).min(1),
    efecto: z.string(),
    alternativas: z.array(z.string()).default([]),
    graficas: z.array(z.string()).default([]),
  }),
});

const conceptos = defineCollection({
  loader: glob({ pattern: "**/[^_]*.mdx", base: "./src/content/conceptos" }),
  schema: z.object({
    titulo: z.string(),
    corto: z.string(),
    seccion: z.enum(["fundamentos", "decisiones", "panorama"]),
    orden: z.number().default(50),
    resumen: z.string(),
  }),
});

export const collections = { tests, conceptos };
