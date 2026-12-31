import test from 'node:test';import assert from 'node:assert';import {readFileSync} from 'node:fs';
test('die nächste Kiste zählt auch, wenn schon eine im Lager liegt',()=>{
 const f=readFileSync(new URL('../js/faehigkeiten.js',import.meta.url),'utf8');
 const n=new Function('imBau','lager','plaetzeLager','bauzeit','bau','return ('+f.match(/naechste: (\(\) => .*),\n/)[1]+')()');
 assert.deepEqual(n(()=>[0,1],i=>[2,1,0][i],()=>2,()=>30,()=>({1:20})),{i:1,sekunden:10,anteil:2/3});
 assert.equal(n(()=>[],()=>2,()=>2,()=>30,()=>({})),null)});
