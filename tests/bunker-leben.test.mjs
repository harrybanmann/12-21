// Querschnitt: Roboter wechseln Raeume nur ueber Leiter oder durch den Schacht
import assert from "node:assert/strict";
import { wegPlan, anzahl, BODEN, mitteX } from "../js/bunker-leben.js";
assert.deepEqual(wegPlan(0, 1, 556), [[556, BODEN[0]]], "gleiches Stockwerk: geradeaus");
assert.deepEqual(wegPlan(0, 7, 556), [[378, BODEN[0]], [378, BODEN[3]], [556, BODEN[3]]]);
assert.ok(mitteX(2) < 378 && mitteX(3) > 378);
assert.deepEqual([0, 1, 3, 12].map(anzahl), [0, 1, 2, 4], "vereinzelt");
console.log("ok");
