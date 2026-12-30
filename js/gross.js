// Große Fenster (Harry 27.12.): Aufstieg ins nächste Zeitalter, Boss-Niederlage, „Geschafft!“ und Ergebnis der Zeitreise.
// Ein Bild über den ganzen Schirm, unten der Text. Ein Tipp überspringt die Bewegung.
const zwei = (n) => String(n).padStart(2, "0");
// Gemalte Bilder von Grafik 1. Hier der zerstörte Mech je Evo
export const niederlageBild = (evo) => "bilder/niederlage/evo" + evo + ".webp";
// Ohne Mech gemalt, mit freiem Platz: davor steht der eigene Mech (art: aufstieg, geschafft, zeitreise)
export const grossBild = (art) => "bilder/gross/" + art + ".webp";
const kulisse = (za, heil) => "buehne/img/z" + zwei(za) + "-s" + heil + ".jpg";
// Vor dem Boss laden, sonst bleibt das Fenster bei langsamem Netz erst dunkel
export const grossVorladen = (za, evo) => [grossBild(za === 12 ? "geschafft" : "aufstieg"), niederlageBild(evo)].forEach((x) => (new Image().src = x));
// Was der Boss noch hatte, in ganzen Prozent; nie 0, sonst wäre er besiegt
export const bossText = (gegner) => "Noch " + bossRest(gegner) + " % Leben" + (gegner.best >= 0 ? " (Bestwert " + bossRest({ leben: gegner.best, maxLeben: 1 }) + " %)" : "");
export const bossRest = ({ leben, maxLeben }) => Math.min(100, Math.max(1, Math.round((100 * leben) / maxLeben) || 1));
const ruhig = () => window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (id) => document.getElementById(id);
function neu(art, klasse, text) {
  const e = document.createElement(art);
  if (klasse) e.className = klasse;
  if (text != null) e.textContent = text;
  return e;
}
// Tiefe aus einem Bild: dieselbe Datei liegt mehrfach übereinander, jede Ebene zeigt per Maske nur ihren Teil und fährt anders schnell (css/style.css)
const welt = (datei, klasse = "", ebenen = ["fern", "strahlen", "nah"]) => {
  const e = neu("div", "gf-welt " + klasse);
  for (const n of ebenen) {
    const x = neu("i", "gf-" + n);
    if (n !== "strahlen" && n !== "augen") x.style.backgroundImage = `url("${datei}")`;
    e.append(x);
  }
  return e;
};
export const muenze = (za) => {
  const e = neu("i", "gf-muenze");
  e.style.backgroundPosition = (100 * (za - 1)) / 11 + "% 0";
  return e;
};
// Blechschild an Ketten (Harry 28.12.2026: „passt“ zu ui-bildschirme). Schweben und Leuchten macht css/look-kampf.css
function tafel(kopf, klein, art) {
  const t = neu("div", "gt gt-" + art), blech = neu("div", "gt-blech"), glas = neu("div", "gt-glas");
  glas.append(kopf, ...(klein ? [neu("p", "gt-klein", klein)] : []));
  blech.append(neu("i", "gt-kette"), neu("i", "gt-kette r"), glas);
  t.append(blech);
  return t;
}
// Zahl läuft von von nach bis; übersprungen oder ohne Effekte steht sofort das Ergebnis da
function zaehlen(e, von, bis, text, ab, dauer = 900) {
  const f = $("gross"), start = performance.now() + ab * 1000;
  let alt;
  const schritt = (jetzt) => {
    if (alt && !e.isConnected) return;
    const u = f.classList.contains("fertig") ? 1 : Math.min(1, Math.max(0, (jetzt - start) / dauer)), t = text(u === 1 ? bis : von + (bis - von) * (1 - (1 - u) ** 3));
    if (t !== alt) e.textContent = alt = t;
    if (u < 1) requestAnimationFrame(schritt);
  };
  schritt(performance.now());
}
// Beute unter dem Schild: je ein Lichtkegel. [{ zeichen, wert, text, name }]
function beuteReihe(beute) {
  const r = neu("div", "gt-beute");
  beute.forEach((b, i) => {
    const s = neu("div", "gt-strahl"), zahl = neu("b"), bild = neu("i", "gt-zeichen " + b.zeichen);
    s.style.setProperty("--i", i);
    s.append(neu("i", "gt-lampe"), neu("i", "gt-kegel"), bild, zahl, neu("small", "", b.name), neu("i", "gt-sockel"));
    r.append(s);
    zaehlen(zahl, 0, b.wert, (x) => "+" + b.text(x), 2.6 + i * 0.25);
  });
  return r;
}
function mech() {
  const c = Object.assign(neu("canvas", "gf-mech"), { width: 816, height: 760 });
  try {
    document.querySelector("iframe").contentWindow.MECHBILD(c);
  } catch {} // Bühne noch nicht geladen: ohne Mech
  return c;
}
const zu = () => {
  $("gross").hidden = true;
  $("gross").replaceChildren(); // sonst bleiben die großen Bilder im Speicher
};
export const grossZu = (art) => $("gross").dataset.art === art && zu();

// ebenen: Bild und Figuren; teile: Inhalt des Textfelds; knoepfe: [{ text, still, aktion }]; warte: Sekunden bis zum Beginn
// schild: { art, klein, drunter } setzt den Titel auf ein Blechschild oben statt ins Textfeld
function zeigen(art, { ebenen, oben, titel, teile, knoepfe, warte = 0, schild }) {
  const f = $("gross"), buehne = neu("div", "gf-buehne"), feld = neu("div", "gf-feld"), reihe = neu("div", "gf-knoepfe");
  const kopf = neu("h2", "gf-titel");
  kopf.textContent = titel; // übersetzt den ganzen Titel, einzelne Wörter fände sprache.js nicht
  const woerter = kopf.textContent.split(" ");
  kopf.textContent = "";
  woerter.forEach((w, i) => {
    const s = neu("span", "", w);
    s.style.setProperty("--i", i);
    kopf.append(...(i ? [" "] : []), s); // Wort für Wort, zum Vorlesen bleibt es ein Satz
  });
  kopf.id = "gross-titel";
  if (titel.length > 18) kopf.classList.add("lang");
  feld.append(...(oben ? [neu("p", "gf-oben", oben)] : []), ...(schild ? [] : [kopf]), ...teile.filter(Boolean));
  for (const k of knoepfe) {
    const b = neu("button", k.warn ? "lk-haupt gt-warn" : k.zeichen ? "gt-weg" : "knopf" + (k.still ? " still" : ""), k.zeichen ? null : k.text);
    if (k.zeichen) b.append(neu("i", "gt-zeichen " + k.zeichen), neu("span", "", k.text));
    b.type = "button";
    b.onclick = () => (zu(), k.aktion?.());
    reihe.append(b);
  }
  feld.append(reihe);
  const luft = neu("canvas", "gf-luft");
  buehne.append(...ebenen, luft, neu("div", "gf-schatten"), feld);
  if (schild) {
    const t = tafel(kopf, schild.klein, schild.art);
    t.append(...schild.drunter);
    buehne.append(t);
  }
  f.dataset.art = art;
  f.style.setProperty("--warte", warte + "s");
  f.classList.toggle("fertig", ruhig());
  f.replaceChildren(buehne);
  f.hidden = false;
  // Boden der Szene direkt über dem Text, egal wie viel Text da ist
  const boden = Math.max(200, f.clientHeight - feld.offsetHeight);
  f.style.setProperty("--boden", boden + "px");
  if (!ruhig()) luftMalen(f, luft, art, boden, warte);
  // Tipp neben die Knöpfe: Bewegung überspringen, das Fenster bleibt offen
  f.onclick = (e) => e.target.closest("button") || f.classList.add("fertig");
  reihe.firstChild.focus({ preventScroll: true });
}
// Staub, Funken, Blitze und Konfetti. Läuft höchstens 14 Sekunden, danach steht die Fläche still und kostet nichts
const zufall = (a, b) => a + Math.random() * (b - a);
let wolke;
function luftMalen(f, c, art, boden, warte) {
  const b = c.clientWidth, h = c.clientHeight, g = c.getContext("2d"), viel = window.EFFEKTE === "sparsam" ? 0.5 : 1;
  c.width = b;
  c.height = h;
  if (!wolke) {
    wolke = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
    const w = wolke.getContext("2d"), v = w.createRadialGradient(32, 32, 0, 32, 32, 32);
    v.addColorStop(0, "rgba(190,165,130,.55)");
    v.addColorStop(1, "rgba(190,165,130,0)");
    w.fillStyle = v;
    w.fillRect(0, 0, 64, 64);
  }
  const mechBild = f.querySelector(".gf-mech"), teile = [], start = performance.now() + warte * 1000;
  const staub = (x, y, vx, r) => teile.push({ art: "staub", x, y, vx, vy: zufall(-26, -8), r, alt: 0, bis: zufall(0.7, 1.5) });
  const funke = (x, y, kraft, farbe, winkel = zufall(0, 6.28)) => teile.push({ art: "funke", x, y, vx: Math.cos(winkel) * kraft, vy: Math.sin(winkel) * kraft, farbe, alt: 0, bis: zufall(0.5, 1.2) });
  const glut = (x, y) => teile.push({ art: "glut", x, y, vx: zufall(-6, 18), vy: zufall(-60, -28), farbe: "#ffa24a", alt: 0, bis: zufall(1.4, 2.8) });
  const zettel = () => teile.push({ art: "zettel", x: zufall(0, b), y: -8, vx: zufall(-14, 14), vy: zufall(55, 105), dreh: zufall(0, 6), farbe: ["#ffcf5a", "#fff0c0", "#ff9d3c"][(Math.random() * 3) | 0], alt: 0, bis: h / 60 });
  const blitz = (x1, y1, x2, y2) => {
    g.beginPath();
    g.moveTo(x1, y1);
    for (let i = 1; i < 9; i++) g.lineTo(x1 + ((x2 - x1) * i) / 9 + zufall(-11, 11), y1 + ((y2 - y1) * i) / 9 + zufall(-11, 11));
    g.lineTo(x2, y2);
    g.lineWidth = 2;
    g.strokeStyle = "#bfefff";
    g.stroke();
  };
  // Einmal je Fenster, zur genannten Sekunde
  const salve = (n, tun) => { for (let i = 0; i < n * viel; i++) tun(); };
  const rakete = () => {
    const x = zufall(b * 0.12, b * 0.88), y = zufall(h * 0.06, boden * 0.42), farbe = ["#ffd35a", "#8feaff", "#ff8a4a"][(Math.random() * 3) | 0];
    salve(34, () => funke(x, y, zufall(40, 150), farbe));
  };
  const plan = {
    aufstieg: [[0.35, () => salve(30, () => funke(b * zufall(0.3, 0.7), h * zufall(0.12, 0.4), zufall(80, 260), "#8feaff"))], [2.5, () => salve(16, () => staub(zufall(b * 0.3, b * 0.85), boden - 6, zufall(-50, 70), zufall(16, 34)))]],
    niederlage: [[0.05, () => (salve(46, () => funke(b * 0.45, boden - 90, zufall(80, 330), "#ffb053")), salve(14, () => staub(b * 0.45, boden - 20, zufall(-120, 120), zufall(24, 48))))]],
    geschafft: [0.9, 1.35, 1.9, 2.8, 4, 5.4, 7, 9].map((t) => [t, rakete]),
    zeitreise: [[1.55, () => salve(24, () => staub(zufall(b * 0.2, b * 0.8), boden - 6, zufall(-130, 130), zufall(18, 40)))]],
  }[art].slice();
  let vor = 0, mechX = null, takt = 0;
  const bild = (jetzt) => {
    if (!c.isConnected || f.classList.contains("fertig")) return void (c.width = 0);
    const t = (jetzt - start) / 1000, d = Math.min(0.05, Math.max(0, t - vor));
    vor = t;
    if (t < 0) return requestAnimationFrame(bild);
    while (plan.length && plan[0][0] <= t) plan.shift()[1]();
    g.clearRect(0, 0, b, h);
    if (d && (takt += d) > 0.045) {
      takt = 0;
      if (mechBild) {
        // Staub an den Ketten, solange er fährt
        const m = mechBild.getBoundingClientRect(), x = m.left - c.getBoundingClientRect().left;
        if (mechX != null && art !== "zeitreise" && x - mechX > 2) for (const o of [0.12, 0.45]) staub(x + m.width * o, boden - zufall(4, 12), zufall(-70, -20), zufall(10, 22));
        mechX = x;
      }
      if (t < 11 && Math.random() < 0.5 * viel) {
        if (art === "niederlage") glut(b * zufall(0.05, 0.95), boden - zufall(0, 90));
        if (art === "geschafft" && t > 0.8) zettel();
      }
    }
    if (art === "aufstieg" && t > 0.2 && t < 1.15) blitz(b * 0.2, h * 0.52, b * 0.82, h * 0.03);
    if (art === "zeitreise" && t < 1.3) blitz(b * 0.5, boden * 0.35, b * zufall(0.1, 0.9), boden * zufall(0.1, 0.85));
    for (const p of teile) {
      p.alt += d;
      const u = p.alt / p.bis;
      if (u >= 1) continue;
      if (p.art === "funke") (p.vy += 190 * d), (p.vx *= 1 - 1.2 * d);
      p.x += p.vx * d;
      p.y += p.vy * d;
      if (p.art === "staub") {
        const r = p.r * (1 + 1.6 * u);
        g.globalAlpha = 1 - u;
        g.drawImage(wolke, p.x - r, p.y - r * 0.7, 2 * r, 1.4 * r);
      } else if (p.art === "zettel") {
        const w = 7 * Math.cos(p.dreh + p.alt * 5);
        g.globalAlpha = Math.min(1, 4 - 4 * u);
        g.fillStyle = p.farbe;
        g.fillRect(p.x - w / 2, p.y, w, 5);
      } else {
        g.globalAlpha = 1 - u * u;
        g.strokeStyle = p.farbe;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    for (let i = teile.length; i--; ) if (teile[i].alt >= teile[i].bis) teile.splice(i, 1);
    if (t < 14) requestAnimationFrame(bild);
    else c.width = 0;
  };
  requestAnimationFrame(bild);
}
function tausch({ vonZa, von, vonName, nachZa, nach, nachName }) {
  const z = neu("div", "gf-tausch");
  for (const [za, menge, name] of [[vonZa, von, vonName], [nachZa, nach, nachName]]) {
    const s = neu("span");
    s.append(muenze(za), neu("b", "", menge), neu("small", "", name));
    z.append(s);
  }
  z.children[0].after(neu("i", "gf-pfeil", "→"));
  return z;
}

// beute: siehe beuteReihe; leer = Reihe fehlt
export function aufstiegZeigen({ za, vorher, heil, name, boss, story, neues, geld, beute = [], gereist }) {
  zeigen("aufstieg", {
    // nach der Heimfahrt ist die Zeitreise schon gelaufen: nicht ein zweites Mal zeigen
    ebenen: [...(gereist ? [] : [welt(kulisse(vorher, heil), "alt", ["fern"]), neu("div", "gf-riss")]), welt(grossBild("aufstieg"), "neu gemalt"), mech(), neu("div", "gf-blitz")],
    oben: name,
    titel: "Zeitalter " + za,
    schild: { art: "sieg", klein: "Zeitalter " + vorher + " geschafft", drunter: beute.length ? [beuteReihe(beute)] : [] },
    teile: [neu("p", "", boss + " ist besiegt. " + story), tausch({ vonZa: vorher, nachZa: za, ...geld }), ...neues.map((n) => neu("p", "gf-neu", "Neu: " + n))],
    knoepfe: [{ text: "Weiter", warn: true }],
  });
}
export function bossNiederlageZeigen(gegner, { evo, wege, rat, hinweis }) {
  const rest = bossRest(gegner), balken = neu("div", "gt-balken"), zahl = neu("b");
  balken.style.setProperty("--rest", rest / 100);
  balken.append(neu("i"), zahl);
  const grund = neu("p", "gt-grund");
  grund.append(neu("span", "", gegner.name), ...(gegner.best >= 0 ? [" · ", neu("span", "", "Dein Bestwert: " + bossRest({ leben: gegner.best, maxLeben: 1 }) + " %")] : []));
  zaehlen(zahl, 100, rest, (x) => "Boss " + Math.round(x) + " %", 1.5, 1000);
  zeigen("niederlage", {
    ebenen: [welt(niederlageBild(evo), evo === 12 ? "boss-links" : "", ["fern", "boss", "augen", "nah"]), neu("div", "gf-blitz")],
    oben: gegner.zeitUm ? "Die Zeit ist um" : "Dein Mech ist gefallen",
    titel: "Nicht geschafft",
    schild: { art: "niederlage", drunter: [balken] },
    teile: [grund, neu("p", "", rat), ...(hinweis ? [neu("p", "gf-neu", hinweis)] : [])],
    knoepfe: [...wege.slice(0, 2), { text: "Weiter ab Level 99", warn: true }],
  });
}
export function geschafftZeigen({ boss }) {
  const kette = neu("div", "gf-kette");
  for (let i = 1; i <= 12; i++) {
    const m = muenze(i);
    m.style.setProperty("--i", i);
    kette.append(m);
  }
  zeigen("geschafft", {
    ebenen: [welt(grossBild("geschafft"), "gemalt"), mech(), neu("div", "gf-blitz")],
    oben: "Alle 12 Zeitalter",
    titel: "Geschafft!",
    teile: [kette, neu("p", "", boss + " ist besiegt. Du hast die ganze Geschichte des Geldes durchgespielt, von Feuerstein bis Bitcoin."), neu("p", "gf-neu", "Neu: Die Zeitreise und der Endlos-Turm sind offen.")],
    knoepfe: [{ text: "Weiter" }],
  });
}
export function zeitreiseErgebnis({ punkte, level }) {
  const werte = neu("div", "gf-werte");
  for (const [wert, was] of [["+" + punkte, "Perma-Punkte"], [level, "Zeitreise-Level"]]) {
    const s = neu("span");
    s.append(neu("b", "", wert), neu("small", "", was));
    werte.append(s);
  }
  zeigen("zeitreise", {
    ebenen: [welt(grossBild("zeitreise"), "gemalt"), mech(), neu("div", "gf-blitz")],
    oben: "Zurück in Zeitalter 1",
    titel: "Zeitreise!",
    teile: [werte, neu("p", "", "Alles, was du hast, ist noch da. Nur deine Reise beginnt von vorn.")],
    knoepfe: [{ text: "Weiter" }],
    warte: ruhig() ? 0 : 2.3, // erst zieht der Zeitriss den Mech hinein (js/anim.js)
  });
}
