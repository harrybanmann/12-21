// Sammel-Drohne (FRAGE-163, Harry 01.01.2027): je Drohne 12 Upgrades × 12 Stufen; alle auf 12, dann kommt die nächste Drohne (Evo, mit Bauplan).
// Zahlen: balancing-drohnen.md. Endwirkung und Gesamtpreis wie vorher. Gespeichert: { evo, lv[12], alt, stufe }.
export const DROHNEN = 12;
// [Name, Symbol]; je vier wirken auf Geld, Beute, Baupläne
export const SAMMEL_UPDATES = [["Greifarm", "raub"], ["Sortierer", "sammler"], ["Münz-Magnet", "perma-startstaerke"], ["Tresorfach", "schutzschild"], ["Sauger", "beute"], ["Bergekralle", "fell"], ["Recycler", "regeneration"], ["Laderaum", "block"], ["Scanner", "krit"], ["Kartierer", "perma-zeitalter-tempo"], ["Tiefen-Sonde", "bossjaeger"], ["Datenspeicher", "tempo"]];
const zahlIn = (x, min, max) => Math.min(max, Math.max(min, Math.floor(Number(x)) || min));
// stufe: Mittel über die zwölf Upgrades, für die Erfolge (zählt wie früher die Drohnen-Level)
const spiegel = (x) => Math.max(1, Math.floor(x.lv.reduce((a, v) => a + (x.evo - 1) * 12 + v, 0) / 12));
// alt: Stufen von Scan, Bauplan-Fund und Geld-Markierung der Ziel-Drohne, als sie noch Beute brachten. Beim ersten Laden nach dem 28.12.2026
// einmal gemerkt, danach fest: So steht niemand schlechter da, spätere Käufe zählen hier nicht.
export const drohnePruefen = (roh, ziel) => {
  const z = ziel || [], alt = [0, 1, 2].map((i) => zahlIn((Array.isArray(roh && roh.alt) ? roh.alt : [z[3], z[8], z[9]])[i], 0, 12));
  let evo, lv;
  if (Array.isArray(roh?.lv)) (evo = zahlIn(roh.evo, 1, 12)), (lv = Array.from({ length: 12 }, (_, i) => zahlIn(roh.lv[i], 0, 12)));
  else {
    const n = zahlIn(roh?.stufe, 1, 144), s = n === 1 ? 0 : n; // alter Stand: Stufe 1 war die nackte erste Drohne
    evo = s && s % 12 === 0 ? s / 12 : Math.floor(s / 12) + 1;
    lv = Array(12).fill(s - (evo - 1) * 12);
  }
  return { evo, lv, alt, stufe: spiegel({ evo, lv }) };
};

export function drohnenSystem(api) {
  const d = () => api.daten();
  // Alle zwölf voll und der Bauplan der nächsten Drohne da: nächste Evo
  const s = () => {
    const x = api.stand();
    while (x.evo < 12 && x.lv.every((v) => v >= 12) && api.plaene() >= x.evo + 1) x.evo++, x.lv.fill(0);
    x.stufe = spiegel(x);
    return x;
  };
  const alt = (i) => (s().alt || [])[i] || 0;
  const sVon = (i) => (s().evo - 1) * 12 + s().lv[i];
  const heute = (x) => (x >= 120 ? 20 : 1) * d().preisMal * api.kosten((x % 12) + 1, Math.floor(x / 12) + 1); // ab Stufe 121 ×20 (Langzeit 24.12.)
  const preisVon = (x) => heute(Math.max(1, x)) / 12;
  // Anteil 0 bis 143 der Gruppe g (0 Geld, 1 Beute, 2 Baupläne); i: nach einer weiteren Stufe dieses Upgrades
  const n = (g, i) => (143 * ([0, 1, 2, 3].reduce((a, k) => a + sVon(4 * g + k), 0) + (i >= 4 * g && i < 4 * g + 4 ? 1 : 0))) / 576;
  const kaufbar = (i, menge = 1) => (api.plaene() >= s().evo ? Math.max(0, Math.min(menge, 12 - s().lv[i])) : 0);
  const preis = (i, menge = 1) => Array.from({ length: kaufbar(i, menge) }, (_, k) => preisVon(sVon(i) + k)).reduce((a, x) => a + x, 0);
  return {
    nr: () => s().evo - 1, // 0 bis 11
    evo: () => s().evo,
    level: () => Math.floor(s().lv.reduce((a, v) => a + v, 0) / 12), // Fortschritt dieser Evo in Zwölfteln
    stufe: (i) => s().lv[i],
    fertig: () => s().evo >= 12 && s().lv.every((v) => v >= 12),
    plaene: () => api.plaene(),
    geld: (i) => d().geldJeStufe * n(0, i),
    beute: (i) => Math.max(d().beuteJeStufe * n(1, i), 0.01 * (alt(0) + alt(2))), // malgenommen, jeder Gegner und Boss
    bauplaene: (i) => {
      const x = n(2, i);
      return Math.max(d().plaeneJeStufe * x, (1 + 0.0025 * x) * (1 + 0.005 * alt(1)) - 1); // rechts: Wert vor dem 28.12.2026
    },
    kaufbar,
    preisBei: (i, mehr = 0) => preisVon(sVon(i) + mehr),
    preis,
    baubar: (guthaben) => SAMMEL_UPDATES.some((_, i) => kaufbar(i) && guthaben >= preis(i)),
    // Baut, solange Geld reicht. Gibt die Zahl der gebauten Level zurück.
    bauen(i, menge = 1) {
      if (api.belegt?.()) return 0;
      let k = 0;
      while (k < kaufbar(i, menge) && api.bezahlen(preisVon(sVon(i) + k))) k++;
      if (k) api.starten ? api.starten(i, k, s().lv[i]) : (s().lv[i] += k);
      return k;
    },
  };
}
