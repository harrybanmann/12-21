import { kampfSchub } from "./duesen.js?v=232";
// Testraum im Ziel-Drohnen-Menü (Harry 30.12.2026: Zielscheiben, um die Ziel-Drohne zu testen): schweben, Fadenkreuz, Strahl, nächste Scheibe.
// Auge der Drohne im Bild (229x160, in allen 12 Stufen fast gleich), vom Bild-Mittelpunkt aus
const ROHR = [176 - 114.5, 89 - 80];
export function zielRaum(cv, stufe, wurzel = "") {
  const g = cv.getContext("2d"), B = (p) => Object.assign(new Image(), { src: wurzel + p });
  let halle, stand, schwebt, dr, drNr, a = 0, alt = 0;
  const bild = (jetzt) => {
    if (!cv.offsetParent) return void setTimeout(requestAnimationFrame, 500, bild); // Menü zu: nicht in jedem Bild nachsehen
    requestAnimationFrame(bild);
    if (jetzt - alt < 33) return;
    const ruhig = window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = ruhig ? 1.6 : jetzt / 1000, dt = Math.min(0.05, (jetzt - alt) / 1000);
    alt = jetzt;
    halle ||= B("bilder/zentrale/hintergrund.webp");
    stand ||= B("bilder/zieldrohne/scheibe-stand.webp");
    schwebt ||= B("bilder/zieldrohne/scheibe-schwebt.webp");
    if (drNr !== stufe()) (drNr = stufe()), (dr = B("buehne/s/zieldrohne/" + String(drNr).padStart(2, "0") + ".webp"));
    const W = cv.clientWidth, H = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) (cv.width = Math.round(W * r)), (cv.height = Math.round(H * r));
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, W, H);
    if (halle.naturalWidth) {
      const s = Math.max(W / halle.naturalWidth, H / halle.naturalHeight);
      g.drawImage(halle, (W - halle.naturalWidth * s) / 2, (H - halle.naturalHeight * s) * 0.62, halle.naturalWidth * s, halle.naturalHeight * s);
    }
    // [Bild, x, Höhe, Mitte y, Kreis-Mitte über der Bildmitte]
    const ziele = [[stand, W * 0.82, H * 0.52, H * 0.69, H * 0.115, -0.06], [schwebt, W * 0.8, H * 0.34, H * 0.22 + Math.sin(t * 3) * 4, H * 0.05, -0.05]].map(([im, x, h, y, hoch, quer]) => {
      const w = im.naturalWidth ? (im.naturalWidth * h) / im.naturalHeight : h;
      if (im.naturalWidth) g.drawImage(im, x - w / 2, y - h / 2, w, h);
      return { x: x + w * quer, y: y - hoch, h }; // Scheibenfläche sitzt links der Bildmitte
    });
    const nr = Math.floor(t / 2.8) % 2, u = t % 2.8, Z = ziele[nr], V = ziele[1 - nr];
    const s = Math.min(H / 260, (W * 0.5) / 229), x = W * 0.3, y = H * 0.42 + Math.sin(t * 2.2) * 6;
    const soll = Math.max(-0.2, Math.min(0.3, Math.atan2(Z.y - y, Z.x - x) * 0.45));
    a += ruhig ? soll - a : (soll - a) * Math.min(1, dt * 6);
    const c = Math.cos(a), sn = Math.sin(a), LX = x + (c * ROHR[0] - sn * ROHR[1]) * s, LY = y + (sn * ROHR[0] + c * ROHR[1]) * s;
    if (dr.naturalWidth) g.save(), g.translate(x, y), g.rotate(a), g.drawImage(dr, -114.5 * s, -80 * s, 229 * s, 160 * s), window.EFFEKTE !== "aus" && kampfSchub(g, drNr, s, t), g.restore();
    // Fadenkreuz fliegt von der letzten zur neuen Scheibe, dann kommt der Strahl
    const k = Math.min(1, u / 0.45), e = k * k * (3 - 2 * k), KX = V.x + (Z.x - V.x) * e, KY = V.y + (Z.y - V.y) * e;
    const an = Math.max(0, Math.min(1, (u - 0.45) / 0.2)) * (u > 2.6 ? Math.max(0, (2.8 - u) / 0.2) : 1);
    g.save();
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    const glut = (px, py, rr) => {
      const v = g.createRadialGradient(px, py, 0, px, py, rr);
      v.addColorStop(0, "rgba(255,255,255,.95)"), v.addColorStop(0.35, "rgba(255,130,90,.8)"), v.addColorStop(1, "rgba(255,130,90,0)");
      (g.fillStyle = v), g.beginPath(), g.arc(px, py, rr, 0, 7), g.fill();
    };
    glut(LX, LY, (4 + 6 * k) * (1 + 0.15 * Math.sin(t * 18)));
    if (an > 0) {
      for (const [w, f] of [[9, "rgba(255,60,40,.22)"], [4, "rgba(255,80,60,.6)"], [1.5, "rgba(255,235,220,1)"]]) {
        (g.globalAlpha = an), (g.lineWidth = w), (g.strokeStyle = f);
        g.beginPath(), g.moveTo(LX, LY), g.lineTo(KX, KY), g.stroke();
      }
      glut(KX, KY, 12 + 3 * Math.sin(t * 25));
    }
    g.restore();
    g.save();
    g.translate(KX, KY);
    g.rotate(t * 1.2);
    const kr = H * 0.13 * (1.5 - 0.5 * an);
    g.lineWidth = 2.5;
    g.strokeStyle = "#ff5a4f";
    for (let i = 0; i < 4; i++) {
      g.beginPath(), g.arc(0, 0, kr, i * 1.5708 + 0.3, i * 1.5708 + 1.27), g.stroke();
    }
    g.restore();
  };
  requestAnimationFrame(bild);
}
