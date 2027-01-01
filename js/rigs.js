// Neues Mining, Familie und Signal (TASK-201 Paket 9, Balancing 24.12.2026, Zahlen sind Vorschläge). Alles kostet ₿.
// Seite „Rig-Shop“ in js/main.js, öffnet nach dem ersten Sieg über Boss 12. Gespeichert in gemeinsam.rigs.
export const PLAETZE = 12, MAX_STUFE = 144, MAX_STROM = 12, MAX_FAMILIE = 12;

export const neueRigs = () => ({ stufen: Array(PLAETZE).fill(0), strom: 1, familie: 0, signal: 0, letzter: 0, splitter: 0, splitterTag: 0 });

// Macht aus einem beliebigen (auch fehlenden oder kaputten) Fach ein gültiges.
export function rigsPruefen(roh) {
  const g = (x, min, max) => Math.min(max, Math.max(min, Math.floor(Number(x)) || 0));
  return {
    stufen: neueRigs().stufen.map((_, i) => g(roh?.stufen?.[i], 0, MAX_STUFE)),
    strom: g(roh?.strom, 1, MAX_STROM),
    familie: g(roh?.familie, 0, MAX_FAMILIE),
    signal: g(roh?.signal, 0, MAX_FAMILIE),
    letzter: g(roh?.letzter, 0, Number.MAX_SAFE_INTEGER),
    splitter: g(roh?.splitter, 0, 1e6),
    splitterTag: g(roh?.splitterTag, 0, 1e9),
  };
}
// ₿ seit dem letzten Aufruf, höchstens 24 Stunden. Familie zählt nur für Offline-Zeit (ab 1 Minute Pause).
export function rigSchritt(s, jetzt, bonus = 0) {
  const sek = Math.min(86400, Math.max(0, (jetzt - (s.letzter || jetzt)) / 1000));
  s.letzter = jetzt;
  return (btcJeTag({ ...s, familie: sek > 60 ? s.familie : 0 }, bonus) * sek) / 86400;
}
// Perma-Splitter: höchstens 1 am Tag, 1 Splitter = 1 Perma-Punkt.
export const splitterPreis = (s) => 100 * 1.02 ** s.splitter;

export const ertragJeTag = (stufe) => (stufe > 0 ? 0.01 * 1.05 ** (stufe - 1) : 0);
const bedarf = (s) => s.stufen.reduce((a, b) => a + b, 0); // Watt = Stufen
export const stromAnteil = (s) => Math.min(1, (s.strom * MAX_STUFE) / Math.max(1, bedarf(s)));
export const btcJeTag = (s, bonus = 0) => s.stufen.reduce((a, n) => a + ertragJeTag(n), 0) * stromAnteil(s) * (1 + 0.03 * s.familie + bonus);
export const boni = (s) => ({ zeitreise: 0.05 * s.familie, krit: 0.01 * s.signal, feuerrate: 0.02 * s.signal });

// Preis der nächsten Stufe in ₿, null = Höchststufe.
export function preis(s, was, i = 0) {
  if (was === "rig") {
    const n = s.stufen[i];
    if (n >= MAX_STUFE) return null;
    if (n > 0) return 0.02 * 1.105 ** n;
    const belegt = s.stufen.filter((x) => x > 0).length;
    return belegt ? 0.02 * (1 + 9 * belegt) : 0; // der erste Platz ist gratis
  }
  if (was === "strom") return s.strom >= MAX_STROM ? null : 0.05 * 3 ** (s.strom - 1);
  const n = s[was];
  if (n >= MAX_FAMILIE) return null;
  return was === "familie" ? 0.01 * 3 ** n : 0.02 * 2.5 ** n;
}

// Kauft eine Stufe und gibt die bezahlten ₿ zurück, null = geht nicht. Mit starten(von) steigt sie erst nach der Wartezeit (js/bauzeit.js).
export function kaufen(s, guthaben, was, i = 0, starten) {
  const p = preis(s, was, i);
  if (p === null || p > guthaben) return null;
  if (starten) starten(was === "rig" ? s.stufen[i] : s[was]);
  else if (was === "rig") s.stufen[i]++;
  else s[was]++;
  return p;
}
