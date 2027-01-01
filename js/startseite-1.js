import { start, LOGO, blitz, funken } from "./startseite-w.js?v=224";

const B = "bilder/startseiten/1/";
const WINKEL = -40.8, dreh = `rotate(${WINKEL}deg)`, zurueck = `rotate(${-WINKEL}deg)`;
const ebene = (k, n) => `<picture><source media="(orientation:landscape)" srcset="${B}${n}-quer.webp"><img class="flaeche ${k}" fetchpriority="high" src="${B}${n}-hoch.webp" alt=""></picture>`;
const html = `<div class="kamera">${ebene("himmel", "himmel")}<div class="wetter voll"></div><div class="licht voll"></div><div class="szene"><div class="achse"><div class="rissbild voll"><img style="width:100%" fetchpriority="low" src="${B}riss.webp" alt=""><img class="glut voll" style="width:100%" fetchpriority="low" src="${B}riss.webp" alt=""></div></div></div>${ebene("ruinen", "ruinen")}<canvas></canvas>${LOGO}</div><div class="blende voll"></div>`;
export default () => {
const f = funken();
let auf = false, raus = false, naechster = 3400, rest = 0, linie;

function auftritt({ an }) {
  const spalt = (l, b) => ({ transform: `${dreh} scale(${l},${b}) ${zurueck}` });
  an(".achse", [{ ...spalt(0, .02), opacity: 1 }, { ...spalt(1, .03), offset: .3 }, { ...spalt(1, .05), offset: .52 }, { ...spalt(1.12, 1.3), offset: .72 }, spalt(1, 1)], 250, 1500, { easing: "ease-out" });
  an(".kamera", [0, 9, -7, 5, -3, 2, 0].map((x, i) => ({ transform: `translate(${x}px,${-x * .7}px) scale(${1.05 - i * .008})` })), 1080, 560, { easing: "linear" });
  an(".licht", [{ opacity: 0 }, { opacity: 1 }], 1080, 400);
  an(".blende", [{ opacity: 0 }, { opacity: .8, offset: .15 }, { opacity: 0 }], 1050, 620, { easing: "ease-out" });
  an(".logo", [{ transform: "scale(.04) rotate(-50deg)", opacity: 0 }, { transform: "scale(.2) rotate(-40deg)", opacity: 1, offset: .15 }, { transform: "scale(1.2) rotate(4deg)", opacity: 1, offset: .65 }, { transform: "scale(.96)", offset: .85 }, { transform: "none", opacity: 1 }], 1300, 950, { easing: "ease-out" });
  an(".logo-an", [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .15, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: .5, offset: .62 }, { opacity: 1 }], 2050, 650, { easing: "linear" });
  an(".logo-schein", [{ opacity: 0 }, { opacity: 1, transform: "scale(1.25)", offset: .5 }, { opacity: .55, transform: "none" }], 2300, 700).onfinish = (e) => e.target.cancel();
  an(".tippen", [{ transform: "translate(-50%,40px)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1 }], 1900, 500);
}

function zeichne(z, t, dt, B, H, { $, an }) {
  const l = $(".logo"), x = l.offsetLeft + l.offsetWidth / 2, y = l.offsetTop + l.offsetHeight / 2, b = $(".szene").offsetWidth;
  const r = (k) => [x + Math.cos(-.712) * b * k, y + Math.sin(-.712) * b * k]; // Punkt auf der Rissachse
  if (t > 250 && t < 1150 && Math.random() < .7) { const k = Math.min(1, (t - 250) / 450) * .55; blitz(z, ...r(-k), ...r(k), .9); }
  if (t > 1080 && !auf) { auf = true; f.stoss(80, x, y, { v: [150, 900], farbe: "120,235,255", g: 260, leben: [.5, 1.5], d: 3 }); }
  if (t > 1080 && t < 2000 && Math.random() < .6) { const a = Math.random() * 6.28, k = b * (.35 + Math.random() * .4); blitz(z, x, y, x + Math.cos(a) * k, y + Math.sin(a) * k, .8); }
  // Schleife: alle paar Sekunden schlägt der Riss aus, drei Bilder lang
  if (t > naechster && !raus) { naechster = t + 1100 + Math.random() * 1900; rest = 6; an(".wetter", [{ opacity: .3 }, { opacity: .05, offset: .3 }, { opacity: .22, offset: .4 }, { opacity: 0 }], 0, 420, { fill: "none" }); const p = r((Math.random() < .5 ? -1 : 1) * (.3 + Math.random() * .2)), a = Math.random() * 6.28, k = b * (.35 + Math.random() * .4); linie = [...p, p[0] + Math.cos(a) * k, p[1] + Math.sin(a) * k]; f.stoss(7, linie[2], linie[3], { v: [40, 190], farbe: "150,240,255", g: 200 }); }
  if (rest > 0) { rest--; blitz(z, ...linie, .35 + rest * .13); }
  if (t > 1600 && Math.random() < .25) { const p = r((Math.random() - .5) * .9); f.stoss(1, ...p, { v: [15, 60], farbe: "120,235,255", g: -25, leben: [1, 2.2], d: 1.8 }); }
  f.zeichne(z, dt);
}

// Der Riss zieht einen hinein: Logo voraus, dann die ganze Szene, zum Schluss Licht
function uebergang({ an, $, s }) {
  raus = true;
  $(".kamera").style.transformOrigin = `50% ${$(".logo").offsetTop + $(".logo").offsetHeight / 2}px`;
  const o = { easing: "cubic-bezier(.6,0,.9,.4)" };
  an(".tippen", [{ opacity: 1 }, { opacity: 0 }], 0, 160);
  an(".logo", [{ transform: "none" }, { transform: "scale(1.12)", offset: .25 }, { transform: "scale(0) rotate(120deg)" }], 0, 520, o);
  an(".kamera", [{ transform: "none" }, { transform: "scale(14)" }], 160, 640, o);
  an(".blende", [{ opacity: 0 }, { opacity: 1 }], 560, 240, { easing: "ease-in" });
  an(s, [{ opacity: 1 }, { opacity: 0 }], 830, 330, { easing: "ease-out" });
  return 1170;
}
return { html, auftritt, zeichne, uebergang };
};
