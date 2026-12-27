// Oberwelt: tote Gegner lassen Gold fallen, die Sammel-Drohne holt es (Harry 27.12.). Nur Anzeige, gibt kein Geld.
const HOECHSTENS = 40;
export function goldBeute(c, bild, BODEN) {
  const gold = [], drohne = { x: 500, y: 120, vx: 0, blick: -1, nr: 0, plus: [] };
  const muenze = (x, y, r, t) => {
    const i = bild("bilder/effekte/04-muenze-8x96x96.webp");
    if (i.complete && i.naturalWidth) c.drawImage(i, (Math.floor(((t % 100) + 100) * 10) % 8) * 96, 0, 96, 96, x - r, y - r, 2 * r, 2 * r);
  };
  const ziel = () => gold.filter((m) => m.liegt).sort((a, b) => Math.abs(a.x - drohne.x) - Math.abs(b.x - drohne.x))[0];
  return {
    gold,
    drohne,
    muenze,
    fallen(x, y, n) {
      for (let i = 0; i < n && gold.length < HOECHSTENS; i++) gold.push({ x, y, vx: (Math.random() - 0.5) * 150, vy: -90 - Math.random() * 110, dreh: Math.random() * 9 });
    },
    schritt(dt, nr) {
      drohne.nr = nr;
      for (const m of gold) {
        if (m.liegt) continue;
        (m.vy += 520 * dt), (m.x += m.vx * dt), (m.y += m.vy * dt), (m.dreh += dt);
        m.x = Math.max(20, Math.min(620, m.x)); // bleibt im Bild, sonst kommt die Drohne nicht hin
        if (m.y >= BODEN - 7 && m.vy > 0) (m.y = BODEN - 7), Math.abs(m.vy) < 90 ? (m.liegt = true) : ((m.vy *= -0.4), (m.vx *= 0.5));
      }
      const m = ziel(), zx = m ? m.x : 470 + Math.sin(performance.now() / 1900) * 60, zy = m && Math.abs(m.x - drohne.x) < 70 ? BODEN - 46 : 130;
      const vor = drohne.x;
      drohne.x += Math.max(-300 * dt, Math.min(300 * dt, (zx - drohne.x) * 5 * dt));
      drohne.y += Math.max(-260 * dt, Math.min(260 * dt, (zy - drohne.y) * 6 * dt));
      drohne.vx += ((drohne.x - vor) / (dt || 1) - drohne.vx) * Math.min(1, dt * 8);
      if (Math.abs(drohne.vx) > 25) drohne.blick = Math.sign(drohne.vx);
      if (drohne.y > BODEN - 70) for (let i = gold.length - 1; i >= 0; i--) if (gold[i].liegt && Math.abs(gold[i].x - drohne.x) < 24) drohne.plus.push({ x: gold[i].x, y: gold[i].y, t: 0 }), gold.splice(i, 1);
      for (const p of drohne.plus) (p.t += dt * 4), (p.x += (drohne.x - p.x) * Math.min(1, dt * 14)), (p.y += (drohne.y + 14 - p.y) * Math.min(1, dt * 14));
      drohne.plus = drohne.plus.filter((p) => p.t < 1);
    },
    malen(t) {
      for (const m of gold) muenze(m.x, m.y, 8, m.liegt ? m.dreh : t / 1000 + m.dreh);
      const i = bild("bilder/sammler/" + (drohne.nr + 1) + ".webp");
      if (i.complete && i.naturalWidth) {
        // 3 Bilder: 0 und 1 = Rotor dreht, 2 = nach vorn geneigt
        const teil = Math.abs(drohne.vx) > 110 ? 2 : Math.floor(t / 60) % 2;
        c.save();
        c.translate(drohne.x, drohne.y + Math.sin(t / 300) * 3);
        c.scale(drohne.blick, 1);
        c.drawImage(i, teil * 184, 0, 184, 150, -40, -32, 80, 65);
        c.restore();
      }
      for (const p of drohne.plus) (c.globalAlpha = 1 - p.t * 0.6), muenze(p.x, p.y, 8 * (1 - p.t * 0.5), t / 1000);
      c.globalAlpha = 1;
    },
  };
}
