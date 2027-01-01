// Harry 01.01.2027: Der Titel steht bei allen Spielern unter dem Namen. Unbekannte Titel bleiben leer.
import assert from "node:assert/strict";
import { ranglisteSeite } from "../js/rangliste.js";
const el = (tag, klasse = "", text = "") => ({ tag, klasse, text, kinder: [], style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, append(...k) { this.kinder.push(...k); }, addEventListener() {}, replaceChildren(...k) { this.kinder = k; } });
globalThis.document ??= { createElement: (t) => el(t) };
const box = el("div");
const dienst = { daten: () => ({ ja: true }), senden: async () => {}, liste: async () => ({ anzahl: 2, platz: 2, top: [{ name: "Nova", power: 9, avatar: 1, titel: "<b>" }, { name: "Rex", power: 5, avatar: 1, titel: "btc" }, { name: "Alt", power: 4, avatar: 1 }, { name: "Ich", power: 1, avatar: 1, ich: true }] }) };
await ranglisteSeite({ box, dienst, el, zahl: String, spieler: () => ({}), evo: () => 1, name: () => "Ich", avatar: () => 1, titel: (id = "bosse") => ({ bosse: "Boss-Schreck", btc: "Bitcoin-Legende" })[id] || "" })();
const zeilen = box.kinder.find((k) => k.klasse === "rang-liste").kinder.map((z) => z.kinder.find((k) => k.klasse === "rang-name"));
assert.deepEqual(zeilen.map((n) => [n.text, n.kinder.map((k) => k.text)]), [["Nova", []], ["Rex", ["Bitcoin-Legende"]], ["Alt", []], ["Ich", ["Boss-Schreck"]]]);
console.log("titel-anzeige: ok");

// Rangliste nur mit Online-Sicherung: Sagt der Server „nicht gesichert“, steht der Knopf da und schaltet sie ein.
{
  let ein = 0;
  const kasten = el("div"), d = { ...dienst, liste: async () => ({ ...(await dienst.liste()), gesichert: false }) };
  await ranglisteSeite({ box: kasten, dienst: d, el, zahl: String, spieler: () => ({}), evo: () => 1, name: () => "Ich", avatar: () => 1, online: () => ({ daten: () => ({}), einschalten: async () => (ein++, "ok") }) })();
  assert.match(JSON.stringify(kasten, (k, v) => (k === "parent" ? undefined : v)), /Online-Sicherung einschalten/);
}
