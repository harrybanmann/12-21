// Kampf-Töne: Jeder Klang mischt kleine Ton-Gruppen aus ton/kampf.m4a (Liste: Brain „Toene-Waffen-Gegner-Bosse-28-12“).
// Der erste Teil muss da sein, sonst spielt der alte Ton. Fehlt ein späterer Teil, spielt der Rest ohne ihn.
// Rezept = [Mindestabstand in Sekunden, Lautstärke, Teile…], Teil = [Gruppe, Tempo, Lautstärke, Start in Sekunden]
const drei = (g, tempo, laut, schritt) => [0, 1, 2].map((i) => [g, tempo, laut, i * schritt]);
export const KLAENGE = {
  schuss: [0.12, 1, ["knall-leicht"]],
  waffe2: [0.12, 1, ["knall-leicht", 1.3], ["knall-metall", 1, 0.5]],
  waffe3: [0.15, 1, ["laser-klein"]],
  waffe4: [0.3, 1, ["laser-gross", 1.4], ["metall", 1, 0.7]],
  waffe5: [0.2, 1, ...drei("knall-leicht", 0.8, 0.8, 0.06)],
  waffe6: [0.3, 1, ["wumms"], ["platte", 1, 0.5]],
  waffe7: [0.4, 1, ["flamme"]],
  waffe8: [0.2, 1, ["glas", 1.2], ["laser-alt", 1, 0.5]],
  waffe9: [0.25, 1, ["schleim", 1.2]],
  waffe10: [0.2, 1, ["strom"], ["laser-klein", 1.5, 0.7]],
  waffe11: [0.3, 1, ["schleim", 0.6], ["wumms", 1, 0.5]],
  waffe12: [0.25, 1, ["feld", 1.4], ["laser-gross", 1, 0.5]],
  "rakete-spreng": [0.3, 1, ["knall-gross"]],
  "rakete-panzer": [0.3, 1, ["metall", 0.7], ["knall-gross", 1, 1, 0.12]],
  "rakete-brand": [0.3, 1, ["knall-gross", 1, 0.5], ["flamme"]],
  "rakete-splitter": [0.3, 1, ["knall-gross", 1.3, 0.8], ...drei("metall-klein", 1, 0.8, 0.09)],
  "rakete-such": [0.3, 1, ["wumms", 1.3]],
  "rakete-blitz": [0.3, 1, ["strom"], ["wumms", 1, 0.8]],
  "rakete-frost": [0.3, 1, ["glas"], ["feld", 0.8, 0.8]],
  "rakete-stoer": [0.3, 1, ["rechner"], ["stoerung"]],
  "rakete-nebel": [0.3, 0.6, ["flamme", 0.6]],
  "rakete-reparatur": [0.3, 1, ["heil"]],
  "rakete-markier": [0.3, 1, ["rechner", 1.4]],
  "rakete-zeitriss": [0.3, 1, ["feld", 0.5], ["knall-gross", 0.7, 1, 0.3]],
  "rakete-rucksack": [0.3, 0.7, ["wumms", 1.3]],
  // Start je Raketen-Art (Harry 31.12.: alle klangen gleich)
  "abschuss-spreng": [0.3, 1, ["start"], ["wumms", 0.8]],
  "abschuss-panzer": [0.3, 1, ["start", 0.75], ["metall", 0.7]],
  "abschuss-brand": [0.3, 1, ["start"], ["flamme"]],
  "abschuss-splitter": [0.3, 1, ["start", 1.3], ["metall-klein"]],
  "abschuss-such": [0.3, 1, ["start", 1.6]],
  "abschuss-blitz": [0.3, 1, ["start", 1.1], ["strom", 1, 0.8]],
  "abschuss-frost": [0.3, 1, ["start", 1.1], ["glas"]],
  "abschuss-stoer": [0.3, 1, ["start", 0.9], ["stoerung"]],
  "abschuss-nebel": [0.3, 0.8, ["start", 0.65], ["flamme", 0.6]],
  "abschuss-reparatur": [0.3, 1, ["start", 1.2], ["heil"]],
  "abschuss-markier": [0.3, 1, ["start", 1.2], ["rechner", 1.4]],
  "abschuss-zeitriss": [0.3, 1, ["start", 0.55], ["feld", 0.6]],
  "abschuss-rucksack": [0.3, 1, ["start"], ["wumms", 1.3]],
  "mech-treffer": [0.3, 0.35, ["metall", 0.6]],
  "gegner-treffer": [0.15, 0.4, ["metall-klein"]],
  "elite-treffer": [0.15, 0.4, ["metall"]],
  "boss-treffer": [0.2, 0.4, ["metall", 0.8]],
  "zerstoerer-treffer": [0.2, 0.4, ["platte"]],
  "gegner-schritt": [0.25, 0.5, ["schritt"]],
  "gegner-kette": [0.7, 0.5, ["kette"]],
  "gegner-tod": [0.2, 0.5, ["knall-gross", 1.4]],
  "gegner-tod-gross": [0.3, 0.8, ["knall-gross"], ["platte", 1, 0.8]],
  "zerstoerer-tod": [1, 1, ["zerfall"], ...drei("knall-gross", 1, 0.8, 0.45), ["wumms", 0.5, 1, 1.4]],
  "boss-tod": [1, 1, ...drei("knall-gross", 1.2, 0.6, 0.5), ["platte", 1, 0.6, 0.3]],
  "boss-zerfall": [1, 1, ["zerfall", 0.85], ["knall-gross", 0.8], ["platte", 0.8, 1, 0.1], ["wumms", 0.5, 1, 0.2]],
};
const SCHUSS = [
  ["schuss bolzen stachel disk harpune", ["knall-leicht", 1.2]],
  ["laser strahl", ["laser-alt"]],
  ["kugel granate cluster bombe", ["wumms", 1.2]],
  ["rail", ["laser-gross", 1.3]],
  ["rakete lenk torpedo", ["start", 1.3]],
  ["brand", ["flamme"]],
  ["magma", ["schleim", 0.6]],
  ["gift", ["schleim"]],
  ["frost kristall", ["glas"]],
  ["blitz", ["strom"]],
  ["plasma void ring", ["feld"]],
  ["saege", ["metall", 1.4]],
  ["stein", ["stein"]],
];
const ART = Object.fromEntries(SCHUSS.flatMap(([arten, teil]) => arten.split(" ").map((a) => [a, teil])));
export const GEGNER = /^(gegner|elite|boss\d*|zerstoerer)-(schuss|treffer|schritt|kette)/; // höchstens drei davon gleichzeitig
export function klang(name) {
  if (Object.hasOwn(KLAENGE, name)) return KLAENGE[name];
  const m = /^(gegner|zerstoerer|boss(\d+))-schuss(?:-(\w+))?$/.exec(name);
  const [gruppe, tempo = 1] = (m && ART[m[3] || (m[1] === "zerstoerer" && "granate")]) || [];
  if (!gruppe) return null;
  // Bosse lauter und tiefer als Gegner, je Boss eine eigene Tonhöhe
  return m[2] ? [0.2, 0.7, [gruppe, tempo * (0.7 + (m[2] % 4) * 0.08)]] : [0.15, 0.45, [gruppe, tempo]];
}
export const LEISER = { boss: 2, "boss-tod": 3, "boss-zerfall": 2, level: 1.5 }; // Musik so viele Sekunden leiser
// Höchstens 8 Töne zugleich, davon 3 von Gegnern. laufend = [{ laut, gegner }]; gibt zurück, wer weichen muss: Eintrag, null (niemand) oder false (der neue bleibt weg)
export function platz(laufend, laut, gegner, max = 8, maxGegner = 3) {
  const g = laufend.filter((x) => x.gegner), L = gegner && g.length >= maxGegner ? g : laufend.length >= max ? laufend : null;
  if (!L) return null;
  const leise = L.reduce((a, b) => (b.laut < a.laut ? b : a));
  return leise.laut <= laut ? leise : false;
}
