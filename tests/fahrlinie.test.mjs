// Jede Welt hat eine unsichtbare Straße, die unter den Häusern bleibt und am Bildende ohne Stufe weiterläuft.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const zeile = (a) => s.slice(s.indexOf(a), s.indexOf("\n", s.indexOf(a)));
const bau = new Function("window", "const PI=Math.PI,CW=2680,NAH=1;" + zeile("const FAHRT=") + "\n" + zeile("const weg=x=>") + "\nreturn{FAHRT,weg}");
const w = { WEIT: true, ENDLOS: true, KAMX: 0 }, { FAHRT, weg } = bau(w);
const H = (2680 * 16) / 9, tief = (y) => ((y + 6) / H - 0.445) * 200; // zurück in % des Bildes
for (let z = 1; z <= 12; z++) {
  assert.ok(FAHRT[z]?.length >= 3, "Welt " + z + " ohne Linie");
  assert.ok(FAHRT[z][0][0] === 0 && FAHRT[z].every((p, i, a) => !i || p[0] > a[i - 1][0]), "Welt " + z + ": Punkte der Reihe nach");
  w.ZA = z;
  let vor;
  for (let k = 0; k <= 2600; k += 4) {
    w.KAMX = k;
    const y = weg(0), t = tief(y);
    assert.ok(t >= 84.5 && t <= 88.5, "Welt " + z + " bei " + k + ": " + t);
    if (vor !== undefined) assert.ok(Math.abs(y - vor) < 2, "Welt " + z + ": Stufe bei " + k); // auch über die Naht (1280, 2560)
    vor = y;
  }
}
console.log("fahrlinie ok");
