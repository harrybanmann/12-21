import assert from "node:assert/strict";
import { loginPruefen, loginTag } from "../js/login.js";
const alt = loginPruefen(undefined); // Spielstand ohne das Fach
assert.deepEqual(alt, { tag: 0, serie: 0 });
assert.equal(loginTag(alt, 20000), 1);
const st = { tag: 20000, serie: 3 };
assert.equal(loginTag(st, 20000), 0); // heute schon abgeholt
assert.equal(loginTag(st, 19990), 0); // Uhr zurückgestellt
assert.equal(loginTag(st, 20001), 4);
assert.equal(loginTag(st, 20002), 1); // ein Tag verpasst
assert.equal(loginTag({ tag: 20000, serie: 12 }, 20001), 1);
assert.deepEqual(loginPruefen({ tag: "x", serie: 99 }), { tag: 0, serie: 12 });
console.log("ok");
