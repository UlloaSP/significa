// Iconos (16 × 16, trazo) para los tipos de test y las escalas de la variable respuesta.

export const ICONOS_TIPO: Record<string, string> = {
  // Campana normal
  paramétrico: `<path d="M1.5 13.5h13"/><path d="M2 13c2.6 0 3.3-9 6-9s3.4 9 6 9"/>`,
  // Podio: trabaja con rangos
  "no paramétrico": `<path d="M1.5 14.5V8.5h4.3V4.5h4.4v6h4.3v4Z"/>`,
  // Diana: el valor p exacto
  exacto: `<circle cx="8" cy="8" r="6.2"/><circle cx="8" cy="8" r="3.3"/><circle cx="8" cy="8" r="0.9" fill="currentColor"/>`,
  // Flechas en círculo: remuestrear
  remuestreo: `<path d="M13.2 6.2A5.5 5.5 0 0 0 3.4 4.6"/><path d="M3 1.8v3.1h3.1"/><path d="M2.8 9.8a5.5 5.5 0 0 0 9.8 1.6"/><path d="M13 14.2v-3.1H9.9"/>`,
  // Recta de regresión con puntos
  modelo: `<path d="M1.8 13.4 14.2 2.8"/><circle cx="3.6" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle cx="6.4" cy="10.3" r="1.1" fill="currentColor" stroke="none"/><circle cx="8.8" cy="6.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="11.2" cy="7.4" r="1.1" fill="currentColor" stroke="none"/><circle cx="12.6" cy="3.6" r="1.1" fill="currentColor" stroke="none"/>`,
  // A priori ancha (discontinua) y a posteriori estrecha
  bayesiano: `<path d="M1.5 13.5h13"/><path d="M1.5 13c3 0 3.8-3.6 6.5-3.6s3.5 3.6 6.5 3.6" stroke-dasharray="1.6 1.4"/><path d="M5.2 13c1.6 0 1.8-9.5 2.8-9.5s1.2 9.5 2.8 9.5"/>`,
  // Escudo
  robusto: `<path d="M8 1.6 13.4 3.7v4c0 3.3-2.3 5.7-5.4 6.7-3.1-1-5.4-3.4-5.4-6.7v-4Z"/>`,
  // Lupa: comprobar un supuesto
  diagnóstico: `<circle cx="6.8" cy="6.8" r="4.6"/><path d="m10.2 10.2 4.3 4.3"/>`,
  // Embudo: filtra falsos positivos
  "ajuste de multiplicidad": `<path d="M1.8 2.5h12.4l-4.8 5.8v4.9l-2.8 1.6V8.3Z"/>`,
};

export const ICONOS_ESCALA: Record<string, string> = {
  // Regla
  continua: `<rect x="1.2" y="4" width="13.6" height="8" rx="1"/><path d="M4 4v3.4M6.6 4v2.2M9.2 4v3.4M11.8 4v2.2"/>`,
  // Barras crecientes: categorías ordenadas
  ordinal: `<path d="M2.6 14v-2.6M6.2 14V8.6M9.8 14V5.8M13.4 14V3" stroke-width="2.2"/>`,
  // Interruptor: sí o no
  binaria: `<rect x="1.5" y="4.5" width="13" height="7" rx="3.5"/><circle cx="11" cy="8" r="2" fill="currentColor"/>`,
  // Tres formas distintas: categorías sin orden
  nominal: `<circle cx="4.2" cy="4.6" r="2.6"/><rect x="9.2" y="2" width="5.2" height="5.2" rx="0.6"/><path d="M8 9.2l3.1 5.3H4.9Z"/>`,
  // Palotes
  recuento: `<path d="M3 3v10M5.6 3v10M8.2 3v10M10.8 3v10M1.4 11.6 12.6 4.4"/>`,
  // Reloj de arena: tiempo hasta un evento
  tiempo: `<path d="M3.6 1.8h8.8M3.6 14.2h8.8"/><path d="M4.6 1.8c0 3.6 3.4 4.2 3.4 6.2s-3.4 2.6-3.4 6.2M11.4 1.8c0 3.6-3.4 4.2-3.4 6.2s3.4 2.6 3.4 6.2"/>`,
  // Tres ejes: varias variables a la vez
  multivariante: `<path d="M3 13.5V2.5M3 13.5h11M3 13.5l7.6-6.2"/><path d="M1.6 4l1.4-1.5L4.4 4M12.5 12.1l1.5 1.4-1.5 1.4"/>`,
  // Serie temporal
  serie: `<path d="M1.5 14.5h13"/><path d="M1.5 10.5l2.6-3.2 2.5 2.2 2.6-5.4 2.5 3.2 2.8-4.6"/>`,
  // Forest plot: un efecto por estudio
  efectos: `<path d="M8 1.5v13" stroke-dasharray="1.4 1.3"/><path d="M2.2 4h7.6M5 8h8.8M3.4 12h7"/><rect x="5" y="2.8" width="2.4" height="2.4" fill="currentColor" stroke="none"/><rect x="8.2" y="6.8" width="2.4" height="2.4" fill="currentColor" stroke="none"/><rect x="5.6" y="10.8" width="2.4" height="2.4" fill="currentColor" stroke="none"/>`,
  // Una p
  "valores-p": `<path d="M5 4.6v10.2"/><circle cx="8.3" cy="7.8" r="3.3"/>`,
  // Asterisco: cualquiera
  cualquiera: `<path d="M8 2.2v11.6M3 5.1l10 5.8M3 10.9l10-5.8"/>`,
};

export const ESCALA_NOMBRE: Record<string, string> = {
  continua: "Cuantitativa continua",
  ordinal: "Ordinal",
  binaria: "Binaria",
  nominal: "Nominal",
  recuento: "Recuento",
  tiempo: "Tiempo hasta un evento",
  multivariante: "Varias variables",
  serie: "Serie temporal",
  efectos: "Tamaños del efecto",
  "valores-p": "Valores p",
  cualquiera: "Cualquiera",
};

export const ESCALA_DESC: Record<string, string> = {
  continua:
    "Medidas con unidades en las que las distancias tienen sentido: niveles de tacrolimus, FGe, días de estancia.",
  ordinal:
    "Categorías con orden pero sin distancias fijas entre ellas: grado Banff, esteatosis leve, moderada o grave, escalas Likert.",
  binaria: "Dos resultados posibles: rechazo sí o no, vivo o fallecido, infección por CMV sí o no.",
  nominal:
    "Tres o más categorías sin orden: grupo sanguíneo, indicación del trasplante, tipo de donante.",
  recuento:
    "Número de eventos por unidad, entero y no negativo: episodios de infección por paciente-año.",
  tiempo:
    "Tiempo hasta que ocurre algo, con censura: supervivencia del injerto, tiempo hasta la recurrencia.",
  multivariante:
    "Varias respuestas medidas a la vez en cada unidad y analizadas juntas: AST y ALT, perfiles de microbiota.",
  serie:
    "Observaciones ordenadas en el tiempo o en secuencia: pacientes en lista mes a mes, controles de calidad seguidos.",
  efectos: "Un tamaño del efecto por estudio con su error típico, como en un metaanálisis.",
  "valores-p": "Un conjunto de valores p de muchos contrastes que hay que corregir a la vez.",
  cualquiera:
    "Sirve para casi cualquier tipo de variable, porque se aplica al estimador o al modelo que elijas.",
};
