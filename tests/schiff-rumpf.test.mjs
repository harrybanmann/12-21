// Leert das iPhone die Leinwand des Schlachtkreuzers, wird das Originalbild gemalt statt gar kein Rumpf
import assert from 'node:assert';import{readFileSync}from'node:fs';
const s=readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
const lauf=new Function('SCHI','let SCHK={};'+s.match(/^function rumpf\(.*$/m)[0]+';return{rumpf,roh:()=>!!SCHK.roh}');
const SCHI={},bild=a=>({width:700,height:300,a,getContext(){return this.a===null?null:{getImageData:()=>({data:[0,0,0,this.a]})}}});
let L=lauf(SCHI),b=bild(255);
assert.equal(L.rumpf(b,2000),b);b.a=0;
assert.equal(L.rumpf(b,2100),b); // höchstens viermal je Sekunde nachsehen
assert.equal(L.rumpf(b,3100),SCHI);assert.ok(L.roh());
L=lauf(SCHI);assert.equal(L.rumpf(bild(0),2000),SCHI); // schon beim Bauen leer
L=lauf(SCHI);assert.equal(L.rumpf(bild(null),2000),SCHI); // kein Speicher für eine Leinwand
assert.equal(L.rumpf(SCHI,9000),SCHI);
assert.match(s,/function schBild\(n\)\{if\(SCHK\.roh\)return SCHI;/);
