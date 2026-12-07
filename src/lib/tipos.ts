// Qué significa cada tipo de test (leyenda del catálogo y de la ficha técnica).
export const TIPO_DESC: Record<string, { corta: string; larga: string; ejemplos: string }> = {
  paramétrico: {
    corta: "Supone una distribución concreta de los datos, casi siempre la normal.",
    larga:
      "Supone que los datos siguen una familia de distribuciones concreta, casi siempre la normal, descrita por unos pocos parámetros como la media y la varianza. El contraste se hace sobre esos parámetros. Si el supuesto se cumple, es el más potente.",
    ejemplos: "t de Student, ANOVA, r de Pearson",
  },
  "no paramétrico": {
    corta: "No supone una forma de distribución; suele trabajar con rangos o signos.",
    larga:
      "No supone que los datos sigan una distribución concreta. Suele trabajar con los rangos o los signos de los datos en vez de con sus valores, lo que lo hace resistente a la asimetría y a los atípicos. Tiene sus propios supuestos (independencia y, a veces, igual forma entre grupos).",
    ejemplos: "Mann-Whitney, Kruskal-Wallis, Wilcoxon, Spearman",
  },
  exacto: {
    corta: "Calcula el valor p con la distribución exacta, sin aproximaciones.",
    larga:
      "Calcula el valor p enumerando todos los resultados posibles con los mismos totales, en vez de aproximarlo con una distribución teórica (normal, χ²). Es válido con muestras pequeñas o frecuencias esperadas bajas, donde las aproximaciones fallan.",
    ejemplos: "Fisher, Barnard, binomial exacto",
  },
  remuestreo: {
    corta: "Obtiene la distribución del estadístico remuestreando los propios datos.",
    larga:
      "Construye la distribución del estadístico a partir de los propios datos, permutando las etiquetas de grupo o remuestreando con reemplazo (bootstrap), en lugar de usar una fórmula teórica. Sirve para casi cualquier estadístico y exige pocos supuestos.",
    ejemplos: "Test de permutación, bootstrap, PERMANOVA",
  },
  modelo: {
    corta: "Un modelo estadístico completo, dentro del cual se contrastan coeficientes.",
    larga:
      "No es un test aislado, sino un modelo que describe cómo depende la respuesta de uno o varios predictores. Los contrastes se hacen sobre sus coeficientes, y permite ajustar por covariables, modelar medidas repetidas o datos censurados.",
    ejemplos: "Regresión lineal y logística, Cox, modelos mixtos",
  },
  bayesiano: {
    corta: "Expresa la evidencia con probabilidades a posteriori o factores de Bayes.",
    larga:
      "Combina una distribución previa (a priori) con los datos y expresa el resultado como probabilidades sobre los parámetros o como un factor de Bayes, en lugar de un valor p. Permite cuantificar la evidencia a favor de H₀, no solo en contra.",
    ejemplos: "Factor de Bayes, BEST con ROPE",
  },
  robusto: {
    corta: "Sigue siendo fiable aunque haya atípicos o falle la normalidad.",
    larga:
      "Mantiene el error tipo I y una potencia razonable aunque haya atípicos, colas pesadas o varianzas distintas. Lo consigue con estimadores resistentes, como la media recortada o la mediana, en lugar de la media y la varianza clásicas.",
    ejemplos: "t de Yuen, Brown-Forsythe",
  },
  diagnóstico: {
    corta: "Comprueba un supuesto de otro análisis; no responde a la pregunta de investigación.",
    larga:
      "No responde a la pregunta de investigación: comprueba un supuesto de otro análisis (normalidad, homogeneidad de varianzas, esfericidad, autocorrelación, atípicos, sesgo de publicación). Un resultado no significativo no demuestra que el supuesto se cumpla; conviene acompañarlo de gráficos.",
    ejemplos: "Shapiro-Wilk, Levene, Mauchly, Durbin-Watson, Egger",
  },
  "ajuste de multiplicidad": {
    corta: "Corrige los valores p cuando se hacen muchos contrastes a la vez.",
    larga:
      "No es un test en sí: corrige los valores p o los umbrales cuando se hacen muchos contrastes a la vez, para que no se acumulen falsos positivos. Controla la probabilidad de cometer al menos un error (FWER) o la proporción esperada de falsos descubrimientos (FDR).",
    ejemplos: "Bonferroni-Holm, Benjamini-Hochberg",
  },
};

export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
