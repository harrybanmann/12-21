// Mech aus dem Artefakt (Harry 22.12.2026, FRAGE-103 B): 12 Bauteile je Level 1–12; sind alle auf 12, folgt die nächste Evo.
// Der Bonus bleibt bei der nächsten Evo erhalten (Level 12 = Level 1 der nächsten). Bleibt bei Zeitreisen („gemeinsam“).

// [Name, Wirkung, Prozent je Level]
export const BAUTEILE = [
  ["Reaktor-Kern", "Schaden", 3], ["Zielcomputer", "Krit-Chance", 0.3], ["Stahl-Rahmen", "Leben", 4], ["Stoßdämpfer", "Rüstung", 0.3],
  ["Munitions-Lader", "Feuerrate", 0.3], ["Feuerleit-Chip", "Genauigkeit", 0.5], ["Antriebs-Motor", "Reparatur", 0.02], ["Getriebe", "Raketen-Takt", 0.5],
  ["Energie-Magazin", "Skill-Dauer", 0.4], ["Kühl-System", "Bauzeit", -0.3], ["Servomotor", "Krit-Schaden", 1], ["Deflektor-Feld", "Ablenkung", 0.25],
];
// Je Evo eine Munition; „werte“ (Level 1) liest kampf.js über munition(). Zahlen sind Vorschläge des Bau-Chats.
const p = (x) => String(Math.round(x * 1000) / 10).replace(".", ",") + "\u00a0%";
export const MUNITION = [
  { name: "Wucht", text: (w) => "Stößt Gegner " + p(w.stoss) + " zurück", werte: { stoss: 0.02 } },
  { name: "Präzision", text: (w) => "+" + p(w.krit) + " Krit-Chance", werte: { krit: 0.1 } },
  { name: "Brand", text: (w) => p(w.brand) + ": Gegner brennt", werte: { brand: 0.2 } },
  { name: "Durchschlag", text: (w) => "Trifft 2 Gegner, 2. mit " + p(w.anteil), werte: { weitere: 1, anteil: 1 } },
  { name: "Panzerbruch", text: (w) => "+" + p(w.riesen) + " auf Anführer, Boss", werte: { riesen: 0.5 } },
  { name: "Splitter", text: (w) => p(w.anteil) + " auf Gegner daneben", werte: { weitere: 1, anteil: 0.35 } },
  { name: "Kettenblitz", text: (w) => "Springt weiter mit " + p(w.anteil), werte: { weitere: 1, anteil: 0.5 } },
  { name: "Plasma", text: (w) => "+" + p(w.ziel) + " auf das Ziel", werte: { ziel: 0.25 } },
  { name: "Frost", text: (w) => "Gegner " + p(w.frost) + " langsamer", werte: { frost: 0.5 } },
  { name: "Bohrer", text: (w) => "Trifft 4 Gegner, weitere " + p(w.anteil), werte: { weitere: 3, anteil: 1 } },
  { name: "Doppelschlag", text: (w) => p(w.doppelt) + ": doppelt", werte: { doppelt: 0.25 } },
  { name: "Hinrichtung", text: (w) => "Tötet unter " + p(w.hinrichten) + " Leben", werte: { hinrichten: 0.2 } },
];
// Level 1 bis 12 je Munition (Harry 23.12.2026): +5 % Wirkung je Level. Dazu +0,5 % Schaden je Level, der auch nach der nächsten Evo bleibt.
const MUNI_WIRKUNG = 0.05, MUNI_SCHADEN = 0.005;

// Ältere Munition wirkt mit diesem Anteil weiter (FRAGE-161)
const MUNI_ALT = 0.3;
// Mischt Wirkungen [werte, anteil] zu einem Satz für kampf.js. nachbar = Anteil für den 1., 2. und 3. weiteren Gegner, höchstens 1.
export function muniMischen(liste) {
  const r = { nachbar: [0, 0, 0] };
  for (const [w, f] of liste)
    for (const k in w) {
      if (k === "weitere") for (let j = 0; j < w.weitere; j++) r.nachbar[j] = Math.min(1, r.nachbar[j] + w.anteil * f);
      else if (k !== "anteil") r[k] = (r[k] || 0) + w[k] * f;
    }
  return r;
}

const GRUND = 700, WUCHS = 1.6; // Balancing 25.12.: letzter Boss frühestens Tag 90
const WUCHS_DROHNE = 1.395; // Sammel-Drohne bleibt, sonst hängt sie jahrelang

export const neuerMech = () => ({ evo: 1, lv: Array(12).fill(1), muni: Array(12).fill(1), muniAlt: 1 });
// muniAlt = Munition, die ein Stand vor V150 schon hatte: alle bis zu seiner Evo
export function mechPruefen(roh) {
  const m = roh && typeof roh === "object" ? roh : {};
  const ganz = (x) => Math.min(12, Math.max(1, Math.floor(Number(x)) || 1));
  const zwoelf = (l) => Array.from({ length: 12 }, (_, i) => ganz(Array.isArray(l) ? l[i] : 1));
  const mech = { evo: ganz(m.evo), lv: zwoelf(m.lv), muni: zwoelf(m.muni), muniAlt: ganz("muniAlt" in m ? m.muniAlt : m.evo) };
  return mech.evo < 12 && mech.lv.every((l) => l >= 12) ? { ...mech, evo: mech.evo + 1, lv: Array(12).fill(1) } : mech;
}

export function bauteilSystem(api) {
  const m = () => api.stand();
  // Jede Evo braucht je Bauteil einen eigenen Bauplan (FRAGE-153). Ohne ihn bleibt die alte Wirkung, in Evo 1 gibt es noch keine.
  const nummer = (i, evo = m().evo) => (evo - 1) * 12 + i;
  const hatPlan = (i, evo) => api.plaene() > nummer(i, evo);
  const wert = (i, l = m().lv[i]) => (m().evo === 1 && !hatPlan(i) ? 0 : BAUTEILE[i][2] * ((m().evo - 1) * 11 + l));
  // Kosten wachsen je Evo schneller (×26,9) als das Geld je Zeitalter (×9,31, js/geld.js): Jedes Zeitalter dauert länger. Keine feste Sperre (FRAGE-103 B).
  const basisKosten = (l, evo = m().evo, wuchs = WUCHS_DROHNE) => (evo === 11 ? 2 : 1) * GRUND * Math.pow(wuchs, (((evo - 1) * 12 + l - 1) * 10) / 12) * (1 - Math.min(0.6, api.rabatt()));
  // Balancing 24.12. (Langzeit): Mech und Munition kosten in Evo 12 das 30-Fache, die Drohne nicht.
  const kosten = (l, evo = m().evo) => (evo === 12 ? 30 : 1) * basisKosten(l, evo, WUCHS);
  // Einzelschritte [Bauteil, Level], billigster zuerst. teil null = alle Bauteile.
  const plan = (teil, menge) => {
    const s = [];
    m().lv.forEach((l, i) => {
      if ((teil !== null && teil !== i) || !hatPlan(i)) return;
      for (let k = l; k < Math.min(12, l + menge); k++) s.push([i, k]);
    });
    return s.sort((a, b) => a[1] - b[1]);
  };
  // Alle 12 auf Level 12: nächste Evo. Gibt die neue Evo oder 0 zurück.
  const evoPruefen = () => {
    if (m().evo >= 12 || m().lv.some((l) => l < 12)) return 0;
    m().lv.fill(1);
    return (m().evo += 1);
  };
  // So viele Munitionen wirken: Evo erreicht und Bauplan gefunden
  const muniOffen = () => Math.min(m().evo, Math.max(m().muniAlt || 1, api.muniPlaene()));
  // Munition i (0–11) auf Level l: { name, werte, text }
  const muniWerte = (i, l) => Object.fromEntries(Object.entries(MUNITION[i].werte).map(([k, v]) => [k, k === "weitere" ? v : v * (1 + MUNI_WIRKUNG * (l - 1))]));
  const munition = (i = muniOffen() - 1, l = m().muni[i]) => ({ name: MUNITION[i].name, werte: muniWerte(i, l), text: MUNITION[i].text(muniWerte(i, l)) });
  // Preise [Level] der nächsten Stufen, so teuer wie ein Bauteil der Evo dieser Munition
  const muniPlan = (i, menge) => (i < muniOffen() ? Array.from({ length: Math.min(12 - m().muni[i], menge) }, (_, k) => m().muni[i] + k) : []);
  return {
    evo: () => m().evo,
    fertig: () => m().evo >= 12 && m().lv.every((l) => l >= 12),
    nummer,
    hatPlan,
    level: (i) => m().lv[i],
    summe: () => m().lv.reduce((a, b) => a + b, 0),
    wert, // in Prozent
    anteil: (i) => wert(i) / 100,
    evoFaktor: () => 1 + 0.15 * (m().evo - 1),
    munition,
    muniOffen,
    // Alles zusammen: die neueste voll, jede ältere schwächer
    muniWirkung: () => muniMischen(Array.from({ length: muniOffen() }, (_, i) => [muniWerte(i, m().muni[i]), i === muniOffen() - 1 ? 1 : MUNI_ALT])),
    muniLevel: (i) => m().muni[i],
    muniPreis: (i, menge) => muniPlan(i, menge).reduce((s, l) => s + kosten(l, i + 1), 0),
    muniSchaden: () => MUNI_SCHADEN * m().muni.reduce((s, l) => s + l - 1, 0),
    // Baut, solange das Geld reicht. Gibt die Zahl der gebauten Level zurück.
    muniBauen(i, menge) {
      if (api.belegt?.("muni")) return 0;
      let gebaut = 0;
      for (const l of muniPlan(i, api.starten ? 1 : menge)) {
        if (!api.bezahlen(kosten(l, i + 1))) break;
        api.starten ? api.starten("muni", i, l - 1) : (m().muni[i] = l + 1);
        gebaut++;
      }
      return gebaut;
    },
    kosten,
    basisKosten,
    plan,
    preis: (p) => p.reduce((s, x) => s + kosten(x[1]), 0),
    baubar: () => m().lv.filter((l, i) => l < 12 && hatPlan(i) && api.guthaben() >= kosten(l)).length,
    // Baut, solange das Geld reicht. Gibt { gebaut, evo } zurück; evo = neue Evo oder 0. Mit Wartezeit (api.starten) startet genau eine Stufe.
    bauen(teil, menge) {
      if (api.belegt?.("teil")) return { gebaut: 0, evo: 0 };
      let gebaut = 0;
      for (const [i, l] of api.starten ? plan(teil, 1).slice(0, 1) : plan(teil, menge)) {
        if (!api.bezahlen(kosten(l))) break;
        api.starten ? api.starten("teil", i, l - 1) : (m().lv[i] = l + 1);
        gebaut++;
      }
      return { gebaut, evo: gebaut ? evoPruefen() : 0 };
    },
  };
}
