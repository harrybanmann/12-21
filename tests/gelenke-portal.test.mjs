// Boss-Gelenke bleiben in ihren Grenzen (sonst verzerrt der Arm das Bein dahinter).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const teil = (a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));

const w = { BO: {}, BT: {}, BNEU: {}, BSTIL: {}, BOSS_NEU: false, WENIG: false, rnd: (a, b) => a + Math.random() * (b - a), wM: () => [[250, 250]] };
for (let b = 1; b < 13; b++) (w.BO[b] = { p: { s: [0, 0, 600, 700] }, w: [{ k: "saege" }] }), (w.BT[b] = 1);
w.btWut = () => 1;
runInNewContext(teil("const GEL={", "// Verformung eines Punktes") + teil("function gelenke(", "// Gitter mit WebGL") + ";this.gelenke=gelenke;this.G=GRENZW", w);
for (let b = 1; b < 13; b++) {
  const f = { boss: b, hp: 20, mx: 100, t: 0, cy: 46, nr: 2 };
  for (let i = 0; i < 400; i++) {
    f.t += 0.5;
    w.gelenke(f, 0.5);
    if (i % 40 === 0 && f.g.A) f.g.A.v -= 0.34; // Wutschlag
    if (f.g.A) assert.ok(Math.abs(f.g.A.a) <= w.G.A * 1.16 && Math.abs(f.g.A.d) < 20, `Boss ${b}: Arm zu weit`);
    if (f.g.K) assert.ok(Math.abs(f.g.K.a) <= w.G.K * 1.16, `Boss ${b}: Kopf zu weit`);
  }
}

console.log("Gelenke: alles grün");
