# Guía de redacción de Significa

Proyecto: `atlas-inferencia/` (Astro 7 + MDX + KaTeX, gestionado con Vite+ y pnpm).
Cada página es un archivo `.mdx`. Esta guía es el contrato común para todos los redactores.

## Lector y objetivo

El lector es una persona investigadora que quiere un dominio **hiperavanzado**: desde los fundamentos hasta el estado del arte, incluido qué se usa de verdad en la literatura científica. Quiere poder **elegir** el test correcto, **comprobar** sus requisitos, **entender** su matemática y **reportarlo** bien.

- Explica todo concepto que uses la primera vez que aparezca en la página (valor p, potencia, sensibilidad, grados de libertad, eficiencia relativa asintótica, etc.), aunque sea en una frase, y enlaza a la página de concepto correspondiente (`/conceptos/<slug>/`).
- Nivel: fórmulas completas, derivaciones cuando aportan comprensión, distribución bajo H₀, correcciones, casos límite, robustez, eficiencia, potencia. Sin rebajar el rigor, pero sin dar nada por sabido.
- Exactitud ante todo. No inventes referencias, años, autores ni resultados. Si no estás seguro de un dato, no lo pongas. Las referencias deben ser reales (autor, año, revista o libro).

## Escritura

Antes de redactar, invoca la skill `deliberate-writing-v2` con la herramienta Skill y aplícala a todo el texto.

- Español natural y neutro, tratamiento impersonal o de tú. Nada de calcos del inglés ("performar", "aplicar un test a los datos" está bien; "correr un test" no).
- Terminología fija: **valor p** (no "p-valor"), **hipótesis nula H₀**, **nivel de significación α**, **tamaño del efecto**, **intervalo de confianza (IC)**, **desviación típica (DE)**, **error típico (ET)**, **grados de libertad (gl)**, **homocedasticidad**, **atípico**, **test** o **contraste** (ambos valen).
- Decimales con **punto** (0.05), como en la salida de R y Python.
- Cada sección cumple una función; no repitas la misma idea en dos sitios salvo para remitir. Frases precisas, sin relleno ni entusiasmo publicitario.
- Estilo de apuntes: la **negrita dentro de una frase** se muestra en seminegrita; resérvala para la idea clave de cada párrafo (una o dos como mucho). La negrita que abre un párrafo o un elemento de lista («**Paso 1.**», «**Clínica:**») se muestra como rótulo, en negrita plena.
- Fórmulas: escríbelas en LaTeX entre `$…$`. Las sencillas (variables, subíndices, superíndices, operadores, griegas, `\bar`, `\hat`, `\sqrt`, `\sum`) se convierten al compilar en HTML con la letra del texto; las que llevan `\frac`, `\binom` u otras construcciones pasan a KaTeX. En los campos del frontmatter y en las props de las gráficas no hay Markdown: usa `r_pb`, `η²_G` o `n^0.6` (se convierten en subíndice o superíndice) o `$…$` sencillos.

## Frontmatter de un test (`src/content/tests/<slug>.mdx`)

```yaml
---
titulo: "t de Student para dos muestras independientes"
corto: "t de Student"            # etiqueta del índice; usa la de src/data/plan.json
alias: ["Student's t-test", "prueba t de muestras independientes"]
familia: dos-independientes      # la de plan.json
orden: 10                        # orden dentro de la familia (10, 20, 30…)
tipo: paramétrico                # paramétrico | no paramétrico | exacto | remuestreo | modelo | bayesiano | robusto | diagnóstico | ajuste de multiplicidad
anio: 1908                       # año de la publicación original
autores: "William Sealy Gosset («Student»); forma moderna de Ronald A. Fisher (1925)"
pregunta: "¿Difieren las medias de dos poblaciones independientes?"
resumen: "Una o dos frases que digan qué compara, con qué supuestos y cuándo es la opción adecuada."
respuesta: "Cuantitativa continua (intervalo o razón)"
escala: [continua]               # 1 o 2 de: continua, ordinal, binaria, nominal, recuento, tiempo, multivariante, serie, efectos, valores-p, cualquiera (icono del catálogo)
predictor: "Factor con dos niveles independientes"
diseno: "Dos grupos independientes, entre sujetos"
uso: 5                           # 1 raro, 2 ocasional, 3 frecuente, 4 muy frecuente, 5 omnipresente
usoNota: "Una frase con evidencia o matiz sobre su uso real en la literatura."
requisitos:
  - texto: "Observaciones independientes dentro y entre grupos"
    critico: true                # true = imprescindible, false = deseable
    comprobar: "Por diseño: aleatorización, ausencia de medidas repetidas o agrupamiento."
    siFalla: "Modelos mixtos o GEE si hay agrupamiento; t pareada si las medidas están emparejadas."
  - texto: "…"
    critico: false
    comprobar: "…"
    siFalla: "…"
efecto: "d de Cohen, g de Hedges (corrección de sesgo), diferencia de medias con IC 95 %"
alternativas: ["t-welch", "mann-whitney", "permutacion"]   # slugs de plan.json
graficas: ["Cajas", "Histograma", "QQ", "MediasIC", "DistribucionNula"]
---
```

La ficha técnica (pregunta, datos, requisitos en tabla, tamaño del efecto, uso, alternativas) se genera sola a partir del frontmatter y aparece antes del cuerpo. No la repitas en el cuerpo: en el cuerpo explica el **porqué** de cada requisito y qué pasa si falla.

Los requisitos deben ser **exhaustivos**: tipo y escala de la variable, independencia, distribución, varianzas, tamaño muestral mínimo o frecuencias esperadas, ausencia de empates o tratamiento de empates, forma de las distribuciones, linealidad, etc. Todo lo que el test necesita para ser válido.

## Frontmatter de un concepto (`src/content/conceptos/<slug>.mdx`)

```yaml
---
titulo: "El valor p"
corto: "Valor p"
seccion: fundamentos     # fundamentos | decisiones | panorama
orden: 40
resumen: "Una o dos frases."
---
```

## Estructura de una página de test

Usa estos encabezados `##` en este orden (puedes añadir `###` dentro). Si una sección no aplica, omítela en lugar de rellenarla.

1. `## Qué pregunta responde` — el problema, ejemplos reales de uso en distintas disciplinas.
2. `## Gráficas habituales` — va justo después de la ficha y de la pregunta, antes de la teoría. Empieza con un párrafo breve que presente el caso clínico del ejemplo (quién, qué se mide, unidades, n), porque el lector aún no ha leído el ejemplo resuelto. Después, las gráficas dentro de `<Galeria>` (rejilla de dos columnas). Cada `pie` se entiende solo: qué muestra, cómo se lee y qué patrón sería preocupante, sin dar por leídas las fórmulas de más abajo (puede remitir: «véase el ejemplo resuelto»).
3. `## Origen e historia` — quién, cuándo, por qué; cómo evolucionó.
4. `## Intuición` — la idea antes de la fórmula.
5. `## Hipótesis` — H₀ y H₁ formales (bilateral y unilaterales) con notación.
6. `## Estadístico de contraste` — fórmulas completas en LaTeX, cada símbolo explicado; distribución bajo H₀ y por qué; grados de libertad; versión exacta vs asintótica; corrección por empates o continuidad si aplica.
7. `## Requisitos y supuestos en detalle` — por qué importa cada uno y qué se rompe si falla.
8. `## Cómo comprobar los supuestos` — tests y, sobre todo, gráficos; advertencias sobre usar tests de normalidad como filtro.
9. `## Robustez y qué hacer si fallan` — evidencia de simulación conocida, eficiencia relativa asintótica, alternativas concretas.
10. `## Tamaño del efecto e intervalos` — fórmulas, IC, interpretación, valores de referencia y sus límites.
11. `## Potencia y tamaño muestral` — fórmula o aproximación, ejemplo numérico, software.
12. `## Ejemplo resuelto` — datos pequeños concretos, cálculo **paso a paso a mano** con los números intermedios, decisión e interpretación. Los números deben estar verificados con Python. Usa los mismos datos que las gráficas.
13. `## Código` — un bloque `<Codigo>` con Python y R que reproduce el ejemplo resuelto (y, si procede, variantes).
14. `## Cómo reportarlo` — frase modelo en estilo APA 7 con los números del ejemplo, y qué no omitir.
15. `## Errores frecuentes` — lista de errores reales de la literatura y cómo evitarlos.
16. `## Variantes, extensiones y estado del arte` — versiones robustas, exactas, bayesianas, de permutación, métodos recientes.
17. `## Uso en la literatura` — en qué campos domina, tendencias, qué recomiendan las guías (APA, CONSORT, SAMPL, revistas). Solo datos que conozcas con seguridad.
18. `## Referencias` — lista de referencias primarias y manuales clave.

### Contexto de los ejemplos: medicina y farmacia

El lector trabaja en medicina y farmacia, en concreto en **trasplante hepático**. Los ejemplos resueltos, los datos de las gráficas, el código y la frase de «Cómo reportarlo» salen de ese ámbito:

- Prioridad 1, trasplante hepático cuando encaje con naturalidad: MELD o MELD-Na en lista de espera, niveles valle de tacrolimus (ng/mL), tiempo de isquemia fría (h), supervivencia del injerto y del paciente, rechazo agudo celular (sí/no, grado Banff), disfunción precoz del injerto (EAD), bilirrubina, ALT/AST, INR, filtrado glomerular (nefrotoxicidad de los inhibidores de la calcineurina), infección por CMV, recurrencia de VHC o de hepatocarcinoma, edad y esteatosis del donante, días de UCI y de estancia, donante en asistolia frente a muerte encefálica, perfusión normotérmica frente a almacenamiento en frío.
- Prioridad 2, farmacia clínica y farmacología cercanas: farmacocinética (AUC, Cmáx), bioequivalencia de un tacrolimus genérico, conversión de dos dosis diarias a una, interacciones (azoles y tacrolimus), adherencia, comparación de técnicas de laboratorio (inmunoensayo frente a LC-MS/MS), biomarcadores de rechazo (ADN libre derivado del donante), escalas de valoración.
- Prioridad 3, otra medicina si el test no encaja en lo anterior (series temporales de actividad de un programa de trasplante, metaanálisis de ensayos de inmunosupresión, etc.). Ningún ejemplo de educación, agricultura, marketing o ecología.
- Valores verosímiles (rangos clínicos reales) pero **datos inventados**: escribe «datos ilustrativos». No atribuyas los datos a un estudio, centro o registro real. Si una página usa un conjunto clásico real (Cushny y Peebles, Shrout y Fleiss), puedes conservarlo si es clínico; si no, sustitúyelo.
- No hagas recomendaciones clínicas: el ejemplo ilustra el test, no una pauta de tratamiento.

Extensión orientativa: 2500–4500 palabras por test; las páginas de post hoc o de tests auxiliares pueden ser algo más cortas si están completas. Conceptos: 2500–5000 palabras con estructura propia.

## Sintaxis MDX: reglas que rompen la compilación si se ignoran

- Fuera de fórmulas y de bloques de código **no escribas `{`, `}` ni `<` seguido de letra**. Escribe "menor que", o mete la expresión en una fórmula: `$p < 0.05$`. Dentro de `$…$` y `$$…$$` todo vale.
- Fórmula en línea: `$...$`. Fórmula en bloque: `$$` en su propia línea, la fórmula, y `$$` en su propia línea, con líneas en blanco antes y después.
- No uses `$` para dinero.
- Usa `\lvert x \rvert` o `|x|` para valores absolutos dentro de fórmulas; evita `|` en celdas de tablas GFM (rompe la tabla): usa `\lvert`/`\rvert` o `\mid`.
- Las tablas Markdown anchas se envuelven así (con líneas en blanco alrededor de la tabla):

  ```mdx
  <div className="tabla-desplazable">

  | Col | Col |
  |---|---|
  | a | b |

  </div>
  ```
- No indentes párrafos con 4 espacios (se convierten en código).
- Los componentes se importan justo después del frontmatter.

## Componentes

Importa solo lo que uses:

```mdx
import Codigo from "../../components/Codigo.astro";
import Nota from "../../components/Nota.astro";
import Cajas from "../../components/graficas/Cajas.astro";
import { normal, lognormal, exponencial, uniforme, likert, correlacionados, pareados, supervivencia, clasificador, permutacionDifMedias, bootstrap, media } from "../../lib/estadistica";

export const control = normal(30, 50, 10, 1);       // n, media, DE, semilla
export const tratamiento = normal(30, 56, 10, 2);
```

Generadores (todos deterministas por semilla, en `src/lib/estadistica.ts`):
`normal(n, media, de, semilla)`, `lognormal(n, mu, sigma, semilla, escala)`, `exponencial(n, tasa, semilla)`, `uniforme(n, a, b, semilla)`, `likert(n, probs[], semilla)` → enteros 1..k, `correlacionados(n, rho, semilla, mx, sx, my, sy)` → `{x, y}`, `pareados(n, media, de, efecto, ruido, semilla)` → `{antes, despues}`, `supervivencia(n, mediana, censuraMax, semilla)` → `{tiempos, eventos}`, `clasificador(nPos, nNeg, separacion, semilla)` → `{puntajes, clases}`, `permutacionDifMedias(a, b, veces, semilla)` → array, `bootstrap(v, estadistico, veces, semilla)` → array. También `media`, `de`, `cuantil`.

También puedes pasar arrays literales (por ejemplo, los datos del ejemplo resuelto). Agrupa dos o más gráficas seguidas dentro de `<Galeria>` (importa `Galeria from "../../components/Galeria.astro"`), con líneas en blanco tras `<Galeria>` y antes de `</Galeria>`; los párrafos de texto van fuera de la galería. Las figuras indican "Datos simulados" automáticamente; usa `simulado={false}` solo en gráficas teóricas (curvas de densidad, potencia), que ya lo traen desactivado.

Gráficas disponibles (`../../components/graficas/<Nombre>.astro`). Todas aceptan `titulo` (obligatorio) y `pie` (texto explicativo opcional que se muestra bajo la figura). Máximo 4 series por gráfica.

| Componente | Props principales | Uso típico |
|---|---|---|
| `Cajas` | `grupos=[{nombre, valores}]`, `modo="caja"\|"violin"\|"nube"`, `puntos`, `mostrarMedia`, `etiquetaY`, `etiquetaX` | comparar distribuciones entre grupos (caja, violín, raincloud) |
| `Histograma` | `grupos=[{nombre, valores}]`, `clases`, `densidad`, `normal`, `lineas=[{valor, etiqueta}]`, `etiquetaX` | forma de la distribución, normalidad, distribución bootstrap con percentiles |
| `QQ` | `valores`, `banda`, `etiquetaY` | normalidad (de datos o de residuos) |
| `ECDF` | `grupos` (1 o 2), `normal` (compara 1 grupo con la normal), `etiquetaX` | Kolmogorov-Smirnov, comparar distribuciones |
| `DistribucionNula` | `dist="normal"\|"t"\|"chi2"\|"f"\|"empirica"`, `gl`, `gl2`, `observado`, `colas="dos"\|"derecha"\|"izquierda"`, `alfa`, `valores` (para empirica), `etiquetaX` | región de rechazo, valor p, distribución de permutación |
| `MediasIC` | `grupos=[{nombre, valores}]` o `[{nombre, media, li, ls}]`, `nivel`, `referencia` | medias con IC |
| `Pareados` | `antes`, `despues`, `nombres=["Antes","Después"]`, `etiquetaY` | diseños pareados |
| `Interaccion` | `nivelesA=[]`, `lineas=[{nombre, medias, ee?}]`, `etiquetaX`, `etiquetaY` | ANOVA factorial, interacción |
| `Dispersion` | `x`, `y`, `modo="dispersion"\|"residuos"`, `ajuste`, `grupos` (índices 0..3), `nombresGrupos`, `etiquetaX`, `etiquetaY` | correlación, regresión, residuos frente a ajustados |
| `MatrizCorrelacion` | `variables=[{nombre, valores}]`, `metodo="pearson"\|"spearman"` | matrices de correlación |
| `Mosaico` | `filas`, `columnas`, `tabla` (filas × columnas), `residuos` | tablas de contingencia; con `residuos` colorea residuos de Pearson |
| `Barras` | `categorias`, `series=[{nombre, valores}]`, `modo="agrupadas"\|"apiladas100"`, `etiquetaY`, `etiquetaX` | observado frente a esperado, proporciones por grupo |
| `KaplanMeier` | `grupos=[{nombre, tiempos, eventos}]`, `etiquetaX` | supervivencia |
| `BlandAltman` | `a`, `b`, `etiquetaX`, `etiquetaY` | concordancia entre métodos |
| `ROC` | `curvas=[{nombre, puntajes, clases}]`, `umbral` | pruebas diagnósticas, AUC |
| `Forest` | `filas=[{etiqueta, est, li, ls, peso?, resumen?}]`, `referencia`, `log`, `etiquetaX` | post hoc, tamaños del efecto, metaanálisis |
| `Potencia` | `tipo="t2"\|"t1"\|"r"\|"anova"`, `efectos=[]`, `alfa`, `nMax`, `grupos` | curvas de potencia |
| `AlfaBeta` | `efecto`, `alfa` | errores tipo I y II |
| `Densidades` | `curvas=[{nombre, dist, gl?, gl2?, media?, de?}]`, `desde`, `hasta`, `etiquetaX` | comparar distribuciones teóricas |

Ejemplos:

```mdx
<Cajas titulo="Puntuación por grupo" grupos={[{ nombre: "Control", valores: control }, { nombre: "Tratamiento", valores: tratamiento }]} modo="nube" etiquetaY="Puntuación" pie="Qué mirar: …" />

<DistribucionNula titulo="Distribución t con 58 gl bajo H₀" dist="t" gl={58} observado={-2.31} />

<Mosaico titulo="Tabaquismo por grupo" filas={["Fuma", "No fuma"]} columnas={["A", "B", "C"]} tabla={[[30, 15, 10], [20, 35, 40]]} residuos />
```

Notas al margen (`tipo`: idea, cuidado, historia, literatura, definicion, avanzado):

```mdx
<Nota tipo="cuidado">
El valor p **no** es la probabilidad de que H₀ sea cierta.
</Nota>
```

Código (plegado por defecto; el lector elige Python o R). Las líneas en blanco alrededor de los bloques son obligatorias:

```mdx
<Codigo titulo="Reproducir el ejemplo">
<Fragment slot="python">

```python
import numpy as np
from scipy import stats
...
```

</Fragment>
<Fragment slot="r">

```r
x <- c(...)
t.test(x, y, var.equal = TRUE)
```

</Fragment>
</Codigo>
```

Código: completo y ejecutable, con los datos del ejemplo resuelto, comentarios en español y salidas esperadas comentadas. Python con `numpy`, `scipy.stats`, `statsmodels`, `pingouin`, `scikit-posthocs`, `lifelines`, `pandas` según convenga. R con base, `car`, `rstatix`, `emmeans`, `effectsize`, `lme4`, `survival`, `coin`, `PMCMRplus`, `DescTools`, etc. Indica el paquete y cómo instalarlo.

## Verificación obligatoria

1. Calcula todos los números del ejemplo resuelto con Python y comprueba que el código Python de la página produce esos números. Usa un directorio temporal propio fuera del proyecto y ejecuta con:
   `uv run --with scipy --with numpy --with statsmodels --with pandas --with pingouin --with scikit-posthocs python tu_script.py`
   (añade `--with lifelines` u otros si los necesitas). R no está instalado: escribe el código R con cuidado, usando funciones que conozcas con certeza.
2. Valida cada archivo que escribas desde la carpeta del proyecto:
   `node scripts/validar.mjs src/content/tests/<slug>.mdx`
   y corrige hasta que no haya errores.
3. No ejecutes `astro build` ni `astro dev` (otros redactores trabajan a la vez). No modifiques archivos que no sean los tuyos.

## Enlaces internos

- Tests: `[t de Welch](/tests/t-welch/)`; conceptos: `[valor p](/conceptos/valor-p/)`.
- Usa solo slugs de `src/data/plan.json`.
