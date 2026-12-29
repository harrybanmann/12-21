// Greifarme der Kommandozentrale: berühren den Mech wirklich, arbeiten nie zugleich, springen auch bei schnellem Antippen nicht
import assert from "node:assert/strict";
globalThis.window = { EFFEKTE: "voll" };
globalThis.matchMedia = () => ({ matches: false });
const { ARM, armAuftrag, armTakt, GREIFER, RUHE, STELLEN } = await import("../js/zentrale-arme.js");
const { PUNKTE, stelle } = await import("../js/bauteil-ansicht.js");
const { KETTE, PLAETZE } = await import("../js/zentrale.js");
for (const { nr } of PLAETZE) assert.ok(STELLEN[nr], "Platz " + nr);

const e = () => ({ style: {}, dataset: {}, hidden: false, classList: { add() {}, remove() {}, contains: () => false }, animate: () => ({}), remove() {}, append() {}, offsetWidth: 0 });
globalThis.document = { createElement: e };
const HOCH = 414; // Höhe der Bühne; alles hängt am unteren Rand (css/zentrale.css)
function buehne(evo) {
  const [u, x] = KETTE[evo], alle = {}, mech = Object.assign(e(), { offsetLeft: 218 - x * 224, offsetTop: HOCH - 80 + (1 - u) * 191 - 191, offsetWidth: 224, offsetHeight: 191 });
  const drohne = (ox, oy, w) => Object.assign(e(), { offsetWidth: w * 224, offsetHeight: w * 224 * 0.81, offsetLeft: mech.offsetLeft + (ox - w / 2) * 224, offsetTop: mech.offsetTop + oy * 191 - w * 0.405 * 224 });
  const arm = (links) => Object.assign(e(), { offsetLeft: links, offsetTop: HOCH - 307, querySelector(w) { return (this[w] ??= e()); } });
  Object.assign(alle, { "#mechbild": mech, "#zd-beute": drohne(0.071, 0.1, 0.169), "#zd-kampf": drohne(0.835, 0.166, 0.225), ".arm.l": arm(9), ".arm.r": arm(396) });
  alle["#zschweiss"] = Object.assign(e(), { hidden: true });
  return (id) => (alle[id] ??= e());
}
const grad = (t) => parseFloat(t.slice(7));
const stand = (q, s) => { const a = q(".arm." + s); return [parseFloat(a.style.translate.slice(2)), ...[".oa", ".ua", ".gr"].map((g) => grad(a[g].style.transform))]; };
const spitze = (q, s) => {
  const a = q(".arm." + s), h = stand(q, s), r = Math.PI / 180, [o, u, g] = [h[1], h[1] + h[2], h[1] + h[2] + h[3]].map((w) => w * r);
  const x = ARM * Math.cos(o) + ARM * Math.cos(u) + GREIFER * Math.cos(g), y = h[0] + ARM * Math.sin(o) + ARM * Math.sin(u) + GREIFER * Math.sin(g);
  return [a.offsetLeft + (s === "l" ? x : -x), a.offsetTop + y];
};
let zeit = 0;
// Lässt die Zeit laufen und prüft bei jedem Bild: höchstens ein Arm draußen, kein Sprung. Liefert die Berührungen je Arm
function laufen(q, ms) {
  const kontakt = { l: 0, r: 0 }, licht = q("#zschweiss");
  for (const bis = zeit + ms; zeit < bis; ) {
    const vor = ["l", "r"].map((s) => stand(q, s));
    armTakt(q, (zeit += 16));
    const nach = ["l", "r"].map((s) => stand(q, s)), fern = nach.map((h) => h.some((w, i) => Math.abs(w - RUHE[i]) > 0.05));
    assert.ok(!(fern[0] && fern[1]), "beide Arme zugleich unterwegs");
    nach.forEach((h, n) => h.forEach((w, i) => assert.ok(Math.abs(w - vor[n][i]) < 5, `Sprung ${vor[n][i]} auf ${w}`)));
    if (licht.hidden) continue;
    const s = fern[0] ? "l" : "r", p = spitze(q, s);
    assert.ok(Math.hypot(p[0] - parseFloat(licht.style.left), p[1] - parseFloat(licht.style.top)) < 0.6, `Zange neben dem Punkt: ${s} ${p} statt ${licht.style.left} ${licht.style.top}`);
    kontakt[s]++;
  }
  return kontakt;
}
for (let evo = 1; evo <= 12; evo++) {
  const q = buehne(evo);
  armTakt(q, (zeit += 16));
  for (const nr in STELLEN) {
    armAuftrag(q, +nr);
    const k = laufen(q, 17000);
    for (const s in STELLEN[nr]) assert.ok(k[s] > 50, `Evo ${evo}, Platz ${nr}, Arm ${s} berührt nicht`);
    armAuftrag(q, -1);
    laufen(q, 2400);
  }
}
// Wildes Tippen: nichts stapelt sich, am Ende arbeitet der Arm am zuletzt gewählten Platz
{
  const q = buehne(5);
  armTakt(q, (zeit += 16));
  for (let i = 0; i < 60; i++) armAuftrag(q, [0, 7, 8, 2, 6, -1][i % 6], i % 4 === 0), laufen(q, 90 + ((i * 370) % 1300));
  armAuftrag(q, 1), armAuftrag(q, 1, true), armAuftrag(q, 1, true), armAuftrag(q, 1, true);
  const k = laufen(q, 28000);
  assert.ok(k.l && k.r);
  const danach = laufen(q, 24000);
  assert.equal(danach.l + danach.r, 0, "gestapelte Aufträge");
  // Effekte aus: sofort Ruhe, auch mitten in der Bewegung
  armAuftrag(q, 0);
  laufen(q, 500);
  window.EFFEKTE = "aus";
  armTakt(q, (zeit += 16));
  armAuftrag(q, 7);
  for (let i = 0; i < 200; i++) armTakt(q, (zeit += 16));
  for (const s of ["l", "r"]) assert.deepEqual(stand(q, s), RUHE.slice(0, 4));
}
// Umbau am Mech: Jedes Bauteil hat seinen Punkt. Der Arm bringt das Teil in unter 4 s dorthin, auch wenn er gerade woanders arbeitet
{
  window.EFFEKTE = "voll";
  const q = buehne(5), m = q("#mechbild"), alt = STELLEN[0];
  armTakt(q, (zeit += 16));
  for (const [i, p] of PUNKTE.entries()) for (const wartet of [300, 2500, 4000]) {
    STELLEN[0] = stelle(PUNKTE[(i + 5) % 12]);
    armAuftrag(q, 0, true);
    laufen(q, wartet);
    STELLEN[0] = stelle(p);
    armAuftrag(q, 0, true);
    let t = 0;
    const licht = q("#zschweiss");
    while (licht.hidden && t < 9000) laufen(q, 16), (t += 16);
    assert.ok(t < 4000, `Teil ${i}: erst nach ${t} ms`);
    assert.ok(Math.abs(parseFloat(licht.style.left) - (m.offsetLeft + p[0] * 224)) < 0.1, `Teil ${i}: falscher Punkt`);
    laufen(q, 17000);
  }
  STELLEN[0] = alt;
}
// „.arm“ ist auch die Klasse der grauen Knöpfe (zu wenig Geld): Die Regeln der Greifarme dürfen sie nicht treffen
const { readFileSync } = await import("node:fs");
assert.doesNotMatch(readFileSync(new URL("../css/zentrale.css", import.meta.url), "utf8"), /(^|[\s,}])\.arm[ .{]/m);
console.log("ok");
