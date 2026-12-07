// Convierte fórmulas TeX sencillas en HTML con la tipografía del texto.
// Solo admite un subconjunto (letras, números, operadores, griegas, subíndices,
// superíndices, \bar, \hat, \text...). Si la fórmula usa algo más (\frac, \sqrt,
// \sum...), devuelve null y se deja a KaTeX.

const GRIEGAS = {
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ε",
  varepsilon: "ε",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  vartheta: "ϑ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  pi: "π",
  rho: "ρ",
  varrho: "ϱ",
  sigma: "σ",
  tau: "τ",
  upsilon: "υ",
  phi: "φ",
  varphi: "φ",
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  Gamma: "Γ",
  Delta: "Δ",
  Theta: "Θ",
  Lambda: "Λ",
  Xi: "Ξ",
  Pi: "Π",
  Sigma: "Σ",
  Upsilon: "Υ",
  Phi: "Φ",
  Psi: "Ψ",
  Omega: "Ω",
};
const RELACIONES = {
  colon: ":",
  lt: "<",
  gt: ">",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  ne: "≠",
  neq: "≠",
  approx: "≈",
  sim: "∼",
  simeq: "≃",
  to: "→",
  rightarrow: "→",
  leftarrow: "←",
  equiv: "≡",
  propto: "∝",
  in: "∈",
  notin: "∉",
  ll: "≪",
  gg: "≫",
  mid: "∣",
  Rightarrow: "⇒",
  iff: "⇔",
};
const BINARIOS = {
  pm: "±",
  mp: "∓",
  times: "×",
  cdot: "·",
  div: "÷",
  cup: "∪",
  cap: "∩",
  setminus: "∖",
};
const SIMBOLOS = {
  infty: "∞",
  ldots: "…",
  dots: "…",
  cdots: "⋯",
  partial: "∂",
  prime: "′",
  circ: "∘",
  ast: "∗",
  star: "⋆",
  ell: "ℓ",
  top: "⊤",
  intercal: "⊺",
  hbar: "ħ",
  emptyset: "∅",
  forall: "∀",
  exists: "∃",
  neg: "¬",
  lnot: "¬",
  angle: "∠",
};
const DELIM = {
  lvert: "|",
  rvert: "|",
  vert: "|",
  lVert: "‖",
  rVert: "‖",
  Vert: "‖",
  langle: "⟨",
  rangle: "⟩",
  lfloor: "⌊",
  rfloor: "⌋",
  lceil: "⌈",
  rceil: "⌉",
};
const FUNCIONES = [
  "arcsin",
  "arccos",
  "arctan",
  "log",
  "ln",
  "exp",
  "max",
  "min",
  "sin",
  "cos",
  "tan",
  "arg",
  "lim",
  "sup",
  "inf",
  "det",
  "Pr",
  "var",
  "logit",
];
const ESPACIOS = { ",": " ", ":": " ", ";": " ", " ": " ", quad: " ", qquad: "  ", "!": "" };
const ACENTOS = { bar: "̄", hat: "̂", tilde: "̃", dot: "̇", ddot: "̈", vec: "⃗" };
const TEXTO = ["text", "mathrm", "textrm", "operatorname", "textup", "mathrm"];

class NoSoportado extends Error {}

/** Nodo intermedio: { t: "texto", v } | { t: "el", tag, clase?, hijos } */
const el = (tag, clase, hijos) => ({ t: "el", tag, clase, hijos });
const tx = (v) => ({ t: "texto", v });

function tokenizar(s) {
  const tk = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "\\") {
      const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
      if (!m) throw new NoSoportado();
      tk.push({ k: "cmd", v: m[1] });
      i += m[0].length;
    } else if (/\s/.test(c)) {
      while (i < s.length && /\s/.test(s[i])) i++;
      tk.push({ k: "ws", v: " " });
    } else {
      tk.push({ k: "car", v: c });
      i++;
    }
  }
  return tk;
}

function analizar(tokens) {
  let pos = 0;
  const ver = () => tokens[pos];
  const sig = () => tokens[pos++];
  const saltarBlancos = () => {
    while (ver() && ver().k === "ws") pos++;
  };

  // Lee un argumento: {grupo} o un solo token.
  function argumento() {
    saltarBlancos();
    const t = ver();
    if (!t) throw new NoSoportado();
    if (t.k === "car" && t.v === "{") {
      sig();
      const a = secuencia("}");
      sig();
      return a;
    }
    return secuencia(null, true);
  }
  // Lee texto literal de {…}.
  function textoLiteral() {
    saltarBlancos();
    const t = sig();
    if (!t || t.v !== "{") throw new NoSoportado();
    let prof = 1;
    let out = "";
    while (pos < tokens.length) {
      const u = sig();
      if (u.k === "car" && u.v === "{") prof++;
      if (u.k === "car" && u.v === "}" && --prof === 0) return out;
      if (u.k === "ws") {
        out += " ";
        continue;
      }
      out +=
        u.k === "cmd"
          ? u.v === " " || u.v === ","
            ? " "
            : u.v.length === 1
              ? u.v
              : `\\${u.v}`
          : u.v;
    }
    throw new NoSoportado();
  }

  // Devuelve lista de átomos { tipo, nodos }
  function secuencia(fin, uno = false) {
    const atomos = [];
    while (pos < tokens.length) {
      const t = ver();
      if (t.k === "ws") {
        sig();
        continue;
      }
      if (fin && t.k === "car" && t.v === fin) break;
      let atomo = null;
      if (t.k === "car") {
        const c = t.v;
        sig();
        if (c === "{") {
          const g = secuencia("}");
          sig();
          atomo = { tipo: "ord", nodos: g.flatMap((a) => a.nodos), interno: g };
          if (g.length === 1 && g[0].tipo === "punct") atomo = { tipo: "ord", nodos: g[0].nodos }; // {,} decimal
        } else if (c === "}") {
          throw new NoSoportado();
        } else if (c === "_" || c === "^") {
          throw new NoSoportado(); // se trata en la fase de scripts
        } else if (/[A-Za-z]/.test(c)) {
          atomo = { tipo: "ord", nodos: [el("i", null, [tx(c)])] };
        } else if (/[0-9.]/.test(c)) {
          let n = c;
          while (!uno && ver() && ver().k === "car" && /[0-9.]/.test(ver().v)) n += sig().v;
          atomo = { tipo: "ord", nodos: [tx(n)] };
        } else if ("=<>".includes(c)) {
          atomo = { tipo: "rel", nodos: [tx(c)] };
        } else if (c === "+" || c === "-" || c === "*") {
          atomo = { tipo: "bin", nodos: [tx(c === "-" ? "−" : c === "*" ? "∗" : "+")] };
        } else if ("([".includes(c)) {
          atomo = { tipo: "open", nodos: [tx(c)] };
        } else if (")]".includes(c)) {
          atomo = { tipo: "close", nodos: [tx(c)] };
        } else if (c === "|") {
          atomo = { tipo: "ord", nodos: [tx("|")] };
        } else if (c === "," || c === ";") {
          atomo = { tipo: "punct", nodos: [tx(c)] };
        } else if (c === "'") {
          atomo = { tipo: "prima", nodos: [tx("′")] };
        } else if (c === ":") {
          atomo = { tipo: "rel", nodos: [tx(":")] };
        } else if ("/!%?".includes(c)) {
          atomo = { tipo: "ord", nodos: [tx(c)] };
        } else if (c === "~") {
          atomo = { tipo: "ord", nodos: [tx(" ")] };
        } else {
          throw new NoSoportado();
        }
      } else {
        const v = t.v;
        sig();
        if (v in GRIEGAS) {
          const g = GRIEGAS[v];
          atomo = { tipo: "ord", nodos: [/[a-z]/.test(v[0]) ? el("i", null, [tx(g)]) : tx(g)] };
        } else if (v in RELACIONES) atomo = { tipo: "rel", nodos: [tx(RELACIONES[v])] };
        else if (v in BINARIOS) atomo = { tipo: "bin", nodos: [tx(BINARIOS[v])] };
        else if (v in SIMBOLOS) atomo = { tipo: "ord", nodos: [tx(SIMBOLOS[v])] };
        else if (v in DELIM)
          atomo = {
            tipo: v.startsWith("r") ? "close" : v.startsWith("l") ? "open" : "ord",
            nodos: [tx(DELIM[v])],
          };
        else if (v in ESPACIOS)
          atomo = { tipo: "esp", nodos: ESPACIOS[v] ? [tx(ESPACIOS[v])] : [] };
        else if (v === "{" || v === "}")
          atomo = { tipo: v === "{" ? "open" : "close", nodos: [tx(v)] };
        else if ("%#&_$".includes(v)) atomo = { tipo: "ord", nodos: [tx(v)] };
        else if (
          v === "left" ||
          v === "right" ||
          v === "bigl" ||
          v === "bigr" ||
          v === "big" ||
          v === "Big"
        ) {
          const d = sig();
          if (!d) throw new NoSoportado();
          const s =
            d.k === "cmd"
              ? (DELIM[d.v] ?? (d.v === "{" || d.v === "}" ? d.v : d.v === "|" ? "‖" : null))
              : d.v === "."
                ? ""
                : d.v;
          if (s === null || s === undefined) throw new NoSoportado();
          atomo = {
            tipo: v === "left" || v === "bigl" ? "open" : "close",
            nodos: s ? [tx(s)] : [],
          };
        } else if (FUNCIONES.includes(v)) atomo = { tipo: "op", nodos: [tx(v)] };
        else if (v === "sum" || v === "prod")
          atomo = { tipo: "op", nodos: [tx(v === "sum" ? "Σ" : "Π")] };
        else if (v === "sqrt") {
          const a = argumento();
          atomo = {
            tipo: "ord",
            nodos: [el("span", "raiz", [tx("√"), el("span", "radicando", conEspacios(a))])],
          };
        } else if (TEXTO.includes(v)) atomo = { tipo: "ord", nodos: [tx(textoLiteral())] };
        else if (v === "mathit" || v === "textit")
          atomo = { tipo: "ord", nodos: [el("i", null, [tx(textoLiteral())])] };
        else if (v === "mathbf" || v === "textbf" || v === "boldsymbol") {
          const a = argumento();
          atomo = {
            tipo: "ord",
            nodos: [
              el(
                "b",
                null,
                a.flatMap((x) => x.nodos),
              ),
            ],
          };
        } else if (v in ACENTOS) {
          const a = argumento();
          // Solo una letra (latina o griega) como base.
          const plano = a.length === 1 ? a[0].nodos : null;
          if (!plano || plano.length !== 1) throw new NoSoportado();
          const n = plano[0];
          const letra = n.t === "el" && n.tag === "i" ? n.hijos[0].v : n.t === "texto" ? n.v : null;
          if (!letra || [...letra].length !== 1) throw new NoSoportado();
          // La marca se dibuja con CSS encima de la letra: los acentos combinantes se descolocan
          // en cursiva y en las griegas con muchas fuentes de texto.
          const alta = /[A-ZbdfhkltΑ-Ωβδζθλξ]/.test(letra) ? " alta" : "";
          atomo = {
            tipo: "ord",
            nodos: [
              el("span", `ac ac-${v}${alta}`, [
                n.t === "el" ? el("i", null, [tx(letra)]) : tx(letra),
              ]),
            ],
          };
        } else throw new NoSoportado();
      }
      // Scripts: _ ^ y primas
      let sub = null;
      let sup = null;
      while (
        !uno &&
        ver() &&
        ver().k === "car" &&
        (ver().v === "_" || ver().v === "^" || ver().v === "'")
      ) {
        const s = sig().v;
        if (s === "'") {
          sup = [...(sup ?? []), tx("′")];
          continue;
        }
        const a = argumento();
        const nodos = conEspacios(a);
        if (s === "_") sub = nodos;
        else sup = [...(sup ?? []), ...nodos];
      }
      if (sub || sup) {
        const hijos = [...atomo.nodos];
        if (sub && sup)
          hijos.push(el("span", "subsup", [el("sup", null, sup), el("sub", null, sub)]));
        else if (sub) hijos.push(el("sub", null, sub));
        else hijos.push(el("sup", null, sup));
        atomo = { tipo: atomo.tipo === "op" ? "op" : "ord", nodos: hijos };
      }
      if (atomo.tipo === "prima") atomo = { tipo: "ord", nodos: [el("sup", null, atomo.nodos)] };
      atomos.push(atomo);
      if (uno) break;
    }
    return atomos;
  }

  const r = secuencia(null);
  if (pos < tokens.length) throw new NoSoportado();
  return r;
}

// Aplica el espaciado de TeX: relaciones y binarios con espacio, menos unario sin él.
function conEspacios(atomos) {
  const out = [];
  let prev = null;
  atomos.forEach((a, i) => {
    let tipo = a.tipo;
    const siguiente = atomos.slice(i + 1).find((x) => x.tipo !== "esp")?.tipo;
    if (tipo === "bin" && (!prev || ["rel", "bin", "open", "punct", "op"].includes(prev)))
      tipo = "ord";
    if (tipo === "bin" && (!siguiente || ["rel", "close", "punct"].includes(siguiente)))
      tipo = "ord";
    if (tipo === "rel") out.push(el("span", "mr", a.nodos));
    else if (tipo === "bin") out.push(el("span", "mb", a.nodos));
    else if (tipo === "punct") out.push(el("span", "mp", a.nodos));
    else if (tipo === "op") out.push(el("span", "mf", a.nodos));
    else out.push(...a.nodos);
    if (tipo !== "esp") prev = tipo;
  });
  // Un binario al final pasa a ordinario (p. ej. "x+").
  return out;
}

/** Devuelve el árbol intermedio o null si la fórmula no es sencilla. */
export function texSencillo(tex) {
  if (tex.length > 120) return null;
  try {
    return conEspacios(analizar(tokenizar(tex)));
  } catch (e) {
    if (e instanceof NoSoportado) return null;
    throw e;
  }
}

export function aHast(nodos) {
  return nodos.map((n) =>
    n.t === "texto"
      ? { type: "text", value: n.v }
      : {
          type: "element",
          tagName: n.tag,
          properties: n.clase ? { className: [n.clase] } : {},
          children: aHast(n.hijos),
        },
  );
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function aHtml(nodos) {
  return nodos
    .map((n) =>
      n.t === "texto"
        ? esc(n.v)
        : `<${n.tag}${n.clase ? ` class="${n.clase}"` : ""}>${aHtml(n.hijos)}</${n.tag}>`,
    )
    .join("");
}

/** Plugin rehype: sustituye las fórmulas en línea sencillas por HTML antes de KaTeX. */
export function rehypeMatesSencillas() {
  return (arbol) => {
    const visitar = (nodo) => {
      if (!nodo.children) return;
      nodo.children = nodo.children.map((h) => {
        const clases = h.properties?.className ?? [];
        if (h.type === "element" && Array.isArray(clases) && clases.includes("math-inline")) {
          const tex = (h.children ?? []).map((c) => c.value ?? "").join("");
          const r = texSencillo(tex);
          if (r)
            return {
              type: "element",
              tagName: "span",
              properties: { className: tex.length > 40 ? ["mat", "larga"] : ["mat"] },
              children: aHast(r),
            };
          return h;
        }
        visitar(h);
        return h;
      });
    };
    visitar(arbol);
  };
}

/** Plugin rehype: marca las negritas que abren un párrafo o un elemento de lista (rótulos). */
export function rehypeRotulos() {
  return (arbol) => {
    const visitar = (nodo) => {
      if (!nodo.children) return;
      if (nodo.type === "element" && (nodo.tagName === "p" || nodo.tagName === "li")) {
        for (const h of nodo.children) {
          if (h.type === "text" && !h.value.trim()) continue;
          if (h.type === "element" && h.tagName === "strong") {
            const c = h.properties.className;
            h.properties.className = [...(Array.isArray(c) ? c : c ? [c] : []), "rotulo"];
          }
          break;
        }
      }
      nodo.children.forEach(visitar);
    };
    visitar(arbol);
  };
}
