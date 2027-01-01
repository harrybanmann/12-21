// Online-Spielstand mit nachgestelltem Server (gleiche Regeln wie supabase-onlinestand.sql), ohne Netz.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { webcrypto as krypto } from "node:crypto";
import { FREI, MAX_BYTES, codeLesen, codeNeu, codeZeigen, fuerOnline, geladenPruefen, onlineDienst, onlineSeite } from "../js/onlinestand.js";
import { VERSION, neuerStand } from "../js/speicher.js";

// ---------- Code ----------
const c = codeNeu(krypto);
assert.match(c, /^[0-9A-HJKMNP-TV-Z]{20}$/);
assert.match(codeZeigen(c), /^(.{4}-){4}.{4}$/);
assert.equal(codeLesen(" " + codeZeigen(c).toLowerCase().replace(/0/g, "o").replace(/1/g, "l") + " "), c);
assert.equal(new Set(Array.from({ length: 500 }, () => codeNeu(krypto))).size, 500);
const falsch = c.slice(0, 5) + (c[5] === "7" ? "8" : "7") + c.slice(6);
for (const x of ["", null, c.slice(1), c + "A", falsch, "<img src=x onerror=1>"]) assert.equal(codeLesen(x), "", String(x));

// ---------- Nachgestellter Server und Geräte ----------
const uhr = { tag: 1 };
function server() {
  const s = { zeilen: [], rufe: [], netz: true, verlieren: false, antwort: null };
  const info = (z) => {
    const j = JSON.parse(z.stand), x = j.seiten[j.aktiveSeite];
    return { nr: z.nr, gespeichert: z.gespeichert, version: String(j.version), zeitalter: x.zeitalter, stufe: String(x.kampf.stufe), level: String(x.level), verdient: String(x.gesamtVerdient) };
  };
  const von = (k) => s.zeilen.filter((z) => z.k === k).sort((a, b) => b.nr - a.nr);
  const tun = {
    online_speichern(b) {
      if (b.p_stand.length > MAX_BYTES) return { fehler: "zu_gross" };
      const z = von(b.p_schluessel)[0], zeit = new Date(Date.UTC(2027, 0, uhr.tag)).toISOString();
      if (!z) {
        if (b.p_basis > 0) return { fehler: "weg" };
        s.zeilen.push({ k: b.p_schluessel, nr: 1, geraet: b.p_geraet, stand: b.p_stand, gespeichert: zeit });
      } else if (z.nr !== b.p_basis && z.geraet !== b.p_geraet) return { konflikt: info(z) };
      else if (z.geraet === b.p_geraet && !b.p_neu && z.gespeichert === zeit) Object.assign(z, { nr: z.nr + 1, stand: b.p_stand });
      else {
        s.zeilen.push({ k: b.p_schluessel, nr: z.nr + 1, geraet: b.p_geraet, stand: b.p_stand, gespeichert: zeit });
        const weg = von(b.p_schluessel).slice(5);
        s.zeilen = s.zeilen.filter((x) => !weg.includes(x));
      }
      return info(von(b.p_schluessel)[0]);
    },
    online_laden(b) {
      const z = von(b.p_schluessel).find((x) => b.p_nr == null || x.nr === b.p_nr);
      return z ? { stand: z.stand, info: info(z), versionen: von(b.p_schluessel).map(info) } : { fehler: "unbekannt" };
    },
    online_loeschen(b) {
      s.zeilen = s.zeilen.filter((z) => z.k !== b.p_schluessel);
      return { geloescht: true };
    },
  };
  s.holen = async (url, o) => {
    if (!s.netz) throw new TypeError("Load failed");
    const body = JSON.parse(o.body), name = url.split("/").pop();
    s.rufe.push({ url, name, body, kopf: o.headers, roh: o.body });
    if (s.antwort) return s.antwort;
    const r = JSON.parse(JSON.stringify(tun[name](body)));
    if (s.verlieren) throw new TypeError("Load failed");
    return { ok: true, status: 200, json: async () => r };
  };
  return s;
}
const speicher = () => {
  const m = new Map();
  return { m, voll: false, getItem: (k) => m.get(k) ?? null, setItem(k, v) { if (this.voll) throw new Error("voll"); m.set(k, v); }, removeItem: (k) => m.delete(k) };
};
const spiel = (level = 1, za = "steinzeit") => {
  const s = neuerStand("steinzeit");
  Object.assign(s.seiten.gut, { level, zeitalter: za });
  s.seiten.gut.kampf.stufe = 5;
  s.gemeinsam.figur = { ...s.gemeinsam.figur, name: "Geheimname", geschlecht: "d", titel: "gegner" };
  return s;
};
function geraet(srv, level, extra = {}) {
  const g = { stand: spiel(level), platz: speicher(), zu: false, lokal: [], platzDa: true };
  g.d = onlineDienst({
    zugang: { url: "https://x", key: "sb_publishable_test" }, frei: true, platz: g.platz, holen: srv.holen, krypto,
    stand: () => g.stand, zu: () => g.zu,
    uebernehmen: (s) => { if (!g.platzDa) return false; g.lokal.push(g.stand); g.stand = s; return true; },
    ...extra,
  });
  return g;
}

// ---------- Aus, solange nicht freigegeben; ohne Ja kein Ruf ----------
{
  const srv = server(), g = geraet(srv, 3, { frei: false });
  assert.equal(g.d.aktiv, false);
  assert.equal(await g.d.einschalten(), "aus");
  const h = geraet(srv, 3);
  assert.equal(await h.d.sichern(), "aus");
  assert.equal(srv.rufe.length, 0);
  assert.equal(geraet(srv, 3, { frei: undefined }).d.aktiv, FREI);
}

// ---------- Einschalten: Code und Name gehen nie raus ----------
{
  const srv = server(), g = geraet(srv, 3);
  assert.equal(await g.d.einschalten(), "ok");
  const { code } = g.d.daten(), ruf = srv.rufe[0];
  assert.ok(!ruf.roh.includes(code) && !ruf.roh.includes(codeZeigen(code)));
  assert.match(ruf.body.p_schluessel, /^[0-9a-f]{64}$/);
  assert.match(ruf.body.p_geraet, /^[0-9a-f]{16}$/);
  assert.doesNotMatch(ruf.roh, /Geheimname|\\"titel\\":\\"gegner|geschlecht\\":\\"d/);
  assert.equal(g.stand.gemeinsam.figur.name, "Geheimname"); // der laufende Stand bleibt unberührt
  assert.equal(ruf.kopf.apikey, "sb_publishable_test");
  assert.equal(await g.d.einschalten(), "aus"); // kein zweiter Code
}

// ---------- Kein Platz auf dem Gerät: nichts geht raus ----------
{
  const srv = server(), g = geraet(srv, 3);
  g.platz.voll = true;
  await assert.rejects(g.d.einschalten());
  assert.equal(srv.rufe.length, 0);
}

// ---------- Kein Netz: Code bleibt, später klappt es. Verlorene Antwort: keine falsche Rückfrage ----------
{
  const srv = server(), g = geraet(srv, 3);
  srv.netz = false;
  await assert.rejects(g.d.einschalten());
  assert.ok(g.d.daten().code);
  srv.netz = true;
  srv.verlieren = true;
  await assert.rejects(g.d.sichern());
  srv.verlieren = false;
  assert.equal(await g.d.sichern(), "ok");
  srv.antwort = { ok: false, status: 500, json: async () => ({}) };
  await assert.rejects(g.d.sichern());
  srv.antwort = { ok: true, status: 200, json: async () => null };
  await assert.rejects(g.d.sichern());
  srv.antwort = null;
  assert.equal(await g.d.sichern(), "ok");
}

// ---------- Test-Stände nie ----------
{
  const srv = server(), g = geraet(srv, 3);
  await g.d.einschalten();
  const n = srv.rufe.length;
  g.zu = true;
  assert.equal(await g.d.sichern(), "aus");
  assert.equal(await g.d.sichern(true), "aus");
  await assert.rejects(g.d.holen());
  assert.equal(srv.rufe.length, n);
}

// ---------- Zwei Geräte: nie still überschreiben ----------
{
  uhr.tag = 1;
  const srv = server(), a = geraet(srv, 10), b = geraet(srv, 2);
  await a.d.einschalten();
  const code = codeZeigen(a.d.daten().code);
  await assert.rejects(b.d.holen(falsch), /20 Zeichen/);
  await assert.rejects(b.d.holen(codeNeu(krypto)), /keinen Online-Stand/);

  const g = await b.d.holen(code);
  assert.equal(b.stand.seiten.gut.level, 2); // Ansehen ersetzt nichts
  assert.equal(b.d.daten().code, undefined);
  b.platzDa = false; // lokale Sicherung geht nicht: nichts ersetzen, nichts merken
  assert.equal(b.d.annehmen(g), false);
  assert.equal(b.d.daten().code, undefined);
  b.platzDa = true;
  assert.equal(b.d.annehmen(g), true);
  assert.equal(b.stand.seiten.gut.level, 10);
  assert.equal(b.lokal[0].seiten.gut.level, 2);
  assert.equal(b.stand.gemeinsam.figur.name, "Geheimname"); // Name kommt vom Gerät

  b.stand.seiten.gut.level = 12;
  assert.equal(await b.d.sichern(), "ok");
  a.stand.seiten.gut.level = 11;
  assert.equal(await a.d.sichern(), "frage");
  assert.equal(srv.zeilen.length, 2);
  assert.equal(a.d.daten().frage.level, "12");
  const n = srv.rufe.length;
  assert.equal(await a.d.sichern(), "frage"); // bis zur Antwort kein weiterer Versuch
  assert.equal(srv.rufe.length, n);
  b.stand.seiten.gut.level = 13;
  await b.d.sichern();
  assert.equal(await a.d.sichern(true), "frage"); // online wieder neuer als gezeigt: noch einmal fragen
  assert.equal(a.d.daten().frage.level, "13");
  assert.equal(await a.d.sichern(true), "ok");
  assert.ok(srv.zeilen.some((z) => JSON.parse(z.stand).seiten.gut.level === 13)); // der andere bleibt als ältere Fassung
  const alt = await b.d.holen(code, a.d.daten().nr - 1);
  assert.equal(alt.stand.seiten.gut.level, 13);
}

// ---------- Neu angefangen auf demselben Gerät: erst fragen ----------
{
  const srv = server(), g = geraet(srv, 40);
  await g.d.einschalten();
  g.stand = spiel(1);
  assert.equal(await g.d.sichern(), "frage");
  assert.equal(JSON.parse(srv.zeilen[0].stand).seiten.gut.level, 40);
  assert.equal(await g.d.sichern(true), "ok");
  assert.equal(srv.zeilen.length, 2);
  assert.equal(await g.d.sichern(), "ok");
}

// ---------- Älterer Stand mit gleichem Spieler-Level geladen (Spiel-Tester 27.12.): erst fragen ----------
for (const [was, tun] of Object.entries({
  geld: (s) => (s.seiten.gut.gesamtVerdient = 899), zeitalter: (s) => (s.gemeinsam.forschung.za = 1), reise: (s) => (s.gemeinsam.perma.neustarts = 0),
})) {
  const srv = server(), g = geraet(srv, 42), gut = g.stand;
  gut.seiten.gut.gesamtVerdient = 900;
  gut.gemeinsam.forschung = { ...gut.gemeinsam.forschung, za: 3 };
  gut.gemeinsam.perma = { ...gut.gemeinsam.perma, neustarts: 1 };
  await g.d.einschalten();
  g.stand = structuredClone(gut);
  tun(g.stand);
  assert.equal(await g.d.sichern(), "frage", was);
  assert.deepEqual(JSON.parse(srv.zeilen[0].stand).seiten.gut.gesamtVerdient, 900);
  assert.equal(srv.zeilen[0].nr, 1); // nichts gesendet
  assert.equal(await g.d.sichern(true), "ok");
  assert.equal(srv.zeilen.length, 2); // der weitere Stand bleibt als ältere Fassung
  g.stand.seiten.gut.zeitalter = "rom"; // Zeitalter wechseln und Zeitreise fragen nicht
  assert.equal(await g.d.sichern(), "ok");
}
{ // Anderer Stand geladen, der überall weiter ist: keine Frage, aber der alte bleibt online. Auch wenn gerade eine Sicherung läuft.
  const srv = server(), g = geraet(srv, 5);
  g.d.ersetzt(); // ausgeschaltet: merkt nichts
  assert.equal(g.platz.m.size, 0);
  await g.d.einschalten();
  g.platz.voll = true;
  assert.doesNotThrow(g.d.ersetzt);
  g.platz.voll = false;
  const laeuft = g.d.sichern();
  g.stand = spiel(50);
  g.d.ersetzt();
  await laeuft;
  assert.equal(await g.d.sichern(), "ok");
  assert.deepEqual(srv.zeilen.map((z) => JSON.parse(z.stand).seiten.gut.level), [5, 50]);
  await g.d.sichern();
  assert.equal(srv.zeilen.length, 2);
}

// ---------- Ein Platz je Tag, höchstens 5 Stände ----------
{
  const srv = server(), g = geraet(srv, 5);
  await g.d.einschalten();
  for (let i = 0; i < 6; i++) await g.d.sichern();
  assert.equal(srv.zeilen.length, 1);
  for (uhr.tag = 2; uhr.tag < 9; uhr.tag++) await g.d.sichern();
  assert.equal(srv.zeilen.length, 5);
  uhr.tag = 1;
}

// ---------- Beim Sichern gilt dieselbe Prüfung wie beim Laden ----------
{
  const srv = server(), g = geraet(srv, 5);
  await g.d.einschalten();
  const n = srv.rufe.length;
  for (const [text, art] of [["a<b", "ungueltig"], ["x".repeat(201), "ungueltig"], [Array(400).fill("ü".repeat(90)), "zu_gross"]]) {
    g.stand.gemeinsam.fremd = text;
    await assert.rejects(g.d.sichern(), (e) => e.art === art);
  }
  assert.equal(srv.rufe.length, n); // nichts gesendet, der gute Stand online bleibt
  delete g.stand.gemeinsam.fremd;
  assert.equal(await g.d.sichern(), "ok");
  // Ohne Figur im Stand: laden geht, statt „Keine Verbindung“
  const ohne = JSON.parse(srv.zeilen[0].stand);
  delete ohne.gemeinsam.figur;
  assert.equal(geladenPruefen(JSON.stringify(ohne), { gemeinsam: { figur: { name: "Max" } } }).stand.gemeinsam.figur.name, "Max");
}

// ---------- Neuere Version ----------
{
  const srv = server(), a = geraet(srv, 5), b = geraet(srv, 5);
  await a.d.einschalten();
  const g = await b.d.holen(a.d.daten().code);
  b.d.annehmen(g);
  await a.d.sichern();
  srv.zeilen[0].stand = srv.zeilen[0].stand.replace(`"version":${VERSION}`, `"version":${VERSION + 1}`);
  assert.equal(await b.d.sichern(), "frage");
  assert.equal(await b.d.sichern(true), "frage"); // altes Spiel überschreibt keinen neueren Stand
  await assert.rejects(b.d.holen(), /neueren Version/);
}

// ---------- Löschen, auch von einem anderen Gerät ----------
{
  const srv = server(), a = geraet(srv, 5), b = geraet(srv, 5);
  await a.d.einschalten();
  const { code } = a.d.daten();
  b.d.annehmen(await b.d.holen(code));
  srv.netz = false;
  await assert.rejects(a.d.loeschen());
  assert.equal(a.d.daten().code, code); // ohne Netz nicht so tun, als wäre gelöscht
  srv.netz = true;
  const laeuft = a.d.sichern(); // laufende Sicherung kommt nicht nach dem Löschen an
  await a.d.loeschen();
  await laeuft;
  assert.equal(srv.zeilen.length, 0);
  assert.equal(a.platz.m.size, 0);
  await assert.rejects(b.d.sichern(), (e) => e.art === "weg");
  assert.equal(srv.zeilen.length, 0);
  assert.equal(b.d.daten().code, undefined);
  assert.equal(b.stand.seiten.gut.level, 5);
}

// ---------- Geladenes ist fremder Text ----------
{
  const gut = JSON.parse(fuerOnline(spiel(7)));
  const mit = (tun) => { const s = structuredClone(gut); tun(s); return JSON.stringify(s); };
  assert.equal(geladenPruefen(JSON.stringify(gut)).stand.seiten.gut.level, 7);
  const boese = {
    leer: "", kaputt: "{", liste: "[]", nichts: "null", zahl: 5, gross: JSON.stringify("x".repeat(MAX_BYTES)), tief: "[".repeat(90000) + "]".repeat(90000),
    html: mit((s) => (s.gemeinsam.figur.farbe = "<img src=x onerror=alert(1)>")),
    htmlKey: mit((s) => (s.seiten.gut.upgrades["<b>"] = 1)),
    lang: mit((s) => (s.gemeinsam.notiz = "x".repeat(201))),
    proto: JSON.stringify(gut).replace('"gemeinsam":{', '"gemeinsam":{"__proto__":{"a":1},'),
    unendlich: JSON.stringify(gut).replace('"level":7', '"level":1e999'),
    neuer: mit((s) => (s.version = VERSION + 1)), alt: mit((s) => (s.version = 20)), fremd: mit((s) => (s.spiel = "x")), ohne: mit((s) => delete s.seiten),
  };
  for (const [name, text] of Object.entries(boese)) assert.ok(geladenPruefen(text).fehler, name);
  assert.equal({}.a, undefined);
}

// ---------- Seite: echte Klicks auf nachgestellten Elementen ----------
{
  class E {
    constructor(tag, klasse, text) { Object.assign(this, { tag, className: klasse || "", textContent: text || "", kinder: [], dataset: {}, hoerer: {}, style: {} }); }
    get childNodes() { return this.kinder; }
    animate() {}
    append(...k) { this.kinder.push(...k); }
    replaceChildren(...k) { this.kinder = k; }
    setAttribute() {}
    addEventListener(n, f) { this.hoerer[n] = f; }
    alle() { return this.kinder.flatMap((k) => (typeof k === "string" ? [{ textContent: k }] : [k, ...k.alle()])); }
    text() { return this.alle().map((k) => k.textContent).join("\n"); }
  }
  E.prototype.classList = { add() {} };
  globalThis.document = { createElement: (t) => new E(t), body: new E("body") }; // Halte-Knopf (js/bedienung.js): hier ohne Halten, also mit zweitem Klick
  const srv = server(), a = geraet(srv, 20), b = geraet(srv, 3), gemeldet = [];
  a.stand.seiten.gut.gesamtVerdient = 700;
  const seite = (g) => {
    const box = new E("div");
    const s = onlineSeite({ box, dienst: g.d, el: (...x) => new E(...x), stand: () => g.stand, zu: () => g.zu, nummer: (id) => (id === "steinzeit" ? 1 : 0), melden: (t) => gemeldet.push(t), zahl: String });
    s.zeigen();
    const tippen = async (t) => {
      const k = box.alle().find((x) => x.tag === "button" && x.textContent.startsWith(t));
      assert.ok(k, t + " fehlt in: " + box.text());
      k.hoerer.click();
      do await new Promise((ok) => setTimeout(ok, 5));
      while (/Einen Moment|Speichert/.test(box.text()));
    };
    return { ...s, box, tippen };
  };
  const pa = seite(a), pb = seite(b);
  assert.match(pa.box.text(), /Datenschutz/);
  await pa.tippen("Einschalten"); // ohne Haken
  assert.equal(srv.rufe.length, 0);
  pa.box.alle().find((x) => x.type === "checkbox").checked = true;
  await pa.tippen("Einschalten");
  assert.match(pa.box.text(), /Zuletzt online: Zeitalter 1 · Level 5 · Spieler-Level 20 · 700 verdient/);
  assert.match(pa.box.text(), /geheim/);
  assert.ok(!pa.box.text().includes(codeZeigen(a.d.daten().code))); // erst auf Tippen sichtbar
  await pa.tippen("Code anzeigen");
  assert.ok(pa.box.text().includes(codeZeigen(a.d.daten().code)));

  pb.box.alle().find((x) => x.tag === "input" && x.type === "text").value = codeZeigen(a.d.daten().code);
  await pb.tippen("Mit Code laden");
  assert.match(pb.box.text(), /Dieses Gerät: Zeitalter 1 · Level 5 · Spieler-Level 3 · 0 verdient · \d.*\nOnline: Zeitalter 1 · Level 5 · Spieler-Level 20 · 700 verdient/);
  assert.equal(b.stand.seiten.gut.level, 3);
  await pb.tippen("Online-Stand laden");
  assert.equal(b.stand.seiten.gut.level, 3); // ein kurzer Tipp ersetzt nichts
  await pb.tippen("Online-Stand laden");
  assert.equal(b.stand.seiten.gut.level, 20);
  await pb.vonSelbst();
  await pa.vonSelbst();
  assert.equal(gemeldet.length, 1);
  pa.zeigen();
  await pa.tippen("Dieses Gerät behalten");
  assert.match(pa.box.text(), /Online gesichert/);
  srv.netz = false;
  await pa.tippen("Jetzt online sichern");
  assert.match(pa.box.text(), /Keine Verbindung/);
  srv.netz = true;
  await pa.tippen("Online-Stand löschen");
  assert.ok(srv.zeilen.length > 0); // ein kurzer Tipp löscht nichts
  await pa.tippen("Online-Stand löschen");
  assert.equal(srv.zeilen.length, 0);
  assert.match(pa.box.text(), /gelöscht/);
  a.zu = true;
  pa.zeigen();
  assert.match(pa.box.text(), /Test-Spielständen/);
}

// ---------- Eingehängt: nach dem Test-Schutz der Rangliste, und nie mit geheimem Schlüssel ----------
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
assert.match(main, /onlineStarten\(\);/);
assert.match(main, /function importUebernehmen[\s\S]{0,400}onlineErsetzt\(\);\n  stand = ergebnis\.stand;/);
assert.match(main, /onlineErsetzt\(\);\n +stand = alt;/); // „Sicherung holen“
assert.doesNotMatch(readFileSync(new URL("../js/onlinestand.js", import.meta.url), "utf8"), /innerHTML|sb_secret|service_role/);
console.log("onlinestand ok");

// Mech-Name: bleibt im Stand und geht mit in die Online-Sicherung, ohne spitze Klammern.
{
  const { neuerStand, pruefen } = await import("../js/speicher.js");
  const { fuerOnline } = await import("../js/onlinestand.js");
  const s = neuerStand("z01");
  s.gemeinsam.figur = { name: "Nova", mechName: "<Rosti>" };
  pruefen(s);
  assert.equal(s.gemeinsam.figur.mechName, "Rosti");
  assert.equal(JSON.parse(fuerOnline(s)).gemeinsam.figur.mechName, "Rosti");
}
