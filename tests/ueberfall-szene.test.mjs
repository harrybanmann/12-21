// Sichtbarer Überfall: abgewehrt = Dieb wird abgeschossen, verloren = Dieb entkommt mit Gold; danach geht der Kampf weiter
import assert from "node:assert/strict";
let saat = 1221;
Math.random = () => ((saat = (saat * 48271) % 2147483647) / 2147483647); // fester Zufall, sonst fehlte selten eine Schussart
const texte = [];
const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : k === "fillText" ? (s) => texte.push(s) : () => {}), set: (o, k, v) => ((o[k] = v), true) });
let naechstes;
Object.assign(globalThis, { Image: class { complete = true; naturalWidth = 9; }, window: {}, document: { hidden: false, createElement: () => ({ getContext: () => ctx }) }, requestAnimationFrame: (f) => (naechstes = f) });
const { oberwelt, istRaubzug, angriffsArt } = await import("../js/oberwelt.js");
function szene(betrag, geschuetz, mauer) {
  texte.length = 0;
  const starten = oberwelt({ getContext: () => ctx, offsetParent: 1 }, () => ({ za: 6, evo: 5, geschuetz, mauer, mauerStufe: mauer, drohne: 0 }));
  const raub = { betrag, text: "TEXT" };
  let dieb;
  const push = Array.prototype.push;
  Array.prototype.push = function (...a) { if (a[0]?.dieb) dieb = a[0]; return push.apply(this, a); };
  starten(raub);
  let abschuss = 0;
  for (let t = 40; t < 12000; t += 40) naechstes(t), dieb?.tot && !abschuss && (abschuss = t);
  Array.prototype.push = push;
  return { dieb, abschuss };
}
for (const [g, m] of [[0, 0], [6, 5], [11, 5], [12, 12]]) {
  const ab = szene(5, g, m);
  assert.ok(!ab.dieb.beute && ab.abschuss > 0 && ab.abschuss < 5200, "abgewehrt, bevor der Text kommt: Geschütz " + g + " nach " + ab.abschuss);
  assert.ok(texte.includes("ÜBERFALL!") && texte.includes("TEXT"));
  assert.ok(ab.dieb.tot > 0.3, "abgeschossener Dieb verschwindet: " + ab.dieb.tot);
  const weg = szene(-5, g, m);
  assert.ok(weg.dieb.beute && weg.dieb.x < 0, "Dieb entkommt");
}
assert.deepEqual([1, 2, 3, 4].map(istRaubzug), [true, false, true, false]);
{ // ohne Überfall kommt der Raubzug von selbst und wird abgewehrt
  texte.length = 0;
  oberwelt({ getContext: () => ctx, offsetParent: 1 }, () => ({ za: 6, evo: 1, geschuetz: 6, mauer: 5, mauerStufe: 5 }))();
  for (let t = 40; t < 240000 && !texte.includes("Raubzug abgewehrt!"); t += 40) naechstes(t);
  assert.ok(texte.includes("RAUBZUG!") && texte.includes("Raubzug abgewehrt!"));
}
assert.deepEqual([1, 2, 3].map((n) => angriffsArt(n, 0)), ["kanone", "kanone", "rakete"]);
{ // Gegner schießen von außerhalb der Mauer, Turm und Gegner feuern Raketen (Harry 27.12.)
  const alles = [], push = Array.prototype.push;
  Array.prototype.push = function (...a) { if (a[0]?.typ && a[0].v || a[0]?.halt) alles[alles.length] = a[0]; return push.apply(this, a); };
  oberwelt({ getContext: () => ctx, offsetParent: 1 }, () => ({ za: 3, evo: 5, geschuetz: 1, mauer: 5, mauerStufe: 5 }))();
  for (let t = 40; t < 30000; t += 40) naechstes(t);
  Array.prototype.push = push;
  for (const typ of ["kugel", "kanone", "rakete"]) assert.ok(alles.some((s) => s.feind && s.typ === typ), "Gegner feuert " + typ);
  assert.ok(alles.some((s) => s.typ === "rakete" && !s.feind), "Turm feuert Raketen");
  assert.ok(alles.filter((g) => g.halt).every((g) => Math.abs(g.halt - 320) > 210), "keiner steht an der Mauer");
}
console.log("ok");
