import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
test('Leuchtspur nur für Granaten und Raketen normaler Gegner, nie länger als der Flugweg',()=>{
 const L=new Function(s.match(/^const SPUR9=.*$/m)[0]+'\nreturn spurLang')();
 const b=(k,f,x=900)=>({k,f,x,y:0,sx:1000,sy:0});
 assert.equal(L(b('granate',{za:'2'})),100);assert.equal(L(b('rakete',{za:'5'},0)),170);assert.equal(L(b('kugel',{za:'3'},980)),20);
 for(const q of [b('schuss',{za:'2'}),b('kugel',{boss:3}),b('rakete',{za:'h',hw:104}),b('granate',{za:'1a'}),b('granate',{za:'1e'}),b('rakete')])assert.equal(L(q),0);
 assert.match(s,/function bsMalen\(b\)\{leuchtSpur\(b\);/)});
