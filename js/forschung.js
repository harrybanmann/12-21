import { reiseExp } from "./perma.js?v=138";

// Tech-Baum aus dem Artefakt (TASK-039, FRAGE-133/134): 12 Zeitalter × 12 Knoten × 12 Stufen, jede Stufe kostet 1 Punkt.
// Der alte Baum (tech.js) bleibt im Spielstand; seine Stufen wirken weiter, neue Forschung gibt es nur hier.
const ANZAHL = 12, MAX = 12, PUNKTE_JE_TAG = 2, PUNKTE_JE_BOSS = 5;
// Marken eines Durchlaufs (FRAGE-148): je Zeitalter die Level 10 bis 100 (je 1 Punkt), danach der Boss (5 Punkte).
const MARKEN = 11;

// wirkt: Wirkungs-Id -> Wert je Stufe. „ohne“ = gesperrt (den Bunker gibt es im Spiel noch nicht).
export const KNOTEN = [
  { name: "Angriff", prozent: 2, text: "Schaden", x: 202, y: 430, vor: [], wirkt: { schaden: 0.02 } },
  { name: "Leben", prozent: 2, text: "Leben", x: 118, y: 338, vor: [0], wirkt: { leben: 0.02 } },
  { name: "Feuerrate", prozent: 1, text: "Feuerrate", x: 287, y: 338, vor: [0], wirkt: { feuerrate: 0.01 } },
  { name: "Geld", prozent: 2, text: "Geld", x: 66, y: 241, vor: [1], wirkt: { beute: 0.02, produktion: 0.02 } },
  { name: "Beute", prozent: 1, text: "Glück bei Beute", x: 66, y: 144, vor: [3], wirkt: { beuteGlueck: 0.01 } },
  { name: "Dungeons", prozent: 1, text: "Chance auf 1 Bauplan mehr", x: 202, y: 144, vor: [6], wirkt: { setSelten: 0.01 } },
  { name: "Krit", prozent: 1, text: "kritische Treffer", x: 202, y: 241, vor: [1, 2], wirkt: { kritFaktor: 0.01 } },
  { name: "Offline", prozent: 2, text: "Offline-Zeit", x: 66, y: 48, vor: [4], wirkt: { offlineFaktor: 0.02 } },
  { name: "Bunker", prozent: 2, text: "Bunker-Schutz", x: 339, y: 144, vor: [10], wirkt: {}, ohne: "Kommt mit dem Bunker" },
  { name: "Zeitreise", prozent: 1, text: "Zeitreise-Punkte", x: 202, y: 48, vor: [5], wirkt: { zeitreise: 0.01 } },
  { name: "Energie", prozent: 2, text: "weniger Stromkosten", x: 339, y: 241, vor: [2], wirkt: { stromSparen: 0.02 } },
  { name: "Mining", prozent: 2, text: "Mining", x: 339, y: 48, vor: [10], wirkt: { rechenleistung: 0.02 } },
];

const ganz = (x, max = Number.MAX_SAFE_INTEGER) => Math.min(max, Math.max(0, Math.floor(Number(x)) || 0));

export const neueForschung = () => ({ punkte: 0, tag: 0, marke: 0, belohnt: 0, za: 1, stufen: Array.from({ length: ANZAHL }, () => Array(ANZAHL).fill(0)) });

// Macht aus einem beliebigen (auch fehlenden oder kaputten) Fach ein gültiges.
export function forschungPruefen(roh) {
  const f = neueForschung();
  if (!roh || typeof roh !== "object") return f;
  f.punkte = ganz(roh.punkte);
  f.tag = ganz(roh.tag);
  f.marke = ganz(roh.marke, ANZAHL * MARKEN);
  f.belohnt = ganz(roh.belohnt, f.marke); // bis hierher hat eine Zeitreise schon gezahlt
  f.za = Math.max(1, ganz(roh.za, ANZAHL));
  f.stufen = f.stufen.map((zeile, z) => zeile.map((_, k) => ganz(((roh.stufen || [])[z] || [])[k], MAX)));
  // Punkte in gesperrten Knoten kommen zurück.
  KNOTEN.forEach((k, i) => k.ohne && f.stufen.forEach((zeile) => ((f.punkte += zeile[i]), (zeile[i] = 0))));
  return f;
}

// Nummer des Kalendertags in Ortszeit, wechselt um 0:00 Uhr.
export const tagNummer = (ms) => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

export function forschungSystem(api) {
  const f = () => api.stand();
  const stufe = (z, k) => f().stufen[z][k];
  // Der Bauplan schaltet frei, Punkte leveln (FRAGE-152). Gezeigt wird auch, was als Nächstes gesucht wird.
  const erreichbar = (z, k) => stufe(z, k) > 0 || !KNOTEN[k].vor.length || KNOTEN[k].vor.some((v) => stufe(z, v) > 0);
  const hatPlan = (z, k) => api.hatPlan(z, k);
  const sichtbar = (z, k) => erreichbar(z, k) || hatPlan(z, k) || KNOTEN[k].vor.some((v) => hatPlan(z, v));
  const kaufbar = (z, k, wunsch) => (z < f().za && !KNOTEN[k].ohne && hatPlan(z, k) && erreichbar(z, k) ? Math.min(wunsch, MAX - stufe(z, k), f().punkte) : 0);
  return {
    stufe,
    sichtbar,
    erreichbar,
    hatPlan,
    kaufbar,
    punkte: () => f().punkte,
    moeglich: () => f().stufen.some((zeile, z) => zeile.some((_, k) => kaufbar(z, k, 1) > 0)),
    offen: (z) => z < f().za,
    summe: (z) => f().stufen[z].reduce((a, b) => a + b, 0),
    wert(id) {
      let summe = 0;
      KNOTEN.forEach((k, i) => {
        if (k.wirkt[id]) for (const zeile of f().stufen) summe += zeile[i] * k.wirkt[id];
      });
      return summe;
    },
    geben: (n) => (f().punkte += n),
    forschen(z, k, wunsch) {
      const n = kaufbar(z, k, wunsch);
      f().stufen[z][k] += n;
      f().punkte -= n;
      return n;
    },
    // Punkte für neu erreichte Marken. Es zählt nur die höchste, deshalb bringt Zurückfallen nichts und Übersprungenes zählt mit.
    fortschritt(zeitalter, level, boss) {
      const bis = (zeitalter - 1) * MARKEN + (boss ? MARKEN : Math.min(MARKEN - 1, Math.floor(level / 10)));
      let neu = 0;
      while (f().marke < bis) neu += ++f().marke % MARKEN ? 1 : PUNKTE_JE_BOSS;
      f().punkte += neu;
      return neu;
    },
    // Was die Zeitreise jetzt bringt: 1 Perma-Punkt je Marke und die EXP dazu, jede Marke zahlt nur einmal.
    reise: () => ({ punkte: f().marke - f().belohnt, exp: reiseExp(f().marke) - reiseExp(f().belohnt), voll: f().marke === ANZAHL * MARKEN }),
    // Erst nach dem Boss von Zeitalter 12 zählen alle Marken neu, sonst wären kurze Reisen die schnellste Punktquelle (FRAGE-149).
    neueReise() {
      if (f().marke === ANZAHL * MARKEN) f().marke = 0;
      f().belohnt = f().marke;
    },
    // Je neuem Kalendertag 2 Punkte; eine zurückgestellte Uhr bringt nichts. Gibt die neuen Punkte zurück.
    schritt(jetzt, zeitalter) {
      f().za = Math.max(f().za, zeitalter); // einmal erreichte Zeitalter bleiben nach der Zeitreise offen
      const heute = tagNummer(jetzt);
      if (heute <= f().tag) return 0;
      const neu = PUNKTE_JE_TAG * (f().tag ? heute - f().tag : 1);
      f().tag = heute;
      f().punkte += neu;
      return neu;
    },
  };
}
