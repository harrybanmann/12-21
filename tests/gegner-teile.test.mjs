import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8'),L=s.split('\n');
const TEILE=new Function(L.slice(L.findIndex(l=>l.startsWith("const TEILE={'1|0'")),L.findIndex(l=>l.startsWith('function teileFuer'))).join('\n')+'\n;return TEILE')();
test('jeder normale und jeder Elite-Gegner zerfällt in eigene gemalte Teile',()=>{
 for(let z=1;z<=12;z++)for(const v of ['','a','b','e','f','g'])for(let i=0;i<4;i++){const e=TEILE[z+v+'|'+i];assert.ok(e?.[1].length>=4,z+v+'|'+i);
  for(const[t]of e[1])assert.ok(fs.existsSync(new URL(`../buehne/teile/z${String(z).padStart(2,'0')}/${e[0]}-${t}.webp`,import.meta.url)),z+v+' '+e[0]+' '+t)}
 assert.ok(TEILE['1gx|2']);assert.match(s,/window\.NEUTOD=true/)});
test('fehlt ein Bild noch, fliegen die geladenen Teile statt Dreiecke',()=>{
 const f=new Function('teileFuer','ok','return '+s.match(/function ganzTeile\(f\)\{.*\}/)[0]);
 assert.deepEqual(f(()=>[{im:1},{im:0}],x=>x)({}),[{im:1}]);assert.deepEqual(f(()=>[{im:0}],x=>x)({}),[])});
