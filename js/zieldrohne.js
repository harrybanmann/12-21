// Ziel-Drohne (Nachtliste 20, Zahlen Balancing 25.12.): 12 Updates mit je 12 Stufen. Sie markiert Gegner, der Mech greift sie an.
// Ohne gekauftes Update ist sie aus. Gespeichert: stand.gemeinsam.zieldrohne = 12 Stufen.
export const ZIEL_UPDATES = [
  ["Zielwahl", (n) => (n >= 8 ? "Anführer und Boss zuerst" : n >= 4 ? "stärkster Gegner zuerst" : "nächster Gegner") + ", +" + String(0.5 * n).replace(".", ",") + " % Schaden aufs Ziel"],
  ["Markierung", (n) => "+" + n + " % Schaden aufs Ziel"],
  ["Mehrfach-Ziel", (n) => (n >= 12 ? "+2 Ziele" : n >= 6 ? "+1 Ziel" : "weitere Ziele ab Stufe 6") + ", +" + (0.3 * n).toFixed(1).replace(".", ",") + " % Feuerrate"],
  ["Scan", (n) => "+" + n + " % Beute vom Ziel"],
  ["Zieltempo", (n) => "−" + 4 * n + " % Umschalt-Zeit"],
  ["Krit-Markierung", (n) => "+" + (0.3 * n).toFixed(1).replace(".", ",") + " % Krit aufs Ziel"],
  ["Panzerbrecher-Scan", (n) => "+" + 2 * n + " % auf Anführer und Boss"],
  ["Raketen-Lenkung", (n) => "+" + n + " % Raketen-Schaden"],
  ["Bauplan-Fund", (n, welt) => "+" + (0.5 * n).toFixed(1).replace(".", ",") + " % " + (welt ? "Bauplan-Chance" : "Baupläne aus Dungeons")],
  ["Geld-Markierung", (n) => "+" + n + " % Geld"],
  ["Boss-Analyse", (n) => "+" + n + " % Boss-Schaden"],
  ["Laser-Schaden", (n) => "Laser: " + n + " % Mech-Schaden je Sekunde"],
];
export const zielPruefen = (roh) => ZIEL_UPDATES.map((_, i) => Math.min(12, Math.max(0, Math.floor(Number(Array.isArray(roh) && roh[i])) || 0)));
const gross = (g) => !!(g.boss || g.zwischen || g.typ === "elite");
// Reihenfolge, in der die Drohne Ziele wählt
export const zielFolge = (gegner, wahl) =>
  [...gegner].sort((a, b) => (wahl >= 8 && gross(b) - gross(a)) || (wahl >= 4 && b.maxLeben - a.maxLeben) || a.x - b.x);

export function zielSystem(api) {
  const w = (i) => api.stand()[i];
  const hoechstStufe = () => Math.min(12, api.hoechstes());
  const preis = (i) => (w(i) < 12 ? api.kosten(w(i) + 1) : 0);
  return {
    stufe: w,
    max: hoechstStufe,
    preis,
    kaufen(i) {
      if (w(i) >= hoechstStufe() || !api.bezahlen(preis(i))) return false;
      api.stand()[i]++;
      return true;
    },
    aktiv: () => api.stand().some((n) => n > 0),
    ausbau: () => Math.max(0, ...api.stand()), // Aussehen 1-12 = höchstes Update, 0 = aus
    wahl: () => w(0),
    marke: () => 0.01 * w(1) + 0.005 * w(0),
    feuerrate: () => 0.003 * w(2),
    mehr: () => (w(2) >= 6) + (w(2) >= 12),
    beute: () => 0.01 * w(3),
    umschalten: () => 0.5 * (1 - 0.04 * w(4)), // Grundzeit 0,5 s ist eine Annahme, Balancing gefragt
    krit: () => 0.003 * w(5),
    gegenGross: (g) => (gross(g) ? 0.02 * w(6) : 0),
    rakete: () => 0.01 * w(7),
    plaene: () => 0.005 * w(8),
    geld: () => 0.01 * w(9),
    boss: () => 0.01 * w(10),
    laser: () => 0.01 * w(11),
  };
}
