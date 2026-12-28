// Bewegte Story-Karten (Harry 28.12.: „nicht so starr“). Je Karte ein Eintrag: Ebenen und Effekte, alles in Bildpunkten von 756 x 1344.
// Ebenen liegen als <karte>-<ebene>.webp in bilder/geschichte/leben/. Fehlt eine, bleibt das normale Bild stehen.
const B = 756, H = 1344, TIEFE = { hinten: 0.25, gegner: 0.4, mitte: 0.6, vorne: 1 };
// „gegner“ hat keine Datei: Portal, Gegner und Schlachtkreuzer kommen aus den Bildern der Kampf-Bühne und stehen zwischen hinten und mitte
export const LEBEN = {
  "schweissen-2": {
    boden: 800,
    ebenen: ["hinten", "mitte"],
    fx: [
      { art: "licht", e: "hinten", x: 540, y: 190, r: 230, farbe: "255,205,120", takt: "lampe", s: 0.35 },
      { art: "staub", e: "hinten", x: 540, y: 330, b: 330, h: 330, n: 22 },
      { art: "schweissen", e: "mitte", x: 375, y: 668, boden: 812 },
    ],
  },
  "z11-2": {
    boden: 760,
    ebenen: ["hinten", "mitte", "vorne"],
    fx: [
      { art: "riss", e: "hinten", von: [368, 235], bis: [600, 5], farbe: "165,130,255" },
      { art: "kreuzer", e: "gegner", bild: "s/kreuzer/z11.webp", y: 150, b: 430 },
      { art: "portal", e: "gegner", bild: "img/gegner3-z11.webp", x: 625, y: 500, h: 250, gegner: [
        { aus: [278, 0, 398, 231], b: 165, von: 620, nach: [575, 604], ab: 3 },
        { aus: [680, 0, 306, 220], b: 112, von: 520, nach: [445, 335], ab: 4.6, fliegt: true },
      ] },
      { art: "rauch", e: "hinten", x: 135, y: 120, r: 60 },
      { art: "rauch", e: "hinten", x: 335, y: 335, r: 34 },
      { art: "feuer", e: "hinten", x: 128, y: 455, r: 85 },
      { art: "feuer", e: "hinten", x: 690, y: 290, r: 60 },
      { art: "feuer", e: "vorne", x: 675, y: 700, r: 90 },
      { art: "feuer", e: "vorne", x: 52, y: 712, r: 45 },
      { art: "licht", e: "mitte", x: 410, y: 460, r: 70, farbe: "255,90,30", takt: "puls", s: 0.4 },
      { art: "licht", e: "mitte", x: 362, y: 698, r: 90, farbe: "255,110,30", takt: "puls", s: 0.3 },
      { art: "asche", e: "vorne", x: 378, y: 450, b: 756, h: 900, n: 34 },
    ],
  },
  "z12-3": {
    boden: 890,
    ebenen: ["hinten", "mitte"],
    fx: [
      { art: "licht", e: "hinten", x: 400, y: 425, r: 260, farbe: "255,40,30", takt: "alarm", s: 0.6 },
      { art: "licht", e: "mitte", x: 172, y: 565, r: 170, farbe: "150,215,255", takt: "schirm", s: 0.28 },
      { art: "licht", e: "mitte", x: 236, y: 760, r: 16, farbe: "120,255,90", takt: "blink", s: 0.9 },
      { art: "licht", e: "mitte", x: 195, y: 744, r: 13, farbe: "255,80,50", takt: "blink", s: 0.9 },
      { art: "licht", e: "mitte", x: 256, y: 688, r: 26, farbe: "255,220,110", takt: "blink", s: 0.5 },
      { art: "staub", e: "hinten", x: 420, y: 330, b: 600, h: 500, n: 18 },
    ],
  },
};
// Kamerafahrt: vorne bewegt sich mehr als hinten, um den Boden herum, damit niemand rutscht. Der Rand bleibt immer verdeckt.
export function lage(ebene, t, boden = 760) {
  const z = TIEFE[ebene], nah = 0.5 - 0.5 * Math.cos((t * 2 * Math.PI) / 26), s = 1.04 + 0.05 * z * nah;
  return { s, x: 14 * z * Math.sin((t * 2 * Math.PI) / 19), y: 0, ox: B / 2, oy: boden };
}
// Portal-Runde von 17 s: aufbrechen, Gegner treten heraus, der Mech trifft sie, das Portal schließt sich
export const RUNDE = 17;
export const portalAuf = (t) => Math.max(0, Math.min(1, (t - 0.8) / 1.6, (9 - t) / 1.1));
// Weg eines Gegners: u 0 bis 1 vom Portal zum Platz, tot ab dem Treffer
export const gegnerWeg = (t, ab) => ({ u: Math.max(0, Math.min(1, (t - ab) / 2.4)), tot: Math.max(0, t - ab - 9.5) });
const sprung = (n) => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1; // fester Zufall 0 bis 1
const weich = (t, tempo, k) => { const i = Math.floor(t * tempo), u = t * tempo - i; return sprung(i + k) * (1 - u) + sprung(i + 1 + k) * u; };
export const TAKT = {
  lampe: (t, k) => 0.75 + 0.2 * weich(t, 3, k) - (sprung(Math.floor(t * 9) + k) > 0.985 ? 0.5 : 0),
  puls: (t, k) => 0.5 + 0.5 * Math.sin(t * 2.2 + k),
  alarm: (t) => Math.max(0, Math.sin(t * 2.6)) ** 2,
  schirm: (t, k) => 0.55 + 0.45 * weich(t, 7, k),
  blink: (t, k) => (sprung(Math.floor(t * 1.6 + k) + k) > 0.45 ? 1 : 0.1),
};
const sparsam = () => window.EFFEKTE === "sparsam"; // halb so viele Teilchen
export const lebendig = () => window.EFFEKTE !== "aus" && !matchMedia("(prefers-reduced-motion: reduce)").matches;

function maler(unten, oben, karte, ordner) {
  let g = oben;
  const buehnenBild = {};
  for (const { bild } of karte.fx) if (bild) buehnenBild[bild] = Object.assign(new Image(), { src: ordner + bild });
  // Spielbilder sind hell gemalt, die Karten dunkel: einmal abdunkeln, dann aus der Zeichenfläche malen
  const da = (b) => {
    const i = buehnenBild[b];
    if (i.getContext) return true;
    if (!i.complete || !i.naturalWidth) return false;
    const c = Object.assign(document.createElement("canvas"), { width: i.naturalWidth, height: i.naturalHeight }), q = c.getContext("2d");
    q.drawImage(i, 0, 0);
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "rgba(14,20,34,.38)";
    q.fillRect(0, 0, c.width, c.height);
    buehnenBild[b] = c;
    return true;
  };
  const zufall = (a, b) => a + Math.random() * (b - a), teile = [];
  const wolke = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), w = wolke.getContext("2d"), v = w.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, "rgba(70,66,70,.55)");
  v.addColorStop(1, "rgba(70,66,70,0)");
  w.fillStyle = v;
  w.fillRect(0, 0, 64, 64);
  const schein = (x, y, r, farbe, a) => {
    if (a <= 0) return;
    const v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, `rgba(${farbe},${a})`);
    v.addColorStop(0.35, `rgba(${farbe},${a * 0.4})`);
    v.addColorStop(1, `rgba(${farbe},0)`);
    g.fillStyle = v;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  const funke = (e, x, y, vx, vy, bis, farbe, boden) => teile.length < 120 && !(sparsam() && Math.random() < 0.5) && teile.push({ e, x, y, vx, vy, bis, farbe, boden, alt: 0 });
  const zacke = (x1, y1, x2, y2, farbe, breite) => {
    g.beginPath();
    g.moveTo(x1, y1);
    for (let i = 1; i < 9; i++) g.lineTo(x1 + ((x2 - x1) * i) / 9 + zufall(-12, 12), y1 + ((y2 - y1) * i) / 9 + zufall(-12, 12));
    g.lineTo(x2, y2);
    for (const [f, b] of [[`rgba(${farbe},.5)`, breite * 3], ["#fff", breite]]) (g.strokeStyle = f), (g.lineWidth = b), g.stroke();
  };
  const ART = {
    licht: (f, t, d, k) => schein(f.x, f.y, f.r, f.farbe, f.s * TAKT[f.takt](t, k)),
    feuer(f, t, d, k) {
      const a = weich(t, 6, k);
      schein(f.x, f.y, f.r * (0.9 + 0.3 * a), "255,130,40", 0.3 + 0.35 * a);
      if (Math.random() < d * 5) funke(f.e, f.x + zufall(-0.4, 0.4) * f.r, f.y, zufall(-12, 12), zufall(-90, -45), zufall(0.9, 1.8), "255,170,70");
    },
    rauch(f, t, d, k) {
      g.globalCompositeOperation = "source-over";
      for (let i = 0; i < 5; i++) {
        const u = (t / 7 + i / 5 + sprung(k)) % 1, r = f.r * (0.7 + 1.5 * u);
        g.globalAlpha = 0.8 * Math.sin(Math.PI * u);
        g.drawImage(wolke, f.x + 18 * Math.sin(i * 2 + u * 3) - r, f.y - 110 * u - r, 2 * r, 2 * r);
      }
    },
    staub: (f, t) => flocken(f, t, "255,230,180", 0.45, 1.7, -7),
    asche: (f, t) => flocken(f, t, "255,150,80", 0.7, 2.2, 26),
    schnee: (f, t) => flocken(f, t, "255,255,255", 0.8, 3, 40),
    schweissen(f, t, d, k) {
      const an = t % 5.5 < 4, a = an ? 0.55 + 0.45 * sprung(Math.floor(t * 22)) : 0.12;
      schein(f.x, f.y, 210, "120,190,255", 0.75 * a);
      schein(f.x, f.y, 42, "255,255,255", a);
      schein(f.x, f.boden, 120, "120,190,255", 0.25 * a);
      if (an) for (let n = d * 60; n > Math.random(); n--) funke(f.e, f.x, f.y, zufall(-150, 150), zufall(-190, 40), zufall(0.4, 1), "255,205,110", f.boden + zufall(-12, 12));
    },
    kreuzer(f, t) {
      if (!da(f.bild)) return;
      const i = buehnenBild[f.bild], h = (f.b * i.height) / i.width, weg = B + 2 * f.b, x = B + 40 - ((t * 34 + 150) % weg), y = f.y + 7 * Math.sin(t * 0.7) - h / 2;
      g.globalCompositeOperation = "source-over";
      g.drawImage(i, x, y, f.b, h);
      g.globalCompositeOperation = "lighter";
      for (const [n, a] of [0.38, 0.52, 0.64].entries()) schein(x + f.b * 0.97, y + h * a, f.b * 0.09, "190,120,255", 0.5 + 0.3 * weich(t, 9, n));
    },
    portal(f, zeit, d) {
      const t = zeit % RUNDE, a = portalAuf(t), rx = f.h * 0.27, ry = f.h * 0.43;
      if (a > 0) {
        schein(f.x, f.y, f.h * 0.75, "255,50,25", 0.45 * a);
        if (a < 0.5) for (let i = 0; i < 4; i++) { const w = 1.57 * (i % 2 ? 1 : -1) + sprung(i) - 0.5; zacke(f.x, f.y, f.x + Math.cos(w) * rx * 1.6 * a * 2, f.y + Math.sin(w) * ry * 2 * a, "255,60,25", 1.6); }
        const u = (a - 0.35) / 0.65, wirbel = u > 0 && document.querySelector("iframe")?.contentWindow?.pbild?.(zeit, 1);
        if (wirbel) {
          const sx = Math.max(0.05, Math.min(1, u * 1.6 - 0.5)), sy = Math.min(1, u * 1.5);
          g.globalCompositeOperation = "source-over";
          g.globalAlpha = Math.min(1, u * 2.5);
          g.drawImage(wirbel, f.x - rx * 1.5 * sx, f.y - ry * 1.5 * sy, rx * 3 * sx, ry * 3 * sy);
          g.globalAlpha = 1;
        }
      }
      if (!da(f.bild)) return;
      for (const q of f.gegner) {
        const { u, tot } = gegnerWeg(t, q.ab), [ax, ay, ab, ah] = q.aus, e = u * u * (3 - 2 * u);
        if (!u || tot > 0.35) continue;
        const h = (q.b * ah) / ab, x = f.x + q.b * 0.6 + (q.nach[0] - f.x - q.b * 0.6) * e, y = q.von + (q.nach[1] - q.von) * e * (q.fliegt ? e : 1) + (q.fliegt ? 6 * Math.sin(t * 2.6) : 0.8 * Math.sin(t * 40) * (u < 1));
        g.save();
        if (u < 1) {
          g.beginPath(); // noch im Portal: nur links seiner Mitte zu sehen, wie im Kampf
          g.rect(-B, -H, f.x + B, 3 * H);
          g.ellipse(f.x, f.y, rx * 0.5, ry * 0.93, 0, -Math.PI / 2, Math.PI / 2);
          g.clip();
        }
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 1 - tot / 0.35;
        g.drawImage(buehnenBild[f.bild], ax, ay, ab, ah, x - q.b / 2, y - h, q.b, h);
        g.restore();
        if (tot) {
          g.globalCompositeOperation = "lighter";
          schein(x, y - h / 2, q.b * (0.7 + 2 * tot), "255,190,110", 1 - tot / 0.4);
          for (let i = 0; i < 5; i++) funke(f.e, x, y - h / 2, zufall(-190, 190), zufall(-210, 60), zufall(0.5, 1.1), "255,170,80", q.nach[1] + (q.fliegt ? 260 : 6));
        }
      }
    },
    riss(f, t, d, k) {
      const [x1, y1] = f.von, [x2, y2] = f.bis, a = weich(t, 4, k);
      schein((x1 + x2) / 2 + 30, (y1 + y2) / 2 - 20, 190, f.farbe, 0.18 + 0.22 * a);
      if (sprung(Math.floor(t * 8) + k) > 0.8) {
        zacke(x1, y1, x2, y2, f.farbe, 1.6);
        const u = zufall(0.2, 0.9), x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
        zacke(x, y, x + zufall(-130, 130), y + zufall(20, 110), f.farbe, 1);
      }
    },
  };
  function flocken(f, t, farbe, a, r, fall) {
    for (let i = 0, n = sparsam() ? f.n / 2 : f.n; i < n; i++) {
      const v = 0.6 + 0.8 * sprung(i + 5), u = (((sprung(i) * f.h + t * fall * v) % f.h) + f.h) % f.h, rand = Math.min(1, (6 * u) / f.h, 6 - (6 * u) / f.h);
      g.fillStyle = `rgba(${farbe},${a * rand * (0.5 + 0.5 * Math.sin(t * 1.3 + i))})`;
      g.beginPath();
      g.arc(f.x - f.b / 2 + sprung(i + 9) * f.b + 16 * Math.sin(t * 0.5 + i), f.y - f.h / 2 + u, r * (0.6 + 0.6 * sprung(i + 3)), 0, 7);
      g.fill();
    }
  }
  const wahl = (e, aufEbene) => {
    g = e === "hinten" || e === "gegner" ? unten : oben; // Licht und Feuer hinter den Figuren bleiben dahinter
    aufEbene(g, e);
  };
  return (t, d, aufEbene) => {
    karte.fx.forEach((f, k) => {
      wahl(f.e, aufEbene);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "lighter";
      ART[f.art](f, t, d, k * 7.3);
    });
    for (const p of teile) {
      p.alt += d;
      if (p.boden) p.vy += 420 * d;
      p.x += p.vx * d;
      p.y += p.vy * d;
      if (p.boden && p.y > p.boden) (p.y = p.boden), (p.vy *= -0.35);
      wahl(p.e, aufEbene);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.max(0, 1 - (p.alt / p.bis) ** 2);
      g.strokeStyle = `rgb(${p.farbe})`;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(p.x - p.vx * 0.05 - 1, p.y - p.vy * 0.05);
      g.stroke();
    }
    for (let i = teile.length; i--; ) if (teile[i].alt >= teile[i].bis) teile.splice(i, 1);
  };
}

// box = offene Karte. Das normale Bild steht schon darin; erst wenn alle Ebenen da sind, blendet das bewegte darüber ein.
export async function storyLeben(box, name, ordner = "bilder/geschichte/leben/", buehne = "buehne/") {
  box.querySelector(".sl")?.remove();
  box.classList.remove("lebt", "ruht");
  const karte = LEBEN[name];
  if (!karte) return;
  if (!lebendig()) return box.classList.add("ruht");
  const sl = document.createElement("div"), feld = document.createElement("div");
  sl.className = "sl";
  sl.setAttribute("aria-hidden", "true");
  const bilder = karte.ebenen.map((e) => Object.assign(new Image(), { alt: "", src: ordner + name + "-" + e + ".webp" }));
  const [cu, c] = [0, 1].map(() => Object.assign(document.createElement("canvas"), { width: 504, height: 896 }));
  feld.append(bilder[0], cu, ...bilder.slice(1), c);
  sl.append(feld);
  box.prepend(sl);
  try {
    await Promise.all(bilder.map((b) => b.decode()));
  } catch {
    return sl.remove();
  }
  if (!sl.isConnected) return;
  box.classList.add("lebt");
  const flaechen = [cu, c].map((x) => x.getContext("2d")), malen = maler(...flaechen, karte, buehne);
  let vorher = 0, t = 0;
  const bild = (jetzt) => {
    if (!sl.isConnected) return;
    if (box.hidden || !lebendig()) return sl.remove(), box.classList.replace("lebt", "ruht");
    requestAnimationFrame(bild);
    if (jetzt - vorher < 30) return; // Akku: rund 30 Bilder je Sekunde
    const d = Math.min(0.1, (jetzt - vorher) / 1000);
    vorher = jetzt;
    t += d;
    const orte = Object.fromEntries(Object.keys(TIEFE).map((e) => [e, lage(e, t, karte.boden)]));
    karte.ebenen.forEach((e, i) => {
      const o = orte[e];
      bilder[i].style.transformOrigin = `50% ${(100 * o.oy) / H}%`;
      bilder[i].style.transform = `translate3d(${(100 * o.x) / B}%,${(100 * o.y) / H}%,0) scale(${o.s})`;
    });
    for (const g of flaechen) g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, c.width, c.height);
    malen(t, d, (g, e) => {
      const o = orte[e], k = c.width / B;
      g.setTransform(k * o.s, 0, 0, k * o.s, k * (o.ox + o.x - o.ox * o.s), k * (o.oy + o.y - o.oy * o.s));
    });
  };
  requestAnimationFrame(bild);
}
