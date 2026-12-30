// Harry 30.12.: "Sehr viele Schadens zahlen wirk sehr unübersichtlich".
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const a = b.indexOf("function zahlZeigen(");
const api = new Function("let DN=[],DNt=0;const TM=0,CW=2000,GYb=1000;" + b.slice(a, b.indexOf("function kurz(n){", a)) + "return{zeig:zahlZeigen,dn:()=>DN}")();
const f = [0, 1, 2, 3].map(() => ({ x: 1200, y: 900 }));
api.zeig(f[0], 5, false); api.zeig(f[0], 7, true);
assert.equal(api.dn().length, 1, "Treffer kurz hintereinander: eine Zahl");
assert.deepEqual([api.dn()[0].v, api.dn()[0].k], [12, true]);
api.zeig(f[1], 1); api.zeig(f[2], 1); api.zeig(f[3], 1);
assert.equal(api.dn().length, 3, "höchstens 3 zugleich");
const ys = api.dn().map((d) => d.y).sort((x, y) => x - y);
assert.ok(ys[1] - ys[0] >= 90 && ys[2] - ys[1] >= 90, "nicht übereinander: " + ys);
api.dn()[0].t = 13;
api.zeig(f[0], 3);
assert.deepEqual(api.dn().filter((d) => d.f === f[0]).map((d) => d.v), [3], "danach ersetzt die neue Zahl die alte");
console.log("ok: Schadenszahlen ruhig");
