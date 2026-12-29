// Fahrweg (Harry 28.12.2026): Der Mech faehrt vom Rand bis etwa in die Mitte, bleibt dort ruhig stehen, und niemand klebt an ihm.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const stueck = (a, b) => { const i = s.indexOf(a); assert.ok(i >= 0, a); return s.slice(i, s.indexOf(b, i)); };
const objekt = (n) => {
  const a = s.indexOf("const " + n + "={") + 7 + n.length;
  let i = a, d = 0;
  for (; ; i++) if (s[i] === "{") d++; else if (s[i] === "}" && !--d) break;
  return JSON.parse(s.slice(a, i + 1));
};
const GD = objekt("GD"), BO = objekt("BO"), CW = 2680;
const bau = new Function("window", "GD", `const CW=2680,CH=1,P0=40,FOES=[],GF=new Map(),PI=Math.PI,AN={v:0},rf=1;let EVO='evo12',TOD=null,VD=0,VZ=0,KW=0,drive=false,GYb=900,KAMERA=0;
const federn=()=>{},kamera=d=>{KAMERA+=d},rnd=(a,b)=>b;let RBX=CW-171-100;const ptx=()=>RBX;
${stueck("let MK=.74", "const CW=")}let PMID=1e4,PL=P0,PT=0,VOR=0;
${stueck("const VORN=", "\n")}\n${stueck("const MECHHOCH=", "\n")}\n${stueck("function mass()", "\n")}
${stueck("function tempo_", "\n")}\n${stueck("function fahre(dt)", "\n const z=drive")}}
let VG=0,VGZ=0,HEIM=null;const heimSchritt=()=>{};const vollgas=dt=>{VG+=(VGZ-VG)*Math.min(1,dt*.1)};
const unter=()=>false,drin=f=>window.RANDRISS&&!f.boss&&!f.raus,frei=()=>ptx()-90,\n${stueck(" haltGrenze=", "\n")}
${stueck("const REICHWEITE=", "\n")}\n${stueck("function verteilen()", "// Wer beschossen")}
return{mass,fahre,verteilen,GF,VORN,mech(n){EVO='evo'+n;mass()},fahrt(v){drive=v},gas(v){VGZ=v},tot(v){TOD=v},get PL(){return PL},get KW(){return KW},get KAMERA(){return KAMERA},get PMID(){return PMID}}`);
for (let n = 1; n <= 12; n++) {
  const b = bau({ WEIT: true, NEUFAHRT: true, RANDRISS: true }, GD);
  b.mech(n);
  assert.equal(b.PL, 40);
  b.fahrt(n % 2 === 0); // auch waehrend der Fahrt zwischen zwei Wellen
  let vor = b.PL, k = b.KW;
  for (let i = 0; i < 400; i++) {
    b.fahre(0.8);
    assert.ok(b.PL >= vor && b.KW >= k, "nie rueckwaerts");
    vor = b.PL; k = b.KW;
  }
  if (n % 2 === 0) {
    assert.ok(b.PL < b.PMID - 320 && b.PL > b.PMID - 340, "auf der Reise nur bis zur Haelfte");
    b.fahrt(false);
    for (let i = 0; i < 200; i++) b.fahre(0.8);
  }
  const mitte = (b.PL + (b.VORN() - b.PMID) / 2) / CW;
  assert.ok(mitte > 0.35 && mitte < 0.45, "Mech " + n + " steht bei " + mitte);
  b.fahrt(false);
  for (let i = 0; i < 200; i++) b.fahre(0.8);
  const st = [b.PL, b.KW, b.KAMERA];
  for (let i = 0; i < 50; i++) b.fahre(0.8);
  assert.deepEqual([b.PL, b.KW, b.KAMERA], st, "steht still");
  b.mech(n === 12 ? 1 : n + 1);
  assert.ok(Math.abs(b.PL - b.PMID) < 0.01, "Mech-Wechsel laesst ihn am Halteplatz");
  // Abstand zu jedem Bodengegner, mit und ohne Boss
  for (const mitBoss of [false, true]) for (const za in GD) for (const art of [0, 1, 3]) for (const zahl of [1, 2, 3]) {
    if (!GD[za][art]) continue;
    b.GF.clear();
    for (let i = 0; i < zahl; i++) b.GF.set(i, { za, s: art, pl: i });
    if (mitBoss) b.GF.set("b", { boss: 1 });
    b.verteilen();
    for (const f of b.GF.values()) {
      if (f.boss) continue;
      const o = GD[za][art];
      assert.ok(f.stop + o.ox * 0.75 - b.VORN() > (mitBoss ? 140 : 250), `Gegner ${za}/${art} zu nah am Mech`);
      assert.ok(f.stop + (o.ox + o.w) * 0.75 < CW, "Gegner ganz im Bild");
    }
  }
}
for (const z in BO) assert.ok(CW - 12 - BO[z].p.s[2] - 1150 > 600, "Platz fuer Boss " + z);
{
  const b = bau({ WEIT: true, NEUFAHRT: true }, GD);
  b.mech(1); b.tot({});
  for (let i = 0; i < 50; i++) b.fahre(1);
  assert.equal(b.PL, 40, "gefallener Mech faehrt nicht");
}
// Vollgas: schneller, aber derselbe Halteplatz, die Ketten nie mehr als ein halbes Glied je Schritt
{
  const b = bau({ WEIT: true, NEUFAHRT: true, RANDRISS: true }, GD), n = bau({ WEIT: true, NEUFAHRT: true, RANDRISS: true }, GD);
  for (const x of [b, n]) (x.mech(1), x.fahrt(true));
  b.gas(1);
  let k = b.KW;
  for (let i = 0; i < 60; i++) { b.fahre(0.8); n.fahre(0.8); assert.ok(b.KW >= k && b.KW - k <= 7.0001, "Kettenschritt " + (b.KW - k)); k = b.KW; }
  assert.ok(b.KAMERA > 3 * n.KAMERA, "Welt zieht deutlich schneller: " + (b.KAMERA / n.KAMERA).toFixed(1));
  b.gas(0); b.fahrt(false);
  for (let i = 0; i < 200; i++) b.fahre(0.8);
  const mitte = (b.PL + (b.VORN() - b.PMID) / 2) / CW;
  assert.ok(mitte > 0.35 && mitte < 0.45, "nach Vollgas steht der Mech bei " + mitte);
  const st = [b.PL, b.KW, b.KAMERA];
  for (let i = 0; i < 50; i++) b.fahre(0.8);
  assert.deepEqual([b.PL, b.KW, b.KAMERA], st, "steht nach Vollgas still");
}
console.log("fahrweg ok");
