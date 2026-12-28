import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
new Function(fs.readFileSync(new URL('../buehne/himmel.js',import.meta.url),'utf8'))();const{deckung,takt,WELTEN,ZEITEN}=globalThis.HIMMELTEST;
test('Himmel liegt genau auf dem Standbild (cover, unten bündig)',()=>{for(const[W,H]of[[924,550],[924,900],[400,900]]){const d=deckung(W,H,1530,939,.5);assert.ok(d.bw>=W-.01&&d.bh>=H-.01);assert.ok(Math.abs(d.oy+d.bh-H)<.01);assert.ok(Math.abs(d.bw/d.bh-1530/939)<1e-9)}});
test('Effekte aus: Standbild, Sparsam: weniger Bilder',()=>{assert.equal(takt('aus',true),0);for(const b of[true,false])assert.ok(takt('sparsam',b)>=15&&takt('sparsam',b)<takt('voll',b))});
test('jede Welt und jede Tageszeit hat Werte',()=>{assert.equal(WELTEN.length,13);assert.equal(ZEITEN.length,5);for(const w of WELTEN.slice(1))assert.match(w[0],/^#[0-9a-f]{6}$/)});
