// Zwölf Neon-Farben, je eine passend zur Mech-Evo (Harry 28.12.2026), für Schild und Schrift. Wählbar sind nur Farben erreichter Evos.
export const NEON_FARBEN = [
  ["Kupfer", "#ffb38f"], ["Limette", "#c6ff1f"], ["Rubin", "#ff3860"], ["Violett", "#a866ff"], ["Saphir", "#3f86ff"], ["Türkis", "#0fe8bc"],
  ["Silber", "#d3daff"], ["Eis", "#52e5ff"], ["Smaragd", "#2ef04a"], ["Gold", "#ffd91f"], ["Glut", "#ff7300"], ["Perle", "#ff70e8"],
].map(([name, farbe]) => ({ name, farbe }));
// wahl: 0 oder eine noch nicht erreichte Evo = die Farbe des gezeigten Mechs
export const neonFarbe = (wahl, erreicht, gezeigt) => NEON_FARBEN[(wahl >= 1 && wahl <= erreicht ? wahl : gezeigt) - 1] || NEON_FARBEN[7];

// Lebens-Anzeige (Harry 31.12.2026): 12 Farben für die Schrift, 12 für die Flüssigkeit, alle von Anfang an wählbar. Erste = Start.
export const LEBEN_SCHRIFT = [
  ["Weiß", "#fff"], ["Gold", "#ffd35a"], ["Gelb", "#fff24d"], ["Orange", "#ffab40"], ["Koralle", "#ff9d8a"], ["Rot", "#ff6257"], ["Rosa", "#ff8fd0"], ["Violett", "#c39bff"], ["Blau", "#6fb2ff"], ["Hellblau", "#8ff0ff"], ["Türkis", "#3ff0d0"], ["Grün", "#7dffb0"],
];
export const LEBEN_FLUESSIG = [
  ["Grün", "#2fd97f"], ["Hellgrün", "#9be22d"], ["Türkis", "#1fd4d4"], ["Hellblau", "#49c4ff"], ["Blau", "#2f6fff"], ["Violett", "#9b5cf6"], ["Pink", "#ec4899"], ["Rot", "#e8443a"], ["Orange", "#f59a1c"], ["Gelb", "#f2d21b"], ["Silber", "#b9c4cf"], ["Kupfer", "#c2703d"],
];
// Fremde oder alte Spielstände: alles Unbekannte ist die Start-Farbe
export const lebenFarbe = (wahl, farben) => (farben.some(([, f]) => f === wahl) ? wahl : farben[0][1]);

// Ausbau-Schild (Harry 01.01.2027: „alle geil, die will ich“): Name, Farbfleck der Auswahl, Schrift auf dem Schild. Bild = bilder/look/schild-<Nummer>.webp, 0 = Original
export const SCHILDER = [
  ["Gelb", "#f7c31c", "#17130c", ""], ["Cyan", "#22d3ee", "#0b1220", "#06141a"], ["Orange", "#ff8a1f", "#17100a", "#1a0d00"], ["Giftgrün", "#a3e635", "#10140a", "#0f1a00"],
  ["Rot", "#c81e1e", "#12080a", "#ffffff"], ["Blau", "#1d4ed8", "#f4f7ff", "#ffffff"], ["Violett", "#6d28d9", "#f5f3ff", "#ffffff"], ["Pink", "#ff5fb0", "#1a0a14", "#240012"],
  ["Grün", "#166534", "#f0fdf4", "#ffffff"], ["Weiß", "#eef2f6", "#b91c1c", "#111111"], ["Schwarz", "#17181d", "#facc15", "#ffd829"], ["Petrol", "#0f4c5c", "#8ef6ff", "#eaffff"], ["Stahl", "#b8c2cc", "#101a30", "#0b1220"],
].map(([name, flaeche, streifen, schrift]) => ({ name, flaeche, fleck: `linear-gradient(135deg, ${flaeche} 55%, ${streifen} 55%)`, schrift }));
// Schrift auf dem Schild (Harry 01.01.2027), 0 = passend zum Schild. Wählbar ist nur, was man auf dem Schild lesen kann (Kontrast 4,5)
export const SCHILD_SCHRIFT = [
  ["Passend", ""], ["Weiß", "#ffffff"], ["Gold", "#ffe27a"], ["Orange", "#ffc48a"], ["Hellgrün", "#c6ffb0"], ["Hellblau", "#b8f6ff"], ["Rosa", "#ffd0e8"],
  ["Schwarz", "#111111"], ["Weinrot", "#5c0000"], ["Tiefblau", "#0b1a5c"], ["Tanne", "#04371a"], ["Pflaume", "#35065e"], ["Braun", "#3d1f00"],
].map(([name, farbe]) => ({ name, farbe }));
const helligkeit = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((w) => (w <= 0.04045 ? w / 12.92 : ((w + 0.055) / 1.055) ** 2.4)).reduce((s, w, i) => s + w * [0.2126, 0.7152, 0.0722][i], 0);
export const kontrast = (a, b) => {
  const [hell, dunkel] = [helligkeit(a), helligkeit(b)].sort((x, y) => y - x);
  return (hell + 0.05) / (dunkel + 0.05);
};
// Umgedreht (Harry 01.01.2027): Fläche und Wort tauschen dauerhaft, Bild = bilder/look/schild-<Nummer>-um.webp, 00 = Gelb
export const schildTeile = (n, um) => {
  const { flaeche, schrift, fleck } = SCHILDER[n], wort = schrift || "#1b1400";
  return um ? { flaeche: wort, schrift: flaeche, fleck: `linear-gradient(135deg, ${wort} 55%, ${flaeche} 55%)` } : { flaeche, schrift: wort, fleck };
};
// Harry 01.01.2027: die gewählte Knopf-Farbe färbt das ganze Design. "" = Gelb normal, alles wie bisher. Fast schwarze Flächen geben ihre Schriftfarbe her
export const designTon = (n, um) => {
  if (!n && !um) return "";
  const t = schildTeile(n, um);
  return helligkeit(t.flaeche) < 0.02 ? t.schrift : t.flaeche;
};
export const schriftGeht = (n, schild, um) => !n || kontrast(SCHILD_SCHRIFT[n].farbe, schildTeile(schild, um).flaeche) >= 4.5;
export const schriftWahl = (wahl, schild, um) => (Number.isInteger(wahl) && SCHILD_SCHRIFT[wahl] && schriftGeht(wahl, schild, um) ? wahl : 0);
export const schildWahl = (wahl) => (Number.isInteger(wahl) && SCHILDER[wahl] ? wahl : 0);

// Je Wirkung eine eigene Farbe, in allen Ausbau-Fenstern gleich (Harry 01.01.2027). Die erste Zeile, die passt, gilt
const WIRKUNG = [
  [/krit\S*schaden|schaden bei krit/i, "#ff7bd0"], [/krit/i, "#ffe14d"], [/rüstung|schild|hält aus|erlittener/i, "#6fb2ff"], [/rakete/i, "#ff6f61"], [/schaden/i, "#ff9a3d"],
  [/reparatur|leben pro sekunde/i, "#b6ec5a"], [/leben/i, "#4fe08a"], [/feuerrate|tempo/i, "#5fe3f0"], [/genauigkeit/i, "#c9a6ff"], [/skill/i, "#a78bff"], [/bauzeit|nachlade/i, "#e0b38a"],
  [/ablenkung|überfall/i, "#9fd0c8"], [/bauplan|baupläne/i, "#8fd3ff"], [/zeitreise/i, "#e08bff"], [/strom/i, "#f4f08a"], [/geld|beute|bitcoin|ertrag|mining/i, "#ffc93d"],
];
export const wirkungFarbe = (text) => WIRKUNG.find(([was]) => was.test(text))?.[1] || "";
