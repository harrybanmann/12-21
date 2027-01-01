// Querschnitt: Roboter wechseln Raeume nur ueber Leiter oder durch den Schacht
import assert from "node:assert/strict";
import { wegPlan, anzahl, BODEN, mitteX } from "../js/bunker-leben.js";
assert.deepEqual(wegPlan(0, 1, 556), [[556, BODEN[0]]], "gleiches Stockwerk: geradeaus");
assert.deepEqual(wegPlan(0, 7, 556), [[378, BODEN[0]], [378, BODEN[3]], [556, BODEN[3]]]);
assert.ok(mitteX(2) < 378 && mitteX(3) > 378);
assert.deepEqual([0, 1, 3, 12].map(anzahl), [0, 1, 2, 4], "vereinzelt");
console.log("ok");

// Harry-Abnahme 01.01.2027: Räume 2 bis 12 haben auf der Anfangsstufe einen gemalten Film, Raum 2 auch auf Stufe 2 und 3
{
  const { FILME } = await import("../js/bunker.js");
  const { existsSync } = await import("node:fs");
  if (Object.keys(FILME).length !== 14) throw new Error("14 Raumfilme erwartet");
  for (const pfad of Object.values(FILME)) if (!existsSync(new URL("../" + pfad, import.meta.url))) throw new Error("Film fehlt: " + pfad);
}
