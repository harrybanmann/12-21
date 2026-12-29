import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const aus = (von, bis) => { const i = s.indexOf(von) + von.length; return new Function("return " + s.slice(i, s.indexOf(bis, i)))(); };
const BT = aus("const BT=", ";\n"), BO = aus("const BO=", ",BI=new Proxy");
// Breite und Höhe aus dem Kopf einer WebP-Datei mit Transparenz (VP8X)
const mass = (b) => { const d = readFileSync(new URL(`../buehne/boss/b${b}-t.webp`, import.meta.url)); assert.equal(d.toString("ascii", 12, 16), "VP8X"); return [d.readUIntLE(24, 3) + 1, d.readUIntLE(27, 3) + 1]; };

for (const b in BT) {
  test(`Boss ${b}: alle Teile liegen im Blatt und im Bild`, () => {
    const [W, H] = mass(b), [gw, gh] = BT[b].g;
    const R = [...BT[b].s.flatMap(([, r]) => r), ...Object.values(BT[b].f)];
    for (const [a, c, x, y, w, h] of R) assert.ok(a >= 0 && c >= 0 && a + w <= W && c + h <= H && x >= 0 && y >= 0 && x + w <= gw && y + h <= gh);
    for (const [n] of BT[b].s) assert.ok(n === "#" || BT[b].f[n], n);
  });
  test(`Boss ${b}: im Kampf fällt kein Teil mit einer Mündung ab`, () => {
    const früh = BT[b].s.slice(0, BT[b].s.findIndex(([n]) => n === "#")), [qx, qy, qw, qh] = BO[b].p.s, [gw, gh] = BT[b].g;
    assert.equal(früh.length, 2);
    for (const [, r] of früh) for (const [, , x, y, w, h] of r) for (const waffe of BO[b].w) for (const [mx, my] of waffe.m) {
      const px = ((mx - qx) / qw) * gw, py = ((my - qy) / qh) * gh;
      assert.ok(!(px > x && px < x + w && py > y && py < y + h), waffe.k);
    }
  });
}
test("Der Boss gilt mit dem letzten Treffer als tot, sonst wechselt die Welt vor der Explosion", () => {
  assert.ok(s.includes("if(!f.boss&&TM-f.sterb<(f.hw&&f.hw<100?4:12))continue"));
});
test("Sterben ist kurz: Knall vor der Hälfte, Welt wechselt nach höchstens 3,5 Sekunden", () => {
  const [, knall, ende] = s.match(/BKNALL=(\d+),BENDE=(\d+)/).map(Number);
  assert.ok(knall < 28 && ende * 0.07 <= 3.5);
});
test("Das Zeitalter wechselt sofort, nur das Sieg-Fenster wartet auf den Boss", () => {
  const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8"), f = main.slice(main.indexOf("function aufsteigen("), main.indexOf("// Bucht eine Stufe"));
  assert.equal(f.match(/return \(\w*\) => /g).length, 2);
  assert.ok(!f.includes("setTimeout") && /const fenster = aufsteigen\(gegner\);[\s\S]{0,600}?setTimeout\([\s\S]{0,200}?fenster[\s\S]{0,200}?3400\)/.test(main));
});
