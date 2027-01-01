// Bauplan-Moment nach dem Dungeon-Sieg (Harry 27.12.2026): Baupläne kommen groß ins Bild, zeichnen sich selbst, leuchten fertig auf und fliegen zu ihrem Reiter.
// Nur Anzeige, der Fund ist vorher gutgeschrieben. Ein Tipp oder eine Taste überspringt. „Effekte aus“ und „weniger Bewegung“: alles steht still.
import { blitzen, ruhig } from "./tipp.js?v=227";

const HOECHSTENS = 5; // so viele Karten passen auf ein kleines iPhone, der Rest steht als „+3“ darunter
let laufend = null;

const ZEICHNEN = 900;
// Umriss-Linien aus einem Bild ableiten (Harry 28.12.2026: der Bauplan zeichnet sich selbst). Nichts vorgezeichnet: neues Bild, neue Linien.
const N = 112; // Rasterweite; feiner sieht man auf einer Karte nicht

// pixel: RGBA von N × N. Gibt Linienzüge [[x, y], …] zurück, lange zuerst.
export function linien(pixel, n = N) {
  const hell = new Float32Array(n * n), st = new Float32Array(n * n), rx = new Float32Array(n * n), ry = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const a = pixel[4 * i + 3] / 255;
    hell[i] = a * (90 + 0.3 * pixel[4 * i] + 0.59 * pixel[4 * i + 1] + 0.11 * pixel[4 * i + 2]); // durchsichtig zählt als ganz dunkel, so entsteht der Außenrand
  }
  // Kanten (Sobel)
  for (let y = 1; y < n - 1; y++)
    for (let x = 1; x < n - 1; x++) {
      const i = y * n + x, h = (d) => hell[i + d];
      rx[i] = h(1 - n) + 2 * h(1) + h(1 + n) - h(-1 - n) - 2 * h(-1) - h(n - 1);
      ry[i] = h(n - 1) + 2 * h(n) + h(n + 1) - h(-n - 1) - 2 * h(-n) - h(1 - n);
      st[i] = Math.hypot(rx[i], ry[i]);
    }
  // Nur der Kamm jeder Kante bleibt
  const kamm = new Uint8Array(n * n);
  for (let y = 2; y < n - 2; y++)
    for (let x = 2; x < n - 2; x++) {
      const i = y * n + x;
      if (st[i] < 110) continue;
      const w = Math.round(Math.atan2(ry[i], rx[i]) / (Math.PI / 4)) & 3, d = [1, n + 1, n, n - 1][w];
      if (st[i] >= st[i - d] && st[i] > st[i + d]) kamm[i] = st[i] > 230 ? 2 : 1;
    }
  // Zu Linienzügen verbinden, von starken Punkten aus in beide Richtungen
  const NACHBARN = [1, n, -1, -n, n + 1, n - 1, 1 - n, -n - 1], zuege = [];
  const lauf = (i) => {
    const l = [];
    for (let weiter = i; weiter !== undefined; weiter = NACHBARN.map((d) => i + d).find((j) => kamm[j])) {
      i = weiter;
      kamm[i] = 0;
      l.push([i % n, (i / n) | 0]);
    }
    return l;
  };
  for (let i = 0; i < n * n; i++)
    if (kamm[i] === 2) {
      const hin = lauf(i), start = NACHBARN.map((d) => i + d).find((j) => kamm[j]);
      const l = start === undefined ? hin : [...lauf(start).reverse(), ...hin];
      if (l.length >= 8) zuege.push(l);
    }
  return zuege.sort((a, b) => b.length - a.length).slice(0, 60).map((l) => l.map(([x, y], i) => {
    const v = l[i - 1] || l[i], z = l[i + 1] || l[i]; // Treppen glätten
    return [(v[0] + 2 * x + z[0]) / 4, (v[1] + 2 * y + z[1]) / 4];
  }));
}

// Lädt das Bild und zeichnet seine Linien auf das Blatt. feld: Nummer im Streifen mit 13 Bildern, sonst das ganze Bild
async function zeichnen(blatt, quelle, feld, delay) {
  const lauf = blatt.animate([], { duration: ZEICHNEN, delay, fill: "both" });
  const m = new Image();
  m.src = quelle.slice(5, -2);
  await m.decode();
  const raster = Object.assign(document.createElement("canvas"), { width: N, height: N }).getContext("2d", { willReadFrequently: true });
  const b = feld == null ? m.width : m.width / 13, k = (N - 8) / Math.max(b, m.height); // Rand frei, sonst fehlt dort der Umriss
  raster.drawImage(m, (feld || 0) * b, 0, b, m.height, (N - b * k) / 2, (N - m.height * k) / 2, b * k, m.height * k);
  // Drei Stifte zugleich
  const stifte = [[], [], []];
  linien(raster.getImageData(0, 0, N, N).data).forEach((l, i) => l.forEach((p, j) => j && stifte[i % 3].push([l[j - 1], p])));
  blatt.width = blatt.height = blatt.clientWidth * Math.min(2, devicePixelRatio);
  const c = blatt.getContext("2d");
  c.scale(blatt.width / N, blatt.width / N);
  c.strokeStyle = "#fff";
  c.lineWidth = 0.9;
  c.lineCap = "round";
  const weit = [0, 0, 0];
  const bild = () => {
    if (!blatt.isConnected) return;
    const p = lauf.effect.getComputedTiming().progress ?? 0;
    c.beginPath();
    stifte.forEach((s, i) => {
      for (const bis = Math.floor(p * s.length); weit[i] < bis; weit[i]++) {
        const [von, nach] = s[weit[i]];
        c.moveTo(...von);
        c.lineTo(...nach);
      }
    });
    c.stroke();
    if (p < 1) requestAnimationFrame(bild);
  };
  bild();
}

// karten: { plan, bild, feld, groesse, stelle, farbe, name, zeile, ziel, geld } – geld = { bild, text }: doppelter Bauplan, wird zu Geld
// kurz (Auto): kleine Karten, ohne Drehen, das Spiel bleibt bedienbar. danach läuft genau einmal, auch beim Überspringen.
export function bauplanMoment(karten, kurz, danach = () => {}) {
  laufend?.();
  if (!karten.length || document.hidden) return danach();
  const still = ruhig(), zeigen = karten.slice(0, HOECHSTENS), uhren = [], neu = (klasse, wo, text) => {
    const e = document.createElement("div");
    e.className = klasse;
    if (text) e.textContent = text;
    wo.append(e);
    return e;
  };
  const buehne = neu("bp-moment" + (kurz ? " kurz" : ""), document.body);
  buehne.setAttribute("aria-hidden", "true"); // Vorlesen übernimmt der Streifen danach
  buehne.dataset.zahl = zeigen.length;
  const spaeter = (tun, ms) => uhren.push(setTimeout(tun, ms));
  const weg = () => {
    if (laufend !== weg) return;
    laufend = null;
    uhren.forEach(clearTimeout);
    removeEventListener("click", weg, true);
    removeEventListener("keydown", taste, true);
    buehne.remove();
    danach();
  };
  const taste = (e) => {
    if (!kurz) e.preventDefault(); // sonst löst Enter noch den Knopf dahinter aus
    weg();
  };
  laufend = weg;
  addEventListener("click", weg, true);
  addEventListener("keydown", taste, true);

  const feld = neu("bp-karten", buehne);
  const teile = zeigen.map((k, i) => {
    const karte = neu("bp-karte", feld), licht = neu("bp-licht", karte), blatt = neu("bp-blatt", karte);
    karte.style.setProperty("--f", k.farbe);
    const papier = neu("bp-papier", blatt), vorn = neu("bp-vorn", blatt), text = neu("bp-text", karte);
    vorn.style.backgroundImage = k.plan;
    if (k.bild) Object.assign(neu("bp-teil", vorn).style, { backgroundImage: k.bild, backgroundSize: k.groesse || "contain", backgroundPosition: k.stelle || "center" });
    neu("bp-name", text, k.name);
    neu("bp-zeile", text, k.zeile);
    const geld = k.geld && neu("bp-geld", blatt);
    if (geld) geld.style.backgroundImage = k.geld.bild;
    const zuGeld = () => {
      karte.classList.add("ist-geld");
      text.lastChild.textContent = k.geld.text;
    };
    if (still) {
      papier.remove();
      if (geld) zuGeld();
      return { k, karte, blatt };
    }
    if (kurz) {
      papier.remove();
      if (geld) zuGeld();
      karte.animate([{ transform: "translateY(30px) scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, delay: i * 60, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "backwards" });
      return { k, karte, blatt };
    }
    const ab = i * 130;
    karte.animate([{ transform: "translateY(45vh) scale(.35)", opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }], { duration: 480, delay: ab, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
    const stift = document.createElement("canvas"), fertigAb = ab + 350 + ZEICHNEN;
    papier.append(stift);
    zeichnen(stift, k.geld ? k.geld.bild : k.bild, k.feld, ab + 350).catch(() => {}); // Bild fehlt: ohne Linien weiter
    // Fertig: das Blatt blitzt auf und wird zum farbigen Teil im Rahmen der Seltenheit, Doppelte werden zu Geld
    papier.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.12)" }], { duration: 260, delay: fertigAb, easing: "ease-out", fill: "both" });
    (geld || vorn).animate([{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "scale(1.1)", offset: 0.5 }, { opacity: 1, transform: "none" }], { duration: 360, delay: fertigAb, easing: "ease-out", fill: "both" });
    if (geld) zuGeld();
    licht.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.15) rotate(18deg)", offset: 0.25 }, { opacity: 0.55, transform: "scale(1) rotate(50deg)" }], { duration: 1600, delay: fertigAb, easing: "ease-out", fill: "both" });
    text.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: fertigAb + 100, fill: "both" });
    return { k, karte, blatt };
  });
  if (karten.length > HOECHSTENS) neu("bp-mehr", buehne, "+" + (karten.length - HOECHSTENS) + " weitere");

  // Zeit zum Lesen: eine Karte 1,3 s, jede weitere 0,35 s mehr
  const fertig = kurz ? 1100 : 1000 + (zeigen.length - 1) * 130 + 1300 + (zeigen.length - 1) * 350 + (zeigen.some((k) => k.geld) ? 500 : 0) + (zeigen.some((k) => k.lang) ? 2000 : 0); // lang: neue Evo, in Ruhe lesen
  if (still) return spaeter(weg, fertig + 600);
  // Der Ablauf hängt an den Animationen, nicht an der Uhr: ruckelt das Handy, wartet das Fliegen, bis alles zu sehen war
  buehne.animate([{ opacity: 1 }, { opacity: 1 }], fertig).onfinish = () => {
    if (laufend !== weg) return;
    buehne.classList.add("fliegt");
    teile.forEach(({ k, blatt }, i) => {
      const ziel = k.ziel?.(), a = blatt.getBoundingClientRect(), b = ziel?.getBoundingClientRect();
      const wohin = b?.width ? `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.18)` : "scale(.6)";
      blatt.animate([{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: wohin, opacity: 0 }], { duration: 360, delay: i * 50, easing: "cubic-bezier(.5,0,.8,.6)", fill: "both" }).onfinish = () => {
        if (laufend !== weg) return;
        if (b?.width) blitzen(ziel);
        if (i === teile.length - 1) weg();
      };
    });
  };
  spaeter(weg, fertig * 3); // falls der Browser die Animationen anhält, etwa im Hintergrund
}
