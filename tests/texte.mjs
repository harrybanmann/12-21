// Sammelt alle deutschen Texte aus js, data und index.html (für tests/sprache.test.mjs). Aufruf: node --expose-internals tests/texte.mjs
// Nutzt den Parser, der in Node steckt, deshalb braucht es kein Paket.
import { createRequire } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
const acorn = createRequire(import.meta.url)("internal/deps/acorn/acorn/dist/acorn");
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");
const texte = new Map();

const KEIN_TEXT = [
  /^[\w./{}:#?=&%-]+\.(webp|png|js|css|json|html|mp3|m4a|mp4|webm)/, // Dateien
  /[;{]\s*[\w-]+\s*:|^[a-z][\w-]*:[^ ]|\b(rgba?|scale|rotate|translate\w*|url|drop-shadow|brightness|grayscale|cubic-bezier|steps|calc|blur|saturate)\(/, // CSS
  /^[\w.-]+(\/[\w.-]+)*\/$/, // Ordner
  /^https?:$/, // location.protocol
  /^[.#:[>]|\[data-|:not\(|querySelector/, // Selektoren
  /^[MLHVCQAZmlhvcqaz0-9 ,.{}-]+$/, // Zeichenpfade
  /^[a-z0-9_{}-]+( [a-z0-9_{}-]+)*$/, // Klassen, Schlüssel (kleingeschriebene Texte stehen in KLEIN)
];
const KLEIN = /^(starten|leer|bereit|frei|fertig|offen|immer|voll|neu|jetzt|heute|neu gemalt|noch zu schwach|kein titel|(\{0\} )?ab zeitalter (3|\{0\})(\{1\})?|ab level \{0\}|nach boss 12|morgen wieder|zurzeit keiner|dank dir|punkt für punkt)$/i;
const nimm = (s, ort) => {
  const k = s.replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  if (!/[A-Za-zÄÖÜäöüß]{2}/.test(k.replace(/\{\d+\}/g, ""))) return;
  if (!KLEIN.test(k) && !/[äöüß]/.test(k) && KEIN_TEXT.some((r) => r.test(k))) return;
  if (!texte.has(k)) texte.set(k, ort);
};
const html = (h, ort) => {
  h = h.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|svg|path)\b[\s\S]*?<\/\1>/g, "");
  for (const [, a] of h.matchAll(/(?:aria-label|title|alt|placeholder)="([^"]+)"/g)) nimm(a, ort);
  // Löcher neu zählen: jedes Stück beginnt bei {0}
  for (let x of h.replace(/<[^>]*>/g, "\u0001").split("\u0001")) {
    let i = 0;
    nimm(x.replace(/\{\d+\}/g, () => "{" + i++ + "}"), ort);
  }
};

const lit = (n) => n.type === "Literal" && typeof n.value === "string";
const plus = (n) => n.type === "BinaryExpression" && n.operator === "+";
const teile = (n) => {
  if (lit(n)) return [n.value];
  if (n.type === "TemplateLiteral") return n.quasis.flatMap((q, i) => [q.value.cooked, ...(n.expressions[i] ? [n.expressions[i]] : [])]);
  return plus(n) ? [...teile(n.left), ...teile(n.right)] : [n];
};
function geh(n, f) {
  if (!n || typeof n !== "object") return;
  if (Array.isArray(n)) return n.forEach((x) => geh(x, f));
  if (!n.type || /^(Import|ExportAll)Declaration$/.test(n.type)) return;
  if (n.type === "VariableDeclarator" && n.id.name === "VERANTWORTLICH") return; // Name und Anschrift werden nicht übersetzt
  if (n.type === "Property") return void (n.computed && geh(n.key, f), geh(n.value, f));
  if (n.type === "CallExpression" && /^(querySelector(All)?|closest|matches|matchMedia|getItem|setItem|warn|error|log|animate)$/.test(n.callee.property?.name || n.callee.name || "")) return geh(n.callee, f), geh(n.arguments.filter((a) => !lit(a)), f);
  if (lit(n) || n.type === "TemplateLiteral" || (plus(n) && teile(n).some((x) => typeof x === "string"))) {
    let i = 0, s = "";
    for (const x of teile(n)) typeof x === "string" ? (s += x) : ((s += "{" + i++ + "}"), geh(x, f));
    return /<\w/.test(s) ? html(s, f) : nimm(s, f + ":" + n.loc.start.line);
  }
  for (const k in n) if (k !== "loc") geh(n[k], f);
}

html(lies("index.html"), "index.html");
for (const f of readdirSync(new URL("../js", import.meta.url)))
  if (!["sprache.js", "en.js", "grafik.js"].includes(f)) geh(acorn.parse(lies("js/" + f), { ecmaVersion: "latest", sourceType: "module", locations: true }), f);
for (const f of readdirSync(new URL("../data", import.meta.url))) {
  let j = JSON.parse(lies("data/" + f));
  if (f === "neuigkeiten.json") j = (Array.isArray(j) ? j : Object.values(j).find(Array.isArray))[0]; // nur die aktuelle
  const lauf = (o, k) => {
    if (typeof o === "string") return /^_|hinweis$|^(id|wirkung|art|bild|farbe|datum|symbol)$/i.test(k) ? 0 : nimm(o, f);
    if (o && typeof o === "object") for (const x in o) lauf(o[x], /^\d+$/.test(x) ? k : x);
  };
  lauf(j, "");
}
console.log(JSON.stringify([...texte]));
