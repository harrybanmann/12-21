import assert from "node:assert/strict";
import { nameGesperrt } from "../js/rangliste.js";
for (const n of ["Ritzenlurch", "R1tzen.Lurch", "ritze", "Arschritze", "Pisser", "Drecksau99"]) assert.ok(nameGesperrt(n), n);
for (const n of ["Fritz", "Fritzen", "Moritz", "Fritze", "Spritzer", "Ritzel", "Lena Zimmer", "Barsch"]) assert.ok(!nameGesperrt(n), n);
