import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
test('Boss 4, 5, 8, 11: Geschosse von rechts fliegen hinter dem Körper, links davor wieder normal',()=>{
 const BO={8:{p:{s:[-370,0,741,752]}},2:{p:{s:[-300,0,600,700]}}};
 const h=new Function('BO',s.match(/const BHINTEN=.*\n/)[0]+s.match(/function bsHinten.*/)[0]+';return bsHinten')(BO),f={boss:8,x:1500,hp:9};
 const b={f,x:1649};assert.equal(h(b),true);b.x=1300;assert.equal(h(b),true);b.x=1100;assert.equal(h(b),false,'links vom Boss wieder vorn');
 assert.equal(h({f,x:1311}),false,'linke Kanone bleibt vorn');assert.equal(h({f:{...f,boss:2},x:1649}),false);assert.equal(h({x:5}),false)});
test('jedes Boss-Geschoss behält seine Glutspur, auch die Harpune',()=>{assert.equal(s.match(/function bsMalen.*/)[0].split('hKampf.schweif(b)').length-1,2)});
