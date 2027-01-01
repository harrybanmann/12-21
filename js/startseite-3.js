import { LOGO, MECH, funken } from "./startseite-w.js?v=222";

const ARM = (s) => `<div class="arm ${s}"><i class="oa"><i class="ua"><i class="gr"><i class="bo"></i><i class="bu"></i></i></i></i></div>`;
const B = "bilder/startseiten/3/";
const GRAD = 180 / Math.PI, REICH = 100, GREIFER = 71;
const weich = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (u * 6 - 15) + 10); };
// Gelenkwinkel, damit die Greiferspitze (dx, dy) trifft; gleiche Rechnung wie js/zentrale-arme.js im Spiel
function winkel(dx, dy, n) {
  const g = n / GRAD, hx = dx - GREIFER * Math.cos(g), hy = dy - GREIFER * Math.sin(g), w = Math.min(2 * REICH - 1, Math.hypot(hx, hy)), r = Math.atan2(hy, hx), k = Math.acos(w / 2 / REICH);
  return [(r - k) * GRAD, 2 * k * GRAD, n - (r + k) * GRAD];
}

export default () => {
  const f = funken(200);
  const eben = (k, n, p) => `<picture><source media="(orientation:landscape)" srcset="${B}${n}-quer.webp"><img class="${k}" fetchpriority="${p}" src="${B}${n}-hoch.webp" alt=""></picture>`;
  const aus = LOGO.match(/<img class="logo-aus"[^>]*>/)[0], halb = (s) => `<div class="haelfte ${s} voll"><img class="platte" fetchpriority="low" src="${B}schild.webp" alt="">${aus}</div>`;
  const logo = LOGO.replace(aus, halb("links") + halb("rechts") + '<div class="naht"></div>');
  const html = `<div class="kamera">${eben("flaeche", "hinten", "high")}<div class="schatten voll"></div><div class="haenger"><div class="kegel"></div></div>${MECH}${logo}<div class="schein voll"></div>${ARM("l")}${ARM("r")}<div class="haenger vorn"><div class="kegel"></div><img src="${B}lampe.webp" alt=""></div>${eben("bank", "bank", "low")}<canvas></canvas></div>`;
  // Punkte in Logo-Breiten von der Logo-Mitte; Arm r ist gespiegelt, x zählt immer zur eigenen Seite
  const quer = innerWidth > innerHeight, ANSATZ = quer ? -.62 : .55, RUHE = quer ? [1.12, -.42, 40] : [.98, .62, 50], KNOPF = [.64, 0, 0], OBEN = [.0, -.6, 28], UNTEN = [.0, .6, -22];
  let raus = 0, krachen = false, besuch = null, naechster = 5200;
  const wo = { l: RUHE, r: RUHE };
  const zwischen = (a, b, u) => a.map((x, i) => x + (b[i] - x) * weich(u));

  function auftritt({ an, s }) {
    s.classList.add("auftritt");
    const zu = { easing: "cubic-bezier(.5,0,.6,1)" };
    an(".links", [{ transform: "translateX(-170%)" }, { transform: "none" }], 0, 900, zu);
    an(".rechts", [{ transform: "translateX(170%)" }, { transform: "none" }], 0, 900, zu);
    an(".kamera", [0, 7, -5, 3, -1, 0].map((y) => ({ transform: `translateY(${y}px)` })), 890, 380, { easing: "linear" });
    an(".naht", [{ transform: "scaleY(0)", opacity: 1 }, { transform: "none", opacity: 1, offset: .55 }, { transform: "none", opacity: 0 }], 1250, 1550, { easing: "linear" });
    an(".schein", [.0, .5, .25, .6, .3, .55, .2, .5, 0].map((opacity) => ({ opacity })), 1250, 900, { easing: "linear" });
    an(".logo-an", [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: .1, offset: .35 }, { opacity: 1, offset: .55 }, { opacity: .5, offset: .7 }, { opacity: 1 }], 2250, 600, { easing: "linear" });
    an(".logo-schein", [{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: .55 }], 0, 2900, { easing: "linear" }).onfinish = (e) => e.target.cancel();
    an(".gesicht", [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "scaleY(.05)", offset: .3 }, { opacity: 1, transform: "none" }], 2650, 420).onfinish = (e) => e.target.cancel();
    an(".tippen", [{ transform: "translate(-50%,60px)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1 }], 2150, 450);
  }

  function jedes(t, { $ }) {
    const l = $(".logo"), b = l.offsetWidth, cx = l.offsetLeft + b / 2, cy = l.offsetTop + b / 2, W = innerWidth;
    const weit = W / 2 + 70, k = weit / 235;
    if (raus) { const u = (t - raus) / 260; for (const s of "lr") wo[s] = zwischen(wo[s], KNOPF, u); }
    else if (t < 900) { const x = .64 + 1.7 * (1 - bezier(t / 900)); wo.l = wo.r = [x, 0, 0]; }
    else if (t < 3000) {
      wo.l = t < 2250 ? KNOPF : zwischen(KNOPF, RUHE, (t - 2250) / 650);
      wo.r = t < 1250 ? zwischen(KNOPF, OBEN, (t - 930) / 300) : t < 2100 ? [0, -.6 + 1.2 * (t - 1250) / 850, 28 - 50 * (t - 1250) / 850] : zwischen(UNTEN, RUHE, (t - 2150) / 700);
    } else {
      // Schleife: abwechselnd kommt ein Arm zurück und schweißt am Rand nach
      if (t > naechster) { const s = Math.random() < .5 ? "l" : "r", a = (Math.random() - .5) * 1.7; besuch = { s, ab: t, ziel: [.58 * Math.cos(a), .58 * Math.sin(a), 20] }; naechster = t + 5200; }
      wo.l = wo.r = RUHE;
      if (besuch) { const u = t - besuch.ab; if (u > 3600) besuch = null; else wo[besuch.s] = u < 1200 ? zwischen(RUHE, besuch.ziel, u / 1200) : u < 2200 ? besuch.ziel : zwischen(besuch.ziel, RUHE, (u - 2200) / 1300); }
    }
    for (const s of "lr") {
      const v = s === "l" ? 1 : -1, sx = cx - v * weit, sy = cy + b * ANSATZ, p = wo[s];
      // im Ruhestand atmen die Arme ganz leicht
      const ruht = p === RUHE ? Math.sin(t / 1400 + (v > 0 ? 0 : 2)) * 2.5 : 0;
      const [o, u, g] = winkel((weit - p[0] * b) / k, (p[1] - ANSATZ) * b / k + ruht, p[2]);
      const a = $(".arm." + s); a.style.transform = `translate(${sx}px,${sy}px) scale(${v * k},${k})`;
      const oa = a.firstElementChild, ua = oa.firstElementChild, gr = ua.firstElementChild;
      oa.style.transform = `rotate(${o}deg)`; ua.style.transform = `rotate(${u}deg)`; gr.style.transform = `rotate(${g}deg)`;
      const zu = p === KNOPF || t < 900 ? 12 : 0; gr.children[0].style.transform = `rotate(${zu}deg)`; gr.children[1].style.transform = `rotate(${-zu}deg)`;
    }
  }
  // Flug der Hälften: gleiche Kurve wie oben, cubic-bezier(.5,0,.6,1)
  const bezier = (x) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, q = 1.5 * m * (1 - m) ** 2 + 1.8 * m * m * (1 - m) + m ** 3; q < x ? a = m : b = m; } return 3 * a * a * (1 - a) + a ** 3; };

  function zeichne(z, t, dt, B, H, { $ }) {
    const l = $(".logo"), b = l.offsetWidth, cx = l.offsetLeft + b / 2, cy = l.offsetTop + b / 2;
    if (t > 890 && !krachen) { krachen = true; for (const y of [-.58, -.2, .2, .58]) f.stoss(14, cx, cy + y * b, { v: [120, 520], leben: [.3, .8] }); }
    const schweiss = (x, y) => { f.stoss(5, x, y, { v: [90, 460], leben: [.35, 1], g: 700, farbe: Math.random() < .4 ? "255,240,205" : "255,170,70" }); const g = z.createRadialGradient(x, y, 0, x, y, b * .22); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.12, "rgba(190,225,255,.9)"); g.addColorStop(.4, "rgba(255,170,80,.28)"); g.addColorStop(1, "rgba(255,120,20,0)"); z.globalAlpha = .6 + Math.random() * .4; z.fillStyle = g; z.fillRect(x - b * .3, y - b * .3, b * .6, b * .6); z.globalAlpha = 1; };
    if (t > 1250 && t < 2100) schweiss(cx, cy + (-.6 + 1.2 * (t - 1250) / 850) * b);
    if (besuch && !raus) { const u = t - besuch.ab; if (u > 1250 && u < 2150 && Math.random() < .85) schweiss(cx + (besuch.s === "l" ? -1 : 1) * besuch.ziel[0] * b, cy + besuch.ziel[1] * b); }
    if (raus && t - raus > 280 && t - raus < 520) f.stoss(12, cx, cy + (Math.random() - .5) * b, { v: [100, 600] });
    f.zeichne(z, dt);
  }

  // Die Arme packen das Schild und ziehen Schild und Werkstatt wie ein Tor auseinander
  function uebergang({ an, $, s }) {
    raus = performance.now() - los();
    an(".tippen", [{ opacity: 1 }, { opacity: 0 }], 0, 200);
    setTimeout(() => {
      const k = $(".kamera"); s.style.background = "none"; $(".tippen").remove();
      const zwei = k.cloneNode(true); s.append(zwei);
      for (const [e, v] of [[k, -1], [zwei, 1]]) {
        e.style.clipPath = v < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)";
        an(e, [{ transform: "none" }, { transform: `translateX(${v * 1.5}%)`, offset: .25 }, { transform: `translateX(${v * 55}%)` }], 0, 620, { easing: "cubic-bezier(.5,0,.8,.6)" });
      }
    }, 330);
    return 970;
  }
  let anfang = performance.now();
  const los = () => anfang;
  return { html, auftritt, jedes: (t, w) => { anfang = performance.now() - t; jedes(t, w); }, zeichne, uebergang, dauer: 3100 };
};
