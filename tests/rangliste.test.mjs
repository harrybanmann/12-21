import assert from "node:assert/strict";
import { ZUGANG, ranglisteDienst, nameFehler, nameSauber, avatarZahl, avatarBild } from "../js/rangliste.js";
import { neuerStand, alsText, ausText } from "../js/speicher.js";

// Nie einen geheimen Schlüssel ausliefern.
assert.ok(!/^sb_secret_/.test(ZUGANG.key));
if (ZUGANG.key.startsWith("eyJ")) assert.equal(JSON.parse(Buffer.from(ZUGANG.key.split(".")[1], "base64url")).role, "anon");

assert.equal(nameSauber("  Max   M "), "Max M");
assert.equal(nameFehler("Jäger_7"), "");
for (const n of ["PimmelPeter", "Pimmel Peter", "Sackratte", "S4ck.R4tte", "p i m m e l", "P1mmel", "Piiimmmel", "Pim-Mel", "fu ck", "Fuuuck", "Sch1ampe", "Arsch", "Nazi88", "N4zi_Peter", "xHurex", "Scheiße", "B1tch", "Ass hole"]) assert.equal(nameFehler(n), "Dieser Name geht nicht.", n);
for (const n of ["Lena Zimmer", "Nazif", "Ignazio", "Barsch", "Marschall", "Hancock", "Peacock", "Dickmann", "DickerBär", "Analyst", "Janus", "Sussex", "Grape", "Moses", "Schurek", "Pik Ass", "Eva Gina", "Nova", "Rostbert", "Harald", "Kassandra", "Peter Pan", "Max 2000"]) assert.equal(nameFehler(n), "", n);
for (const n of ["ab", "x".repeat(17), "<img src=x>", "H1tler", "f.u.c.k", "Admin"]) assert.ok(nameFehler(n), n);
assert.deepEqual([avatarZahl("x"), avatarZahl(99), avatarZahl(3.7), avatarZahl(101), avatarZahl(244), avatarZahl(245)], [1, 12, 3, 101, 244, 12]);
assert.deepEqual([avatarBild(3), avatarBild(101), avatarBild(244)], ["bilder/album/mech-3.webp", "bilder/avatare/001.webp", "bilder/avatare/144.webp"]);

const speicher = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};
const rufe = [];
let tokenFehler = null;
const holen = async (url, o) => {
  rufe.push({ url, body: JSON.parse(o.body), kopf: o.headers });
  if (url.includes("refresh_token") && tokenFehler) {
    if (tokenFehler === "netz") throw new Error("netz");
    return { ok: false, status: 400, text: async () => JSON.stringify({ error_code: tokenFehler }) };
  }
  const daten = url.includes("/auth/") ? { access_token: "a", refresh_token: "r", expires_in: 3600, user: { id: "u" + rufe.length } } : url.endsWith("/rpc/rangliste") ? { top: [], platz: 1, anzahl: 1 } : "";
  return { ok: true, status: 200, text: async () => (daten === "" ? "" : JSON.stringify(daten)) };
};
const zugang = { url: "https://x", key: "sb_publishable_test" };
let ich = { power: 50, probe: false };
const neu = (extra) => ranglisteDienst({ zugang, platz: speicher(), holen, spieler: () => ich, ...extra });

// Ohne Zugangsdaten oder ohne Zustimmung: keine einzige Anfrage.
const aus = neu({ zugang: { url: "", key: "" } });
assert.equal(aus.aktiv, false);
await aus.beitreten("Spieler", 1);
await neu().senden();
assert.equal(await neu().liste(), null);
await neu().loeschen();
assert.equal(rufe.length, 0);

// Test-Stand: kein Beitritt, keine Anfrage.
ich = { power: 50, probe: true };
assert.equal(await neu().beitreten("Spieler", 1), false);
assert.equal(rufe.length, 0);

// Beitritt sendet genau Name, Power, Avatar, Kennung; gleichzeitige Aufrufe melden nur einmal an.
ich = { power: 50, probe: false };
const platz = speicher();
const d = neu({ platz });
await d.beitreten(" Spieler  Eins ", 3);
assert.deepEqual(rufe.at(-1).body, { id: "u1", name: "Spieler Eins", power: 50, avatar: 3, titel: null });
await Promise.all([d.senden(), d.liste()]);
// iPhones vor iOS 16 haben kein AbortSignal.timeout: Senden geht trotzdem
{
  const alt = AbortSignal.timeout;
  AbortSignal.timeout = undefined;
  try {
    assert.equal(await d.senden(), true);
  } finally {
    AbortSignal.timeout = alt;
  }
}
assert.equal(rufe.filter((r) => r.url.includes("signup")).length, 1);
ich = { power: 9, probe: true };
const vorher = rufe.length;
assert.equal(await d.senden(), false);
assert.equal(rufe.length, vorher);
ich = { power: Infinity, probe: false };
assert.equal(await d.senden(), false);

// Die Kennung aus dem Spielstand geht mit, ohne sie wird das Feld weggelassen (oben).
ich = { power: 55, probe: false, spiel: "ab".repeat(16) };
await d.senden();
assert.equal(rufe.at(-1).body.spiel, "ab".repeat(16));

// Abgelaufene Anmeldung: Netzfehler legt keinen zweiten Spieler an, unbekanntes Token schon.
ich = { power: 60, probe: false };
const alt = () => platz.setItem("the-game-rangliste", JSON.stringify({ ...d.daten(), bis: 0 }));
alt();
tokenFehler = "netz";
await assert.rejects(d.senden());
assert.equal(rufe.filter((r) => r.url.includes("signup")).length, 1);
tokenFehler = "refresh_token_not_found";
await d.senden();
assert.equal(rufe.filter((r) => r.url.includes("signup")).length, 2);
tokenFehler = null;
// Der erste Eintrag blieb dabei zurück: Gelöscht wird der neue, „gelöscht“ gemeldet wird aber nie, auch nicht beim zweiten Versuch
const weg = (e) => e.art === "verloren" && /Feedback/.test(e.message);
await assert.rejects(d.loeschen(), weg);
assert.ok(rufe.at(-1).url.endsWith("/rpc/rangliste_loeschen"));
assert.deepEqual(d.daten(), { alt: true });
await assert.rejects(d.loeschen(), weg);

// Normaler Fall: genau das eigene Konto, danach ist nichts mehr da
{
  const platz = speicher(), e = neu({ platz });
  await e.beitreten("Spieler", 1);
  await e.loeschen();
  assert.equal(platz.getItem("the-game-rangliste"), null);

  // Anmeldung beim Löschen verbraucht: kein neues Konto, nichts wird gelöscht, keine falsche Meldung
  await e.beitreten("Spieler", 1);
  const ablaufen = () => platz.setItem("the-game-rangliste", JSON.stringify({ ...e.daten(), bis: 0 }));
  ablaufen();
  tokenFehler = "refresh_token_already_used";
  const n = rufe.length;
  await assert.rejects(e.loeschen(), weg);
  assert.deepEqual(rufe.slice(n).map((r) => /signup|loeschen/.test(r.url)), [false]);

  // Kein Netz: Eintrag bleibt gemerkt, später nochmal
  tokenFehler = null;
  await e.beitreten("Spieler", 1);
  ablaufen();
  tokenFehler = "netz";
  await assert.rejects(e.loeschen(), (x) => x.art !== "verloren");
  assert.equal(e.daten().ja, true);

  // Ein anderes Fenster hat die Anmeldung gerade erneuert: dessen Anmeldung nehmen, kein neuer Spieler
  tokenFehler = "refresh_token_already_used";
  const f = ranglisteDienst({
    zugang, platz, spieler: () => ich,
    holen: async (url, o) => {
      if (url.includes("refresh_token")) platz.setItem("the-game-rangliste", JSON.stringify({ ...e.daten(), access: "b", refresh: "r2", bis: Date.now() + 9e5 }));
      return holen(url, o);
    },
  });
  const anmeldungen = rufe.filter((r) => r.url.includes("signup")).length;
  await f.senden();
  assert.equal(rufe.filter((r) => r.url.includes("signup")).length, anmeldungen);
  assert.equal(rufe.at(-1).kopf.Authorization, "Bearer b");
  tokenFehler = null;
}

// Die Test-Marke überlebt Export und Import.
const mitProbe = neuerStand("steinzeit");
mitProbe.gemeinsam.probe = true;
assert.equal(ausText(alsText(mitProbe)).stand.gemeinsam.probe, true);
// Titel: neue Spieler stimmen beim Mitmachen zu. Wer vorher schon dabei war, sendet ihn erst nach dem Schalter, Ausschalten löscht ihn.
{
  ich = { power: 50, probe: false, titel: "bosse" };
  const neuDabei = neu();
  await neuDabei.beitreten("Spieler", 1);
  assert.equal(rufe.at(-1).body.titel, "bosse");
  const p = speicher();
  p.setItem("the-game-rangliste", JSON.stringify({ ja: true, name: "Alt", avatar: 1 }));
  const schonDabei = neu({ platz: p });
  await schonDabei.senden();
  assert.ok(!("titel" in rufe.at(-1).body));
  await schonDabei.beitreten("Alt", 2); // Name oder Avatar ändern ist keine Zustimmung
  assert.ok(!("titel" in rufe.at(-1).body));
  await schonDabei.titelZeigen(true);
  assert.equal(rufe.at(-1).body.titel, "bosse");
  await schonDabei.titelZeigen(false);
  assert.equal(rufe.at(-1).body.titel, null);
}
console.log("rangliste ok");
