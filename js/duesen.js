// Schub an den Düsen beider Drohnen (Harry 01.01.2027: „düsen animation fehlt hier“). Je Evo die Düsen-Mündungen: [x %, y %, Drehung °] im Kasten der Drohne.
const BEUTE = [
  [[61, 80, 0], [39, 79, 25], [80, 75, 0]], [[59, 83, 0], [36, 80, 25], [14, 66, 25]], [[37, 82, 25], [63, 80, 0], [21, 66, 35]], [[37, 78, 25], [61, 86, 0], [81, 68, 0]],
  [[34, 78, 30], [64, 86, 0], [14, 44, 45]], [[59, 84, 0], [10, 48, 45]], [[60, 83, 0], [14, 50, 45]], [[58, 84, 0], [24, 47, 60]],
  [[61, 84, 0], [10, 49, 45]], [[60, 81, 0], [16, 41, 50]], [[60, 82, 0], [14, 41, 50]], [[60, 87, 0], [15, 47, 50]],
];
const KAMPF = [[24, 76, 45], [28, 73, 45], [24, 76, 45], [24, 74, 45], [23, 76, 45], [21, 76, 45], [21, 76, 45], [21, 76, 45], [10, 50, 90], [11, 53, 90], [14, 53, 90], [15, 53, 90]].map((d) => [d]);
export const duesen = (art, evo) => (art === "beute" ? BEUTE : KAMPF)[Math.min(11, Math.max(0, evo - 1))].map(([x, y, w], i) => `<i class="duese" style="left:${x}%;top:${y}%;rotate:${w}deg;--i:${i}"></i>`).join("");

// Große Ziel-Drohne im Testraum (Leinwand): Flamme in Bild-Pixeln der 229x160-Bilder, vom Bild-Mittelpunkt aus
export function kampfSchub(g, evo, s, t) {
  const [x, y, w] = KAMPF[Math.min(11, Math.max(0, evo - 1))][0], l = (34 + 8 * Math.sin(t * 40)) * s;
  g.save();
  g.translate((x / 100 * 229 - 114.5) * s, ((y - 6.9) / 86.2 * 160 - 80) * s);
  g.rotate(w * Math.PI / 180);
  g.globalCompositeOperation = "lighter";
  const v = g.createLinearGradient(0, 0, 0, l);
  v.addColorStop(0, "rgba(255,255,255,.95)"), v.addColorStop(0.3, "rgba(120,215,255,.8)"), v.addColorStop(1, "rgba(40,110,255,0)");
  g.fillStyle = v;
  g.beginPath(), g.moveTo(-9 * s, 0), g.quadraticCurveTo(-7 * s, l * 0.6, 0, l), g.quadraticCurveTo(7 * s, l * 0.6, 9 * s, 0), g.fill();
  g.restore();
}
