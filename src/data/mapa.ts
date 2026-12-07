// Árbol de decisión para elegir un test. Cada opción lleva a otra pregunta (`ir`) o a un resultado.

export type Resultado = {
  titulo: string;
  recomendado: string[];
  tambien?: { slug: string; cuando: string }[];
  nota?: string;
};

export type Opcion = { texto: string; detalle?: string; ir?: string; resultado?: Resultado };
export type Nodo = { id: string; pregunta: string; ayuda?: string; opciones: Opcion[] };

export const MAPA: Nodo[] = [
  {
    id: "inicio",
    pregunta: "¿Qué quieres averiguar?",
    opciones: [
      {
        texto: "Si dos o más grupos o condiciones difieren",
        detalle: "Comparar medias, medianas, distribuciones o proporciones",
        ir: "respuesta",
      },
      {
        texto: "Si dos variables están relacionadas",
        detalle: "Correlación o asociación",
        ir: "relacion",
      },
      {
        texto: "Cómo influyen varios predictores en una respuesta",
        detalle: "Modelos de regresión",
        ir: "modelo",
      },
      {
        texto: "Si mis datos cumplen un supuesto",
        detalle: "Normalidad, varianzas, esfericidad, atípicos…",
        ir: "supuestos",
      },
      {
        texto: "Cómo controlar el error al hacer muchos contrastes",
        detalle: "Comparaciones múltiples",
        resultado: {
          titulo: "Ajuste por multiplicidad",
          recomendado: ["bonferroni-holm", "benjamini-hochberg"],
          tambien: [
            { slug: "tukey-hsd", cuando: "todas las comparaciones por pares tras un ANOVA" },
            {
              slug: "scheffe",
              cuando: "contrastes cualesquiera, incluidos los sugeridos por los datos",
            },
            { slug: "lsd-fisher", cuando: "exactamente tres grupos, tras un ANOVA significativo" },
          ],
          nota: "Holm controla la probabilidad de cualquier falso positivo (FWER) y siempre domina a Bonferroni; Benjamini-Hochberg controla la proporción esperada de falsos descubrimientos (FDR) y es preferible con muchas hipótesis exploratorias.",
        },
      },
      {
        texto: "Si dos métodos o evaluadores concuerdan",
        detalle: "Acuerdo y fiabilidad",
        ir: "concordancia",
      },
      {
        texto: "Cuánto tarda en ocurrir un evento",
        detalle: "Supervivencia, con censura",
        resultado: {
          titulo: "Tiempo hasta un evento con censura",
          recomendado: ["log-rank", "cox"],
          tambien: [
            {
              slug: "rmst",
              cuando:
                "los riesgos no son proporcionales o se quiere un efecto en unidades de tiempo",
            },
          ],
          nota: "Log-rank compara curvas entre grupos; Cox estima razones de riesgos con covariables. Comprueba siempre la proporcionalidad de riesgos.",
        },
      },
      {
        texto: "Si una prueba diagnóstica funciona",
        detalle: "Sensibilidad, especificidad, AUC",
        resultado: {
          titulo: "Evaluar o comparar pruebas diagnósticas",
          recomendado: ["delong", "mcnemar"],
          tambien: [
            { slug: "regresion-logistica", cuando: "la prueba combina varios predictores" },
          ],
          nota: "DeLong compara AUC medidas en los mismos pacientes; McNemar compara sensibilidades o especificidades pareadas. Los conceptos están en Sensibilidad y especificidad.",
        },
      },
      {
        texto: "Que no hay una diferencia relevante",
        detalle: "Equivalencia, no inferioridad o evidencia a favor de H₀",
        resultado: {
          titulo: "Demostrar equivalencia o ausencia de efecto",
          recomendado: ["tost"],
          tambien: [
            {
              slug: "factor-bayes",
              cuando: "se quiere cuantificar la evidencia a favor de H₀ frente a H₁",
            },
            {
              slug: "best-rope",
              cuando: "se prefiere una estimación bayesiana con región de equivalencia práctica",
            },
          ],
          nota: "Un valor p no significativo no demuestra ausencia de efecto. Hace falta un margen de equivalencia justificado de antemano.",
        },
      },
      {
        texto: "Qué dicen varios estudios en conjunto",
        detalle: "Metaanálisis",
        resultado: {
          titulo: "Combinar estudios",
          recomendado: ["heterogeneidad-q", "egger"],
          nota: "Primero el modelo (efectos fijos o aleatorios) y la heterogeneidad; después el sesgo de publicación.",
        },
      },
      {
        texto: "Si una secuencia es aleatoria o estacionaria",
        detalle: "Series temporales",
        ir: "series",
      },
    ],
  },
  {
    id: "respuesta",
    pregunta: "¿De qué tipo es la variable que comparas?",
    ayuda:
      "La variable respuesta es la que mides en cada unidad; la variable de agrupación define los grupos.",
    opciones: [
      {
        texto: "Cuantitativa",
        detalle: "Medidas en una escala numérica: tiempo, peso, puntuación continua",
        ir: "cuant-k",
      },
      {
        texto: "Ordinal",
        detalle: "Categorías ordenadas: escalas Likert, estadios, rangos",
        ir: "ord-diseno",
      },
      {
        texto: "Categórica o binaria",
        detalle: "Sí/no, tipo de respuesta, grupo sanguíneo",
        ir: "cat-objetivo",
      },
      {
        texto: "Recuentos de eventos",
        detalle: "Número de casos por unidad o por tiempo de exposición",
        resultado: {
          titulo: "Comparar recuentos o tasas",
          recomendado: ["regresion-poisson"],
          tambien: [
            {
              slug: "chi-cuadrado-bondad",
              cuando: "los recuentos se comparan con proporciones teóricas",
            },
            { slug: "gee", cuando: "hay recuentos repetidos en las mismas unidades" },
          ],
          nota: "Usa un offset para tasas y comprueba la sobredispersión: si existe, pasa a binomial negativa.",
        },
      },
    ],
  },
  {
    id: "cuant-k",
    pregunta: "¿Cuántos grupos o condiciones comparas?",
    opciones: [
      { texto: "Una muestra frente a un valor de referencia", ir: "cuant-1" },
      { texto: "Dos", ir: "cuant-2" },
      { texto: "Tres o más", ir: "cuant-k-diseno" },
      { texto: "Dos o más factores, covariables o varias respuestas", ir: "cuant-factorial" },
    ],
  },
  {
    id: "cuant-1",
    pregunta: "¿Cómo es la distribución de la muestra?",
    ayuda:
      "Míralo con un histograma y un gráfico QQ antes de decidir; con n grande la t tolera bastante desviación de la normalidad.",
    opciones: [
      {
        texto: "Aproximadamente normal, o n grande sin colas extremas",
        resultado: {
          titulo: "Media de una muestra",
          recomendado: ["t-una-muestra"],
          tambien: [
            {
              slug: "z-una-muestra",
              cuando:
                "la desviación típica poblacional es conocida, o para una proporción con n grande",
            },
          ],
        },
      },
      {
        texto: "Simétrica pero no normal",
        resultado: {
          titulo: "Localización de una muestra simétrica",
          recomendado: ["wilcoxon-signo-rango"],
          tambien: [{ slug: "t-yuen", cuando: "hay colas pesadas: media recortada" }],
        },
      },
      {
        texto: "Asimétrica o con atípicos",
        resultado: {
          titulo: "Mediana o localización robusta de una muestra",
          recomendado: ["prueba-signo", "bootstrap"],
          tambien: [{ slug: "t-yuen", cuando: "interesa una media recortada" }],
          nota: "La prueba del signo contrasta la mediana con mínimos supuestos; el bootstrap da un IC para cualquier estadístico.",
        },
      },
    ],
  },
  {
    id: "cuant-2",
    pregunta: "¿Los dos grupos son independientes o están pareados?",
    ayuda:
      "Pareados: las mismas unidades medidas dos veces, o pares emparejados (gemelos, ojo izquierdo y derecho).",
    opciones: [
      { texto: "Independientes", detalle: "Unidades distintas en cada grupo", ir: "cuant-2-ind" },
      { texto: "Pareados", detalle: "Antes y después, o pares emparejados", ir: "cuant-2-par" },
    ],
  },
  {
    id: "cuant-2-ind",
    pregunta: "¿Qué quieres comparar y cómo son los datos?",
    opciones: [
      {
        texto: "Las medias, con distribuciones aproximadamente normales o n moderado",
        resultado: {
          titulo: "Dos medias independientes",
          recomendado: ["t-welch"],
          tambien: [
            {
              slug: "t-student",
              cuando:
                "las varianzas son razonablemente iguales y los n parecidos; Welch pierde muy poco en ese caso",
            },
            {
              slug: "permutacion",
              cuando: "n pequeño y se quiere un valor p exacto bajo intercambiabilidad",
            },
          ],
          nota: "Welch es la recomendación por defecto: no exige varianzas iguales y apenas pierde potencia cuando lo son.",
        },
      },
      {
        texto: "Una localización robusta, con asimetría o atípicos",
        resultado: {
          titulo: "Localización robusta en dos grupos",
          recomendado: ["t-yuen", "bootstrap"],
          tambien: [
            {
              slug: "permutacion",
              cuando: "se quiere un test exacto sobre la diferencia de medias o medianas",
            },
          ],
        },
      },
      {
        texto: "Si los valores de un grupo tienden a ser mayores",
        detalle: "Dominancia estocástica; también para datos ordinales",
        resultado: {
          titulo: "Dominancia estocástica en dos grupos",
          recomendado: ["brunner-munzel", "mann-whitney"],
          nota: "Mann-Whitney contrasta P(X > Y) = 1/2 y exige distribuciones de igual forma para hablar de medianas. Con varianzas distintas usa Brunner-Munzel.",
        },
      },
      {
        texto: "Si las distribuciones completas difieren",
        detalle: "Forma, dispersión y localización a la vez",
        resultado: {
          titulo: "Igualdad de distribuciones",
          recomendado: ["kolmogorov-smirnov", "anderson-darling"],
          tambien: [
            {
              slug: "correlacion-distancia",
              cuando: "se buscan diferencias complejas o multivariantes (tests de kernels)",
            },
          ],
        },
      },
    ],
  },
  {
    id: "cuant-2-par",
    pregunta: "¿Cómo son las diferencias entre pares?",
    ayuda:
      "Lo que importa es la distribución de las diferencias, no la de cada medida por separado.",
    opciones: [
      {
        texto: "Aproximadamente normales",
        resultado: {
          titulo: "Dos medidas pareadas",
          recomendado: ["t-pareada"],
          tambien: [{ slug: "permutacion", cuando: "n pequeño: permutación por cambios de signo" }],
        },
      },
      {
        texto: "Simétricas pero no normales",
        resultado: {
          titulo: "Pareados con diferencias simétricas",
          recomendado: ["wilcoxon-signo-rango"],
        },
      },
      {
        texto: "Asimétricas, o solo importa el sentido del cambio",
        resultado: {
          titulo: "Pareados con diferencias asimétricas",
          recomendado: ["prueba-signo"],
          tambien: [
            { slug: "bootstrap", cuando: "se quiere un IC para la diferencia media o mediana" },
            { slug: "t-yuen", cuando: "versión pareada con medias recortadas" },
          ],
        },
      },
    ],
  },
  {
    id: "cuant-k-diseno",
    pregunta: "¿Los grupos son independientes o son medidas repetidas?",
    opciones: [
      { texto: "Independientes", ir: "cuant-k-ind" },
      {
        texto: "Medidas repetidas o bloques",
        detalle: "Los mismos sujetos en todas las condiciones",
        ir: "cuant-k-rel",
      },
    ],
  },
  {
    id: "cuant-k-ind",
    pregunta: "¿Cómo son los datos y qué hipótesis tienes?",
    opciones: [
      {
        texto: "Aproximadamente normales con varianzas parecidas",
        resultado: {
          titulo: "Varias medias independientes",
          recomendado: ["anova-una-via", "tukey-hsd"],
          tambien: [
            { slug: "dunnett", cuando: "solo interesa comparar cada grupo con un control" },
            {
              slug: "contrastes-planificados",
              cuando: "hay hipótesis concretas definidas de antemano",
            },
          ],
        },
      },
      {
        texto: "Aproximadamente normales con varianzas distintas",
        resultado: {
          titulo: "Varias medias con heterocedasticidad",
          recomendado: ["anova-welch", "games-howell"],
          nota: "Muchos autores recomiendan Welch por defecto en lugar del ANOVA clásico.",
        },
      },
      {
        texto: "No normales, con atípicos u ordinales",
        resultado: {
          titulo: "Varios grupos sin normalidad",
          recomendado: ["kruskal-wallis", "dunn"],
          tambien: [
            {
              slug: "conover-iman",
              cuando: "se quiere un post hoc de rangos con más potencia que Dunn",
            },
            {
              slug: "mediana-mood",
              cuando: "interesa literalmente la mediana y hay atípicos extremos",
            },
            { slug: "permutacion", cuando: "se quiere un ANOVA de permutación sobre medias" },
          ],
        },
      },
      {
        texto: "Espero una tendencia ordenada entre grupos",
        detalle: "Dosis crecientes, niveles ordenados",
        resultado: {
          titulo: "Alternativa ordenada en grupos independientes",
          recomendado: ["jonckheere-terpstra"],
          tambien: [
            {
              slug: "contrastes-planificados",
              cuando: "datos normales: contraste polinómico lineal",
            },
          ],
        },
      },
    ],
  },
  {
    id: "cuant-k-rel",
    pregunta: "¿Cómo son los datos?",
    opciones: [
      {
        texto: "Aproximadamente normales, sin datos faltantes",
        resultado: {
          titulo: "Medidas repetidas con respuesta continua",
          recomendado: ["anova-medidas-repetidas", "modelos-mixtos"],
          tambien: [
            {
              slug: "mauchly",
              cuando: "hay que comprobar la esfericidad y corregir con Greenhouse-Geisser",
            },
          ],
          nota: "Con datos faltantes, tiempos irregulares o covariables, usa modelos mixtos.",
        },
      },
      {
        texto: "Con datos faltantes o estructura compleja",
        resultado: {
          titulo: "Medidas repetidas con estructura compleja",
          recomendado: ["modelos-mixtos"],
          tambien: [{ slug: "gee", cuando: "interesa el efecto medio poblacional" }],
        },
      },
      {
        texto: "No normales u ordinales",
        resultado: {
          titulo: "Medidas repetidas sin normalidad",
          recomendado: ["friedman", "nemenyi"],
          tambien: [
            { slug: "conover-iman", cuando: "post hoc más potente tras Friedman" },
            { slug: "page", cuando: "se espera una tendencia ordenada entre condiciones" },
          ],
        },
      },
    ],
  },
  {
    id: "cuant-factorial",
    pregunta: "¿Qué estructura tiene el diseño?",
    opciones: [
      {
        texto: "Dos o más factores entre sujetos",
        resultado: {
          titulo: "Diseño factorial",
          recomendado: ["anova-factorial"],
          tambien: [
            {
              slug: "art-anova",
              cuando: "respuesta no normal u ordinal y se quieren contrastar interacciones",
            },
            {
              slug: "scheirer-ray-hare",
              cuando: "alternativa de rangos clásica, con poca potencia",
            },
          ],
        },
      },
      {
        texto: "Un factor y una covariable continua",
        resultado: {
          titulo: "Comparación ajustada por covariable",
          recomendado: ["ancova"],
          tambien: [{ slug: "regresion-lineal", cuando: "las pendientes difieren entre grupos" }],
        },
      },
      {
        texto: "Factores con medidas repetidas o anidamiento",
        resultado: {
          titulo: "Diseño mixto o jerárquico",
          recomendado: ["modelos-mixtos"],
          tambien: [{ slug: "anova-medidas-repetidas", cuando: "diseño equilibrado y completo" }],
        },
      },
      {
        texto: "Varias variables respuesta a la vez",
        resultado: {
          titulo: "Respuesta multivariante",
          recomendado: ["manova"],
          tambien: [
            { slug: "hotelling-t2", cuando: "solo hay dos grupos" },
            {
              slug: "permanova",
              cuando: "datos no normales o una matriz de distancias (comunidades, microbioma)",
            },
          ],
        },
      },
    ],
  },
  {
    id: "ord-diseno",
    pregunta: "¿Qué diseño tienes?",
    opciones: [
      {
        texto: "Dos grupos independientes",
        resultado: {
          titulo: "Ordinal, dos grupos independientes",
          recomendado: ["mann-whitney", "brunner-munzel"],
          tambien: [
            { slug: "regresion-ordinal", cuando: "hay covariables o se quiere modelar la escala" },
          ],
        },
      },
      {
        texto: "Dos medidas pareadas",
        resultado: {
          titulo: "Ordinal, dos medidas pareadas",
          recomendado: ["wilcoxon-signo-rango"],
          tambien: [
            {
              slug: "prueba-signo",
              cuando: "muchas diferencias empatadas o solo importa el sentido",
            },
          ],
        },
      },
      {
        texto: "Tres o más grupos independientes",
        resultado: {
          titulo: "Ordinal, varios grupos independientes",
          recomendado: ["kruskal-wallis", "dunn"],
          tambien: [
            { slug: "jonckheere-terpstra", cuando: "los grupos están ordenados" },
            { slug: "regresion-ordinal", cuando: "se quiere un modelo con covariables" },
          ],
        },
      },
      {
        texto: "Tres o más medidas repetidas",
        resultado: {
          titulo: "Ordinal, medidas repetidas",
          recomendado: ["friedman"],
          tambien: [{ slug: "page", cuando: "se espera una tendencia ordenada" }],
        },
      },
      {
        texto: "Varios factores",
        resultado: { titulo: "Ordinal factorial", recomendado: ["regresion-ordinal", "art-anova"] },
      },
    ],
  },
  {
    id: "cat-objetivo",
    pregunta: "¿Qué estás comparando?",
    opciones: [
      {
        texto: "Una proporción frente a un valor teórico",
        resultado: {
          titulo: "Una proporción",
          recomendado: ["binomial-exacto"],
          tambien: [
            { slug: "z-una-muestra", cuando: "n grande y se acepta la aproximación normal" },
          ],
        },
      },
      {
        texto: "Las frecuencias de una variable frente a proporciones teóricas",
        resultado: {
          titulo: "Bondad de ajuste",
          recomendado: ["chi-cuadrado-bondad"],
          tambien: [{ slug: "g-test", cuando: "se prefiere la razón de verosimilitudes" }],
        },
      },
      { texto: "Grupos independientes (tabla de contingencia)", ir: "cat-ind" },
      { texto: "Los mismos sujetos medidos varias veces", ir: "cat-par" },
      {
        texto: "Una asociación ajustada por estratos",
        detalle: "Centros, edades, confusores categóricos",
        resultado: {
          titulo: "Tablas 2×2 estratificadas",
          recomendado: ["cochran-mantel-haenszel"],
          tambien: [
            { slug: "regresion-logistica", cuando: "hay confusores continuos o varios a la vez" },
          ],
        },
      },
      {
        texto: "Una tendencia de proporciones en grupos ordenados",
        resultado: {
          titulo: "Tendencia en proporciones",
          recomendado: ["cochran-armitage"],
          tambien: [
            { slug: "regresion-logistica", cuando: "con la dosis como predictor continuo" },
          ],
        },
      },
    ],
  },
  {
    id: "cat-ind",
    pregunta: "¿Cómo son las frecuencias esperadas bajo independencia?",
    ayuda: "Esperada de cada celda = total de fila × total de columna / total general.",
    opciones: [
      {
        texto: "Suficientes: ninguna menor que 1 y como mucho un 20 % menores que 5",
        resultado: {
          titulo: "Tabla de contingencia con muestra suficiente",
          recomendado: ["chi-cuadrado-independencia"],
          tambien: [
            {
              slug: "z-proporciones",
              cuando: "tabla 2×2 y se quiere un IC para la diferencia de proporciones",
            },
            { slug: "g-test", cuando: "se prefiere la razón de verosimilitudes" },
          ],
        },
      },
      {
        texto: "Pequeñas",
        resultado: {
          titulo: "Tabla de contingencia con muestra pequeña",
          recomendado: ["fisher-exacto"],
          tambien: [
            {
              slug: "barnard",
              cuando: "tabla 2×2 con un solo margen fijado por diseño: más potencia",
            },
          ],
        },
      },
    ],
  },
  {
    id: "cat-par",
    pregunta: "¿Cuántas mediciones y categorías hay?",
    opciones: [
      {
        texto: "Dos mediciones binarias",
        resultado: { titulo: "Proporciones pareadas", recomendado: ["mcnemar"] },
      },
      {
        texto: "Tres o más mediciones binarias",
        resultado: {
          titulo: "Varias proporciones relacionadas",
          recomendado: ["cochran-q"],
          tambien: [{ slug: "gee", cuando: "hay covariables" }],
        },
      },
      {
        texto: "Dos mediciones con más de dos categorías",
        resultado: {
          titulo: "Homogeneidad marginal",
          recomendado: ["mcnemar"],
          nota: "La página de McNemar explica sus extensiones de Stuart-Maxwell y Bowker.",
        },
      },
    ],
  },
  {
    id: "relacion",
    pregunta: "¿Qué tipo de variables relacionas?",
    opciones: [
      {
        texto: "Dos cuantitativas con relación lineal",
        resultado: {
          titulo: "Correlación lineal",
          recomendado: ["pearson"],
          tambien: [
            { slug: "regresion-lineal", cuando: "una variable se usa para predecir la otra" },
          ],
        },
      },
      {
        texto: "Ordinales, o relación monótona no lineal, o atípicos",
        resultado: {
          titulo: "Correlación de rangos",
          recomendado: ["spearman", "kendall"],
          nota: "Kendall tiene mejores propiedades con n pequeño y muchos empates.",
        },
      },
      {
        texto: "Una cuantitativa y una binaria",
        resultado: {
          titulo: "Correlación punto-biserial",
          recomendado: ["punto-biserial", "t-welch"],
        },
      },
      {
        texto: "Dos categóricas",
        resultado: {
          titulo: "Asociación entre categóricas",
          recomendado: ["chi-cuadrado-independencia"],
          tambien: [{ slug: "fisher-exacto", cuando: "frecuencias esperadas pequeñas" }],
        },
      },
      {
        texto: "Controlando otras variables",
        resultado: {
          titulo: "Asociación ajustada",
          recomendado: ["correlacion-parcial", "regresion-lineal"],
        },
      },
      {
        texto: "Relación compleja, no monótona",
        resultado: { titulo: "Dependencia general", recomendado: ["correlacion-distancia"] },
      },
      {
        texto: "Comparar dos coeficientes de correlación",
        resultado: { titulo: "Comparar correlaciones", recomendado: ["comparar-correlaciones"] },
      },
    ],
  },
  {
    id: "modelo",
    pregunta: "¿De qué tipo es la variable respuesta?",
    opciones: [
      {
        texto: "Continua",
        resultado: {
          titulo: "Respuesta continua",
          recomendado: ["regresion-lineal"],
          tambien: [
            {
              slug: "regresion-cuantilica",
              cuando: "interesan cuantiles o hay heterogeneidad fuerte",
            },
            {
              slug: "breusch-pagan",
              cuando: "hay que comprobar la varianza constante de los residuos",
            },
            { slug: "durbin-watson", cuando: "los datos están ordenados en el tiempo" },
          ],
        },
      },
      {
        texto: "Binaria",
        resultado: { titulo: "Respuesta binaria", recomendado: ["regresion-logistica"] },
      },
      {
        texto: "Recuentos",
        resultado: { titulo: "Respuesta de recuento", recomendado: ["regresion-poisson"] },
      },
      {
        texto: "Ordinal",
        resultado: { titulo: "Respuesta ordinal", recomendado: ["regresion-ordinal"] },
      },
      {
        texto: "Tiempo hasta un evento",
        resultado: {
          titulo: "Respuesta de supervivencia",
          recomendado: ["cox"],
          tambien: [{ slug: "rmst", cuando: "riesgos no proporcionales" }],
        },
      },
      {
        texto: "Observaciones agrupadas o repetidas",
        resultado: {
          titulo: "Datos con dependencia",
          recomendado: ["modelos-mixtos", "gee"],
          nota: "Mixtos para efectos condicionales al sujeto; GEE para efectos medios poblacionales.",
        },
      },
      {
        texto: "Quiero comparar modelos anidados",
        resultado: { titulo: "Contrastes entre modelos", recomendado: ["wald-rv-score"] },
      },
    ],
  },
  {
    id: "supuestos",
    pregunta: "¿Qué supuesto quieres comprobar?",
    ayuda:
      "Los gráficos (QQ, residuos frente a ajustados) informan más que cualquier test. Usa los tests como complemento, no como filtro automático.",
    opciones: [
      {
        texto: "Normalidad",
        resultado: {
          titulo: "Normalidad",
          recomendado: ["shapiro-wilk"],
          tambien: [
            { slug: "anderson-darling", cuando: "interesan especialmente las colas" },
            {
              slug: "dagostino-pearson",
              cuando: "se quiere saber si falla la asimetría o la curtosis",
            },
            { slug: "jarque-bera", cuando: "residuos de modelos econométricos con n grande" },
            { slug: "lilliefors", cuando: "Kolmogorov-Smirnov con media y DE estimadas" },
            {
              slug: "kolmogorov-smirnov",
              cuando: "la distribución de referencia está totalmente especificada",
            },
          ],
        },
      },
      {
        texto: "Igualdad de varianzas",
        resultado: {
          titulo: "Homogeneidad de varianzas",
          recomendado: ["brown-forsythe", "levene"],
          tambien: [
            { slug: "fligner-killeen", cuando: "datos muy alejados de la normalidad" },
            { slug: "bartlett", cuando: "normalidad bien establecida: más potencia" },
            { slug: "f-varianzas", cuando: "dos grupos normales; muy sensible a la no normalidad" },
          ],
        },
      },
      {
        texto: "Esfericidad en medidas repetidas",
        resultado: { titulo: "Esfericidad", recomendado: ["mauchly"] },
      },
      {
        texto: "Valores atípicos",
        resultado: {
          titulo: "Atípicos",
          recomendado: ["grubbs"],
          nota: "Un test de atípicos no justifica por sí solo eliminar datos.",
        },
      },
      {
        texto: "Varianza constante de residuos en regresión",
        resultado: { titulo: "Heterocedasticidad", recomendado: ["breusch-pagan"] },
      },
      {
        texto: "Independencia de residuos ordenados en el tiempo",
        resultado: { titulo: "Autocorrelación", recomendado: ["durbin-watson", "ljung-box"] },
      },
    ],
  },
  {
    id: "concordancia",
    pregunta: "¿Qué tipo de medida y cuántos evaluadores?",
    opciones: [
      {
        texto: "Cuantitativa, dos métodos",
        resultado: {
          titulo: "Concordancia entre dos métodos",
          recomendado: ["bland-altman", "ccc-lin"],
        },
      },
      {
        texto: "Cuantitativa, varios evaluadores o repeticiones",
        resultado: { titulo: "Fiabilidad", recomendado: ["icc"] },
      },
      {
        texto: "Categórica u ordinal",
        resultado: { titulo: "Acuerdo categórico", recomendado: ["kappa"] },
      },
      {
        texto: "Consistencia interna de una escala",
        resultado: { titulo: "Consistencia interna", recomendado: ["alfa-cronbach"] },
      },
    ],
  },
  {
    id: "series",
    pregunta: "¿Qué quieres comprobar?",
    opciones: [
      {
        texto: "Si una secuencia es aleatoria",
        resultado: { titulo: "Aleatoriedad", recomendado: ["rachas"] },
      },
      {
        texto: "Si los residuos de un modelo están autocorrelacionados",
        resultado: { titulo: "Autocorrelación", recomendado: ["ljung-box", "durbin-watson"] },
      },
      {
        texto: "Si la serie es estacionaria o tiene raíz unitaria",
        resultado: { titulo: "Estacionariedad", recomendado: ["dickey-fuller"] },
      },
    ],
  },
];

export const nodo = (id: string) => MAPA.find((n) => n.id === id)!;
