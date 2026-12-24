import assert from "node:assert/strict";
import { handelPruefen, handelSchritt, eroeffnen, schliessen, gewinn, KERZE_MS } from "../js/handel.js";

const s = handelPruefen();
const auf = (x) => ({ jetzt: 1000, tag: 5, tagesErtrag: 1, ...x });
assert.equal(handelSchritt(s, auf()), 0);
assert.ok(eroeffnen(s, 2, 1, 0.1, 1, 10)); // mehr als ein Tages-Ertrag
assert.equal(eroeffnen(s, 1, 5, 0.1, 1, 10), null);
s.kurs = 110;
assert.equal(+gewinn(s).toFixed(2), 0.5);
s.kurs = 50;
assert.equal(gewinn(s), -1); // nie mehr weg als der Einsatz
s.kurs = 110;
assert.equal(+schliessen(s).toFixed(2), 1.5);
assert.equal(+handelSchritt(s, auf({ tag: 6, bonus: 0.2 })).toFixed(2), 0.1); // Bonus nur auf den Netto-Tagesgewinn
assert.equal(handelSchritt(s, auf({ tag: 6, bonus: 0.2 })), 0);
// Stop-Loss greift beim Kerzenschluss
eroeffnen(s, 1, 1, 0.05, 1, 10);
s.kurs = 90;
assert.ok(handelSchritt(s, auf({ tag: 6, jetzt: 1000 + KERZE_MS, zufall: () => 0 })) < 1);
assert.equal(s.trade, null);
// Auto-Bot: nur freigeschaltet, einmal am Tag
s.bot = "konservativ";
assert.equal(handelSchritt(s, auf({ tag: 7, jetzt: 1000 + KERZE_MS })), 0);
assert.equal(+handelSchritt(s, auf({ tag: 7, jetzt: 1000 + KERZE_MS, botFrei: true, zufall: () => 0.5 })).toFixed(3), 0.05);
assert.equal(handelSchritt(s, auf({ tag: 7, jetzt: 1000 + KERZE_MS, botFrei: true })), 0);
assert.deepEqual(handelPruefen(JSON.parse(JSON.stringify(s))), s);
console.log("ok");
