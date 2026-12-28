// Der besiegte Boss muss sofort als tot gelten, sonst wechselt die Welt vor seiner Explosion (Fehler seit V155).
import assert from "node:assert";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const buehne = lies("buehne/index.html"), main = lies("js/main.js");
assert.ok(buehne.includes("if(!f.boss&&TM-f.sterb<12)continue"), "Boss wartet nicht auf die Kugel");
assert.ok(/siegFenster = setTimeout\(/.test(main), "Sieg-Fenster kommt erst nach der Explosion");
assert.ok(main.includes('!siegFenster && $("hinweis").hidden'), "Story-Karte wartet auch");
console.log("ok boss-tod");
