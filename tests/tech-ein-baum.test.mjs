import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../css/artefakt-ui.css", import.meta.url), "utf8");
test("Tech-Baum: nur ein Baum sichtbar, auch auf breiten Handys", () => {
  assert.match(css, /\.tp\{position:relative;flex:0 0 100%;/);
  assert.match(css, /\.tin\{position:absolute;left:calc\(50% - 202\.5px\)/);
});
test("Tech-Baum: gewählter Knoten hat Lichtbogen und Funke statt Kasten", () => {
  const look = readFileSync(new URL("../css/look.css", import.meta.url), "utf8");
  assert.match(look, /\.kt\.wahl:not\(#_\)::after \{[^}]*conic-gradient/);
  assert.doesNotMatch(look, /--e: linear-gradient\(var\(--lampe\)/);
  assert.match(look, /data-effekte=aus\]\) \.tlinien \.funke \{ display: none/);
});

// Der Schein steht zwischen Name und Stufe: zeichnen() nimmt children[1] als Namen und das letzte Kind als Stufe
{
  const ui = (await import("node:fs")).readFileSync(new URL("../js/artefakt-ui.js", import.meta.url), "utf8");
  if (!ui.includes('<span>${k.name}</span><u class="pfeil" aria-hidden="true">↑</u><u class="glut"></u><b></b></button>')) throw new Error("Tech-Knoten: Reihenfolge Name, Schein, Stufe");
}
