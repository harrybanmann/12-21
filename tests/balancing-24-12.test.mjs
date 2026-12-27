// Aufruf: node tests/balancing-24-12.test.mjs — Evo 11 doppelt, Bunker-Zusatz.
import assert from "node:assert/strict";
import { bunkerSystem } from "../js/bunker.js";

const stufen = Array(12).fill(0);
stufen[2] = 12;
const b = bunkerSystem({ stand: () => stufen });
assert.ok(Math.abs(b.offlinePlus() - 0.06) < 1e-9 && b.bossPlus() === 0);
