# Significa

Publicado en https://ulloasp.github.io/significa/

Referencia de tests estadísticos: qué test usar, qué requisitos exige, cómo se calcula, qué gráficas lo acompañan y cómo se reporta. Cada test tiene ficha de requisitos, fórmulas en LaTeX (las sencillas se convierten a HTML al compilar; las complejas, a KaTeX), ejemplo resuelto, gráficas generadas al compilar y código en Python y R.

## Uso

Requiere Node 22.23 o superior. El proyecto usa [Vite+](https://viteplus.dev) (`vp`) con pnpm; Astro funciona sobre Vite.

```sh
vp install          # instala dependencias con pnpm
vp run dev          # servidor de desarrollo en http://localhost:4321/significa/
vp run build        # genera el sitio estático en dist/
vp run preview      # sirve dist/ para revisarlo
vp run validar      # valida frontmatter, MDX, fórmulas LaTeX y enlaces de todas las páginas
vp check            # formato, lint y tipos del código (el contenido de src/content no se formatea)
```

`dist/` usa rutas absolutas bajo `/significa/` (la `base` de `astro.config.mjs`), así que ábrelo con `vp run preview`; no funciona abriendo `index.html` con doble clic. Los enlaces internos del contenido se escriben sin la base (`[t de Student](/tests/t-student/)`) y `src/lib/enlaces.mjs` la añade al compilar.

## Estructura

| Ruta                          | Contenido                                                                                             |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| `src/content/tests/*.mdx`     | Una página por test. El frontmatter alimenta la ficha técnica, el catálogo y la matriz de requisitos. |
| `src/content/conceptos/*.mdx` | Conceptos: valor p, potencia, sensibilidad y especificidad, historia, literatura, estado del arte…    |
| `src/data/mapa.ts`            | Árbol de decisión del asistente "Elegir un test".                                                     |
| `src/data/plan.json`          | Catálogo de slugs válidos (lo usa el validador).                                                      |
| `src/components/graficas/`    | Gráficas SVG generadas en compilación, sin JavaScript en el navegador.                                |
| `src/lib/estadistica.ts`      | Generadores de datos con semilla y funciones de distribución.                                         |
| `docs/GUIA-REDACCION.md`      | Contrato de estilo y estructura para escribir páginas nuevas.                                         |

## Añadir un test

1. Añade el slug a `src/data/plan.json`.
2. Crea `src/content/tests/<slug>.mdx` siguiendo `docs/GUIA-REDACCION.md`.
3. Enlázalo desde `src/data/mapa.ts` si debe aparecer en el árbol de decisión.
4. `vp run validar` y `vp run build`.

La integración continua (`.github/workflows/ci.yml`) ejecuta `vp check`, `vp run validar` y `vp run build` en cada push a `main` y en cada pull request. En `main`, además, publica `dist/` en GitHub Pages.
