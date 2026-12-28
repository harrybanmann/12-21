// Kommandozentrale-Effekte: Zeitgrenzen, erlaubte Eigenschaften, Aufräumen, der Mech bleibt stehen
import assert from "node:assert/strict";
import { andocken, einrasten, flugbahn, KONTAKT } from "../js/zentrale-effekte.js";
const buehne = { kinder: [], append(e) { this.kinder.push(e); } };
globalThis.document = { createElement: () => ({ style: {}, className: "" }) };
globalThis.window = {};
const lauf = (tun) => {
  const l = [];
  buehne.kinder = [];
  tun((e, bilder, o) => l.push({ e, bilder, o }));
  return l;
};
const pruefen = (l, hoechstens, fest) => {
  for (const { e, bilder, o } of l) {
    assert.ok(o.duration + (o.delay || 0) <= hoechstens && !o.iterations, "zu lang oder Dauerlauf");
    for (const b of bilder) for (const k of Object.keys(b)) assert.ok(["transform", "opacity", "offset", ...(e === fest ? ["filter"] : [])].includes(k), k);
  }
  for (const e of buehne.kinder) {
    assert.ok(e.className.endsWith(" weg"));
    assert.equal(l.filter((x) => x.e === e).length, 1, "genau eine Bewegung je Element, sonst räumt starten zu früh ab");
  }
};
for (const seite of [-1, 1]) {
  const drohne = { parentNode: buehne, offsetLeft: 20, offsetTop: 30, offsetWidth: 38, offsetHeight: 31 }, l = lauf((starten) => andocken({ drohne, seite, starten }));
  pruefen(l, 900);
  assert.equal(l[0].bilder.at(-1).transform, "translate(0.0px,0.0px) rotate(0.0deg)", "endet genau am Platz");
  assert.ok(Math.sign(flugbahn(seite, 0).x) === seite && Math.abs(flugbahn(seite, 0).x) > 200, "kommt von ihrer Seite");
  for (let u = 0; u < 1; u += 0.01) {
    const a = flugbahn(seite, u), b = flugbahn(seite, u + 0.01);
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 14, "kein Sprung bei " + u);
  }
}
assert.ok(KONTAKT < 900);
const zahl = {};
for (const e of ["sparsam", "voll"]) {
  window.EFFEKTE = e;
  const mech = {}, l = lauf((starten) => einrasten({ buehne, mech, x: 100, y: 90, starten }));
  pruefen(l, 450, mech);
  const antwort = l.filter((x) => x.e === mech);
  assert.ok(antwort.length === 1 && antwort[0].bilder.every((b) => !b.transform) && antwort[0].bilder.at(-1).filter === "brightness(1)", "der Mech bleibt stehen, nur Licht");
  zahl[e] = l.length;
}
assert.ok(zahl.voll > zahl.sparsam);
