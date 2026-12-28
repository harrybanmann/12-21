// Ohne Netz: Speicher springt nur ein, wenn das Netz fehlt; altes Fach geht erst nach dem Füllen; volles Handy gibt alles frei.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ohneNetz } from "../js/ohne-netz.js";
const code = readFileSync(new URL("../sw.js", import.meta.url), "utf8"), S = "https://x/spiel/";

const faecher = new Map(), adr = (r) => r.url || r;
const fach = (n) => ({ match: async (r) => faecher.get(n)?.get(adr(r)), put: async (r, a) => { if (welt.voll) throw new DOMException("", welt.voll); faecher.get(n).set(adr(r), await a.text()); } });
const caches = {
  open: async (n) => (faecher.has(n) || faecher.set(n, new Map()), fach(n)),
  keys: async () => [...faecher.keys()],
  delete: async (n) => faecher.delete(n),
  match: async (r) => [...faecher.values()].map((f) => f.get(adr(r))).find(Boolean),
};
const welt = { netz: true, voll: false, belegt: 0, version: "1" };
const fetch = async (r) => { if (!welt.netz) throw new Error("offline"); return adr(r).includes("fehlt") ? new Response("", { status: 404 }) : new Response(welt.version + ":" + adr(r)); };
const dienst = (v) => {
  const h = {};
  new Function("self", "caches", "fetch", code)({ location: S + "sw.js?v=" + v, registration: { scope: S }, navigator: { storage: { estimate: async () => ({ usage: welt.belegt, quota: 1e9 }) } }, addEventListener: (n, f) => (h[n] = f), skipWaiting() {}, clients: { claim() {} } }, caches, fetch);
  const los = async (art, e) => { let antwort; const w = []; h[art]({ ...e, waitUntil: (p) => w.push(p), respondWith: (p) => ((antwort = p), p.catch(() => {})) }); await Promise.allSettled([antwort, ...w]); return antwort; };
  return { hole: (u, mehr) => los("fetch", { request: { url: S + u, method: "GET", headers: new Headers(), ...mehr } }), fuelle: (...d) => los("message", { data: d.map((u) => S + u) }) };
};
const text = async (a) => (typeof a === "string" ? a : (await a).text());

const eins = dienst("1");
await eins.fuelle("js/a.js?v=1", "bild.webp", "film.mp4", "fehlt.webp");
await eins.hole("spaeter.webp"); // erst im Spiel geladen
assert.deepEqual([...faecher.get("12-21-v1").keys()].map((k) => k.slice(S.length)), ["js/a.js?v=1", "bild.webp", "", "spaeter.webp"]);
assert.equal(await eins.hole("x", { method: "POST" }), undefined);
assert.equal(await eins.hole("ton.m4a", { headers: new Headers({ range: "bytes=0-" }) }), undefined);

welt.netz = false;
for (const u of ["", "index.html", "?quelle=app"]) assert.equal(await text(await eins.hole(u)), "1:" + S, "Start ohne Netz: " + u);
assert.equal(await text(await eins.hole("spaeter.webp")), "1:" + S + "spaeter.webp");
await assert.rejects(eins.hole("nie.webp"));

// Update: das Netz gewinnt, die alte Startseite bleibt aber bis zum Füllen, ohne Netz auch danach
Object.assign(welt, { netz: true, version: "2" });
assert.equal(await text(await eins.hole("")), "2:" + S);
assert.equal(faecher.get("12-21-v1").get(S), "1:" + S);
const zwei = dienst("2");
welt.netz = false;
await zwei.fuelle("js/a.js?v=2");
assert.ok(faecher.has("12-21-v1"), "altes Fach zu früh gelöscht");
welt.netz = true;
await zwei.fuelle("js/a.js?v=2");
assert.deepEqual([...faecher.keys()], ["12-21-v2"]);

// Über der Grenze: nichts Neues, aber ein altes Fach macht zuerst Platz
welt.belegt = 151e6;
await zwei.hole("gross.webp");
assert.equal(faecher.get("12-21-v2").has(S + "gross.webp"), false);
await dienst("3").fuelle("js/a.js?v=3");
assert.equal(faecher.has("12-21-v2"), false);

// Handy voll: alles wieder frei, das Spiel läuft weiter
Object.assign(welt, { belegt: 0, voll: "QuotaExceededError" });
faecher.set("12-21-v3", new Map([["alt", "x"]]));
const vier = dienst("4");
await vier.fuelle("js/a.js?v=4");
assert.equal(faecher.has("12-21-v3"), false);
assert.equal(await text(await vier.hole("bild.webp")), "2:" + S + "bild.webp");

// Nur ein Abbruch beim Laden löscht nichts
welt.voll = "NetworkError";
faecher.set("12-21-v5", new Map([["da", "x"]]));
await dienst("5").hole("halb.webp");
assert.ok(faecher.get("12-21-v5").has("da"));

// Seite: wartet nach einem Update auf den neuen Dienst; lokal und in alten Browsern passiert nichts
let post, fest = 0, weiter;
const neu = { state: "installing", addEventListener: (_, f) => (weiter = f), postMessage: (d) => (post = d) };
const nav = { serviceWorker: { register: async () => ({ installing: neu, active: { state: "activated", postMessage: () => assert.fail("alter Dienst") } }) }, storage: { persist: async () => fest++ } };
const w = { location: { href: S }, performance: { getEntriesByType: () => [{ name: S + "a" }, { name: S + "a" }] } };
await ohneNetz({ nav, fenster: [w], sicher: false, installiert: true });
await ohneNetz({ nav: {}, fenster: [w], sicher: true, installiert: true });
assert.equal(weiter, undefined);
const lauf = ohneNetz({ nav, fenster: [w, null], sicher: true, installiert: true });
await new Promise((r) => setTimeout(r));
assert.equal(post, undefined);
neu.state = "activated";
weiter();
await lauf;
assert.deepEqual(post, [S, S + "a"]);
assert.equal(fest, 1);
console.log("ok ohne-netz");
