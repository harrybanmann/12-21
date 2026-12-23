// Mech-Farben (TASK-108): 12 fertige Farben nach Geminis Vorlage „cyborg-mech-12-farboptionen-v1“ oder zwei eigene. Fehlt die Farbe, gelten die Bilder wie gemalt.
export const FARBEN = [
  ["Blau", "#2f4f9e", "#3f9dff"], ["Rot", "#9e2b2b", "#ff3b36"], ["Grün", "#267a48", "#3fe07a"], ["Gold", "#b07c22", "#ffb02e"],
  ["Violett", "#6638a8", "#b45cff"], ["Stahl", "#8197ad", "#d6ecff"], ["Tarn", "#8b8558", "#ffc14d"], ["Weiß", "#dfe6ee", "#38bdf8"],
  ["Lava", "#33292a", "#ff6a1f"], ["Türkis", "#1f7f80", "#5ffff0"], ["Bronze", "#99693a", "#ffd08a"], ["Neon", "#282d2a", "#a6ff2e"],
];
export const farbePruefen = (f) => (Array.isArray(f) && f.length === 2 && f.every((x) => /^#[0-9a-f]{6}$/i.test(x)) ? [...f] : null);
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
