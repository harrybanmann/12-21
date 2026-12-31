import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../buehne/index.html',import.meta.url),'utf8');
test('alle Gegner aus Zeitalter 11 schießen violett, andere Zeitalter bleiben',()=>{
 const z=s.match(/^for\(const r of \['','a','b','e','f','g'\]\)for\(const o of GD\['11'.*$/m)[0];
 const mach=c=>({qs:[{k:'bolzen',c},{k:'rakete',c:'255,170,70'}]}),GD={9:[mach('220,255,90')]};
 for(const r of ['','a','b','e','f','g'])GD['11'+r]=[0,1,2,3].map(()=>mach('220,255,90'));
 new Function('GD',z)(GD);
 for(const k in GD)for(const o of GD[k])for(const q of o.qs)assert.equal(q.c==='185,130,255',k!=='9',k);
 assert.ok(s.indexOf(z)>s.indexOf("'11f|1':[['s'"),'nach den zweiten Waffen')});
