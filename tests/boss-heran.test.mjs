import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
let i=s.indexOf('const BO=')+9,e=i,t=0;do{if(s[e]==='{')t++;if(s[e]==='}')t--;e++}while(t);const BO=JSON.parse(s.slice(i,e));
test('alle zwölf Bosse: beim weiten Ausschnitt groß, ganz im Bild und mit Abstand zum Mech',()=>{
 // Harry 30.12.2026: „die sollen größer sein, das Bild soll raus zoomen, und dann greifen Bosse und Mech sich auf der Entfernung an“
 const z=re=>+s.match(re)[1],NAH=z(/const NAH=window\.NAH=([\d.]+)/),ZV=z(/const ZV=([\d.]+)/),BG=z(/const BG=([\d.]+)/),CW=2680/NAH,S=.86,PMID=.36*CW-241*S;
 assert.ok(ZV>=1/NAH,'weiter zurück als der Hintergrund reicht');assert.match(s,/const kameraS=.*Math\.min\(/,'Vollgas und Boss-Zoom nicht malnehmen');
 const randBei=v=>.36*CW+(CW-.36*CW)/v,G={};for(const b in BO)G[b]={p:{s:BO[b].p.s.map(v=>v*BG)}};
 const halt=new Function('BO','CW','PMID','S','bR','randBei','zoomGeht','ZV','return '+s.match(/const bossHalt=(.*?);\n/)[1])(G,CW,PMID,S,()=>1,randBei,()=>true,ZV);
 for(let b=1;b<=12;b++){const q=G[b].p.s,x=halt(b);if(process.env.ZEIG)console.log(b,'breit',q[2],'halt',x,'links',x+q[0]);assert.ok(x+q[0]+q[2]<=randBei(ZV)-11,'Boss '+b+' rechts');assert.ok(x+q[0]>CW-12-BO[b].p.s[2]+80,'Boss '+b+' nicht weiter weg als früher: '+(x+q[0]))}
});
test('Schüsse hängen nicht mehr am Haltepunkt',()=>{assert.ok(!s.includes('if(f.x>f.stop+30)return'));assert.match(s,/if\(!bossDa\(f\)\)return/)});
