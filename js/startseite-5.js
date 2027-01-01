import { LOGO, funken } from "./startseite-w.js?v=223";
const B = "bilder/startseiten/5/";

// Räder greifen wirklich ineinander: gleiche Zahnbreite, Abstand und Drehlage aus der Zähnezahl der Bilder
const ZAEHNE = { 1: 56, 2: 40, 3: 24, 4: 24 }, M = .0121;
const rad = (bild, x, y, wie = "") => ({ bild, z: ZAEHNE[bild], x, y, lage: 0, tempo: 1, wie });
const daran = (a, bild, w, wie) => {
  const z = ZAEHNE[bild], d = (a.z + z) / 2 * M, g = w * Math.PI / 180;
  return { bild, z, wie, x: a.x + Math.cos(g) * d, y: a.y + Math.sin(g) * d, lage: w + 180 + (w * a.z - 180) / z - a.lage * a.z / z, tempo: -a.tempo * a.z / z };
};
const r1 = rad(1, -.3, -.44), r4 = daran(r1, 4, -14), r2 = daran(r4, 2, 24), r3 = daran(r1, 3, 98);
const u2 = rad(2, .36, .46, "fern"), u3 = daran(u2, 3, 172, "fern"), u1 = daran(u3, 1, 152, "fern");
const RAEDER = [u1, u2, u3, r3, r1, r2, r4];

export default () => {
  const f = funken(180);
  const html = `<div class="kamera"><div class="innen voll"><picture><source media="(orientation:landscape)" srcset="${B}hinten-quer.webp"><img class="flaeche" fetchpriority="high" src="${B}hinten-hoch.webp" alt=""></picture><div class="sonne voll"></div>${RAEDER.map((r) => `<div class="teil"><img class="zahn ${r.wie}" fetchpriority="low" src="${B}rad-${r.bild}.webp" alt="" style="width:calc(var(--w)*${((r.z + 2) * M).toFixed(4)});left:calc(var(--w)*${r.x.toFixed(4)});top:calc(var(--w)*${r.y.toFixed(4)});transform:rotate(${r.lage.toFixed(2)}deg)"></div>`).join("")}<div class="tiefe voll"></div><img class="teil ring" fetchpriority="low" src="${B}ring.webp" alt=""><div class="uhrwerk"><img class="teil zeiger klein" fetchpriority="low" src="${B}zeiger-klein.webp" alt=""><img class="teil zeiger gross" fetchpriority="low" src="${B}zeiger-gross.webp" alt=""></div></div><div class="teil welle"></div>${LOGO}<canvas></canvas></div>`;
  let gang, schlag = 0, raus = false, runde = 7000;
  const tempo = (v) => gang.forEach((a) => a.playbackRate = v);
  const dreh = (e, von, bis, ab, lang, weg = 7) => [e, [{ transform: `rotate(${von}deg)`, easing: "cubic-bezier(.45,0,.7,.6)" }, { transform: `rotate(${bis - 26}deg)`, offset: .82 }, { transform: `rotate(${bis - 26}deg)`, offset: .88, easing: "ease-in" }, { transform: `rotate(${bis + weg}deg)`, offset: .94 }, { transform: `rotate(${bis - weg / 3}deg)`, offset: .97 }, { transform: `rotate(${bis}deg)` }], ab, lang, { easing: "linear" }];

  function auftritt({ an, s }) {
    gang = [...s.querySelectorAll(".zahn")].map((e, i) => { const r = RAEDER[i]; return e.animate([{ transform: `rotate(${r.lage}deg)` }, { transform: `rotate(${r.lage + 360 * Math.sign(r.tempo)}deg)` }], { duration: 42000 / Math.abs(r.tempo), iterations: Infinity }); });
    tempo(9);
    an(...dreh(".gross", 126 - 1980, 126, 0, 1500)); an(...dreh(".klein", 10.5 - 165, 10.5, 0, 1500, 4));
    an(".innen", [{ transform: "scale(1.35)" }, { transform: "scale(1.02)" }], 0, 1400, { easing: "cubic-bezier(.3,0,.3,1)" }).onfinish = (e) => e.target.cancel();
    const welle = (ab, gr, st) => an(".welle", [{ transform: "scale(.25)", opacity: st }, { transform: `scale(${gr})`, opacity: 0 }], ab, 700, { easing: "cubic-bezier(.1,.6,.4,1)", fill: "none" });
    welle(1420, 4, 1); welle(2080, 2.6, .8);
    an(".kamera", [0, 8, -6, 4, -2, 0].map((y) => ({ transform: `translateY(${y}px)` })), 1420, 400, { easing: "linear" });
    an(".logo", [{ transform: "scale(3.2) rotate(35deg)", opacity: 0 }, { transform: "scale(2.2) rotate(24deg)", opacity: 1, offset: .35 }, { transform: "scale(1.03) rotate(18deg)", offset: .7, easing: "ease-out" }, { transform: "scale(.985) rotate(-3deg)", offset: .9 }, { transform: "none", opacity: 1 }], 1600, 640, { easing: "ease-in" });
    an(".logo-an", [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .1, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: .5, offset: .65 }, { opacity: 1 }], 2280, 520, { easing: "linear" });
    an(".logo-schein", [{ opacity: 0 }, { opacity: 1, transform: "scale(1.2)", offset: .5 }, { opacity: .55, transform: "none" }], 2300, 700).onfinish = (e) => e.target.cancel();
    an(".tippen", [{ transform: "translate(-50%,50px)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1 }], 2150, 450);
  }

  function zeichne(z, t, dt, W, H, { $, an }) {
    const l = $(".logo"), x = l.offsetLeft + l.offsetWidth / 2, y = l.offsetTop + l.offsetHeight / 2, b = l.offsetWidth / 2;
    const rand = (n, k, wie) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; f.stoss(1, x + Math.cos(a) * b * k, y + Math.sin(a) * b * k, { w: [a - .4, a + .4], ...wie }); } };
    if (!schlag && t > 1400) { schlag = 1; tempo(0); rand(60, .3, { v: [250, 900], g: 200, leben: [.4, 1] }); for (let i = 0; i < 40; i++) f.stoss(1, Math.random() * W, -10, { v: [30, 160], w: [1.3, 1.8], farbe: "205,170,120", g: 260, leben: [1, 2.2], d: 1.6 }); }
    if (schlag === 1 && t > 1620) { schlag = 2; tempo(1); }
    if (schlag === 2 && t > 2060) { schlag = 3; rand(60, .86, { v: [120, 560], leben: [.3, .9] }); }
    // Staub im Licht
    if (Math.random() < .3) f.stoss(1, Math.random() * W, H * (.1 + Math.random() * .7), { v: [4, 16], farbe: "255,214,150", g: -5, leben: [2, 4], d: 1.7 });
    // Schleife: ab und zu läuft der große Zeiger einmal herum und springt zurück auf 12:21
    if (t > runde && !raus) { runde = t + 7500; an(...dreh(".gross", 126 - 360, 126, 0, 1500, 5)); an(".welle", [{ transform: "scale(.6)", opacity: .5 }, { transform: "scale(1.7)", opacity: 0 }], 1410, 600, { fill: "none", easing: "ease-out" }); setTimeout(() => !raus && rand(16, .95, { v: [60, 260], leben: [.3, .8] }), 1420); }
    f.zeichne(z, dt);
  }

  // Das Logo dreht sich wie ein Schlüssel und fällt nach hinten; durch das Loch in der Uhr sieht man schon das Spiel
  function uebergang({ an, $, s }) {
    raus = true; gang && tempo(14);
    const o = { easing: "cubic-bezier(.6,0,.8,.5)" }, w = $(".ring").offsetWidth, l = $(".logo");
    an(".tippen", [{ opacity: 1 }, { opacity: 0 }], 0, 160);
    an(".logo", [{ transform: "none", opacity: 1 }, { transform: "scale(1.04) rotate(-40deg)", opacity: 1, offset: .35 }, { transform: "scale(0) rotate(150deg)", opacity: 1 }], 0, 620, { easing: "ease-in" });
    an(".ring", [{ transform: "none" }, { transform: "rotate(60deg)" }], 60, 900, o);
    an(".uhrwerk", [{ opacity: 1 }, { opacity: 0 }], 60, 180);
    setTimeout(() => {
      const i = $(".innen"), m = `radial-gradient(circle at 50% ${l.offsetTop + l.offsetHeight / 2}px,#0000 ${w * .321}px,#000 ${w * .324}px)`;
      i.style.webkitMaskImage = m; i.style.maskImage = m; s.style.background = "none";
    }, 230);
    an(".innen", [{ transform: "none" }, { transform: "scale(9)" }], 430, 560, o);
    return 1000;
  }
  return { html, auftritt, zeichne, uebergang, dauer: 3000 };
};
