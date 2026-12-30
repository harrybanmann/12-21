// index.html: Die Inhalts-Regel erlaubt jedes fremde Ziel, das der Code anspricht, und sonst keines.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const regel = lies("index.html").match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
const ziele = new Set(readdirSync(new URL("../js", import.meta.url)).filter((f) => f.endsWith(".js"))
  .flatMap((f) => lies("js/" + f).match(/https:\/\/[a-z0-9.-]+\.[a-z]+/g) || []).filter((z) => !z.includes("harrybanmann.github.io")));
for (const z of ziele) assert.ok(regel.includes(z), z + " fehlt in der Regel");
assert.match(regel, /default-src 'self'/);
assert.doesNotMatch(regel, /unsafe-eval| \*/);
const buehne = lies("buehne/index.html").match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
assert.match(buehne, /default-src 'self'/);
assert.doesNotMatch(buehne, /https:|unsafe-eval| \*/);
console.log("ok: Inhalts-Regel");
