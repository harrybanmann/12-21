// Knopf-Antworten: Haken nur nach echtem Speichern, Fehler als Satz, „Kopiert“ springt zurück, grauer Knopf löst nichts aus.
import assert from "node:assert/strict";
globalThis.window = { EFFEKTE: "aus" };
globalThis.matchMedia = () => ({ matches: false });
globalThis.setTimeout = ((echt) => (f, ms) => echt(f, ms / 100))(setTimeout);
let klick;
globalThis.addEventListener = (n, f) => n === "click" && (klick = f);
class E {
  constructor() { Object.assign(this, { childNodes: [], dataset: {}, style: {}, attr: {}, klassen: new Set(), text: "" }); }
  get textContent() { return this.childNodes.length ? this.childNodes.map((k) => (typeof k === "string" ? k : k.textContent)).join("") : this.text; }
  set textContent(t) { this.childNodes = []; this.text = t; }
  append(...k) { for (const x of k) x.eltern = this; this.childNodes.push(...k); }
  replaceChildren(...k) { this.childNodes = k; }
  remove() { this.eltern.childNodes = this.eltern.childNodes.filter((x) => x !== this); }
  setAttribute(n, v) { this.attr[n] = v; }
  removeAttribute(n) { delete this.attr[n]; }
  querySelector() { return this.childNodes.find((x) => x.className === "warum") || null; }
  get classList() { const k = this.klassen; return { toggle: (n, an) => (an ? k.add(n) : k.delete(n)), contains: (n) => k.has(n) }; }
}
globalThis.document = { createElement: () => new E(), addEventListener() {}, body: new E() };
const { fehlen, grau, kopieren, speichernZeigen } = await import("../js/antwort.js");
const knopf = () => { const b = new E(), t = new E(); t.text = "Speichern"; b.tagName = "BUTTON"; b.append(t); return b; };
const tippen = (b) => { let weiter = true; klick({ composedPath: () => [b], stopImmediatePropagation: () => (weiter = false) }); return weiter; };

assert.equal(fehlen(5000, 2000), "Dir fehlen 3K");
assert.equal(fehlen(10, 9.99), "Dir fehlen 1"); // nie „Dir fehlen 0“
{
  const b = knopf();
  assert.ok(tippen(b));
  grau(b, "Dir fehlen 3K"), grau(b, "Dir fehlen 2K");
  assert.equal(b.textContent, "SpeichernDir fehlen 2K");
  assert.equal(b.attr["aria-disabled"], "true");
  assert.ok(!tippen(b));
  grau(b, "");
  assert.equal(b.textContent, "Speichern");
  assert.ok(tippen(b) && !("aria-disabled" in b.attr));
}
for (const [tun, stand, text, gut] of [
  [() => true, "gut", "Gespeichert", true],
  [() => "Der Speicher ist voll.", "fehler", "Der Speicher ist voll.", false],
  [() => { throw Error(); }, "fehler", "Nicht gespeichert. Bitte versuch es noch einmal.", false],
  [() => false, "fehler", "Nicht gespeichert. Bitte versuch es noch einmal.", false],
]) {
  const b = knopf(), lauf = speichernZeigen(b, tun);
  assert.equal(b.dataset.stand, "laeuft");
  assert.ok(!tippen(b)); // kein zweites Speichern dazwischen
  await new Promise((ok) => setTimeout(ok, 900));
  assert.equal(b.dataset.stand, stand);
  assert.equal(b.textContent, text);
  assert.equal(await lauf, gut);
  assert.equal(b.textContent, "Speichern");
  assert.equal(b.dataset.stand, undefined);
}
for (const geht of [true, false]) {
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { clipboard: { writeText: async () => { if (!geht) throw Error(); } } } });
  const b = knopf(), lauf = kopieren(b, "x", "Geht hier nicht");
  await new Promise((ok) => setTimeout(ok, 300));
  assert.equal(b.textContent, geht ? "Kopiert" : "Geht hier nicht");
  assert.equal(await lauf, geht);
  assert.equal(b.textContent, "Speichern");
}
console.log("antwort ok");
{
  // Offenes Info-Fenster: reicht das Geld inzwischen, geht der graue Knopf von selbst auf
  const { readFileSync } = await import("node:fs");
  const quelle = readFileSync(new URL("../js/main.js", import.meta.url), "utf8").match(/function infoGrau\(\) \{[\s\S]*?\n\}/)[0];
  const b = knopf(), fertig = knopf(), geld = { ist: 5 };
  grau(b, "Dir fehlen 5");
  const infoGrau = new Function("$", "infoBauen", "grau", quelle + "return infoGrau")(() => ({ children: [b, fertig] }), () => ({ knoepfe: [null, { aus: geld.ist < 10 && fehlen(10, geld.ist) }, { aus: false }] }), grau);
  geld.ist = 7;
  infoGrau();
  assert.equal(b.querySelector().textContent, "Dir fehlen 3");
  geld.ist = 10;
  infoGrau();
  assert.ok(!b.classList.contains("grau") && tippen(b));
}
