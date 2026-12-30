// Fahrt nach dem Boss (Harry 29.12.2026, Stand 7: „am besten in ein Portal“): die Phasen laufen in Reihenfolge durch, fertig kommt genau einmal
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const s = readFileSync(new URL("../buehne/index.html", import.meta.url), "utf8");
const teil = s.slice(s.indexOf("function heimEnde()"), s.indexOf("// Licht: der Riss"));
// Die Bühne rollt die Welt in fahre() um VD*dt*1.6 und schiebt den Riss um dasselbe d; hier nachgestellt
const bau = new Function("FOES", "bossRest", `const CW=2680,S=1,PMID=400,HEIMV=60,TORH=1050,PF=[{age:0}],DU=[{age:0}],heimSicht=()=>!HEIM||HEIM.bx===undefined||HEIM.phase==="knall"||HEIM.phase==="raus"?1:HEIM.phase==="riss"?0:.5;let HEIM=null,VG=0,VGZ=0,VD=0,VOR=0,PL=400,KW=0,drive=false;const window={},performance={now:()=>0},heimHeck=()=>310,heimVorn=()=>1100,setDrive=v=>{drive=v};
${teil}
return{start(f){HEIM={phase:'knall',t:0,fertig:f,za:2}},ende:heimEnde,za:()=>window.ZA,schritt(dt){heimSchritt(dt);if(!HEIM)return null;const d=(HEIM.v||0)*dt*1.6;if(HEIM.bx!==undefined)HEIM.bx-=d;return{phase:HEIM.phase,bx:HEIM.bx,d,gas:VGZ,faehrt:drive,neu:!!HEIM.neu,rauch:PF.length+DU.length}},get PL(){return PL}}`);
for (const dt of [0.25, 0.5, 1.3]) {
  let n = 0;
  const b = bau([], () => 0), phasen = [], weg = { hin: [], riss: [], da: [], raus: [] }, ende = {};
  b.start(() => n++);
  let vor;
  for (let i = 0; i < 4000; i++) {
    const z = b.schritt(dt);
    if (z === null) break;
    if (phasen.at(-1) !== z.phase) {
      phasen.push(z.phase), (vor = undefined);
      if (z.phase === "hin") continue; // der Schritt, in dem der Boss fertig zerfallen ist: noch kein Gas
    }
    if (weg[z.phase]) weg[z.phase].push(z.d / dt);
    if (z.phase !== "knall" && z.phase !== "raus") assert.ok(z.faehrt && z.gas === 1, "bis er durch ist, gibt er Vollgas: " + z.phase);
    if (z.phase === "riss" || z.phase === "da") assert.equal(z.rauch, 0, "kein Staub und Rauch, solange der Mech weg ist");
    if (z.phase === "hin" || z.phase === "da") assert.ok(!z.neu === (z.phase === "hin"), "die Zeit wechselt nur, während er im Riss ist");
    if (vor !== undefined) assert.ok(z.bx < vor, "der Riss kommt ihm immer entgegen, nie zurück: " + z.phase);
    ende[z.phase] = vor = z.bx;
  }
  assert.deepEqual(phasen, ["knall", "hin", "riss", "da", "raus"]);
  assert.equal(n, 1, "fertig genau einmal");
  assert.equal(b.za(), 2, "das neue Zeitalter ist gesetzt");
  assert.equal(b.PL, 400, "der Mech steht die ganze Zeit an seinem Platz");
  // Anlauf: erst langsam, dann Vollgas, und mit Vollgas hinein; nie ein Sprung im Tempo, kein Bremsen vor dem Riss
  const hin = weg.hin, spitze = Math.max(...hin);
  assert.ok(hin[0] < 12 && spitze > 55 && spitze <= 61.5, "beschleunigt sichtbar bis Vollgas: " + hin[0] + " bis " + spitze);
  assert.ok(hin.at(-1) > 55, "fährt mit Vollgas in den Riss, bremst nicht: " + hin.at(-1));
  const alle = [...hin, ...weg.riss, ...weg.da, ...weg.raus];
  for (let i = 1; i < alle.length; i++) assert.ok(Math.abs(alle[i] - alle[i - 1]) < 9 * Math.max(1, dt), "Tempo springt: " + alle[i - 1] + " auf " + alle[i]);
  assert.ok(ende.hin <= 310, "er ist ganz im Riss, bevor es blitzt: " + ende.hin);
  assert.ok(ende.da <= 310, "er ist ganz heraus, bevor der Riss zurückbleibt");
  assert.ok(ende.raus + 1050 < 0, "am Ende ist der Riss links aus dem Bild gerollt, nicht ausgeblendet");
}
{
  let n = 0;
  const b = bau([], () => 0);
  b.start(() => n++);
  b.schritt(0.5); b.ende(); b.ende(); b.schritt(0.5);
  assert.equal(n, 1, "Überspringen: fertig genau einmal");
}
const main = readFileSync(new URL("../js/main.js", import.meta.url), "utf8");
assert.match(main, /const steht = heimfahrt \|\|/, "der Kampf ruht während der Fahrt");
assert.ok(s.includes("if(d)kamera(d);if(HEIM&&HEIM.bx!==undefined)HEIM.bx-=d;"), "der Riss wandert um genau dasselbe d wie die Welt");
assert.ok(s.includes("if(HEIM)VD=VZ=HEIM.v||0;"), "die Fahrt bestimmt das Tempo der Welt");
assert.ok(s.includes("heimTor(1);if(TOD)todMal();else heimMech();heimTor(0);"), "Riss hinter dem Mech, helle Kante davor");
assert.ok(!s.includes("bunker-schleuse"), "kein Garagen-Bunker mehr auf der Bühne");
assert.ok(s.includes("H.y??=GYb"), "die Höhe des Risses wird einmal gemerkt");
assert.ok(s.includes("function bodenAuf(){if(HEIM&&HEIM.phase!=='knall')return;"), "der Boden steht während der Fahrt");
assert.ok(s.includes("fremdeWeg(o.za);"), "Aufruf von main 7741c7e bleibt");
const mal = s.slice(s.indexOf("function vgMalen()"), s.indexOf("function vgMalen()") + 2600);
assert.ok(mal.includes("const VG_=VG*heimStaub();if(!VG_)return;") && !/[^_]VG[^_Z]/.test(mal.slice(mal.indexOf("return;"), mal.indexOf(" cx.restore()}"))), "Staubwolken, Steine und Spuren gehen mit dem Mech");
assert.ok(s.includes("heimSicht()>=1&&Math.random()<dt*VG*3.6"), "keine neue Staubwolke, während er im Riss steckt");
assert.ok(s.includes("const heimHeck=()=>PL-90*S+TORH*S*TORS*.5"), "ganz drin heißt: der Fuß des schrägen Risses ist am Heck vorbei");
assert.ok(s.includes("const HS=heimStaub(),HC=heimSchnitt();") && s.includes("if(heimSchnitt()){dust(false);cx.restore()}"), "Rauch und Staub werden an derselben Kante abgeschnitten wie der Mech");
assert.ok(s.includes("const heimStaub=()=>gl01((heimSicht()-.33)/.5);"), "der Staub ist weg, bevor das letzte Drittel des Mechs verschwindet");
// Tester 30.12.: der Kampf lief hinter Geschichte und Hinweisen weiter
assert.match(main, /const liestGerade = \(\) => !\$\("geschichte"\)\.hidden/);
// Tester 30.12.: hinter der Tagesbelohnung lief der Kampf weiter (Mech fiel von Level 2 auf 1)
assert.match(main, /const liestGerade = \(\) => [^;]*!\$\("login"\)\.hidden/);
console.log("ok heimfahrt");
