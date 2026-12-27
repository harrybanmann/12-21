// Halten zum Bestätigen: kurz löst nie aus, lang genau einmal, auch mit Taste und ohne Zeiger.
import assert from "node:assert/strict";
globalThis.window = { EFFEKTE: "voll" };
globalThis.matchMedia = () => ({ matches: false });
const { halten } = await import("../js/bedienung.js");
let lauf;
const teil = () => ({ animate: () => (lauf = { cancel() {}, updatePlaybackRate(r) { this.tempo = r; } }) });
globalThis.document = { createElement: teil };
function knopf() {
  const h = {}, k = { isConnected: true, n: 0, classList: { add() {} }, append() {}, addEventListener: (a, f) => (h[a] = f) };
  halten(k, () => k.n++);
  return [k, h];
}
const taste = (key) => ({ key, preventDefault() {} });
{
  const [k, h] = knopf();
  h.pointerdown({ button: 0 });
  h.pointerup();
  h.click();
  assert.ok(lauf.tempo < 0); // läuft zurück
  lauf.onfinish(); // Ende des Rücklaufs
  assert.equal(k.n, 0);
  h.pointerdown({ button: 0 });
  lauf.onfinish();
  h.pointerup();
  h.click();
  assert.equal(k.n, 1);
}
{
  const [k, h] = knopf();
  h.keydown(taste("Tab"));
  h.keydown(taste("Enter"));
  lauf.onfinish();
  h.keyup();
  assert.equal(k.n, 1);
}
{
  const [k, h] = knopf();
  h.click();
  assert.equal(k.n, 0);
  h.click();
  h.click();
  assert.equal(k.n, 1);
}
console.log("bedienung ok");
