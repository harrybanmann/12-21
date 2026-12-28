import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
let i=s.indexOf('const BO=')+9,e=i,t=0;do{if(s[e]==='{')t++;if(s[e]==='}')t--;e++}while(t);const BO=JSON.parse(s.slice(i,e));
test('alle zwölf Bosse: ganz im Bild und mit Abstand zum Mech in der Bildmitte',()=>{
 const CW=2680,S=.86,PMID=.36*CW-241*S,bR=(b,k)=>({abstand:1})[k];
 const f=new Function('BO','CW','PMID','S','bR','return '+s.match(/const bossHalt=(.*?);\n/)[1]);
 const halt=f(BO,CW,PMID,S,bR);
 for(let b=1;b<=12;b++){const q=BO[b].p.s,x=halt(b);if(process.env.ZEIG)console.log(b,'breit',q[2],'halt',x,'links',x+q[0]);assert.ok(x+q[0]+q[2]<=CW-11,'Boss '+b+' rechts');assert.ok(x+q[0]>1500,'Boss '+b+' links '+(x+q[0]))}
});
test('Schüsse hängen nicht mehr am Haltepunkt',()=>{assert.ok(!s.includes('if(f.x>f.stop+30)return'));assert.match(s,/if\(!bossDa\(f\)\)return/)});
