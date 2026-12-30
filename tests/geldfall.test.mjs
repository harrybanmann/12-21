import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
const teil=s.slice(s.indexOf("const GELD=[0,"),s.indexOf('function geldMalen(){'));
const welt=(effekte='voll',wenig=false)=>new Function('fx','WENIG',`const window={EFFEKTE:fx,ZA:1,GELDDA(){da++}};let da=0;const wenigFx=()=>fx==='aus',CW=2680,GYb=4000,VG=0,GY=4000,kameraS=()=>1,bx=x=>x,by=y=>y,weg=()=>undefined,PF=[],rnd=(a,b)=>a+Math.random()*(b-a),cv={getBoundingClientRect:()=>({x:0,y:0,width:390})};class Image{};window.GELDORT=()=>[300,30];${teil};return{fall:(f,z)=>{window.WAEHRUNG=z;geldFall(f)},schritt:geldStep,liste:()=>GS,da:()=>da,GMAX}`)(effekte,wenig);
test('jede Währung: Stücke fallen, prallen am Boden auf, kommen an und sind nach 8 Sekunden weg',()=>{
 for(let z=1;z<=12;z++){const w=welt();w.fall({x:1500,y:4000,s:0},z);assert.equal(w.liste().length,4);let boden=0;
  for(let t=0;t<115;t+=.4){w.schritt(.4);for(const p of w.liste()){assert.ok(Number.isFinite(p.x+p.y));assert.ok(p.f||p.y<=p.b+.01);if(p.l)boden++}}
  assert.ok(boden>0,'Währung '+z+' liegt nie');assert.equal(w.liste().length,0,'Währung '+z);assert.ok(w.da()>0)}});
test('Boss gibt deutlich mehr, nie mehr als die Grenze',()=>{const w=welt();w.fall({x:2000,y:4000,boss:4},4);assert.equal(w.liste().length,26);for(let i=0;i<20;i++)w.fall({x:1500,y:4000,s:1},4);assert.equal(w.liste().length,w.GMAX)});
test('Sparsam weniger, aus und „Bewegung reduzieren“ nichts',()=>{const w=welt('sparsam');w.fall({x:1500,y:4000,s:0},4);assert.equal(w.liste().length,3);for(const v of [welt('aus'),welt('voll',true)]){v.fall({x:1500,y:4000,boss:1},4);assert.equal(v.liste().length,0)}});
// Bauplan 1,3-mal so groß wie das Geld: jedes Zeitalter braucht dafür seine sichtbare Größe
test('sichtbare Größe je Währung',()=>{const G=new Function('return '+s.match(/const GELD=(\[.*?\]\]);/)[1])();
 for(let z=1;z<=12;z++)assert.ok(G[z][3]>=40&&G[z][3]<=G[z][2],'Zeitalter '+z)});
