// Harry 30.12.: „die bekommen Raketen ab und sterben tun die viel später“ – Schaden erst beim Einschlag.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { faehigkeitenSystem } from "../js/faehigkeiten.js";

const json = (n) => JSON.parse(readFileSync(new URL("../data/" + n + ".json", import.meta.url)));
const s = { faehigkeiten: { punkte: 0, sammlung: [], ausgeruestet: [] } };
const g = faehigkeitenSystem({ daten: () => json("faehigkeiten"), seite: () => s, seltenheiten: () => json("waffen").seltenheiten, zeitalterNummer: () => 1, level: () => 99, angriffPlaetze: () => 1, bezahlen: () => true, seitenName: () => "gut", grundSchaden: () => 100 });
g.raketen().stufe[0] = 0;
g.raketen().an = [0];
let z = [{ leben: 1e6, n: "a" }, { leben: 1e6, n: "b" }], treffer = [], bilder = 0, t = 0;
const kampf = { ziele: () => z, treffen: (m, _, ziel) => m && treffer.push([t, ziel.n]), heilen() {}, zeigen: () => bilder++ };
const bis = (ende) => { for (; t < ende; t = Math.round((t + 0.1) * 10) / 10) g.schritt(0.1, kampf); };
bis(1);
assert.equal(bilder, 1, "Abschuss sofort zu sehen");
assert.equal(treffer.length, 0, "noch kein Schaden unterwegs");
z[0].leben = 0; // vorher von den Waffen erledigt
z = [z[1]];
bis(3.5);
assert.deepEqual([treffer[0][1], treffer[0][0] > 3 && treffer[0][0] < 3.4], ["b", true], "Einschlag nach rund 3 s, auf den nächsten Gegner");
assert.ok(readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8").includes("let dur=rnd(38,42),"), "Flugzeit der Bühne passt");
console.log("ok");
