// Mech aus dem Artefakt (Harry 22.12.2026, FRAGE-103 B): 12 Bauteile je Level 1–12; sind alle auf 12, folgt die nächste Evo.
// Der Bonus bleibt bei der nächsten Evo erhalten (Level 12 = Level 1 der nächsten). Bleibt bei Zeitreisen („gemeinsam“).

// [Name, Wirkung, Prozent je Level]
export const BAUTEILE = [
  ["Reaktor-Kern", "Schaden", 3], ["Zielcomputer", "Krit-Chance", 0.3], ["Stahl-Rahmen", "Leben", 4], ["Stoßdämpfer", "Rüstung", 0.3],
  ["Munitions-Lader", "Feuerrate", 0.3], ["Feuerleit-Chip", "Genauigkeit", 0.5], ["Antriebs-Motor", "Reparatur", 0.02], ["Getriebe", "Raketen-Takt", 0.5],
  ["Energie-Magazin", "Skill-Dauer", 0.4], ["Kühl-System", "Abklingzeit", -0.3], ["Servomotor", "Krit-Schaden", 1], ["Deflektor-Feld", "Ablenkung", 0.25],
];
// Je Evo eine Munition; „werte“ liest kampf.js
export const MUNITION = [
  { name: "Wucht", text: "Stößt Gegner zurück", werte: { stoss: 0.02 } },
  { name: "Präzision", text: "+10 % Krit-Chance", werte: { krit: 0.1 } },
  { name: "Brand", text: "20 %: Gegner brennt", werte: { brand: 0.2 } },
  { name: "Durchschlag", text: "Trifft 2 Gegner", werte: { weitere: 1, anteil: 1 } },
  { name: "Panzerbruch", text: "+50 % auf Anführer, Boss", werte: { riesen: 0.5 } },
  { name: "Splitter", text: "35 % auf Gegner daneben", werte: { weitere: 1, anteil: 0.35 } },
  { name: "Kettenblitz", text: "Springt zum Nächsten", werte: { weitere: 1, anteil: 0.5 } },
  { name: "Plasma", text: "+25 % auf das Ziel", werte: { ziel: 0.25 } },
  { name: "Frost", text: "Gegner halb so schnell", werte: { frost: 0.5 } },
  { name: "Bohrer", text: "Trifft 4 Gegner", werte: { weitere: 3, anteil: 1 } },
  { name: "Doppelschlag", text: "25 %: doppelt", werte: { doppelt: 0.25 } },
  { name: "Hinrichtung", text: "Tötet unter 20 % Leben", werte: { hinrichten: 0.2 } },
];

const GRUND = 1000;

export const neuerMech = () => ({ evo: 1, lv: Array(12).fill(1) });
export function mechPruefen(roh) {
  const m = roh && typeof roh === "object" ? roh : {};
  const ganz = (x) => Math.min(12, Math.max(1, Math.floor(Number(x)) || 1));
  return { evo: ganz(m.evo), lv: Array.from({ length: 12 }, (_, i) => ganz(Array.isArray(m.lv) ? m.lv[i] : 1)) };
}

export function bauteilSystem(api) {
  const m = () => api.stand();
  const wert = (i, l = m().lv[i]) => BAUTEILE[i][2] * ((m().evo - 1) * 11 + l);
  // Eine Evo kostet ×9,31 der vorigen, so stark wächst auch das Geld je Zeitalter (js/geld.js). Keine feste Sperre (FRAGE-103 B).
  const kosten = (l) => GRUND * Math.pow(1.25, (((m().evo - 1) * 12 + l - 1) * 10) / 12) * (1 - Math.min(0.6, api.rabatt()));
  // Einzelschritte [Bauteil, Level], billigster zuerst. teil null = alle Bauteile.
  const plan = (teil, menge) => {
    const s = [];
    m().lv.forEach((l, i) => {
      if (teil !== null && teil !== i) return;
      for (let k = l; k < Math.min(12, l + menge); k++) s.push([i, k]);
    });
    return s.sort((a, b) => a[1] - b[1]);
  };
  return {
    evo: () => m().evo,
    level: (i) => m().lv[i],
    summe: () => m().lv.reduce((a, b) => a + b, 0),
    wert, // in Prozent
    anteil: (i) => wert(i) / 100,
    evoFaktor: () => 1 + 0.15 * (m().evo - 1),
    munition: () => MUNITION[m().evo - 1],
    kosten,
    plan,
    preis: (p) => p.reduce((s, x) => s + kosten(x[1]), 0),
    baubar: () => m().lv.filter((l) => l < 12 && api.guthaben() >= kosten(l)).length,
    // Baut, solange das Geld reicht. Gibt { gebaut, evo } zurück; evo = neue Evo oder 0.
    bauen(teil, menge) {
      let gebaut = 0;
      for (const [i, l] of plan(teil, menge)) {
        if (!api.bezahlen(kosten(l))) break;
        m().lv[i] = l + 1;
        gebaut++;
      }
      let evo = 0;
      if (gebaut && m().evo < 12 && m().lv.every((l) => l >= 12)) {
        evo = m().evo += 1;
        m().lv.fill(1);
      }
      return { gebaut, evo };
    },
  };
}
