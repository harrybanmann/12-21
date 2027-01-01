import { LOGO, MECH, funken } from "./startseite-w.js?v=227";
const B = "bilder/startseiten/2/";

export default () => {
  const f = funken(140), dampf = [];
  const tor = (s, k = "", p = "high") => `<div class="fluegel ${s} ${k}"><img fetchpriority="${p}" src="${B}${s}.webp" alt="">${k ? "" : '<div class="kante"></div>'}</div>`;
  const mech = MECH.replace(/src="[^"]*mech-aus.webp"/, `src="${B}mech-umriss.webp"`).replace('<img class="gesicht"', '<div class="gschein"></div><img class="gesicht"');
  const html = `<div class="kamera"><picture><source media="(orientation:landscape)" srcset="${B}halle-quer.webp"><img class="flaeche" src="${B}halle-hoch.webp" alt=""></picture><div class="gegenlicht voll"></div>${mech}${tor("rechts", "wand")}${tor("links", "wand")}${tor("links")}${tor("rechts")}<img class="riegel r1" src="${B}riegel.webp" alt=""><img class="riegel r2" src="${B}riegel.webp" alt=""><div class="dunkel voll"></div>${["a", "b"].map((s) => `<div class="dreh ${s}"><i></i><div class="rot"></div></div><img class="lampe ${s}" src="${B}lampe.webp" alt="">`).join("")}<canvas></canvas></div>${LOGO}<div class="blende voll"></div>`;

  // Dampfwolke einmal malen, dann nur noch stempeln
  const wolke = document.createElement("canvas"); wolke.width = wolke.height = 128;
  { const w = wolke.getContext("2d"); for (let i = 0; i < 14; i++) { const x = 34 + Math.random() * 60, y = 34 + Math.random() * 60, r = 16 + Math.random() * 18, g = w.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,236,208,.2)"); g.addColorStop(1, "rgba(255,236,208,0)"); w.fillStyle = g; w.fillRect(0, 0, 128, 128); } }
  const puff = (n, x, y, vx, vy, gr, l = 1.8) => { for (let i = 0; i < n && dampf.length < 46; i++) dampf.push({ x, y, vx: vx * (.4 + Math.random()), vy: vy * (.4 + Math.random()), gr: gr * (.6 + Math.random() * .7), t: 0, l: l * (.7 + Math.random() * .6), w: Math.random() * 6 }); };
  let schritt = 0;

  function auftritt({ an, s }) {
    for (const [i, e] of [...s.querySelectorAll(".dreh i")].entries()) e.animate([{ transform: `rotate(${60 + i * 90}deg)` }, { transform: `rotate(${(i ? -1 : 1) * 360 + 60 + i * 90}deg)` }], { duration: 3400, iterations: Infinity });
    for (const [i, e] of [...s.querySelectorAll(".rot")].entries()) e.animate([{ opacity: .35 }, { opacity: .95 }, { opacity: .35 }], { duration: 1700, iterations: Infinity, delay: i * -850 });
    an(".r1", [{ visibility: "visible", transform: "none" }, { visibility: "visible", transform: "translateX(-5%)", offset: .3 }, { visibility: "visible", transform: "translateX(-190%)" }], 420, 620, { easing: "cubic-bezier(.6,0,.8,.6)" });
    an(".r2", [{ visibility: "visible", transform: "none" }, { visibility: "visible", transform: "translateX(5%)", offset: .3 }, { visibility: "visible", transform: "translateX(190%)" }], 620, 620, { easing: "cubic-bezier(.6,0,.8,.6)" });
    for (const [q, v] of [[".links:not(.wand)", -1], [".rechts:not(.wand)", 1]]) an(q, [{ transform: "none" }, { transform: `translateX(${v * 2.5}%)`, offset: .14 }, { transform: `translateX(${v * 2.5}%)`, offset: .24 }, { transform: `translateX(calc(var(--auf)*${v}))` }], 1050, 1450, { easing: "cubic-bezier(.4,0,.25,1)" }).onfinish = (e) => e.target.cancel();
    an(".kante", [{ opacity: 0 }, { opacity: 1 }], 1100, 400); an(s.querySelectorAll(".kante")[1], [{ opacity: 0 }, { opacity: 1 }], 1100, 400);
    // Das Logo sitzt in der Mulde, dreht sich wie ein Tresorrad und steigt dann nach oben
    const l = s.querySelector(".logo"), cs = getComputedStyle(s.querySelector(".fluegel")), t = parseFloat(cs.width) * 2, my = parseFloat(cs.top) + t * .8854, y = my - (l.offsetTop + l.offsetHeight / 2), g = t * .5 / l.offsetWidth;
    an(".logo", [{ transform: `translateY(${y}px) scale(${g}) rotate(0deg)` }, { transform: `translateY(${y}px) scale(${g}) rotate(-92deg)`, offset: .3, easing: "cubic-bezier(.5,0,.3,1)" }, { transform: `translateY(${y}px) scale(${g * 1.04}) rotate(-92deg)`, offset: .42, easing: "cubic-bezier(.5,0,.3,1)" }, { transform: "none" }], 450, 1950, { easing: "cubic-bezier(.5,0,.3,1.2)" }).onfinish = (e) => e.target.cancel();
    an(".logo-an", [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .1, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: .5, offset: .65 }, { opacity: 1 }], 1950, 600, { easing: "linear" });
    an(".logo-schein", [{ opacity: 0 }, { opacity: 0, offset: .75 }, { opacity: .55 }], 0, 2700, { easing: "linear" }).onfinish = (e) => e.target.cancel();
    an(".gschein", [{ opacity: 0 }, { opacity: 1 }], 2350, 500);
    an(".gesicht", [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "scaleY(.05)", offset: .3 }, { opacity: 1, transform: "none" }], 2350, 420).onfinish = (e) => e.target.cancel();
    an(".kamera", [0, 5, -4, 3, -2, 0].map((y) => ({ transform: `translateY(${y}px)` })), 1050, 340, { easing: "linear" });
    an(".tippen", [{ transform: "translate(-50%,50px)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1 }], 2200, 450);
  }

  function zeichne(z, t, dt, W, H) {
    const m = W / 2, q = H > W ? 1 : .7;
    if (schritt < 1 && t > 600) { schritt = 1; f.stoss(26, m, H * .3, { v: [80, 420], leben: [.3, .9] }); }
    if (schritt < 2 && t > 820) { schritt = 2; f.stoss(26, m, H * .64, { v: [80, 420], leben: [.3, .9] }); }
    if (schritt < 3 && t > 1230) { schritt = 3; for (const y of [.2, .4, .6, .8]) { puff(3, m, H * y, -190, -20, H * .22, 1.3); puff(3, m, H * y, 190, -20, H * .22, 1.3); } }
    if (t > 1400 && Math.random() < .13) puff(1, m + (Math.random() - .5) * W * .7, H * (.8 + Math.random() * .1), (Math.random() - .5) * 26, -26, H * .26 * q, 3.4);
    // Schleife: ab und zu zischt Dampf aus dem Torspalt
    if (t > 3600 && t % 4300 < 420 && Math.random() < .35) { const s = Math.floor(t / 4300) % 2 ? 1 : -1; puff(1, m + s * W * .42, H * .5, -s * 120, -30, H * .13, 1.2); }
    for (let i = dampf.length; i--;) { const p = dampf[i]; p.t += dt; if (p.t > p.l) { dampf.splice(i, 1); continue; } const u = p.t / p.l, g = p.gr * (.5 + u); p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.1 * dt; z.globalAlpha = Math.sin(Math.PI * Math.sqrt(u)) * .85; z.drawImage(wolke, p.x - g / 2, p.y - g / 2, g, g); }
    z.globalAlpha = 1;
    if (t > 1500 && Math.random() < .3) f.stoss(1, m + (Math.random() - .5) * W * .6, H * (.4 + Math.random() * .4), { v: [5, 20], farbe: "255,214,150", g: -8, leben: [1.5, 3], d: 1.7 });
    f.zeichne(z, dt);
  }

  // Das Tor geht ganz auf, die Kamera fährt ins Licht
  function uebergang({ an, $, s }) {
    const o = { easing: "cubic-bezier(.5,0,.8,.5)" };
    an(".tippen", [{ opacity: 1 }, { opacity: 0 }], 0, 160);
    for (const [q, v] of [[".links:not(.wand)", -1], [".rechts:not(.wand)", 1]]) { const e = $(q), jetzt = getComputedStyle(e).transform; e.getAnimations().forEach((a) => a.cancel()); an(e, [{ transform: jetzt }, { transform: `translateX(${v * 105}%)` }], 0, 620, o); }
    for (const q of [".r1", ".r2"]) $(q).remove();
    an(".logo", [{ transform: "none", opacity: 1 }, { transform: "scale(1.15)", opacity: 1, offset: .4 }, { transform: "translateY(-30vh) scale(2.6)", opacity: 0 }], 0, 560, o);
    an(".kamera", [{ transform: "none" }, { transform: "scale(4.5)" }], 120, 780, o);
    an(".blende", [{ opacity: 0 }, { opacity: 1 }], 480, 380, { easing: "ease-in" });
    an(s, [{ opacity: 1 }, { opacity: 0 }], 880, 340, { easing: "ease-out" });
    return 1220;
  }
  return { html, auftritt, zeichne, uebergang, dauer: 2900 };
};
