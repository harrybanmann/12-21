// Aufruf: node tests/speicher-leer.test.mjs — fehlt ein gemeinsames Fach, füllt das Laden es wieder.
import assert from "node:assert/strict";
import { neuerStand, pruefen } from "../js/speicher.js";

for (const k of Object.keys(neuerStand("steinzeit").gemeinsam)) {
  const s = JSON.parse(JSON.stringify(neuerStand("steinzeit")));
  delete s.gemeinsam[k];
  assert.equal(pruefen(s), null, k);
  assert.notEqual(s.gemeinsam[k], undefined, k + " fehlt nach dem Laden");
}

// Neuer Spieler: alle Fächer müssen ohne pruefen() da sein (Fehler vom 24.12.: Spiel lud nicht).
{
  const { neuerStand } = await import("../js/speicher.js");
  const g = neuerStand("steinzeit").gemeinsam;
  if (!g.rigs || !g.handel || !g.perma.baum) throw new Error("neuer Stand unvollständig");
  assert.equal(g.figur.geschlecht, ""); // sonst bleibt das Feld im Profil leer statt „keine Angabe“
}
