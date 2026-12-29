// Greifarme der Kommandozentrale: schnell dran, arbeiten nacheinander mit verschiedenen Werkzeugen, springen auch bei schnellem Antippen nicht
import assert from "node:assert/strict";
globalThis.window = { EFFEKTE: "voll" };
globalThis.matchMedia = () => ({ matches: false });
const { ARBEITEN, ARM, armAuftrag, armTakt, funkenbahn, GREIFER, RUHE, STELLEN, werkzeuge } = await import("../js/zentrale-arme.js");
const { PUNKTE, stelle } = await import("../js/bauteil-ansicht.js");
const { KETTE, PLAETZE } = await import("../js/zentrale.js");
for (const { nr } of PLAETZE) assert.ok(STELLEN[nr], "Platz " + nr);

const e = () => ({ style: {}, dataset: {}, hidden: false, classList: { add() {}, remove() {}, contains: () => false }, animate: () => ({}), remove() {}, append() {}, replaceChildren() {}, offsetWidth: 0 });
globalThis.document = { createElement: e };
const HOCH = 414; // Höhe der Bühne; alles hängt am unteren Rand (css/zentrale.css)
function buehne(evo) {
  const [u, x] = KETTE[evo], alle = {}, mech = Object.assign(e(), { offsetLeft: 218 - x * 224, offsetTop: HOCH - 80 + (1 - u) * 191 - 191, offsetWidth: 224, offsetHeight: 191 });
  const drohne = (ox, oy, w) => Object.assign(e(), { offsetWidth: w * 224, offsetHeight: w * 224 * 0.81, offsetLeft: mech.offsetLeft + (ox - w / 2) * 224, offsetTop: mech.offsetTop + oy * 191 - w * 0.405 * 224 });
  const arm = (links) => Object.assign(e(), { offsetLeft: links, offsetTop: HOCH - 307, querySelector(w) { return (this[w] ??= e()); } });
  Object.assign(alle, { "#mechbild": mech, "#zd-beute": drohne(0.071, 0.1, 0.169), "#zd-kampf": drohne(0.835, 0.166, 0.225), ".arm.l": arm(9), ".arm.r": arm(396) });
  for (const id of ["#zschweiss", "#zschweiss2", "#zhalle", "#zhalle2"]) alle[id] = Object.assign(e(), { hidden: true });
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
const RAUS = (q, s) => stand(q, s).some((w, i) => Math.abs(w - RUHE[i]) > 0.05);
// Lässt die Zeit laufen und prüft bei jedem Bild: kein Sprung, die Spitze sitzt beim Schweißen und Schrauben am Licht
function laufen(q, ms) {
  const kontakt = { l: 0, r: 0, werk: new Set() };
  for (const bis = zeit + ms; zeit < bis; ) {
    const vor = ["l", "r"].map((s) => stand(q, s));
    armTakt(q, (zeit += 16));
    ["l", "r"].forEach((s, n) => {
      stand(q, s).forEach((w, i) => assert.ok(Math.abs(w - vor[n][i]) < 20, `Sprung ${vor[n][i]} auf ${w}`));
      const licht = q(n ? "#zschweiss2" : "#zschweiss"), werk = q(".arm." + s).dataset.w;
      if (arbeit(q, s)) kontakt[s]++, kontakt.werk.add(s + werk);
      if (licht.hidden) return;
      const p = spitze(q, s), weit = Math.hypot(p[0] - parseFloat(licht.style.left), p[1] - parseFloat(licht.style.top));
      if (werk === "schweissen") assert.ok(weit < 0.7, `Zange neben der Naht: ${weit}`);
      if (werk === "schrauben") assert.ok(weit < 3.7, `Zange neben der Schraube: ${weit}`);
    });
    assert.ok(!(RAUS(q, "l") && RAUS(q, "r")), "beide Arme zugleich unterwegs");
  }
  return kontakt;
}
const arbeit = (q, s) => !q(s === "l" ? "#zhalle" : "#zhalle2").hidden;
for (let evo = 1; evo <= 12; evo++) {
  const q = buehne(evo);
  armTakt(q, (zeit += 16));
  for (const nr in STELLEN) {
    armAuftrag(q, +nr);
    const da = {};
    for (let t = 0; t < 4000; t += 16) laufen(q, 16), ["l", "r"].forEach((s) => arbeit(q, s) && (da[s] ??= t));
    for (const s in STELLEN[nr]) assert.ok(da[s] < 2600, `Evo ${evo}, Platz ${nr}, Arm ${s} erst nach ${da[s]} ms`);
    armAuftrag(q, -1);
    laufen(q, 900);
  }
}
// Die zwei Arme nehmen nie dasselbe Werkzeug, beim selben Teil wechselt es jedes Mal
for (let teil = 0; teil < 12; teil++) for (let n = 0; n < 9; n++) {
  const [a, b] = werkzeuge(teil, n);
  assert.ok(a !== b && werkzeuge(teil, n + 1)[0] !== a);
}
assert.equal(ARBEITEN.length, 12);
// Funken fallen und prallen am Boden ab, keiner fällt durch
const bahn = funkenbahn(0, 0, -Math.PI / 2, 100, 40);
assert.ok(bahn.every((p) => p[1] <= 40) && bahn.some((p, i) => i && p[1] < bahn[i - 1][1] && bahn[i - 1][1] === 40));
// Ausbau am Mech: Das Teil ist in 1,5 s an seiner Stelle, beide Arme nacheinander sind nach 3,7 s fertig. Auch mitten aus einem anderen Einsatz
{
  window.EFFEKTE = "voll";
  const q = buehne(5), m = q("#mechbild"), alt = STELLEN[0];
  armTakt(q, (zeit += 16));
  for (const [i, p] of PUNKTE.entries()) for (const wartet of [200, 900, 3000]) {
    STELLEN[0] = stelle(PUNKTE[(i + 5) % 12]);
    armAuftrag(q, 0, true);
    laufen(q, wartet);
    STELLEN[0] = stelle(p);
    armAuftrag(q, 0, true);
    laufen(q, 16); // erst dieser Takt räumt das Licht vom abgebrochenen Einsatz weg
    let t = 16;
    const erster = Object.keys(STELLEN[0])[0], licht = q(erster === "l" ? "#zschweiss" : "#zschweiss2");
    while (!arbeit(q, erster) && t < 9000) laufen(q, 16), (t += 16);
    assert.ok(t < 1500, `Teil ${i}: erst nach ${t} ms`);
    if (!licht.hidden) assert.ok(Math.abs(parseFloat(licht.style.left) - (m.offsetLeft + p[0] * 224)) < 14, `Teil ${i}: falscher Punkt`);
    const zweiter = erster === "l" ? "r" : "l", k = laufen(q, 3700 - t);
    assert.ok(!arbeit(q, erster) && !arbeit(q, zweiter), `Teil ${i}: arbeitet noch nach 3,7 s`);
    assert.ok(!(zweiter in STELLEN[0]) || k[zweiter] > 10, `Teil ${i}: der zweite Arm kommt nicht`);
    laufen(q, 2000);
  }
  STELLEN[0] = alt;
}
// Wildes Tippen: nichts stapelt sich, am Ende arbeitet der Arm am zuletzt gewählten Platz und ruht dann
{
  const q = buehne(5);
  armTakt(q, (zeit += 16));
  for (let i = 0; i < 60; i++) armAuftrag(q, [0, 7, 8, 2, 6, -1][i % 6], i % 4 === 0), laufen(q, 90 + ((i * 370) % 1300));
  armAuftrag(q, 1), armAuftrag(q, 1, true), armAuftrag(q, 1, true), armAuftrag(q, 1, true);
  const k = laufen(q, 9000);
  assert.ok(k.l && k.r);
  assert.ok(!arbeit(q, "l") && !arbeit(q, "r"), "gestapelte Aufträge");
  // Effekte aus: sofort Ruhe, auch mitten in der Bewegung
  armAuftrag(q, 0);
  laufen(q, 500);
  window.EFFEKTE = "aus";
  armTakt(q, (zeit += 16));
  armAuftrag(q, 7);
  for (let i = 0; i < 200; i++) armTakt(q, (zeit += 16));
  for (const s of ["l", "r"]) assert.deepEqual(stand(q, s), RUHE.slice(0, 4));
  assert.ok(!arbeit(q, "l") && !arbeit(q, "r"));
}
// „.arm“ ist auch die Klasse der grauen Knöpfe (zu wenig Geld): Die Regeln der Greifarme dürfen sie nicht treffen
const { readFileSync } = await import("node:fs");
assert.doesNotMatch(readFileSync(new URL("../css/zentrale.css", import.meta.url), "utf8"), /(^|[\s,}])\.arm[ .{]/m);
console.log("ok");
