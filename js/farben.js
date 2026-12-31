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
