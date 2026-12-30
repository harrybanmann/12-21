// Gegner kommen aus eigenen Portalen vor dem Mech, bleiben stehen und schießen erst, wenn sie zu sehen sind (Harry 30.12.2026)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const stueck = (a, b) => { const i = s.indexOf(a); assert.ok(i >= 0, a); return s.slice(i, s.indexOf(b, i)); };
const bau = new Function("GD", "za", "sorten", "boss", "SAAT", `let uhr=1000,VD=0,drive=true;const performance={now:()=>uhr},window={RANDRISS:true},CW=2680,NAH=1,KG=.75,PI=Math.PI,PF=[],BRUCH=.46,FIM={[za]:1},offen=[];
let q=SAAT||5;const rnd=(a,b)=>a+(q=q*16807%2147483647)/2147483647*(b-a),VORN=()=>1100,unter=f=>!!f.grab,ok=()=>true,strasse=()=>3000,wackle=()=>{},wirbel=(x,y,h,a,s)=>offen.push([s,a]);
const FOES=sorten.map((s,i)=>({za,s,x:2900+i*90,y:s===2?2000:3010,dy:s===2?undefined:10,cd:10,hp:100,dead:0,stop:1700}));if(boss)FOES.push({boss:1,x:2300,hp:100});
${stueck("const PAUF=", "function durchsPortal")}
return{FOES,PF,offen,GT:()=>GTORE,bild(ms){uhr+=ms;offen.length=0;randRiss()},halt(){drive=false},fahrt(){drive=true},breit(x){window.SR=x},drin}`);
const a = s.indexOf("const GD={") + 9;
let i = a, d = 0;
for (; ; i++) if (s[i] === "{") d++; else if (s[i] === "}" && !--d) break;
const GD = JSON.parse(s.slice(a, i + 1));
for (const za in GD) for (const ms of [16, 33, 100]) for (const boss of [false, true]) {
  const b = bau(GD, za, [0, 1, 2, 3, 0], boss), G = b.FOES.filter((f) => !f.boss);
  for (let t = 0; t < 1500; t += ms) b.bild(ms);
  assert.ok(G.every((f) => b.drin(f) && !f.pt), "in der Fahrt geht kein Portal auf");
  b.halt();
  const ort = new Map();
  let da = 0, meist = 0;
  for (let t = 0; t < 6000; t += ms) {
    for (const f of G) f.cd -= ms / 70; // die Schussuhr läuft wie im Spiel
    b.bild(ms);
    meist = Math.max(meist, b.offen.filter(([, x]) => x > 0).length);
    for (const f of G) {
      if (f.pt && !ort.has(f)) ort.set(f, f.x);
      if (ort.has(f)) assert.equal(f.x, ort.get(f), "kein Gleiten");
      if (b.drin(f)) assert.ok(f.cd >= 8, "schießt nicht aus dem Verborgenen"); else assert.ok(f.pt.e >= 0.7, "erst treffbar, wenn er zu sehen ist");
      const o = GD[za][f.s];
      if (f.pt) assert.ok(f.x + o.ox * 0.75 > 1100 + 190 && (boss || f.x + (o.ox + o.w) * 0.75 < 2680), `${za}|${f.s} steht im Bild und nicht am Mech`);
    }
    if (!da && G.every((f) => !b.drin(f))) da = t;
  }
  assert.ok(da && da < 3300, "alle fünf stehen nach höchstens 3,3 s: " + da);
  assert.ok(meist <= 5 && b.offen.length === 0, "alle Portale gehen wieder zu");
}
// Der Befehl „bleibt stehen“ darf nicht hinter einem Kommentar auf derselben Zeile verschwinden (30.12.: dann liefen alle nach dem Portal weiter)
assert.ok(s.split("\n").some((z) => /^function foeStep/.test(z) && z.replace(/\/\*.*?\*\//g, "").split("//")[0].includes("if(fest(f)")), "Gegner bleiben nach dem Portal nicht stehen");
// Gruppen: aus einem Portal kommen 1 bis 5, mehrere Portale stehen auch gleichzeitig offen, niemand bleibt hängen
{
  const groessen = new Set();
  let zugleich = 0;
  for (let saat = 1; saat <= 300; saat++) for (const breite of [2680, 1950]) {
    const b = bau(GD, "3", [0, 1, 2, 3, 0], false, saat * 7919);
    b.breit(breite); b.halt();
    for (let t = 0; t < 6000; t += 33) { b.bild(33); zugleich = Math.max(zugleich, b.offen.filter(([, x]) => x > 0).length); }
    const n = {};
    for (const f of b.FOES) { assert.ok(!b.drin(f) && f.pt, "hängt im Portal"); n[f.pt.s] = (n[f.pt.s] || 0) + 1; assert.ok(f.x + (GD["3"][f.s].ox + GD["3"][f.s].w) * .75 <= breite - 30, "rechts abgeschnitten"); }
    for (const s in n) groessen.add(n[s]);
    assert.equal(b.GT().length, 0, "Portal bleibt offen");
  }
  assert.deepEqual([...groessen].sort(), [1, 2, 3, 4, 5]);
  assert.ok(zugleich >= 3, "mehrere Portale zugleich: " + zugleich);
  // stirbt einer vor dem Sprung oder fährt der Mech weiter, geht das Portal trotzdem zu
  for (let saat = 1; saat <= 40; saat++) {
    const b = bau(GD, "3", [0, 0, 0, 0, 0], false, saat * 7919);
    b.halt(); for (let t = 0; t < 900; t += 33) b.bild(33);
    b.FOES[2].hp = 0; b.FOES[2].dead = 1; if (saat % 2) b.fahrt();
    for (let t = 0; t < 3000; t += 33) b.bild(33);
    assert.equal(b.GT().length, 0);
    b.halt(); for (let t = 0; t < 5000; t += 33) b.bild(33);
    assert.ok(b.FOES.every((f) => !b.drin(f)), "nach der Fahrt kommen die Übrigen");
  }
}
// Gräber: der Hügel bekommt einen eigenen freien Platz, Portale halten Abstand dazu
{
  const b = bau(GD, "3", [0, 0, 0], false);
  b.FOES[0].grab = 1; b.halt();
  for (let t = 0; t < 4000; t += 33) b.bild(33);
  const [g, ...r] = b.FOES;
  assert.ok(!g.pt && g.ort > 1290 && g.ort < 2680);
  for (const f of r) assert.ok(Math.abs(f.x - g.ort) > 200, "Portal auf dem Grab");
}
console.log("Portal-Auftritt: alles grün");
