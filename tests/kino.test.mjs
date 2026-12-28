// Kino-Look: Farbe geht bei neuer Tageszeit und Welt nicht verloren, „Effekte aus“ stellt alles zurück, die Ebenen der Bühne behalten ihre Nummer.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const stift = new Proxy({}, { get: (_, n) => (n === "createRadialGradient" || n === "createLinearGradient" ? () => ({ addColorStop() {} }) : n === "getImageData" ? () => ({ data: [] }) : () => {}), set: () => true });
const neu = (art) => ({ art, style: {}, children: [], remove() { const k = this.parentNode?.children; if (k) k.splice(k.indexOf(this), 1); }, append(e) { e.parentNode = this; this.children.push(e); }, before() {}, getContext: () => stift, toDataURL: () => "", set innerHTML(_) { this.children = [neu(), neu(), neu(), neu()]; } });
const weit = neu(), namen = [".wh", ".wl", ".wr", ".wu", ".wn"];
const ebenen = Object.fromEntries(namen.map((n) => { const e = neu(); weit.append(e); return [n, e]; }));
const document = { createElement: neu, head: neu(), body: { dataset: {} }, getElementById: () => neu(), querySelector: (q) => ebenen[q.replace(".weit ", "")] };
const window = {};
vm.runInNewContext(readFileSync(new URL("../buehne/kino.js", import.meta.url), "utf8"), { window, document, Image: class { complete = true; naturalWidth = 1; } });
const land = ebenen[".wl"].style;
// wie weitStellen() und SZENE() in buehne/index.html
const szene = (welt, zeit, hell) => { document.body.dataset.zeit = zeit; land.backgroundImage = `url("img/${welt}-loop.webp?v=2")`; land.top = "44.5%"; land.height = "50%"; land.filter = ebenen[".wu"].style.filter = hell; window.KINO.pruefen(); };
ebenen[".wh"].style.filter = "";
szene("z01-s1", "0", "brightness(1)");
assert.match(land.filter, /^brightness\(1\) contrast/);
szene("z01-s1", "2", "brightness(0.8)"); // Abend in derselben Welt
assert.match(land.filter, /^brightness\(0\.8\) contrast/);
szene("z01-s1", "3", "brightness(0.4)"); // Nacht
assert.match(land.filter, /^brightness\(0\.4\) contrast/);
const einmal = land.filter;
window.KINO.pruefen();
assert.equal(land.filter, einmal); // nicht jedes Bild noch einmal dazu
szene("z10-s2", "3", "brightness(0.5)");
assert.match(land.filter, /^brightness\(0\.5\) contrast/);
assert.deepEqual(weit.children.slice(0, 5), namen.map((n) => ebenen[n])); // die Bühne greift mit children[3] und [4] zu
assert.equal(weit.children.length, 6);
assert.deepEqual([weit.children[5].style.top, weit.children[5].style.height], ["44.5%", "50%"]);
window.EFFEKTE = "aus";
window.KINO.pruefen();
assert.equal(land.filter, "brightness(0.5)");
assert.equal(weit.children.length, 5);
