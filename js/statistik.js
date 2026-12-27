// Statistik (Q79): Zähler für das ganze Spiel. Was der Spielstand schon weiß, wird bei alten Ständen einmal eingetragen, der Rest zählt ab V140.
const zahl = (x) => Math.max(0, Number(x) || 0);
export function statistikPruefen(roh, stand) {
  const s = stand.seiten.gut, perma = stand.gemeinsam.perma || {}, forschung = stand.gemeinsam.forschung || {};
  const alt = roh || {
    bosse: zahl(perma.durchlaeufe) * 12 + (s.endbossBesiegt ? 12 : Math.max(0, zahl(forschung.za) - 1)),
    btc: (s.btc || {}).menge,
    dungeons: Object.values((s.dungeons || {}).stufe || {}).reduce((a, n) => a + Math.max(0, zahl(n) - 1), 0),
  };
  return Object.fromEntries(["gegner", "bosse", "bossZeit", "krit", "dungeons", "truhen", "btc", "abgewehrt"].map((k) => [k, zahl(alt[k])]));
}
export const mechLevel = (m) => (m.evo - 1) * 132 + m.lv.reduce((a, l) => a + l - 1, 0);
