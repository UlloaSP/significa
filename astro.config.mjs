// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { rehypeMatesSencillas, rehypeRotulos } from "./src/lib/mates.mjs";
import { rehypeBase } from "./src/lib/enlaces.mjs";

// Se publica en GitHub Pages como sitio de proyecto: https://ulloasp.github.io/significa/
const base = "/significa";

// https://astro.build/config
export default defineConfig({
  site: "https://ulloasp.github.io",
  base,
  trailingSlash: "always",
  integrations: [mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeMatesSencillas,
        [rehypeKatex, { strict: false, output: "htmlAndMathml" }],
        rehypeRotulos,
        [rehypeBase, { base }],
      ],
    }),
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark-dimmed" },
      defaultColor: false,
    },
  },
});
