// Harry 01.01.2027: Tech-Baum, Drohnen und Schild warten wie die Upgrades, immer nur einer gleichzeitig.
import assert from "node:assert/strict";
import { ausbauBuchen, ausbauDauer, ausbauPruefen } from "../js/bauzeit.js";
import { laufText, soviel } from "../js/ausbau-karte.js";
import { alsText, ausText, neuerStand } from "../js/speicher.js";
import { schildSystem } from "../js/schild.js";
import { drohnenSystem } from "../js/drohne.js";
import { zielSystem } from "../js/zieldrohne.js";

const g = neuerStand("steinzeit").gemeinsam;
let geld = 1000, lauf = null;
const bezahlen = (p) => geld >= p && ((geld -= p), true);
const warten = (art) => ({ belegt: () => !!lauf, starten: (i, n, von) => (lauf = { art, i, n, von, rest: 5, ganz: 5 }) });
const fertig = () => (ausbauBuchen(g, lauf), (lauf = null));

// Schild: zahlt sofort, steigt erst nach der Wartezeit, nur so weit wie das Zeitalter reicht
const s = schildSystem({ stufe: () => g.schild, setzen: () => assert.fail("nicht sofort"), daten: () => ({ preise: [10, 20, 30], anteile: [0.1, 0.2, 0.3], abZeitalter: [2, 3, 9] }), hoechstes: () => 3, guthaben: () => geld, bezahlen, ...warten("schild") });
assert.equal(s.grenze(), 2);
assert.ok(s.kaufen(12));
assert.deepEqual([geld, g.schild, lauf.n], [970, 0, 2]);

// Solange etwas läuft, nimmt niemand Geld
const z = zielSystem({ stand: () => g.zieldrohne, hoechstes: () => 4, kosten: (n) => n, bezahlen, ...warten("ziel") });
const d = drohnenSystem({ stand: () => g.drohne, daten: () => ({ preisMal: 1 }), kosten: () => 1, plaene: () => 12, bezahlen, ...warten("drohne") });
assert.ok(!z.kaufen(1) && !d.bauen(1));
assert.equal(geld, 970);
fertig();
assert.equal(g.schild, 2);
assert.ok(z.kaufen(1, 12));
assert.deepEqual([geld, lauf.n], [960, 4]); // 1+2+3+4, mehr gibt Zeitalter 4 nicht her
fertig();
assert.equal(g.zieldrohne[1], 4);
assert.equal(d.bauen(3), 3);
assert.deepEqual([g.drohne.stufe, lauf.von], [1, 0]);
fertig();
assert.equal(g.drohne.stufe, 4);
ausbauBuchen(g, { art: "tech", i: [0, 2], n: 3 });
assert.equal(g.forschung.stufen[0][2], 3);

// Dauer, Speichern, kaputte Werte
assert.equal(ausbauDauer([5, 10, 20], 1, 3), 35);
const stand = neuerStand("steinzeit");
stand.gemeinsam.ausbauLauf = { art: "tech", i: [0, 2], n: 2, rest: 7.5, ganz: 15 };
assert.deepEqual(ausText(alsText(stand)).stand.gemeinsam.ausbauLauf, stand.gemeinsam.ausbauLauf);
for (const x of [null, {}, { art: "fremd", i: 0, n: 1, rest: 5 }, { art: "tech", i: 3, n: 1, rest: 5 }, { art: "ziel", i: 0, n: 99, rest: 5 }, { art: "ziel", i: 0, n: 1, rest: NaN }]) assert.equal(ausbauPruefen(x), null);

// Anzeige
assert.deepEqual(soviel(12, 5, 6, (k) => k + 1), { n: 3, preis: 6 });
assert.deepEqual(soviel(0, 5, 0, () => 9), { n: 1, preis: 9 }); // zu teuer: Preis der nächsten Stufe
assert.equal(laufText(null, "ziel"), null);
assert.deepEqual(laufText({ art: "ziel", i: 2, rest: 5, ganz: 20 }, "ziel", 2), { hier: true, text: "Läuft · 5 s", anteil: 75 });
assert.equal(laufText({ art: "upgrade", rest: 5 }, "ziel", 2).text, "Erst fertig warten · 5 s");
console.log("ok: Ausbau wartet");
