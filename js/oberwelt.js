// Nachtliste 22: Oberwelt des Bunkers. Läuft von selbst: Gegner des Zeitalters (klein) greifen an, Geschütz schießt, Mauer hält.
// Ausschnitte [x, Breite, Höhe] aus buehne/img/gegner3-zNN.webp: Fahrzeug und Flieger (die stehen dort in einem Stück), wie GD in buehne/index.html.
const G = [[[294,392,297],[690,262,241]],[[278,385,302],[667,313,220]],[[306,383,296],[693,320,191]],[[240,381,295],[625,256,217]],[[289,384,288],[677,304,239]],[[329,396,319],[729,318,201]],[[299,391,305],[694,307,177]],[[366,385,266],[755,318,201]],[[334,399,194],[737,291,233]],[[311,367,365],[682,329,348]],[[278,398,231],[680,306,220]],[[302,396,286],[702,306,225]]];
const zwei = (n) => String(n).padStart(2, "0");
// Mehr Gegner je Welle, je höher die Mech-Evo ist.
export const wellenGroesse = (evo) => 3 + Math.min(12, Math.max(1, evo));

// Harry 25.12.: nur modern. Bilder 1-3 zeigen Holz und Armbrust, darum Stufe 1-12 auf Bild 4-12.
export const wehrBild = (stufe) => Math.max(1, stufe);
const bilder = {};
const bild = (src) => bilder[src] || (bilder[src] = Object.assign(new Image(), { src }));

export function oberwelt(canvas, werte) {
  const c = canvas.getContext("2d"), BODEN = 305;
  let gegner = [], schuesse = [], offen = 0, pause = 0, takt = 0, feuer = 0, alt = 0, laeuft = false;
  const male = (img, x, y, h) => img.complete && img.naturalWidth && c.drawImage(img, x, y - h, (h * img.naturalWidth) / img.naturalHeight, h);
  function schritt(dt, w) {
    if (!offen && !gegner.length && (pause -= dt) <= 0) (offen = wellenGroesse(w.evo)), (pause = 2);
    if (offen && (takt -= dt) <= 0) (offen--, (takt = 0.55), gegner.push({ art: Math.random() < 0.3 ? 1 : 0, x: 660, leben: 2 + Math.random() * 2, tot: 0 }));
    const lebend = gegner.filter((g) => !g.tot);
    for (const g of lebend) g.x = Math.max(205 + lebend.indexOf(g) * 9, g.x - (55 + 20 * g.art) * dt);
    // Geschütz: je Stufe schneller und stärker
    if ((feuer -= dt) <= 0 && lebend.length) {
      const ziel = lebend.reduce((a, b) => (b.x < a.x ? b : a));
      if (ziel.x < 520) (feuer = 0.6 - 0.03 * w.geschuetz), schuesse.push({ x: 150, y: BODEN - 92, ziel });
    }
    for (const s of schuesse) {
      const dx = s.ziel.x + 30 - s.x, dy = BODEN - (s.ziel.art ? 80 : 25) - s.y, d = Math.hypot(dx, dy) || 1, weg = 520 * dt;
      if (d <= weg) {
        s.weg = true;
        if (!s.ziel.tot && (s.ziel.leben -= 1 + w.geschuetz * 0.15) <= 0) s.ziel.tot = 0.001;
      } else (s.x += (dx / d) * weg), (s.y += (dy / d) * weg);
    }
    schuesse = schuesse.filter((s) => !s.weg);
    for (const g of gegner) if (g.tot) g.tot += dt;
    gegner = gegner.filter((g) => g.tot < 0.35);
  }
  function malen(w, t) {
    const grund = bild("bilder/bunker/oberwelt-z01.webp");
    c.clearRect(0, 0, 640, 360);
    if (grund.complete && grund.naturalWidth) c.drawImage(grund, 0, 0, 640, 360);
    male(bild("bilder/bunker/mauer-" + zwei(wehrBild(w.mauer)) + ".webp"), 135, BODEN + 8, 80);
    male(bild("bilder/bunker/geschuetz-" + zwei(wehrBild(w.geschuetz)) + ".webp"), 82, BODEN - 62, 56);
    const blatt = bild("buehne/img/gegner3-z" + zwei(w.za) + ".webp");
    for (const g of gegner) {
      const [x, b, h] = G[w.za - 1][g.art], hoch = g.art ? 58 : 68, breit = (hoch * b) / h;
      // Flieger schweben höher, Fahrzeuge rumpeln am Boden
      const huepf = g.tot ? -g.tot * 60 : g.art ? 55 + Math.sin(t / 200 + g.x / 40) * 7 : Math.abs(Math.sin(t / 120 + g.x / 20)) * 2;
      c.globalAlpha = g.tot ? Math.max(0, 1 - g.tot / 0.35) : 1;
      if (blatt.complete && blatt.naturalWidth) c.drawImage(blatt, x, 0, b, h, g.x, BODEN - hoch - huepf, breit, hoch);
    }
    c.globalAlpha = 1;
    c.fillStyle = "#ffd66b";
    for (const s of schuesse) c.fillRect(s.x - 5, s.y - 2, 10, 4);
  }
  function bildlauf(t) {
    // Akku: nur solange sichtbar, etwa 20 Bilder je Sekunde; bei Effekte „aus“ ein Standbild.
    if (!canvas.offsetParent || document.hidden) return void (laeuft = false);
    if (window.EFFEKTE !== "aus") requestAnimationFrame(bildlauf);
    else laeuft = false;
    if (t - alt < 48) return;
    const w = werte(), dt = Math.min(0.1, (t - alt) / 1000);
    alt = t;
    if (window.EFFEKTE !== "aus") schritt(dt, w);
    malen(w, t);
  }
  return () => {
    if (laeuft) return;
    laeuft = true;
    requestAnimationFrame(bildlauf);
    if (window.EFFEKTE === "aus") setTimeout(() => ((alt = 0), requestAnimationFrame(bildlauf)), 600); // Bilder nachladen
  };
}
