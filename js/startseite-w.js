// Gemeinsamer Kern der Startseiten 1 bis 5: Logo, Knopf, Zeitplan, Zeichenfläche, Übergang.
const lies = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const G = "bilder/startseiten/gemeinsam/";

export const LOGO = `<div class="logo"><img class="logo-schein" fetchpriority="low" src="${G}logo-schein.webp" alt=""><img class="logo-aus" fetchpriority="low" src="${G}logo-aus.webp" alt=""><div class="logo-an voll"><img class="voll" style="width:100%" fetchpriority="low" src="${G}logo.webp" alt="12:21"><img class="rad oben" style="position:absolute" fetchpriority="low" src="${G}rad-oben.webp" alt=""><img class="rad unten" style="position:absolute" fetchpriority="low" src="${G}rad-unten.webp" alt=""><img class="punkt voll" style="width:100%" fetchpriority="low" src="${G}logo-aus.webp" alt=""></div></div>`;

export const MECH = `<div class="mech"><img src="${G}mech-aus.webp" alt=""><img class="gesicht" src="${G}mech-gesicht.webp" alt=""></div>`;

/* html: Ebenen der Seite, auftritt(w): Bewegungen anlegen, zeichne(z, t, dt): jedes Bild, uebergang(w): Dauer in ms */
export async function start({ html, auftritt, zeichne, jedes, uebergang, dauer = 3000 }, { fertig, effekte = lies("the-game-effekte") || "voll", englisch = document.documentElement.lang === "en" } = {}) {
  const ruhig = effekte === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const s = document.createElement("div");
  s.id = "start"; s.tabIndex = 0; s.setAttribute("role", "button");
  s.innerHTML = html + `<div class="tippen"><div class="tafel">${englisch ? "Tap to start" : "Tippen zum Starten"}</div></div>`;
  s.setAttribute("aria-label", englisch ? "12:21, tap to start" : "12:21, tippen zum Starten");
  document.body.append(s);
  const $ = (q) => s.querySelector(q);
  // Bewegung mit fester Startzeit; gilt vorher schon mit ihrem ersten Bild
  const w = { s, $, an: (q, bilder, ab, lang, mehr) => {
    const e = typeof q === "string" ? $(q) : q;
    return e.animate(bilder, { delay: ab, duration: lang, fill: "both", easing: "cubic-bezier(.2,.8,.2,1)", ...mehr });
  } };
  let getippt = false, weg = false;
  const tipp = () => {
    if (getippt) return;
    getippt = true;
    if (ruhig) { s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = zu; return; }
    setTimeout(zu, uebergang(w));
  };
  const zu = () => { weg = true; s.remove(); fertig?.(); };
  s.addEventListener("click", tipp);
  s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tipp(); } });
  if (ruhig) return w;

  // Erst zeigen, wenn alles entpackt ist, sonst reißt der Auftritt auf dem Handy ab. Antippen geht schon vorher
  auftritt(w);
  for (const a of s.getAnimations({ subtree: true })) a.pause();
  await Promise.race([Promise.all([...s.querySelectorAll("img")].map((b) => b.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 2500))]);
  if (weg) return w;
  for (const a of s.getAnimations({ subtree: true })) a.play();
  setTimeout(() => s.classList.add("lebt"), dauer);

  const c = $("canvas"), z = c.getContext("2d");
  let B, H;
  const mass = () => { const d = Math.min(devicePixelRatio, effekte === "sparsam" ? 1 : 1.5); B = innerWidth; H = innerHeight; c.width = B * d; c.height = H * d; z.setTransform(d, 0, 0, d, 0, 0); };
  mass(); addEventListener("resize", mass);
  const los = performance.now(); let alt = los;
  const bild = (jetzt) => {
    if (weg) return removeEventListener("resize", mass);
    requestAnimationFrame(bild);
    jedes?.(jetzt - los, w);
    if (jetzt - alt < 30) return; // Funken brauchen nur 30 Bilder je Sekunde, das schont den Akku
    const dt = Math.min(60, jetzt - alt) / 1000; alt = jetzt;
    z.clearRect(0, 0, B, H);
    zeichne(z, jetzt - los, dt, B, H, w);
  };
  requestAnimationFrame(bild);
  return w;
}

const zufall = (a, b) => a + Math.random() * (b - a);
/* Blitz als Zickzack mit weichem Rand, ohne Unschärfe-Filter */
export function blitz(z, x1, y1, x2, y2, st, farbe = "110,235,255", dicke = 1) {
  const n = 7, p = [[x1, y1]], l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
  for (let i = 1; i < n; i++) { const v = zufall(-.11, .11) * l; p.push([x1 + (x2 - x1) * i / n + nx * v, y1 + (y2 - y1) * i / n + ny * v]); }
  p.push([x2, y2]);
  z.globalCompositeOperation = "lighter"; z.lineJoin = "round";
  z.beginPath(); p.forEach(([x, y], i) => i ? z.lineTo(x, y) : z.moveTo(x, y));
  for (const [b, a] of [[13, .12], [6, .3], [2.2, 1]]) { z.lineWidth = b * dicke; z.strokeStyle = `rgba(${b < 3 ? "225,252,255" : farbe},${a * st})`; z.stroke(); }
  z.globalCompositeOperation = "source-over";
}
/* Funken: stoss() wirft sie, zeichne() bewegt sie */
export function funken(max = 160) {
  const f = [];
  return {
    stoss(n, x, y, { v = [80, 420], w = [0, 6.283], leben = [.4, 1.1], farbe = "255,190,90", g = 500, d = 2 } = {}) {
      for (let i = 0; i < n && f.length < max; i++) { const a = zufall(...w), k = zufall(...v); f.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, l: zufall(...leben), farbe, g, d: zufall(.6, 1) * d }); }
    },
    zeichne(z, dt) {
      z.globalCompositeOperation = "lighter"; z.lineCap = "round";
      for (let i = f.length; i--;) {
        const p = f[i]; p.t += dt; if (p.t > p.l) { f.splice(i, 1); continue; }
        p.vy += p.g * dt; p.vx *= 1 - .8 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        z.strokeStyle = `rgba(${p.farbe},${1 - p.t / p.l})`; z.lineWidth = p.d;
        z.beginPath(); z.moveTo(p.x, p.y); z.lineTo(p.x - p.vx * .025, p.y - p.vy * .025 - .1); z.stroke();
      }
      z.globalCompositeOperation = "source-over";
    },
  };
}
