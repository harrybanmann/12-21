// Aufruf: node --test tests/schiff-teile.test.mjs — Trümmerteile und Raketenkammern des Schlachtkreuzers (Harry 28.12.2026)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const lies = (von) => { const i = s.indexOf(von) + von.length; let t = 0, j = i; do { if ("[{".includes(s[j])) t++; if ("]}".includes(s[j])) t--; j++; } while (t); return new Function("return " + s.slice(i, j))(); };
const mass = (n) => { const d = readFileSync(new URL("../buehne/s/kreuzer/" + n + ".webp", import.meta.url)); assert.equal(d.toString("ascii", 12, 16), "VP8X"); return [d.readUIntLE(24, 3) + 1, d.readUIntLE(27, 3) + 1]; };
const T = lies("SCHT="), R = lies("SCHR="), K = lies("KAMB=");
test("jedes der 12 Schiffe hat 5 Trümmerteile im Blatt und 2 Raketenkammern auf dem Rumpf", () => {
  assert.equal(R.length, 12);
  for (let z = 1; z <= 12; z++) {
    const [W, H] = mass("t" + String(z).padStart(2, "0"));
    assert.equal(T[z].t.length, 5);
    for (const [x, y, w, h] of T[z].t) assert.ok(x >= 0 && y >= 0 && x + w <= W && y + h <= H);
    for (const [a, b] of R[z - 1].slice(0, 2)) assert.ok(a > 0.2 && a < 0.8 && b > 0.2 && b < 0.8);
  }
  const [W, H] = mass("kammer");
  for (const [x, y, w, h] of K) assert.ok(x + w <= W && y + h <= H);
});
test("Raketen des Schiffs sind klein und starten nur in einer Kammer", () => {
  assert.ok(Number(s.match(/SRL=(\d+)/)[1]) <= 1500 * 0.05);
  assert.match(s, /\[b\.x,b\.y,b\.a\]=schMund\(f,b\)/);
});
