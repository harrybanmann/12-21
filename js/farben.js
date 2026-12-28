// Zwölf Neon-Farben, je eine passend zur Mech-Evo (Harry 28.12.2026), für Schild und Schrift. Wählbar sind nur Farben erreichter Evos.
export const NEON_FARBEN = [
  ["Kupfer", "#ffb38f"], ["Limette", "#c6ff1f"], ["Rubin", "#ff3860"], ["Violett", "#a866ff"], ["Saphir", "#3f86ff"], ["Türkis", "#0fe8bc"],
  ["Silber", "#d3daff"], ["Eis", "#52e5ff"], ["Smaragd", "#2ef04a"], ["Gold", "#ffd91f"], ["Glut", "#ff7300"], ["Perle", "#ff70e8"],
].map(([name, farbe]) => ({ name, farbe }));
// wahl: 0 oder eine noch nicht erreichte Evo = die Farbe des gezeigten Mechs
export const neonFarbe = (wahl, erreicht, gezeigt) => NEON_FARBEN[(wahl >= 1 && wahl <= erreicht ? wahl : gezeigt) - 1] || NEON_FARBEN[7];
