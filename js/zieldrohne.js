// Ziel-Drohne (Nachtliste 20, Zahlen Balancing 25.12.): 12 Updates mit je 12 Stufen. Sie markiert Gegner, der Mech greift sie an.
// Harry 28.12.2026: nur Kampf. Geld und Baupläne bringt die Sammel-Drohne (js/drohne.js); Plätze 4, 9 und 10 sind darum neu, ihre gekauften Stufen bleiben.
// Ohne gekauftes Update ist sie aus. Gespeichert: stand.gemeinsam.zieldrohne = 12 Stufen.
export const ZIEL_UPDATES = [
  ["Zielwahl", (n) => (n >= 8 ? "Anführer und Boss zuerst" : n >= 4 ? "stärkster Gegner zuerst" : "nächster Gegner") + ", +" + String(0.5 * n).replace(".", ",") + " % Schaden aufs Ziel"],
  ["Markierung", (n) => "+" + n + " % Schaden aufs Ziel"],
  ["Mehrfach-Ziel", (n) => (n >= 12 ? "+2 Ziele" : n >= 6 ? "+1 Ziel" : "weitere Ziele ab Stufe 6") + ", +" + (0.3 * n).toFixed(1).replace(".", ",") + " % Feuerrate"],
  ["Schwachstelle", (n) => "+" + n + " % Schaden aufs Ziel unter 30 % Leben", "schwachstelle"],
  ["Zieltempo", (n) => "−" + 4 * n + " % Umschalt-Zeit"],
  ["Krit-Markierung", (n) => "+" + (0.3 * n).toFixed(1).replace(".", ",") + " % Krit aufs Ziel"],
  ["Panzerbrecher-Scan", (n) => "+" + 2 * n + " % auf Anführer und Boss"],
  ["Raketen-Lenkung", (n) => "+" + n + " % Raketen-Schaden"],
  ["Störsignal", (n) => "alle Gegner schießen " + (0.5 * n).toFixed(1).replace(".", ",") + " % langsamer", "stoersignal"],
  ["Schild-Hilfe", (n) => "Schutzschild lädt in " + 2 * n + " % weniger Zeit", "schild-hilfe"],
  ["Boss-Analyse", (n) => "+" + n + " % Boss-Schaden"],
  ["Laser-Schaden", (n) => "Laser: " + n + " % Mech-Schaden je Sekunde"],
];
export const SCHILD_HILFE = 9; // Platz in der Liste, erst zu sehen, wenn es den Schutzschild gibt
export const zielPruefen = (roh) => ZIEL_UPDATES.map((_, i) => Math.min(12, Math.max(0, Math.floor(Number(Array.isArray(roh) && roh[i])) || 0)));
const gross = (g) => !!(g.boss || g.zwischen || g.typ === "elite");
// Reihenfolge, in der die Drohne Ziele wählt
export const zielFolge = (gegner, wahl) =>
  [...gegner].sort((a, b) => (wahl >= 8 && gross(b) - gross(a)) || (wahl >= 4 && b.maxLeben - a.maxLeben) || a.x - b.x);

export function zielSystem(api) {
  const w = (i) => api.stand()[i];
  const hoechstStufe = () => Math.min(12, api.hoechstes());
  const preis = (i, mehr = 0) => (w(i) + mehr < 12 ? api.kosten(w(i) + mehr + 1) : 0);
  return {
    stufe: w,
    max: hoechstStufe,
    sichtbar: (i) => i !== SCHILD_HILFE || !!api.schildDa?.(),
    gesperrt: (i) => i === SCHILD_HILFE && !api.schildStufe?.(), // erst den Schutzschild kaufen, gekaufte Stufen bleiben
    preis,
    kaufen(i, menge = 1) {
      if (api.belegt?.() || this.gesperrt(i)) return false;
      let k = 0;
      while (k < menge && w(i) + k < hoechstStufe() && api.bezahlen(preis(i, k))) k++;
      if (!k) return false;
      api.starten ? api.starten(i, k, w(i)) : (api.stand()[i] += k);
      return true;
    },
    baubar: (guthaben) => ZIEL_UPDATES.some((_, i) => (i !== SCHILD_HILFE || !!api.schildStufe?.()) && w(i) < hoechstStufe() && guthaben >= preis(i)),
    aktiv: () => api.stand().some((n) => n > 0),
    ausbau: () => Math.max(0, ...api.stand()), // Aussehen 1-12 = höchstes Update, 0 = aus
    wahl: () => w(0),
    marke: () => 0.01 * w(1) + 0.005 * w(0),
    feuerrate: () => 0.003 * w(2),
    mehr: () => (w(2) >= 6) + (w(2) >= 12),
    schwach: (g) => (g.leben < 0.3 * g.maxLeben ? 0.01 * w(3) : 0),
    umschalten: () => 0.5 * (1 - 0.04 * w(4)), // Grundzeit 0,5 s ist eine Annahme, Balancing gefragt
    krit: () => 0.003 * w(5),
    gegenGross: (g) => (gross(g) ? 0.02 * w(6) : 0),
    rakete: () => 0.01 * w(7),
    stoeren: () => 0.005 * w(8),
    schild: () => 0.02 * w(SCHILD_HILFE),
    boss: () => 0.01 * w(10),
    laser: () => 0.01 * w(11),
  };
}
