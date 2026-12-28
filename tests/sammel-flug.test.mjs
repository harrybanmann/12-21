import test from 'node:test';import assert from 'node:assert';import {flugSchritt,bestesZiel,drohnenMass} from '../js/sammel-flug.js';
test('Drohne kommt an, ohne Sprung und ohne Überschwingen, auch bei Zielwechsel mitten im Flug',()=>{
 for(const eile of [1,2,3])for(const dt of [1/60,1/30,1/20]){const p={x:0,y:180,vx:0,vy:0};let da=false,t=0,vx=0;
  for(;t<6&&!da;t+=dt){const zx=t<.4?300:t<.7?40:260,a=p.x;da=flugSchritt(p,zx,100,dt,eile)&&t>.8;assert.ok(Math.abs(p.x-a)<=340*eile*dt+1,'Sprung');assert.ok(Math.abs(p.vx-vx)<=900*eile*eile*1.6*dt+1,'Ruck');vx=p.vx;assert.ok(p.x<=304)}
  assert.ok(da,`nicht da bei Eile ${eile}, dt ${dt.toFixed(3)}: ${JSON.stringify(p)}`)}});
test('wählt die dichteste Stelle',()=>{const x=bestesZiel([{x:50},{x:300},{x:310},{x:320}],40,30);assert.ok(Math.abs(x-310)<1);assert.equal(bestesZiel([],0,30),null)});
test('jede der zwölf Drohnen wird gleich hoch',()=>{for(let n=0;n<12;n++){const k=drohnenMass(n,10);assert.ok(k>.2&&k<.3,`Stufe ${n+1}: ${k}`)}});

// Die Drohne malt schon, bevor der Spielstand geladen ist: dann einfaches Tempo statt Fehler
const { readFileSync: lesen } = await import("node:fs");
const main = lesen(new URL("../js/main.js", import.meta.url), "utf8");
const tempo = (stand) => new Function("stand", "spielTempo", "return (" + main.match(/sammler, tempo: (\(\) => .*?), fenster:/)[1] + ")()")(stand, () => stand.gemeinsam.einstellungen.tempo);
assert.equal(tempo(undefined), 1);
assert.equal(tempo({ gemeinsam: { einstellungen: { tempo: 2 } } }), 2);
