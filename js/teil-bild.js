// Ein Bauteil als bewegtes Bild: Gehäuse und bewegliche Stücke liegen deckungsgleich übereinander, jedes Stück bewegt sich auf seine Art.
// bilder/bauteile/stufe-N.webp: 12 Zeilen (Teile) mal 3 Spalten (Gehäuse, bewegliches Stück, zweites Stück). Bewegung in css/teil-bild.css.
// <u> statt <i>: Für <i> in Kacheln gibt es überall alte Bild-Regeln
export const teilBild = (i) => `<u class="tb t${i} g1" style="--z:${i}" aria-hidden="true"><u class="tb-b"><u></u></u><u class="tb-c"><u></u></u><u class="tb-g"></u></u>`;
// Mit der Stufe wird das Teil hochwertiger: 1–4 rostig, 5–8 frisch lackiert, 9–12 Hochtechnik mit Gold
export const guete = (level) => (level < 5 ? 1 : level < 9 ? 2 : 3);
export function teilZeigen(e, i, level, gesperrt) {
  const k = `tb t${i} g${guete(level)}${gesperrt ? " zu" : level >= 12 ? " voll" : ""}`;
  if (e.className !== k) (e.className = k), e.style.setProperty("--z", i);
}
// Dasselbe Teil als stehendes kleines Bild (Platz im Menü und Greifarm): alle drei Ebenen in einem Hintergrund
export const teilKlein = (i, level, px) => [2, 1, 0].map((s) => `url(bilder/bauteile/stufe-${guete(level)}.webp) ${-px * s}px ${-px * i}px/${px * 3}px ${px * 12}px no-repeat`).join(", ");
