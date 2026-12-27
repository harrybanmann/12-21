// Lebendiger Hintergrund der Bunker-Oberwelt (Harry 27.12.): bewegt wird, was im Bild des Zeitalters wirklich steht.
// Alle Punkte sind an bilder/bunker/oberwelt-mitte-zNN.webp gemessen (Fläche 640x360). Nur Anzeige, alles folgt der Zeit t in Sekunden.
const BUESCHE = [[16, 192, 48, 34], [500, 200, 30, 28], [572, 190, 36, 32]];
// himmel: Höhe, bis zu der die Wolken ziehen. zieh: Rauchfahnen, die ziehen [x,y,b,h]. wind: Pflanzen und Segel, die sich wiegen [x,y,b,h].
// schweb: Drohnen. fahne: [x,y,b,h]. rauch: Schornsteine [x,y,Länge]. rot: Warnlichter. licht: Fenster und Laternen. wasser: [x,y,b,h].
// verkehr: Straßen als Punktfolgen. strahl: Scheinwerfer [x,y,Winkel,Länge]. riss: [x,y,halbe Länge,halbe Dicke,Neigung,Farbe]. glut: [x,y,Radius].
export const LEBEN = {
  1: { himmel: 90, voegel: 1, wind: [...BUESCHE, [2, 138, 52, 34]] },
  2: { himmel: 112, voegel: 1, wind: [[136, 136, 32, 30], [178, 140, 22, 22], [540, 132, 30, 36], [592, 128, 26, 24]], wasser: [[78, 160, 120, 14], [150, 184, 52, 26], [440, 157, 80, 14], [452, 184, 30, 24]] },
  3: { himmel: 90, voegel: 1, wind: [...BUESCHE, [14, 92, 32, 86], [42, 118, 20, 58], [596, 98, 28, 90], [576, 134, 20, 48]] },
  4: { himmel: 86, voegel: 1, wind: [...BUESCHE, [4, 126, 54, 48], [592, 136, 44, 44]], fahne: [[107, 90, 17, 8], [74, 107, 11, 7], [139, 114, 11, 7], [166, 129, 8, 6], [542, 98, 18, 11], [507, 119, 8, 6]], wasser: [[186, 170, 30, 14]] },
  5: { himmel: 88, voegel: 1, wind: [...BUESCHE, [6, 132, 50, 46], [62, 152, 32, 30], [590, 146, 36, 40], [442, 156, 24, 20], [510, 156, 24, 20]], wasser: [[158, 158, 46, 18], [434, 168, 120, 14]] },
  6: { himmel: 99, wind: BUESCHE, rauch: [[63.5, 113, 40], [110, 102, 85], [122, 115, 45], [181.5, 125, 40], [151, 129, 22], [546, 102, 85], [570, 117, 45], [507.5, 124, 40], [422, 126, 26], [437, 126, 26]], dampf: [[458, 145, 45]], wasser: [[168, 164, 34, 14], [440, 170, 70, 12]] },
  7: { zieh: [[114, 60, 60, 38], [548, 52, 92, 46]], wind: BUESCHE, rauch: [[63.5, 112, 40], [110, 103, 85], [122, 115, 45], [181.5, 124, 40], [546, 103, 85], [570, 117, 45], [507.5, 123, 40], [422, 121, 26], [437, 126, 26]], strahl: [[30, 125, -1.05, 135], [154, 138, -1.05, 150], [201, 139, -0.75, 100], [414, 139, -2.2, 80], [505, 145, -2.1, 140]], riss: [[384, 41, 72, 9, -0.28, "#b46bff"]], wasser: [[168, 166, 34, 14], [440, 172, 70, 10]] },
  8: { himmel: 60, wind: BUESCHE, rot: [[64.5, 92], [140.5, 69.5], [159, 91], [191, 110], [458.5, 95], [506.5, 67], [479, 73], [441.5, 107]], licht: [[66.5, 156], [534.5, 156.5], [585.5, 159.5], [88.5, 154], [616, 160.5], [466.5, 150.5], [508, 153], [116, 150.5], [437.5, 151.5], [560.5, 168.5], [143, 150]], verkehr: [[[82, 170], [130, 158], [180, 149], [250, 140]], [[430, 157], [530, 158], [575, 166], [625, 172]]], kran: [[70, 80, 98], [482, 500, 74]], flug: "flugzeug", wasser: [[172, 168, 30, 12], [440, 172, 70, 10]] },
  9: { sterne: 1, wind: BUESCHE, rot: [[140.5, 69], [159, 90.5], [191, 110], [489.5, 69], [458.5, 95]], licht: [[66.5, 156], [534.5, 156.5], [616, 160.5], [508, 153], [466.5, 150.5], [560, 168.5], [143.5, 149.5], [116, 150.5], [585.5, 159.5], [88.5, 154], [437.5, 151.5], [486, 125], [553.5, 143], [164, 147.5]], verkehr: [[[82, 170], [130, 158], [180, 149], [250, 140]], [[430, 160], [530, 157], [575, 166], [625, 172]]], blase: [320, 64.5, 47], flug: "flugzeug", wasser: [[172, 168, 30, 12], [440, 172, 70, 10]] },
  10: { himmel: 40, wind: BUESCHE, schweb: [[184, 70, 54, 17], [416, 42, 42, 14], [266, 104, 18, 8]], rot: [[29, 102], [107, 84.5], [140.5, 69], [159, 90.5], [191, 110], [432, 86], [458.5, 95], [489.5, 69], [530, 91.5], [611.5, 96.5]], licht: [[149, 156], [473.5, 151], [121.5, 150.5], [527, 145.5], [172.5, 158], [457, 163], [472.5, 129.5], [439, 127.5], [550, 143.5], [509, 159.5], [578, 138], [108.5, 115], [177, 138]], flug: "drohne" },
  11: { zieh: [[0, 0, 262, 64]], schnee: 1, rot: [[29, 102], [107, 84.5], [140.5, 69], [159, 90.5], [489.5, 69], [529.5, 92], [611.5, 96.5]], licht: [[527, 151.5], [508.5, 159.5], [473.5, 151], [149, 156], [173, 145.5], [578, 138], [553.5, 143], [119.5, 141.5], [472.5, 129.5], [108.5, 115], [167, 122], [56, 147.5]], riss: [[425, 26, 95, 16, -0.2, "#b46bff"]], saeule: [424.5, 22, 118], flug: "drohne" },
  12: { zieh: [[0, 0, 262, 78]], rauch: [[167.5, 118, 30], [195.5, 126, 30], [469.5, 122, 30], [549.5, 117, 30]], hell: 1, riss: [[425, 28, 90, 16, -0.24, "#ff7ab8"]], glut: [[138, 146, 26], [165, 157, 22], [197, 146, 16], [465, 156, 22], [492, 140, 24], [541, 150, 24]], licht: [[160.5, 155], [536.5, 155], [491, 155.5], [470, 148.5], [433.5, 148], [137.5, 151.5], [149, 128], [492, 115], [117.5, 135.5], [509.5, 141.5], [558, 145], [81.5, 145.5]], rot: [[141.5, 85]], flug: "drohne" },
};
const zufall = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }; // fest je Nummer
const bruch = (x) => x - Math.floor(x);
const welle = (t, dauer, i = 0) => 0.5 + 0.5 * Math.sin((t / dauer + zufall(i)) * 6.283); // 0 bis 1, weich
// Wo eine Rauchwolke steht: steigt erst, treibt dann mit dem Wind nach rechts wie im Bild
export const rauchOrt = ([x, y, lang], p) => [x + lang * Math.pow(p, 1.25), y - lang * 0.5 * Math.pow(p, 0.8)];
export function streckenPunkt(punkte, u) {
  const l = punkte.slice(1).map((p, i) => Math.hypot(p[0] - punkte[i][0], p[1] - punkte[i][1]));
  let rest = u * l.reduce((a, b) => a + b, 0), i = 0;
  while (i < l.length - 1 && rest > l[i]) rest -= l[i++];
  const f = rest / l[i], [a, b] = [punkte[i], punkte[i + 1]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

export function hintergrund() {
  const neu = (b, h) => Object.assign(document.createElement("canvas"), { width: b, height: h });
  const flaeche = neu(640, 360), c = flaeche.getContext("2d"), stueck = neu(640, 240), k = stueck.getContext("2d");
  const flecken = {};
  let zuletzt = -1, bildVon = null;
  // weicher Fleck, einmal gemalt und dann nur noch kopiert
  function fleck(farbe) {
    if (flecken[farbe]) return flecken[farbe];
    const f = neu(32, 32), g = f.getContext("2d"), v = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    v.addColorStop(0, farbe), v.addColorStop(0.45, farbe + "99"), v.addColorStop(1, farbe + "00");
    (g.fillStyle = v), g.fillRect(0, 0, 32, 32);
    return (flecken[farbe] = f);
  }
  const punkt = (x, y, r, farbe, deck) => ((c.globalAlpha = Math.max(0, Math.min(1, deck))), c.drawImage(fleck(farbe), x - r, y - r, 2 * r, 2 * r));
  // Ein Stück des Bildes neu malen (malen bekommt k) und mit weichem Rand zurücklegen; so sieht man keine Kante
  function teil(x, y, b, h, rand, malen) {
    k.setTransform(1, 0, 0, 1, 0, 0);
    (k.globalAlpha = 1), (k.globalCompositeOperation = "source-over"), k.clearRect(0, 0, 640, 240);
    malen();
    k.globalCompositeOperation = "destination-in";
    k.globalAlpha = 1;
    for (const [quer, von, bis, lang] of [[true, x > 0, x + b < 640, b], [false, y > 0, true, h]]) {
      const g = quer ? k.createLinearGradient(0, 0, b, 0) : k.createLinearGradient(0, 0, 0, h), r = Math.min(0.5, rand / lang);
      g.addColorStop(0, von ? "#0000" : "#000"), g.addColorStop(r, "#000"), g.addColorStop(1 - r, "#000"), g.addColorStop(1, bis ? "#0000" : "#000");
      (k.fillStyle = g), k.fillRect(0, 0, b, h);
    }
    (c.globalAlpha = 1), c.drawImage(stueck, 0, 0, b, h, x, y, b, h);
  }
  const holen = (bild, x, y, b, h, zx, zy) => { // Ausschnitt in 640er-Maß, am Bildrand begrenzt
    const m = bild.naturalWidth / 640, qx = Math.max(0, Math.min(640 - b, x)), qy = Math.max(0, y);
    k.drawImage(bild, qx * m, qy * m, b * m, h * m, zx, zy, b, h);
  };
  // Wolken und Rauch ziehen: zwei versetzte Lagen blenden ineinander, darum gibt es keinen Sprung
  const ziehen = (bild, t, x, y, b, h, weit, hoch, dauer) => teil(x, y, b, h, 12, () => {
    for (const l of [0, 0.5]) {
      const p = bruch(t / dauer + l);
      k.globalAlpha = l ? 1 - Math.abs(2 * p - 1) : 1;
      k.save(), k.translate(weit * (p - 0.5), hoch * (p - 0.5));
      const m = bild.naturalWidth / 640;
      k.drawImage(bild, x * m, y * m, b * m, h * m, -8, 0, b + 16, h); // etwas breiter, sonst fehlt beim Ziehen der Rand
      k.restore();
    }
  });
  // Pflanzen und Segel wiegen sich: oben mehr als unten
  const wiegen = (bild, t, [x, y, b, h], i) => teil(x, y, b, h, 5, () => {
    for (let z = 0; z < h; z += 2) {
      const s = (1 - z / h) * (1.5 * Math.sin(t * 1.3 + i * 1.7) + 0.5 * Math.sin(t * 2.9 + i));
      holen(bild, x - 3, y + z, b + 6, 2.5, s - 3, z);
    }
  });
  const flattern = (bild, t, [x, y, b, h], i) => teil(x, y - 2, b + 3, h + 4, 1.5, () => {
    for (let s = 0; s < b + 3; s++) holen(bild, x + s, y - 2, 1.2, h + 4, s, Math.sin(s * 0.75 - t * 5 + i) * 1.6 * Math.min(1, s / 5));
  });
  const schweben = (bild, t, [x, y, b, h], i) => teil(x, y, b, h, 3, () => holen(bild, x - 3, y - 3, b + 6, h + 6, -3 + 1.4 * Math.sin(t * 0.7 + i), -3 + 1.8 * Math.sin(t * 1.1 + i * 2)));

  function rauchen(liste, t, farbe, deck, dauer) {
    liste.forEach((r, i) => {
      const n = r[2] > 60 ? 14 : 9;
      for (let j = 0; j < n; j++) {
        const p = bruch(t / dauer + j / n + zufall(i)), [x, y] = rauchOrt(r, p);
        punkt(x + Math.sin(j * 2.4 + t * 0.5) * 2 * p, y, 1.8 + r[2] * 0.15 * p, farbe, deck * Math.min(1, p * 9) * (1 - p));
      }
    });
  }
  function neuMalen(bild, za, t) {
    const l = LEBEN[za] || {};
    c.globalCompositeOperation = "source-over";
    (c.globalAlpha = 1), c.drawImage(bild, 0, 0, 640, 360);
    if (l.himmel) ziehen(bild, t, 0, 0, 640, l.himmel, 16, 0, 14);
    for (const z of l.zieh || []) ziehen(bild, t, ...z, 14, za === 7 ? -5 : 0, za === 7 ? 6 : 14);
    (l.wind || []).forEach((g, i) => wiegen(bild, t, g, i));
    (l.fahne || []).forEach((g, i) => flattern(bild, t, g, i));
    (l.schweb || []).forEach((g, i) => schweben(bild, t, g, i));
    if (l.rauch) rauchen(l.rauch, t, l.hell ? "#d9b09a" : za === 7 ? "#3b3b3d" : "#51463f", l.hell ? 0.4 : 0.6, 7);
    if (l.dampf) rauchen(l.dampf, t, "#f4f1ea", 0.75, 4);
    if (l.voegel) voegel(t);
    if (l.flug) flug(t, l.flug);
    for (const [a, b, y] of l.kran || []) { // Haken fährt am Ausleger hin und her
      const x = a + (b - a) * welle(t, 16, a);
      (c.globalAlpha = 0.85), (c.fillStyle = "#3a2c2c"), c.fillRect(x, y, 0.6, 7), c.fillRect(x - 1.8, y + 7, 4.2, 2.4);
    }
    c.globalCompositeOperation = "lighter";
    (l.wasser || []).forEach(([x, y, b, h], i) => {
      c.fillStyle = "#e8f6ff";
      for (let j = 0; j < b / 6; j++) {
        const p = t / 3 + zufall(i * 50 + j), nr = Math.floor(p) * 7 + i * 50 + j, u = bruch(p);
        (c.globalAlpha = 0.34 * Math.sin(u * 3.14)), c.fillRect(x + zufall(nr) * (b - 6), y + zufall(nr + 9) * h, 3 + zufall(nr + 5) * 4, 0.7);
      }
    });
    (l.licht || []).forEach(([x, y], i) => punkt(x, y, 4.5, za === 10 || za === 11 ? "#cfe8ff" : "#ffbf66", 0.55 * welle(t, 4 + zufall(i + 3) * 4, i)));
    (l.rot || []).forEach(([x, y], i) => punkt(x, y, 4, "#ff3b30", Math.pow(welle(t, 2.6, i), 3)));
    for (const g of l.glut || []) punkt(...g, "#ff7a28", 0.1 + 0.28 * welle(t, 5, g[0]));
    if (l.glut) for (let j = 0; j < 16; j++) { // Funken steigen aus der Stadt
      const g = l.glut[j % l.glut.length], p = bruch(t / 6 + zufall(j));
      punkt(g[0] + (zufall(j + 20) - 0.5) * 30 + 6 * p, g[1] - 45 * p, 1.4, "#ffa552", 0.9 * Math.sin(p * 3.14));
    }
    (l.verkehr || []).forEach((v, i) => {
      for (let j = 0; j < 10; j++) {
        const hin = j % 2, u = bruch(t / (hin ? 15 : 19) + j / 10), [x, y] = streckenPunkt(v, hin ? u : 1 - u);
        punkt(x, y - (hin ? 0 : 1.2), 2.2, (hin ? 1 : 0) === i ? "#fff0c8" : "#ff5a3c", 0.95 * Math.min(1, u * 12, (1 - u) * 12));
      }
    });
    (l.strahl || []).forEach(([x, y, w, lang], i) => { // zweiter Lichtkegel schwenkt langsam um den gemalten
      const g = c.createLinearGradient(0, 0, lang, 0);
      g.addColorStop(0, "#fff6d8"), g.addColorStop(1, "#fff6d800");
      c.save(), c.translate(x, y), c.rotate(w + 0.24 * Math.sin(t * 0.45 + i * 1.9));
      (c.globalAlpha = 0.2), (c.fillStyle = g);
      c.beginPath(), c.moveTo(0, -1), c.lineTo(lang, -lang * 0.11), c.lineTo(lang, lang * 0.11), c.lineTo(0, 1), c.fill();
      c.restore();
    });
    for (const [x, y, b, h, w, farbe] of l.riss || []) {
      c.save(), c.translate(x, y), c.rotate(w), c.scale(b / h, 1);
      const p = welle(t, 4.5);
      (c.globalAlpha = 0.14 + 0.36 * p), c.drawImage(fleck(farbe), -h * 1.3, -h * 1.3, h * 2.6, h * 2.6);
      c.restore();
      for (let j = 0; j < 5; j++) { // Licht läuft durch den Riss
        const u = bruch(t / 5 + j / 5) * 2 - 1;
        punkt(x + Math.cos(w) * b * u * 0.8, y + Math.sin(w) * b * u * 0.8, 3.5, "#ffffff", 0.55 * (1 - u * u));
      }
    }
    if (l.saeule) for (let j = 0; j < 6; j++) {
      const [x, oben, unten] = l.saeule, p = bruch(t / 2.4 + j / 6);
      c.globalAlpha = 0.5 * Math.sin(p * 3.14);
      c.drawImage(fleck("#e2c4ff"), x - 9, oben + (unten - oben) * p - 14, 18, 28);
    }
    if (l.blase) {
      const [x, y, r] = l.blase;
      c.lineCap = "round";
      ["#7ff3ff", "#d08cff", "#a9ffb8"].forEach((f, j) => { // Schimmer wandert um den Rand
        const w = t * 0.35 + j * 2.1;
        for (const [lang, dick, deck] of [[0.55, 5, 0.12], [0.4, 2.5, 0.3]]) (c.strokeStyle = f), (c.lineWidth = dick), (c.globalAlpha = deck), c.beginPath(), c.arc(x, y, r - 2.5, w - lang, w + lang), c.stroke();
      });
    }
    if (l.sterne) for (let j = 0; j < 34; j++) {
      const x = zufall(j) * 640, y = zufall(j + 70) * 62;
      if (Math.abs(x - 320) > 56) punkt(x, y, 1.3, "#ffffff", 0.75 * welle(t, 3 + zufall(j + 9) * 4, j));
    }
    c.globalCompositeOperation = "source-over";
    if (l.schnee) for (let j = 0; j < 60; j++) {
      const p = bruch(t / (9 + zufall(j) * 6) + zufall(j + 40));
      punkt(bruch(zufall(j + 80) + p * 0.18) * 640, p * 300, 1 + zufall(j + 7) * 1.4, "#ffffff", 0.75);
    }
    c.globalAlpha = 1;
  }
  function voegel(t) {
    (c.strokeStyle = "#3b3a44"), (c.lineWidth = 1), (c.lineCap = "round"), (c.globalAlpha = 0.7);
    for (let j = 0; j < 7; j++) {
      const schwarm = j < 4 ? 0 : 1, p = bruch(t / (schwarm ? 46 : 38) + schwarm * 0.45), m = j - (schwarm ? 5 : 1.5);
      const x = (schwarm ? 1 - p : p) * 740 - 50 - Math.abs(m) * 9 * (schwarm ? -1 : 1), y = (schwarm ? 46 : 74) + m * 6 + Math.sin(t * 0.6 + j) * 3, f = Math.sin(t * 7 + j * 1.3) * 2;
      c.beginPath(), c.moveTo(x - 4, y - f), c.quadraticCurveTo(x - 1.5, y - 1.4, x, y), c.quadraticCurveTo(x + 1.5, y - 1.4, x + 4, y - f), c.stroke();
    }
  }
  function flug(t, art) { // weit weg, klein
    for (let j = 0; j < 2; j++) {
      const p = bruch(t / (art === "drohne" ? 34 : 48) + j * 0.55), r = j ? -1 : 1, x = (j ? 1 - p : p) * 720 - 40, y = (j ? 34 : 60) + Math.sin(t * 0.5 + j * 2) * (art === "drohne" ? 4 : 0.5);
      (c.globalAlpha = 0.85), (c.fillStyle = c.strokeStyle = "#141a24"), (c.lineWidth = 0.9);
      if (art === "drohne") {
        c.fillRect(x - 3, y - 1, 6, 2.4), c.beginPath(), c.moveTo(x - 6, y - 1.5), c.lineTo(x + 6, y - 1.5), c.stroke();
        const s = 1.5 + 1.5 * Math.abs(Math.sin(t * 9 + j));
        for (const d of [-6, 6]) c.beginPath(), c.moveTo(x + d - s, y - 2.6), c.lineTo(x + d + s, y - 2.6), c.stroke();
      } else {
        c.beginPath(), c.moveTo(x + 7 * r, y), c.lineTo(x - 5 * r, y - 1.2), c.lineTo(x - 7 * r, y - 3.5), c.lineTo(x - 6 * r, y + 1), c.lineTo(x + 5 * r, y + 1), c.fill();
        c.beginPath(), c.moveTo(x + r, y), c.lineTo(x - 3 * r, y + 3), c.lineTo(x - 2 * r, y), c.fill();
      }
      punkt(x, y + 1, 3.5, "#ff4a3c", Math.pow(welle(t, 1.8, j), 4));
    }
  }
  // Etwa 25 Bilder je Sekunde reichen für ruhige Bewegung und schonen den Akku; t = 0 heißt: Standbild
  return (bild, za, t) => {
    if (bildVon !== bild || t < zuletzt || t - zuletzt >= 0.038) neuMalen(bild, za, t), (zuletzt = t), (bildVon = bild);
    return flaeche;
  };
}
