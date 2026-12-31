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
test('Harry 31.12.: der Boss schießt erst, wenn er steht, und steht nach etwa 3 Sekunden',()=>{
 const zahl=re=>+s.match(re)[1],NAH=zahl(/const NAH=window\.NAH=([\d.]+)/),ZV=zahl(/const ZV=([\d.]+)/),BG=zahl(/const BG=([\d.]+)/),CW=2680/NAH,rand=.36*CW+(CW-.36*CW)/ZV;
 const bossSteht=new Function('return '+s.match(/const bossSteht=(.*?);\n/)[1])(),cy=new Function('f','n0','dt','bossSteht','f.cy='+s.match(/f\.cy=(bossSteht.*?);/)[1]);
 const v=new Function('f','bossDa','bR','return '+s.match(/v=(f\.x>f\.stop\?.*?:0);/)[1]);
 for(let b=1;b<=12;b++){const q=BO[b].p.s.map(x=>x*BG),stop=Math.min(1870,rand-12-q[0]-q[2]),f={boss:b,x:rand+380,stop,cy:28};let t=0;const da=()=>f.x+q[0]<rand-180;
  while(!bossSteht(f)&&t<200){f.x-=v(f,da,()=>1)*.25;if(da())cy(f,f.cy,.25,bossSteht);t+=.25;if(!bossSteht(f))assert.ok(f.cy<46,'Boss '+b+' schießt beim Heranfahren')}
  if(process.env.ZEIG)console.log(b,(t*.07).toFixed(1)+' s');assert.ok(t*.07>2&&t*.07<4,'Boss '+b+' steht nach '+t*.07+' s');cy(f,f.cy,3,bossSteht);assert.ok(f.cy>=46,'Boss '+b+' schießt gleich im Stand')}
 const m=fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8');assert.match(m,/b\.bossKommt\(g\)/);assert.match(s,/ bossKommt\(g\)/)});
