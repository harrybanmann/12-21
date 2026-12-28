// Welt-Bilder und Masken: Bühne und Vorladen müssen dieselbe Adresse nennen, sonst lädt jede Welt doppelt oder kommt alt aus dem Speicher.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");
const nummern = [...(lies("js/buehne.js") + lies("buehne/index.html")).matchAll(/-loop\.webp(\?v=\d+)?/g)].map((m) => m[1]);
assert.equal(nummern.length, 5); // 3 Bilder, 2 Masken
assert.ok(nummern[0] && new Set(nummern).size === 1, String(nummern));
for (let z = 1; z <= 12; z++)
  for (let s = 1; s <= 5; s++) {
    const n = String(z).padStart(2, "0");
    for (const f of [`img/z${n}-s${s}`, `tz/m${n}-${s}`]) assert.ok(existsSync(new URL(`../buehne/${f}-loop.webp`, import.meta.url)), f);
  }
