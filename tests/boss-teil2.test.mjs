// Boss 4 bis 6: gemalte Teile vollstaendig, Waffen haben einen Stil, Schaden und Takt unveraendert (Animation 1, 28.12.2026)
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const teile = new Function("return " + s.match(/Object\.assign\(BTEILE,(\{4:.*?\})\);/)[1])();
const stile = new Function("return " + s.match(/const BSTIL=(\{[\s\S]*?\]\]\]\});?/)[1])();
test("Jedes gemalte Teil liegt da und bricht vor dem Knall ab", () => {
  for (const b of [4, 5, 6]) for (const [n, x, y, w, , ab] of teile[b]) {
    assert.ok(existsSync(new URL(`../buehne/boss/teile/b${b}-${n}.webp`, import.meta.url)), b + n);
    assert.ok(w > 5 && x > -2 && x + w < 102 && y >= 0 && (ab === 99 || (ab > 2 && ab < 23)), b + n);
  }
});
test("Was im Kampf abfaellt, gibt es als Teil", () => {
  for (const [, b, v] of s.matchAll(/ ?([456]):\{g:\[\d+,\d+\],s:S,f:\{\},v:(\[\[.*?\]\])\}/g)) for (const [, n] of v.matchAll(/\['([a-z-]+)'/g)) assert.ok(teile[b].some((t) => t[0] === n), b + n);
});
test("Sechs Bosse mit je drei eigenen Geschossen", () => {
  const namen = Object.values(stile).flat().map((w) => w[0]);
  assert.equal(namen.length, 18);
  assert.equal(new Set(namen).size, 18);
  for (const n of namen) assert.match(s, new RegExp("\\n " + n + ":\\{c:"));
});
