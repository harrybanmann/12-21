import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
test('Einschläge nehmen die Schussfarbe, Feuer bleibt Feuer, Bosse und Höhlen bleiben',()=>{
 const M=new Function(s.match(/let EC=null;const kaltFarbe=.*\n/)[0]+s.match(/const FEUERTON=.*\n/)[0]+';return{kaltFarbe,ecSetzen,feuerTon,ec:()=>EC}')();
 for(const c of ['220,255,90','120,255,90','165,235,55','185,130,255','255,80,170','255,60,45','80,225,255'])assert.equal(M.kaltFarbe(c),c);
 for(const c of ['255,170,70','255,120,30','255,215,90','255,150,60','255,130,35',undefined,''])assert.equal(M.kaltFarbe(c),null,c);
 M.ecSetzen({s:0},'185,130,255');assert.equal(M.ec(),'185,130,255');M.ecSetzen({boss:9},'220,255,90');assert.equal(M.ec(),null);M.ecSetzen({hw:104},'220,255,90');assert.equal(M.ec(),null);
 assert.equal(M.feuerTon('0,100,200')[0],'0,100,200');assert.match(s,/HXY=EC=null/)});
