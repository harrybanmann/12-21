// Doppelte Namen oder Tippfehler im Bühnen-Skript: dann lädt gar nichts, die anderen Tests merken es nicht
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
const h = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
for (const m of h.matchAll(/<script(?![^>]*(?:src|module|json))[^>]*>([\s\S]*?)<\/script>/g)) new Script(m[1]);
console.log("Bühne lädt: grün");
