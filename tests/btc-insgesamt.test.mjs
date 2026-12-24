// „Bitcoin insgesamt“: ein zurückgezahlter Trade-Einsatz zählt nicht, nur der Gewinn.
import assert from "node:assert/strict";
import { besitz, eroeffnen, handelPruefen, schliessen } from "../js/handel.js";
for (const [kurs, verdient] of [[110, 1], [90, 0], [100, 0]]) {
  const h = handelPruefen({ kurs: 100 });
  let konto = 50, vorher = besitz(h, konto), summe = 0;
  const tick = () => ((summe += Math.max(0, besitz(h, konto) - vorher)), (vorher = besitz(h, konto)));
  assert.equal(eroeffnen(h, 10, 1, 0.1, 10, konto), null);
  konto -= 10;
  tick();
  h.kurs = kurs;
  konto += schliessen(h);
  tick();
  assert.ok(Math.abs(summe - verdient) < 1e-9, kurs + ": " + summe);
}
console.log("ok");
