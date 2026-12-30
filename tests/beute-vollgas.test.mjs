import test from 'node:test';import assert from 'node:assert';import {readFileSync} from 'node:fs';import {einsaugen} from '../js/sammel-flug.js';
const b=readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
test('Vollgas: liegende Münzen fliegen einmal in den Mech, ohne neue Gutschrift',()=>{
 let gefangen=0;const window={GELDFANG:()=>gefangen++,SAUGER:null};
 const saugen=VG=>new Function('window','VG','bx','by','rnd','return ('+b.match(/function saugen\(p,dt\)\{[\s\S]*?(?=\nfunction geldStep)/)[0]+')')(window,VG,x=>x,y=>y,a=>a);
 const liegt={l:5,x:900,y:500},faellt={l:0,x:1,y:1},greift={l:0,z2:.5,x:2,y:2};
 assert.ok(!saugen(0)(liegt,1));assert.equal(liegt.l,5,'ohne Vollgas bleibt es liegen');
 assert.equal(saugen(.5)(liegt,1),1);assert.deepEqual([liegt.l,liegt.f.zx,liegt.f.zy],[0,70,40]);
 const flug=liegt.f;saugen(.5)(liegt,1);assert.equal(liegt.f,flug,'nicht zweimal');
 assert.ok(!saugen(.5)(faellt,1),'was noch fällt, fällt weiter');assert.ok(!faellt.f);
 saugen(.5)(greift,1);assert.ok(!greift.f,'was die Drohne schon zieht, bleibt ihr');assert.equal(gefangen,0)});
test('Vollgas: liegende Baupläne fliegen zum Rucksack und verschwinden',()=>{
 const k=new Set(['liegt','holen']);let weg=0,bild;const a={};
 einsaugen([{classList:{remove:(...x)=>x.forEach(y=>k.delete(y)),add:x=>k.add(x)},offsetLeft:200,offsetTop:300,offsetWidth:20,offsetHeight:20,animate:x=>(bild=x,a),remove:()=>weg++}],[50,100],400);
 assert.deepEqual([...k],['weg']);assert.equal(bild[1].transform,'translate(-160px, -10px) scale(0.3)');a.onfinish();assert.equal(weg,1)});
