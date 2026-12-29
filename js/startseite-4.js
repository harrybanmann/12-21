const B = (n) => "bilder/startseiten/4/" + n;
// Die Zentrale steht im Bunker bei der Familie, der Mech ist draußen: Der Funkspruch geht darum hinaus an ihn
const TEXT = {
  de: { funk: "Funkspruch an Mech 1\nWir sind alle da.\nHol uns die Zeit zurück!", kam: ["", "Kamera 1, Vorfeld", "Kamera 2, Luftraum", "Kamera 3, Bunkertor", "Kamera 4, Werkstatt"] },
  en: { funk: "Message to Mech 1\nWe are all here.\nBring back our time!", kam: ["", "Camera 1, outside", "Camera 2, sky", "Camera 3, bunker door", "Camera 4, workshop"] },
};
// Ruhiger Aufbau (Stand 5): Die Bilder im Schirm stehen still, es bewegen sich nur Lichter, Radarstrahl, Abtastbalken und Funken
const AB = 6000, LANG = [6000, 4500, 4500, 4500, 4500], RUNDE = LANG.reduce((a, b) => a + b), BLENDE = 450;
const GRAD = 180 / Math.PI;

// Der Projektor steckt in der Öffnung: Unter ihrem vorderen Rand ist nichts von ihm zu sehen
const KLAPPE = `polygon(0 0,100% 0,${Array.from({ length: 13 }, (_, i) => { const a = i * Math.PI / 12; return `${(50 + 50 * Math.cos(a)).toFixed(1)}% calc(100% - var(--ry)*${(1 - Math.sin(a)).toFixed(3)})`; }).join(",")})`;

export default ({ englisch } = {}) => {
  const { funk, kam } = TEXT[englisch ? "en" : "de"], quer = matchMedia("(orientation:landscape)").matches;
  const leds = (quer ? [[15.6, 46.9, 1], [87.9, 46.5], [91.6, 46.3, 1], [81.6, 62.2], [85.5, 32]] : [[43.4, 15.8], [57, 19.7, 1], [43, 83.9], [96, 41.8, 1], [36, 22.8]]).map(([x, y, r], i) => `<i class="led${r ? " rot" : ""}" style="left:${x}%;top:${y}%;animation-delay:${-i * .7}s;animation-duration:${1.9 + i * .6}s"></i>`).join("");
  const html = `<div class="kamera"><div class="geraet"><div class="schirm"><canvas></canvas><div class="funk">${funk}</div><div class="marke"></div><div class="glas voll"></div></div><picture><source media="(orientation:landscape)" srcset="${B("rahmen-quer.webp")}"><img class="rahmen" fetchpriority="high" src="${B("rahmen-hoch.webp")}" alt=""></picture>${leds}</div><div class="abglanz voll"></div><div class="lampenlicht"></div><div class="schatten voll"></div><picture><source media="(orientation:landscape)" srcset="${B("pult-quer.webp")}"><img class="pult" src="${B("pult-hoch.webp")}" alt=""></picture><div class="pultlicht"></div><div class="jbox" style="clip-path:${KLAPPE}"><img class="proj" src="${B("projektor.webp")}" alt=""></div><div class="lkegel"></div><div class="linse"></div><div class="logo"><div class="holo"><img class="echt" src="${B("holo.webp")}" alt=""><img class="ziffern" src="${B("ziffern.webp")}" alt="12:21"><i class="abtast"></i></div></div><canvas class="staub"></canvas></div>`;

  const leinwand = (b, h) => Object.assign(document.createElement("canvas"), { width: b, height: h });
  const korn = leinwand(16, 16);
  { const k = korn.getContext("2d"), g = k.createRadialGradient(8, 8, 0, 8, 8, 8); g.addColorStop(0, "rgba(255,232,190,.9)"); g.addColorStop(1, "rgba(255,232,190,0)"); k.fillStyle = g; k.fillRect(0, 0, 16, 16); }
  const laden = (n) => { const b = new Image(); b.fetchPriority = "low"; b.src = B(n + ".webp"); return b; };
  const bilder = [1, 2, 3, 4].map((n) => laden("kamera-" + n)), [portal, platte, oberarm, unterarm, koerper, backeO, backeU] = ["portal", "platte", "oberarm", "unterarm", "greifer-koerper", "greifer-backe-oben", "greifer-backe-unten"].map(laden);
  const ziele = Array.from({ length: 5 }, () => [Math.random() * 6.28, .3 + Math.random() * .6]);
  const lichtstaub = Array.from({ length: 16 }, () => ({ x: Math.random() * 2 - 1, y: Math.random(), v: .07 + Math.random() * .1, g: 1.5 + Math.random() * 2 }));
  let raus = 0, getippt = -1, gezeigt = -1, mitte, dichte, bb, hh, sz, strahl, funken = [];

  function auftritt({ an, $, s }) {
    $(".funk").textContent = "";
    [...s.querySelectorAll(".led")].forEach((l, i) => an(l, [{ opacity: 0 }, { opacity: .25 }], i * 90, 420).onfinish = (e) => e.target.cancel());
    an(".schirm canvas", [{ opacity: 0 }, { opacity: 1 }], 200, 700, { easing: "ease-out" });
    an(".abglanz", [{ opacity: 0 }, { opacity: 1 }], 200, 800);
    // Der Projektor fährt aus dem Pult, die Linse wird hell, der Kegel steigt, darin erscheint das Logo
    an(".proj", [{ transform: "translateY(100%)" }, { transform: "none" }], 700, 800, { easing: "ease-in-out" });
    for (const q of [".linse", ".pultlicht"]) an(q, [{ opacity: 0 }, { opacity: 1 }], 1500, 350, { easing: "ease-in-out" });
    an(".lkegel", [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "none" }], 1700, 450, { easing: "ease-out" });
    an(".holo", [{ opacity: 0, clipPath: "inset(100% -10% -10% -10%)" }, { opacity: 1, clipPath: "inset(-10%)" }], 1950, 800, { easing: "ease-in-out" }).onfinish = (e) => e.target.cancel();
    an(".tippen", [{ transform: "translate(-50%,40px)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1 }], 2200, 450);
  }

  // Ein Kamerabild füllt den Schirm und steht still. Gibt Punkte im Bild als Punkte auf dem Schirm zurück
  function kamera(z, b, w, h, hell) {
    if (!b.complete || !b.naturalWidth) return null;
    const k = Math.max(w / b.naturalWidth, h / b.naturalHeight), x = (w - b.naturalWidth * k) * .5, y = (h - b.naturalHeight * k) / 2;
    z.globalAlpha = hell; z.drawImage(b, x, y, b.naturalWidth * k, b.naturalHeight * k); z.globalAlpha = 1;
    return (px, py) => [x + px * k, y + py * k, k];
  }
  const glut = (z, x, y, r, a, farbe = "120,255,225") => { const g = z.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${farbe},${a})`); g.addColorStop(1, `rgba(${farbe},0)`); z.globalCompositeOperation = "lighter"; z.fillStyle = g; z.fillRect(x - r, y - r, 2 * r, 2 * r); z.globalCompositeOperation = "source-over"; };
  const atmen = (t, dauer) => .5 + .5 * Math.sin(t / dauer * 6.283);

  function radar(z, t, b, h) {
    const cx = b / 2, cy = h * .56, R = Math.min(b * .56, h * .46), w = t / 1100;
    z.strokeStyle = "rgba(77,240,220,.3)"; z.lineWidth = 1.2; z.beginPath();
    for (const k of [.34, .67, 1]) { z.moveTo(cx + R * k, cy); z.arc(cx, cy, R * k, 0, 6.29); }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6, c = Math.cos(a) * R, s = Math.sin(a) * R; z.moveTo(cx - c, cy - s); z.lineTo(cx + c, cy + s); } z.stroke();
    for (let i = 0; i < 22; i++) { z.fillStyle = `rgba(77,240,220,${.12 * (1 - i / 22)})`; z.beginPath(); z.moveTo(cx, cy); z.arc(cx, cy, R, w - (i + 1) * .05, w - i * .05); z.fill(); }
    for (const [a, k] of ziele) { const seit = ((w - a) % 6.283 + 6.283) % 6.283, hell = Math.max(0, 1 - seit / 3.6); z.fillStyle = `rgba(255,186,96,${hell})`; z.beginPath(); z.arc(cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k, 4, 0, 6.29); z.fill(); }
  }
  // Kamera 1: Der Mech hält draußen Wache, nur sein Licht an der Waffe glimmt
  function vorfeld(z, t, b, h) {
    const p = kamera(z, bilder[0], b, h, .8); if (!p) return;
    const [x, y, k] = p(289, 341); glut(z, x, y, 26 * k, .2 + .35 * atmen(t, 2600));
  }
  // Kamera 2: Das rote Portal dreht sich langsam und leuchtet
  function luftraum(z, t, b, h) {
    const p = kamera(z, bilder[1], b, h, .8); if (!p || !portal.naturalWidth) return;
    const [x, y, k] = p(330, 190), g = 1.15 * k;
    z.save(); z.translate(x, y); z.scale(.62, 1); z.rotate(-t / 2600); z.drawImage(portal, -130 * g, -130 * g, 260 * g, 260 * g); z.restore();
    glut(z, x, y, 200 * k, .2 + .14 * atmen(t, 3000), "255,70,50");
  }
  // Kamera 3: Das Bunkertor ist zu, seine Lampen atmen
  function bunkertor(z, t, b, h) {
    const p = kamera(z, bilder[2], b, h, .8); if (!p) return;
    for (const [x, y] of [[277, 285], [454, 285], [365, 216]]) { const [a, c, k] = p(x, y); glut(z, a, c, 44 * k, .15 + .35 * atmen(t, 2800)); }
  }
  // Kamera 4: Die Greifarme halten still und schweißen, nur die Funken fliegen
  function arm(z, x, y, zx, zy, n, k, s) {
    const g = n / GRAD, hx = (zx - x) * s / k - 71 * Math.cos(g), hy = (zy - y) / k - 71 * Math.sin(g), w = Math.min(199, Math.hypot(hx, hy)), r = Math.atan2(hy, hx), q = Math.acos(w / 200);
    z.save(); z.translate(x, y); z.scale(k * s, k);
    z.rotate(r - q); z.drawImage(oberarm, -22, -22, 135, 53); z.translate(100, 2); z.rotate(2 * q); z.drawImage(unterarm, -15, -15, 117, 30); z.translate(100, 0); z.rotate(g - r - q);
    for (const i of [backeO, backeU, koerper]) z.drawImage(i, -2, -23, 73, 47); z.restore();
  }
  function werkstatt(z, t, b, h, dt) {
    const p = kamera(z, bilder[3], b, h, .72); if (!p || ![oberarm, unterarm, koerper, backeO, backeU, platte].every((i) => i.naturalWidth)) return;
    const [mx, my, k] = p(330, 225), R = 78 * k, sx = mx + R * .9, sy = my + R * .25, [lx, ly] = p(-10, 130), [rx, ry] = p(670, 130);
    z.drawImage(platte, mx - R, my - R, 2 * R, 2 * R); arm(z, lx, ly, mx - R * .9, my, 8, 1.35 * k, 1); arm(z, rx, ry, sx, sy, 24, 1.35 * k, -1);
    if (Math.random() < .5) funken.push({ x: sx, y: sy, vx: (Math.random() - .5) * 190 * k, vy: (-Math.random() * 170 + 20) * k, l: .25 + Math.random() * .5 });
    glut(z, sx, sy, 40 * k, .6 + .3 * Math.random(), "200,255,240");
    funken = funken.filter((f) => (f.l -= dt) > 0).slice(-60); z.strokeStyle = "rgba(225,255,240,.9)"; z.lineWidth = 1.5; z.beginPath();
    for (const f of funken) { f.vy += 420 * k * dt; f.x += f.vx * dt; f.y += f.vy * dt; z.moveTo(f.x, f.y); z.lineTo(f.x - f.vx * .03, f.y - f.vy * .03); } z.stroke();
  }

  function zeichne(z, t, dt, W, H, { $ }) {
    const c = $(".schirm canvas"), staub = $(".staub");
    if (mitte !== W * 1e4 + H) { // Maße nur beim Start und beim Drehen lesen
      mitte = W * 1e4 + H; bb = c.offsetWidth; hh = c.offsetHeight; dichte = Math.min(1.5, devicePixelRatio); c.width = Math.round(bb * dichte); c.height = Math.round(hh * dichte);
      staub.width = W; staub.height = H; sz = staub.getContext("2d");
      const q = $(".linse").getBoundingClientRect(), o = $(".logo"); strahl = { x: q.left + q.width / 2, y: q.top + q.height / 2, b: q.width / 2, oben: o.offsetTop, l: o.offsetWidth };
    }
    const m = c.getContext("2d");
    let nr = 0, seit = t;
    if (t > AB) { let r = (t - AB) % RUNDE; for (nr = 1; nr < 5 && r > LANG[nr]; nr++) r -= LANG[nr]; if (nr === 5) nr = 0; seit = r; }
    if (nr !== gezeigt) { gezeigt = nr; getippt = -1; funken = []; $(".funk").textContent = ""; $(".marke").textContent = t > AB ? kam[nr] : ""; }
    m.setTransform(dichte, 0, 0, dichte, 0, 0); m.fillStyle = "#06201f"; m.fillRect(0, 0, bb, hh);
    [radar, vorfeld, luftraum, bunkertor, werkstatt][nr](m, t, bb, hh, dt);
    // Ein heller Balken wandert langsam nach unten
    const y = t / 6000 % 1.3 * hh - .15 * hh, g = m.createLinearGradient(0, y - 34, 0, y + 34); g.addColorStop(0, "rgba(150,255,235,0)"); g.addColorStop(.5, "rgba(150,255,235,.09)"); g.addColorStop(1, "rgba(150,255,235,0)"); m.fillStyle = g; m.fillRect(0, y - 34, bb, 68);
    // Weich abblenden statt Bildstörung
    const dunkel = Math.max(0, 1 - (t > AB ? Math.min(seit, LANG[nr] - seit) : (t < AB - BLENDE ? BLENDE : AB - t)) / BLENDE);
    if (dunkel > 0) { m.fillStyle = `rgba(6,32,31,${dunkel})`; m.fillRect(0, 0, bb, hh); }
    $(".marke").style.opacity = 1 - dunkel;

    if (nr === 0) { const n = Math.floor((seit - (t > AB ? 500 : 1100)) / 45); if (n > getippt && getippt <= funk.length) { getippt = Math.min(n, funk.length + 1); $(".funk").textContent = n > 0 ? funk.slice(0, n) : ""; } $(".funk").style.opacity = 1 - dunkel; }

    // Staub, der im Kegel des Projektors aufsteigt
    sz.clearRect(0, 0, W, H);
    if (t > 2400 && !raus) for (const p of lichtstaub) { p.y = (p.y + p.v * dt) % 1; const breit = strahl.b + (strahl.l * .5 - strahl.b) * p.y; sz.globalAlpha = Math.sin(p.y * Math.PI) * .7; sz.drawImage(korn, strahl.x + p.x * breit * .85, strahl.y - (strahl.y - strahl.oben) * p.y, p.g, p.g); }
  }

  // Ruhiger Übergang: die Zentrale kommt etwas näher und blendet aus
  function uebergang({ an, $, s }) {
    raus = 1;
    an(".tippen", [{ opacity: 1 }, { opacity: 0 }], 0, 200);
    an(".kamera", [{ transform: "none" }, { transform: "scale(1.08)" }], 0, 600, { easing: "ease-in" });
    an(s, [{ opacity: 1 }, { opacity: 0 }], 100, 500, { easing: "ease-in-out" });
    return 620;
  }
  return { html, auftritt, zeichne, uebergang, dauer: 2800 };
};
