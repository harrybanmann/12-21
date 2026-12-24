// Welt-Hintergrund V10 (Grafik-Chat, Harry 29.11.2026): ein Hochformat-Bild je Zeitalter mit einer Straße unten.
// Ersetzt die alten vier Ebenen (Berge, Wolken, Häuser, Straße). Die Füße stehen auf der Straße
// (in der Vorschau bei 90,5 % der Bildhöhe). Die Dieb-Seite bekommt einen dunklen Nacht-Schleier.
// Dateien: bilder/welt2/z<Zeitalter>.jpg

let canvas = null;
let g = null;
let szeneEl = null;
let welt = null;
let schluessel = "";
let version = "";
let groesse = "";
const cache = {};
const FUSS_Y = 0.905; // Anteil der Bildhöhe, auf dem die Figuren stehen
// Z01 in 4 Heilungsstufen (Grafik-Chat TASK-163, Harry "Z01 einbauen" 21.12.2026): 1152x2048, Standlinie y 1800.
const HEIL_FUSS_Y = 1800 / 2048;
let heil = 1, nrJetzt = 0, nachtJetzt = false;

function laden(src) {
  return new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = src;
  });
}

// Bodenlinie: Unterkante der Arena (dort stehen die Füße), gemessen in CSS-Pixeln der Szene.
function bodenY(hoehe) {
  const arena = document.getElementById("arena");
  if (!arena || !szeneEl) return hoehe * 0.85;
  const a = arena.getBoundingClientRect();
  const s = szeneEl.getBoundingClientRect();
  return Math.min(hoehe - 4, Math.max(hoehe * 0.5, a.bottom - s.top - 6));
}

function zeichnen() {
  if (!canvas || !welt) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const B = szeneEl.clientWidth;
  const H = szeneEl.clientHeight;
  if (!B || !H) return;
  const boden = bodenY(H);
  const k = [B, H, boden, dpr, schluessel].join("|");
  if (k === groesse) return; // Bild steht still, nur bei Größenänderung neu zeichnen
  groesse = k;
  canvas.width = Math.round(B * dpr);
  canvas.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const img = welt.img;
  // So groß, dass die Straße auf der Bodenlinie liegt; mindestens so breit wie die Szene.
  let s = boden / (welt.fussY * img.height);
  if (img.width * s < B) s = B / img.width;
  const w = img.width * s, h = img.height * s;
  const x = (B - w) / 2;
  const y = boden - welt.fussY * h;
  g.fillStyle = "#1a1712";
  g.fillRect(0, 0, B, H);
  g.drawImage(img, x, y, w, h);
  // Lücke unter dem Bild (sehr hohe Szene) mit der untersten Bildzeile füllen
  if (y + h < H) g.drawImage(img, 0, img.height - 2, img.width, 2, x, y + h - 1, w, H - (y + h) + 1);
  // Lücke über dem Bild mit der obersten Bildzeile füllen
  if (y > 0) g.drawImage(img, 0, 0, img.width, 2, x, 0, w, y + 1);
  if (welt.nacht) {
    g.fillStyle = "rgba(10, 14, 48, 0.5)";
    g.fillRect(0, 0, B, H);
  }
}

let beobachter = null;
export function weltVersion(v) {
  version = v;
}

// Zeigt die Welt für Zeitalter nr; nacht = Dieb-Seite. Gibt false zurück, wenn es kein Bild gibt.
export async function weltZeigen(szene, nr, nacht) {
  szeneEl = szene;
  nrJetzt = nr;
  nachtJetzt = nacht;
  const datei = nr === 1 ? "z01-stufe" + heil : "z" + nr;
  const s = datei + (nacht ? "n" : "t");
  if (s === schluessel && welt) return true;
  schluessel = s;
  if (!cache[datei]) cache[datei] = laden(`bilder/welt2/${datei}.jpg?v=${version}`);
  const img = await cache[datei];
  if (schluessel !== s) return !!img; // inzwischen anderes Zeitalter gewählt
  if (!img) {
    welt = null;
    if (canvas) canvas.remove();
    canvas = null;
    szene.classList.remove("mit-welt");
    return false;
  }
  if (!canvas || !canvas.isConnected) {
    canvas = document.createElement("canvas");
    canvas.id = "welt";
    canvas.setAttribute("aria-hidden", "true");
    g = canvas.getContext("2d");
    szene.prepend(canvas);
  }
  welt = { img, nacht, fussY: nr === 1 ? HEIL_FUSS_Y : FUSS_Y };
  groesse = "";
  szene.classList.add("mit-welt");
  zeichnen();
  if (!beobachter && window.ResizeObserver) {
    beobachter = new ResizeObserver(() => requestAnimationFrame(() => zeichnen()));
    beobachter.observe(szene);
  }
  // Die Arena kann sich nach dem Aufbau noch verschieben: kurz nachzeichnen.
  setTimeout(zeichnen, 300);
  return true;
}

// Die Welt steht still (kein Vorbeiziehen mehr); bleibt für den Aufruf aus dem Kampf erhalten.
export function weltLaufen() {
  zeichnen();
}

// Heilung der Welt nach der Stufe im Zeitalter: Stufe 1-25 = Bild 1 ... ab Stufe 76 = Bild 4 (voll geheilt).
export function weltHeilung(stufe) {
  const h = Math.min(4, 1 + Math.floor((Math.max(1, stufe) - 1) / 25));
  if (h === heil) return;
  heil = h;
  if (szeneEl && nrJetzt === 1) weltZeigen(szeneEl, nrJetzt, nachtJetzt);
}
