// Plugin rehype: antepone la base del sitio (p. ej. /significa) a los enlaces internos absolutos
// del contenido, que se escriben como [texto](/tests/slug/) sin saber dónde se publicará el sitio.
export function rehypeBase(opciones = {}) {
  const base = (opciones.base ?? "").replace(/\/$/, "");
  return (arbol) => {
    if (!base) return;
    const visitar = (nodo) => {
      if (nodo.type === "element" && nodo.tagName === "a") {
        const href = nodo.properties?.href;
        if (
          typeof href === "string" &&
          href.startsWith("/") &&
          !href.startsWith("//") &&
          !href.startsWith(base + "/")
        ) {
          nodo.properties.href = base + href;
        }
      }
      nodo.children?.forEach(visitar);
    };
    visitar(arbol);
  };
}
