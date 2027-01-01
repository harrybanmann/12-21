// Sammel-Drohne: fliegt weich (Anfahren, Bremsen), greift Funde, zieht Geld mit dem Magnetstrahl und wirft alles in den Rucksack des Mechs.
// Nur Anzeige, gutgeschrieben ist alles schon beim Fallen. Maße in Bildschirm-Pixeln, y nach oben, Ursprung unten links in der Arena.
const VMAX = 330, KRAFT = 900;
// Ein Schritt mit begrenzter Beschleunigung. Bremst so, dass sie am Ziel steht, und springt nie, auch wenn das Ziel wechselt.
export function flugSchritt(p, zx, zy, dt, eile = 1) {
  const dx = zx - p.x, dy = zy - p.y, weg = Math.hypot(dx, dy), a = KRAFT * eile * eile;
  const v = Math.min(VMAX * eile, Math.sqrt(1.1 * a * weg), weg * 7 * eile), k = weg > 0.01 ? v / weg : 0;
  let ax = dx * k - p.vx, ay = dy * k - p.vy;
  const l = Math.hypot(ax, ay), max = a * 1.6 * dt;
  if (l > max) (ax *= max / l), (ay *= max / l);
  p.vx += ax; p.vy += ay;
  p.x += p.vx * dt; p.y += p.vy * dt;
  return weg < 5 && Math.hypot(p.vx, p.vy) < 45 * eile;
}
// Dichteste Stelle: welche Mitte erwischt im Umkreis die meisten Stücke? Bei Gleichstand die nähere.
export function bestesZiel(stuecke, x, umkreis) {
  let best = null, wert = -1e9;
  for (const s of stuecke) {
    const drin = stuecke.filter((q) => Math.abs(q.x - s.x) <= umkreis), w = drin.length - Math.abs(s.x - x) / 400;
    if (w > wert) (wert = w), (best = drin.reduce((a, q) => a + q.x, 0) / drin.length);
  }
  return best;
}
// Sichtbare Höhe je Drohne in Bild-Pixeln (Mast bei 10 bis 12 mitgezählt), das Bild ist 184 breit und liegt in einem 62 breiten Kasten
const HOEHE = [123, 115, 107, 116, 117, 117, 109, 117, 117, 115, 119, 133];
// Verkleinerung, damit Drohne nr (0 bis 11) genau so viele Bildschirm-Pixel hoch ist
export const drohnenMass = (nr, hoehe) => hoehe / ((HOEHE[nr] || 117) * 62 / 184);
// Vollgas: liegende Baupläne, Schlüssel und Münzen fliegen in den Rucksack [x, y] (Arena-Pixel, y von unten)
export function einsaugen(liste, [zx, zy], hoehe) {
  for (const f of liste) {
    f.classList.remove("liegt", "holen");
    f.classList.add("weg");
    const dx = zx - f.offsetLeft - f.offsetWidth / 2, dy = hoehe - zy - f.offsetTop - f.offsetHeight / 2;
    f.animate([{ transform: "translate(0px, 0px)" }, { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.5 }], { duration: 450, easing: "ease-in", fill: "forwards" }).onfinish = () => f.remove();
  }
}
export function sammelFlug({ arena, sammler, tempo, fenster }) {
  const p = { x: 30, y: 150, vx: 0, vy: 0 };
  let k = 0.3; // Größe der Drohne, kommt mit jedem Bild aus der Bühne
  sammler.style.transformOrigin = "0 100%";
  sammler.style.transform = `translate(${p.x}px, ${-p.y}px) scale(${k})`; // sonst steht sie bis zum ersten Bild in alter Größe da
  let rand = 0, plan = 0;
  let was = "ruhe", uhr = 0, last = [], vorher = 0, ziel = null, tragen = 0;
  sammler.last = []; // Geld im Greifer, gemalt von drohne-bild.js
  const imBild = (x) => Math.max(4, Math.min(arena.clientWidth - 62 * k - 4, x)); // nie halb aus dem Bild
  const lage = () => {
    const w = fenster(), a = arena.getBoundingClientRect(), f = w && w.frameElement ? w.frameElement.getBoundingClientRect() : a;
    return { get w() { return fenster(); }, a, zuArena: (x, y) => [x + f.left - a.left, a.bottom - (y + f.top)], zuBuehne: (x, y) => [x + a.left - f.left, a.bottom - y - f.top] };
  };
  let gemerkt = null, gemessen = 0;
  globalThis.addEventListener?.("resize", () => (gemerkt = null));
  const schritt = (jetzt) => {
    if (window.VERDECKT) return (gemerkt = null), void setTimeout(requestAnimationFrame, 50, schritt); // hinter Menü oder Story-Karte ruht sie (Akku)
    requestAnimationFrame(schritt);
    if (jetzt - vorher < (window.EFFEKTE === "voll" ? 15 : 30)) return; // Akku: 30 Bilder je Sekunde
    const dt = Math.min(0.05, (jetzt - vorher) / 1000);
    vorher = jetzt;
    if (!document.hidden && fenster()?.VOLLGAS?.()) {
      const liegt = arena.querySelectorAll(":scope > .ei-beute.liegt"), r = liegt.length && fenster().GELDSTAND().rucksack;
      if (r) einsaugen(liegt, lage().zuArena(...r), arena.clientHeight);
    }
    if (document.hidden || !sammler.offsetParent || !(dt > 0)) return;
    if (!gemerkt || jetzt - gemessen > 500) (gemerkt = lage()), (gemessen = jetzt); // Maße nicht in jedem Bild neu lesen
    const L = gemerkt, b = fenster()?.GELDSTAND?.();
    if (b && b.drohne > 0) k = drohnenMass(+sammler.dataset.nr || 0, b.drohne);
    // feiner heller Rand, damit die kleine Drohne vor den Häusern zu sehen ist
    if (Math.abs(rand - k) > 0.01) (rand = k), (sammler.style.filter = `drop-shadow(0 0 ${(0.7 / k).toFixed(1)}px rgba(225,245,255,.8))`);
    if (b && b.plan > 0 && Math.abs(plan - b.plan) > 0.1) arena.style.setProperty("--plan", (plan = b.plan).toFixed(1) + "px");
    sammler.style.setProperty("--k", k.toFixed(3)); // getragene Baupläne bleiben so groß wie am Boden
    const GX = 40 * k, GY = 10 * k; // Greifer in der Drohne
    const ruck = b && b.rucksack ? L.zuArena(...b.rucksack) : [26, 120];
    const muenzen = b ? b.liegt.map(([x, y]) => { const q = L.zuArena(x, y); return { x: q[0], y: q[1] }; }) : [];
    const funde = [...arena.querySelectorAll(":scope > .ei-beute.holen:not(.weg)")];
    const offen = muenzen.length + funde.length * 2;
    const eile = Math.min(3, tempo() * (1 + Math.max(0, offen - 8) / 16));
    const umkreis = 60 + Math.min(90, muenzen.length * 3); // viel Beute: breiterer Strahl, sie holt mehr auf einmal
    if (L.w) L.w.SAUGER = null;
    if (was === "ruhe" || was === "hin") {
      if (funde.length) {
        const f = funde.reduce((m, q) => (Math.abs(q.offsetLeft - p.x) < Math.abs(m.offsetLeft - p.x) ? q : m));
        ziel = { x: f.offsetLeft + f.offsetWidth / 2, y: L.a.bottom - f.getBoundingClientRect().top + 12 * k, fund: f };
      } else if (muenzen.length && (was === "hin" || muenzen.length > 2 || (uhr += dt) > 0.5)) {
        const x = was === "hin" && ziel && !ziel.fund && muenzen.some((m) => Math.abs(m.x - ziel.x) < umkreis) ? ziel.x : bestesZiel(muenzen, p.x + GX, umkreis);
        ziel = { x, y: Math.min(...muenzen.map((m) => m.y)) + 78 * k };
      } else ziel = null;
      was = ziel ? "hin" : tragen ? "heim" : "ruhe";
      if (!ziel && !tragen) flugSchritt(p, imBild(ruck[0] - 34 * k), ruck[1] + 48 + 52 * k, dt, 0.6);
      if (ziel && flugSchritt(p, imBild(ziel.x - GX), ziel.y, dt, eile)) (was = "greifen"), (uhr = 0);
    } else if (was === "greifen") {
      flugSchritt(p, imBild(ziel.x - GX), ziel.y, dt, eile);
      if (ziel.fund && !uhr) greifen(funde.filter((f) => Math.abs(f.offsetLeft + f.offsetWidth / 2 - ziel.x) < 50));
      const nah = muenzen.some((m) => Math.abs(m.x - ziel.x) <= umkreis);
      if (L.w && !ziel.fund) L.w.SAUGER = [...L.zuBuehne(p.x + GX, p.y + GY), umkreis];
      uhr += dt * eile;
      if (uhr > 0.4 && (ziel.fund || !(nah || (b && b.fliegt)) || uhr > 1.6)) {
        uhr = 0;
        const mehr = funde.length || muenzen.length > 0;
        was = mehr && tragen < 14 ? "hin" : tragen ? "heim" : "ruhe";
        ziel = null;
      }
    } else if (was === "heim") {
      if (flugSchritt(p, imBild(ruck[0] - GX), ruck[1] + 30 + 30 * k, dt, eile)) {
        was = "ab"; uhr = 0;
        for (const f of last) (f.style.animationDuration = 0.4 / eile + "s"), f.classList.add("abwurf");
        if (L.w && L.w.GELDAB && sammler.last.length) L.w.GELDAB(sammler.last, L.zuBuehne(p.x + GX, p.y + GY));
        sammler.last = [];
      }
    } else if (was === "ab") {
      flugSchritt(p, imBild(ruck[0] - GX), ruck[1] + 30 + 30 * k, dt, eile);
      if ((uhr += dt * eile) > 0.42) { for (const f of last) f.remove(); last = []; tragen = 0; uhr = 0; was = "ruhe"; }
    }
    sammler.dataset.haltung = was === "greifen" || (tragen && was !== "ab") ? 1 : 0;
    sammler.dataset.strahl = was === "greifen" ? 1 : 0;
    sammler.style.transform = `translate(${p.x.toFixed(2)}px, ${(-p.y).toFixed(2)}px) scale(${k.toFixed(3)})`;
  };
  // Funde gleiten in den Greifer, statt dorthin zu springen
  function greifen(liste) {
    for (const f of liste) {
      const von = f.getBoundingClientRect(), n = last.length;
      f.classList.add("getragen");
      Object.assign(f.style, { left: 36 + (n % 3) * 7 + "px", bottom: -8 + Math.min(2, Math.floor(n / 3)) * 7 + "px" });
      sammler.append(f);
      const zu = f.getBoundingClientRect();
      f.animate([{ transform: `translate(${(von.x + von.width / 2 - zu.x - zu.width / 2) / k}px, ${(von.y + von.height / 2 - zu.y - zu.height / 2) / k}px) scale(${(von.width / zu.width).toFixed(2)})` }, { transform: "none" }], { duration: 300, easing: "ease-in" });
      last.push(f); tragen++;
    }
  }
  // Die Bühne meldet jedes angesaugte Stück
  const gefangen = (stueck) => { tragen++; if (sammler.last.length < 9) sammler.last.push(stueck); };
  requestAnimationFrame(schritt);
  return { gefangen, stand: () => ({ was, tragen, ...p }) };
}
