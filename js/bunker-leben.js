// Querschnitt lebt (Harry 27.12.): vereinzelt laufen Roboter durch die Raeume und wechseln ueber die Leiter das Stockwerk.
// Orte in Pixeln von bilder/bunker/querschnitt.webp (756 x 1344).
import { roboterMalen, gangBild, probeBild, posenDa } from "./roboter.js?v=196";
const B = 756, H = 1344, LEITER = 378, HOCH = 58, SCHRITT = 36; // SCHRITT = Weg je Doppelschritt
export const BODEN = [450, 611, 768, 928, 1085, 1243];
const SICHTBAR = [[84, 0, 221, H], [322, 0, 111, H], [450, 0, 222, H]]; // hinter den Pfeilern verschwindet der Roboter
export const mitteX = (raum) => (raum % 2 ? 556 : 196); // Raum = Platz im Bild, 0 bis 11, immer links dann rechts

// Weg von Raum zu Raum: zur Leiter, klettern, in den neuen Raum
export function wegPlan(von, nach, zielX) {
  const a = BODEN[von >> 1], b = BODEN[nach >> 1], weg = [];
  if (von !== nach && von >> 1 !== nach >> 1) weg.push([LEITER, a], [LEITER, b]);
  weg.push([zielX, b]);
  return weg;
}
export const anzahl = (gebaut) => (gebaut ? Math.min(4, 1 + Math.floor(gebaut / 3)) : 0);

// raeume() liefert die Plaetze der ausgebauten Raeume
export function querschnittLeben(raster, raeume) {
  const c = Object.assign(document.createElement("canvas"), { width: B, height: H, className: "bunker-leben" }), g = c.getContext("2d");
  c.setAttribute("aria-hidden", "true");
  raster.append(c);
  const leute = [], wahl = (l) => l[Math.floor(Math.random() * l.length)];
  function schritt(r, dt, offen) {
    if (r.uhr > 0) return void (r.uhr -= dt);
    if (!r.weg.length) {
      const frei = offen.filter((n) => n !== r.raum && !leute.some((o) => o !== r && o.raum === n));
      const nach = frei.length && Math.random() < 0.7 ? wahl(frei) : r.raum;
      if (nach !== r.raum) r.traegt = !r.traegt && Math.random() < 0.6 ? "kiste" : null;
      r.weg = wegPlan(r.raum, nach, mitteX(nach) + (Math.random() - 0.5) * 130);
      r.raum = nach;
    }
    const [zx, zy] = r.weg[0], dx = zx - r.x, dy = zy - r.y, d = Math.hypot(dx, dy), k = (dy ? 38 : 46) * dt;
    r.klettert = Math.abs(dy) > 1;
    r.strecke += Math.min(k, d);
    if (Math.abs(dx) > 1) r.blick = Math.sign(dx);
    if (d > k) return void ((r.x += (dx / d) * k), (r.y += (dy / d) * k));
    (r.x = zx), (r.y = zy), r.weg.shift();
    if (!r.weg.length) (r.klettert = false), (r.uhr = r.dauer = 2 + Math.random() * 5), (r.hau = !r.traegt && Math.random() < 0.5);
  }
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let alt = 0;
  const lauf = (jetzt) => {
    if (!c.isConnected) return;
    if (!c.offsetParent) return void setTimeout(requestAnimationFrame, 500, lauf); // Bunker zu: nicht in jedem Bild nachsehen, das kostet im Kampf
    requestAnimationFrame(lauf);
    if (jetzt - alt < (window.EFFEKTE === "aus" ? 80 : 33)) return;
    const dt = Math.min(0.1, (jetzt - alt) / 1000 || 0), offen = raeume();
    alt = jetzt;
    if (!posenDa()) return;
    while (leute.length < anzahl(offen.length)) {
      const n = wahl(offen.filter((o) => !leute.some((r) => r.raum === o)));
      leute.push({ raum: n, x: mitteX(n), y: BODEN[n >> 1], blick: 1, weg: [], uhr: 1 + leute.length * 2, dauer: 9, strecke: 0 });
    }
    g.clearRect(0, 0, B, H);
    g.save();
    g.beginPath();
    for (const s of SICHTBAR) g.rect(...s);
    g.clip();
    for (const r of leute) {
      if (!ruhig) schritt(r, dt, offen);
      const steht = r.uhr > 0 && !r.weg.length;
      const pose = steht ? probeBild({ zustand: r.hau ? "arbeit" : "fertig", ort: 0, uhr: r.uhr, traegt: r.traegt, plan: [{ werk: "hammer", dauer: r.dauer }] }) : gangBild((r.strecke / SCHRITT) * 13, r.traegt);
      const wackel = r.klettert ? Math.sin(r.strecke / 4) * 1.5 : 0;
      roboterMalen(g, pose, r.x + wackel, r.y, HOCH, r.blick, r.x < 320 ? 196 : r.x > 440 ? 556 : LEITER, false, r.klettert);
    }
    g.restore();
  };
  requestAnimationFrame(lauf);
}
