// Mauer links und rechts vom Bunker (Harry 25.12.): Ausbau waechst aus dem Boden, Treffer, Risse, Einsturz, Wiederaufbau.
// Noch nicht im Spiel: nur mit werte().mauerStufe (Probe).
// Mauer als geschlossenes Viereck um den Bunker (Harry 25.12.), ganz ruhig. Bilder je Stufe: mauer-ring-NN-hinten/-vorne.webp (1280x720),
// dazu bunker-vorn-zNN.webp, weil der Bunker ins Hintergrundbild gemalt ist. Zeichnen: hinten(), dann Turm, dann malen().
export const RING = 210; // aeussere Ecke, Abstand von der Bildmitte (640x360)
export const HALT = 244; // hier bleiben die Gegner stehen und schlagen zu
const HOCH = 105, FUSS = 306; // so tief versinkt eine Haelfte; darunter ist Erdschnitt
const R = Math.random;

// Schaden 0..1; bei 1 stuerzt sie ein, danach baut sie sich neu auf
export function zustand() {
  return { schaden: 0, wackeln: 0, blitz: 0, bau: 0, weg: 0 };
}
export function treffen(m, wucht) {
  if (m.weg || m.bau < 1) return false;
  m.schaden = Math.min(1, m.schaden + wucht);
  m.wackeln = 0.3;
  m.blitz = 0.12;
  if (m.schaden >= 1) m.weg = 2.4;
  return true;
}
export function altern(m, dt) {
  m.wackeln = Math.max(0, m.wackeln - dt);
  m.blitz = Math.max(0, m.blitz - dt);
  if (m.weg > 0) {
    if ((m.weg -= dt) <= 0) (m.weg = 0), (m.schaden = 0), (m.bau = 0);
  } else m.bau = Math.min(1, m.bau + dt / 1.1);
}

export function mauern(c, bild, boden) {
  const m = zustand(); // ein Schaden fuer den ganzen Ring: er faellt nie halb
  let stufe = 0, teile = [], risse = null;
  const energie = () => stufe === 3 || stufe >= 10; // Energie-Mauern spritzen Licht statt Steine
  function splitter(x, y, n, seite, staub) {
    for (let i = 0; i < n && teile.length < 140; i++) {
      teile.push({
        x: x + (R() - 0.5) * 14, y: y + (R() - 0.5) * 18, vx: seite * (20 + R() * 130) * (staub ? 0.35 : 1), vy: staub ? -10 - R() * 35 : -60 - R() * 150,
        t: 0, ende: staub ? 0.7 + R() * 0.6 : 0.35 + R() * 0.45, staub, r: staub ? 7 + R() * 11 : 2 + R() * 3.5,
        farbe: staub ? "#b9a890" : energie() ? (R() < 0.4 ? "#ffffff" : "#5ff0ff") : ["#c9bfa9", "#8d8579", "#a86a44"][Math.floor(R() * 3)],
      });
    }
  }
  function treffer(seite, hoehe, wucht = 0.06) {
    if (!treffen(m, wucht)) return;
    const x = 320 + seite * RING, y = boden - (hoehe ?? 20 + R() * 60);
    splitter(x, y, energie() ? 14 : 10, seite, false);
    splitter(x, y, 2, seite, true);
    teile.push({ x, y, t: 0, ende: 0.16, ring: true, r: 30, farbe: energie() ? "#5ff0ff" : "#ffd27a" });
    if (m.weg) for (let i = 0; i < 18; i++) splitter(320 + (i % 4 < 2 ? -1 : 1) * R() * RING, boden - R() * HOCH, 7, seite, i % 2 === 0); // Einsturz
  }
  function schritt(dt, neu) {
    if (neu !== stufe) (stufe = neu), (teile = []), Object.assign(m, zustand());
    altern(m, dt);
    const seite = R() < 0.5 ? -1 : 1;
    if (m.bau < 1 && !m.weg && R() < dt * 60) splitter(320 + seite * R() * RING, boden - 4, 1, R() - 0.5, true);
    if (m.schaden > 0.6 && !m.weg && R() < dt * 10) splitter(320 + seite * R() * RING, boden - HOCH * 0.4, 1, seite * 0.2, true); // Rauch
    for (const p of teile) {
      p.t += dt;
      if (p.ring) continue;
      p.vy += (p.staub ? -8 : 520) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.staub && p.y > boden) (p.y = boden), (p.vy *= -0.35), (p.vx *= 0.6);
    }
    teile = teile.filter((p) => p.t < p.ende);
  }
  // gezackte Risse in der Vorderwand, je mehr Schaden desto mehr; einmal gewuerfelt, damit sie stehen bleiben (Bildpunkte 1280x720)
  function rissPlan() {
    let z = 7;
    const w = () => (z = (z * 9301 + 49297) % 233280) / 233280;
    return Array.from({ length: 9 }, () => {
      let x = 20 + w() * 390, y = 515 + w() * 45;
      return Array.from({ length: 5 }, () => [(x += (w() - 0.5) * 40), (y += 4 + w() * 14)]);
    });
  }
  const tafel = document.createElement("canvas"), t = tafel.getContext("2d");
  const bilder = () => {
    const nn = String(stufe).padStart(2, "0");
    const b = ["mauer-ring-" + nn + "-hinten", "mauer-ring-" + nn + "-vorne", "bunker-vorn-z01"].map((n) => bild("bilder/bunker/" + n + ".webp"));
    return b.every((i) => i.complete && i.naturalWidth) ? b : null;
  };
  // eine Wand-Ebene zeichnen: je Haelfte eigener Aufbau und Schaden
  function ebene(img, vorne) {
    risse ??= rissPlan();
    if (m.weg) return;
      tafel.width = 1280;
      tafel.height = 720;
      t.drawImage(img, 0, 0, 1280, 720);
      t.globalCompositeOperation = "source-atop";
      t.lineCap = "round";
      if (vorne) for (const seite of [-1, 1]) risse.slice(0, Math.round(m.schaden * 9)).forEach((r) => {
        for (const [dick, farbe] of [[5, "rgba(20,14,10,.85)"], [1.5, energie() ? "#8ff6ff" : "rgba(255,240,215,.45)"]]) {
          (t.lineWidth = dick), (t.strokeStyle = farbe), t.beginPath();
          r.forEach(([x, y], i) => (i ? t.lineTo : t.moveTo).call(t, 640 + seite * (400 - x), y));
          t.stroke();
        }
      });
      t.fillStyle = "rgba(30,18,10," + 0.28 * m.schaden + ")";
      t.fillRect(0, 0, 1280, 720);
      if (m.blitz > 0) (t.fillStyle = "rgba(255,255,255," + m.blitz * 2.5 + ")"), t.fillRect(0, 0, 1280, 720);
      const auf = 1 - (1 - m.bau) ** 3;
      c.save();
      c.beginPath(), c.rect(0, 0, 640, FUSS), c.clip(); // waechst aus dem Boden
      c.drawImage(tafel, 0, HOCH * (1 - auf), 640, 360);
      c.restore();
  }
  function hinten() {
    const b = bilder();
    if (!b) return;
    ebene(b[0], false);
    c.drawImage(b[2], 0, 0, 640, 360);
  }
  function malen() {
    const b = bilder();
    if (b) ebene(b[1], true);
  }
  function funken() {
    c.save();
    c.lineCap = "round";
    for (const p of teile) {
      const u = p.t / p.ende;
      if (p.ring) {
        (c.globalAlpha = 1 - u), (c.strokeStyle = p.farbe), (c.lineWidth = 4 * (1 - u));
        c.beginPath(), c.arc(p.x, p.y, p.r * (0.3 + u), 0, 6.29), c.stroke();
      } else {
        (c.globalAlpha = p.staub ? 0.4 * (1 - u) : 1 - u * u), (c.fillStyle = p.farbe);
        c.beginPath(), c.arc(p.x, p.y, p.staub ? p.r * (0.6 + u) : p.r, 0, 6.29), c.fill();
      }
    }
    c.restore();
  }
  return { schritt, hinten, malen, funken, treffer, steht: () => !m.weg };
}
