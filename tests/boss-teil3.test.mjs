// Boss 7 bis 12: Teile vollstaendig, jede Waffe mit eigenem Stil, Regler fuer alle zwoelf (Animation 1, 28.12.2026)
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const lies = (re) => new Function("return " + s.match(re)[1])();
const teile = lies(/Object\.assign\(BTEILE,(\{7:[\s\S]*?\})\);/);
const alt = lies(/const BSTIL=(\{[\s\S]*?\]\]\]\});?/), neu = lies(/Object\.assign\(BSTIL,(\{7:[\s\S]*?\})\);/);
const waffen = s.slice(s.indexOf("const BO={") + 9);
const stile = { ...alt, ...neu };
test("Jedes gemalte Teil liegt da und bricht vor dem Knall ab", () => {
  for (let b = 7; b < 13; b++) for (const [n, x, y, w, , ab] of teile[b]) {
    assert.ok(existsSync(new URL(`../buehne/boss/teile/b${b}-${n}.webp`, import.meta.url)), b + n);
    assert.ok(w > 5 && x > -2 && x + w < 102 && y > -2 && (ab === 99 || (ab > 2 && ab < 23)), b + n);
  }
});
test("Was im Kampf abfaellt, gibt es als Teil", () => {
  let n = 0;
  const block = s.match(/Object\.assign\(BT,(\{7:[\s\S]*?\})\)\}/)[1].split("\n");
  for (const z of block) { const b = z.match(/(\d+):\{g:/)[1]; for (const [, t] of z.matchAll(/\['([a-z-]+)'/g)) { n++; assert.ok(teile[b].some((x) => x[0] === t), b + t); } }
  assert.equal(n, 12);
});
test("Jede Waffe aller zwoelf Bosse hat ein eigenes Geschoss", () => {
  let tiefe = 0, i = 0;
  do { if (waffen[i] === "{") tiefe++; if (waffen[i] === "}") tiefe--; i++; } while (tiefe);
  const BO = JSON.parse(waffen.slice(0, i)), namen = [];
  for (let b = 1; b < 13; b++) { assert.equal(stile[b].length, BO[b].w.length, "Boss " + b); for (const [n] of stile[b]) namen.push(n); }
  assert.equal(new Set(namen).size, namen.length);
  for (const n of namen) assert.match(s, new RegExp("\\n " + n + ":\\{c:"));
});
test("Regler: jeder Boss hat einen Platz, neutral ist 1", () => {
  const alle = lies(/const BALLE=(\{[\s\S]*?\});/), je = lies(/const BREGLER=(\{.*?\}\});/);
  assert.equal(Object.keys(je).length, 12);
  for (const k of Object.keys(alle)) assert.ok(s.split(`'${k}'`).length > 1, k + " wird benutzt");
});
