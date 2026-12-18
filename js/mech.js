// Kasten-Mech als Held (Grafik-Chat, Vorschau "Mech Staub Test" Abschnitt 4, Harry 18.12.2026).
// Uebernommen aus der Vorschau sec.html; Koordinaten sind Vorschau-Pixel (Koerper 560 breit), held.js rechnet sie um.
const Q="?v="+(new URL(import.meta.url).searchParams.get("v")||"1"),BASE="bilder/mech/";
const S=560/482,PL=10,PT=260;let CW=820,ZX=680,KAMPF=false,cx=null;
const bx=x=>PL+x*S,by=y=>PT+y*S,GYb=by(426),GY=GYb+14;
const IM={};['b0','b1','b2','b3','b4','b5','f1','huelse','l-ring','l-flare','l-beam','l-diss','rakete','puff','gun-up','gun-lo','d-w1','d-w2','d-w4','d-k1','d-k2','d-k4','face1','face2','face3','face4','face5','face6','face7','face8','face9','face10','face11','face12','p1','p2','p3','p4','p5','p6','p7','p8','p9','p10','p11','e1','e2','e3','e4','e5','e6','e7','e8','e9','e10','e11'].forEach(k=>{const i=new Image();i.src=BASE+k+'.png'+Q;IM[k]=i});
const ok=i=>i&&i.complete&&i.naturalWidth;
const FP={};function splitF1(){const im=IM.f1,W=im.naturalWidth,H=im.naturalHeight;
 for(const [k,poly] of [['up',[[98,0],[W,0],[W,106],[200,106],[98,92]]],['lo',[[0,0],[98,0],[98,92],[200,106],[W,106],[W,H],[0,H]]]]){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();g.drawImage(im,0,0);FP[k]=c}}
function mkPuff(rgb,seed){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');let z=seed;const R=()=>(z=(z*9301+49297)%233280)/233280;
 for(let i=0;i<6;i++){const x=48+(R()-.5)*34,y=48+(R()-.5)*30,r=22+R()*14,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+rgb+',.62)');gr.addColorStop(.55,'rgba('+rgb+',.3)');gr.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=gr;g.fillRect(0,0,96,96)}return c}
const SOFT=[mkPuff('236,230,220',3),mkPuff('226,220,210',11),mkPuff('240,234,226',27)],SOFTD=[mkPuff('138,124,110',5),mkPuff('112,102,92',17)],SOFTH=mkPuff('255,196,120',9);
const MU={lo:[412,276],up:[457,252]},PORT={lo:[335,262],up:[375,258]},LAS=[222,208],OPEN=[158,142],ROOT={lo:[8,112],up:[104,66]};
IM.f1.onload=splitF1;if(ok(IM.f1))splitF1();
const ORDER=['laser','rocket'],on={mg:true,laser:true,rocket:true},rate={mg:1.2,laser:1,rocket:1};
const MGN={lo:0,up:1.8};let MGT=0,LV=3,GAPR=2,rf=1,drive=false,off=0,ph=null,gap=2,lid=0,gun=0,ci=-1,single=false;
let FO=null,idle=0,SKIN=0,GT=0,IE=[],DL=[],BM=[],RN=[],LB=[];const GN=['Rakete','Mini-Drohne','Mörserschale','EMP-Kapsel','Cluster-Bombe','Säurekapsel','Bohrkopf','Kryo-Kapsel','Plasma-Orb','Gleitmine','Brand-Projektil','Zielsonde','Gemischt'];
const G_FLAME=[4,5,6,7,11],G_NOROT=[8,9],G_FIRE=[1,2,4,6,9,10],G_GROUND=[2,5,6,7,9,10,11],G_GLOW=[3,8,11],G_LIFE={5:60,10:60,7:48,3:30,8:30,11:30};
const G_COL={3:'rgba(140,220,255,1)',5:'rgba(150,255,90,1)',7:'rgba(200,240,255,1)',8:'rgba(150,200,255,1)',11:'rgba(140,240,255,1)'};
function impact(r){const k=r.k||0;if(!k||k==='s'){boom(r.tx,r.ty);return}
 if(k===9&&!r.armed){DL.push({k:9,x:r.tx,y:r.ty,t:16,max:16});for(let i=0;i<6;i++)PF.push({x:r.tx+rnd(-20,20),y:r.ty+4,age:0,life:rnd(14,22),sz:rnd(20,30),vx:rnd(-1.5,1.5),vy:rnd(-.4,0),dark:1,flat:1});return}
 if(k===11&&!r.armed){IE.push({k:11,x:r.tx,y:r.ty,age:0,z:1,life:20});DL.push({k:11,x:r.tx,y:r.ty,t:18,max:18});return}IE.push({k,x:r.tx,y:r.ty,age:0,z:rnd(.9,1.15),life:G_LIFE[k]||24});
 const X=r.tx,Y=r.ty,col=G_COL[k]||'255,200,120';RN.push({x:X,y:Y,age:0,c:G_FIRE.includes(k)?'255,210,150':col.replace(/rgba\(|,1\)/g,'')});GL.push({x:X,y:Y-20,t:7,big:1});
 if(G_FIRE.includes(k)){boom(X,Y);boom(X+rnd(-45,45),Y+rnd(-4,8));if(k===4)for(let i=0;i<4;i++)boom(X+rnd(-90,90),Y+rnd(-6,10));if(k===6)for(let i=0;i<22;i++){const a=rnd(PI*1.15,PI*1.85),sp=rnd(6,16);DB.push({x:X,y:Y-6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:rnd(0,6.28),vr:rnd(-.5,.5),sz:rnd(8,16),life:rnd(30,50),g:.6,l:rnd(0,1)})}}
 if(k===5)for(let i=0;i<40;i++){const a=rnd(PI*1.1,PI*1.9),sp=rnd(4,13);SP.push({x:X,y:Y-8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rnd(14,26),max:26,g:.5,col:'150,255,80'})}
 if(k===7)for(let i=0;i<26;i++){const a=rnd(PI*1.1,PI*1.9),sp=rnd(5,14);DB.push({x:X,y:Y-6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:rnd(0,6.28),vr:rnd(-.6,.6),sz:rnd(6,13),life:rnd(26,40),g:.55,col:'#d8f4ff'})}
 if(k===3||k===8){for(let i=0;i<9;i++)LB.push({x:X,y:Y-40,a:rnd(0,PI*2),len:rnd(80,170),age:0,seed:Math.random()*1000})}
 else{GL.push({x:r.tx,y:r.ty-20,t:6,big:1});const c=G_COL[k]||'rgba(255,255,255,1)';for(let i=0;i<18;i++){const a=rnd(PI*1.05,PI*1.95),sp=rnd(4,12);SP.push({x:r.tx,y:r.ty-8,px:r.tx,py:r.ty-8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rnd(8,18),max:18,g:.4,tr:1})}}}
const TN=['Original','Wald','Wüste','Flecktarn','Pixel','Stadt','Tiger','Schnee','Schwarz','Sand','Grün','Arktis','Braun'];
const FN=['froh (Stand)','wütend (MG)','weint (wenig Leben)','erschrocken (Treffer)','zwinkert (Sieg)','Brille (Laser)','schwindlig (schwerer Treffer)','schläfrig (lange Ruhe)','grinst (Fahren)','Herzen (Item)','fies (Raketen)','rot (kritisch)'];
function faceNow(){if(FO&&FO.t>0)return FO.k;if(ph&&ph.n!=='mg')return ph.n==='laser'?6:11;if(on.mg)return 2;if(drive)return 9;return idle>110?8:1}
function hit(big){FO={k:big?7:4,t:big?30:20};const hx=bx(rnd(160,420)),hy=by(rnd(150,400));GL.push({x:hx,y:hy,t:big?6:4,big:big?1:0});for(let i=0;i<(big?26:12);i++){const a=rnd(0,PI*2),sp=rnd(3,big?12:8);SP.push({x:hx,y:hy,px:hx,py:hy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rnd(6,big?18:11),max:18,g:.35,tr:1})}if(big)for(let i=0;i<5;i++)PF.push({x:hx+rnd(-10,10),y:hy,age:0,life:rnd(20,30),sz:rnd(24,40),vx:rnd(-.4,.4),vy:rnd(-1.4,-.5),dark:1})}
const RC={lo:99,up:99},GUN={up:[392,243],lo:[332,266]};
let CS=[],BU=[],FL=[],RK=[],PF=[],LP=[],EX=[],SP=[],WS=[],GL=[],DB=[],SC=[],DU=[];const DA={h:0,b:0,k:0};
const rnd=(a,b)=>a+Math.random()*(b-a),PI=Math.PI;
function startNext(){if(single){single=false;ph={n:'rocket',t:0,shots:0,fired:0,lv:1,g:GAPR};return}
 const L=ORDER.length;for(let i=1;i<=L;i++){const k=ORDER[(ci+i+L)%L];if(on[k]){ci=(ci+i+L)%L;ph={n:k,t:0,shots:0,fired:0,lv:LV,g:GAPR};return}}ph=null;gap=3}
function shoot(k){k=k||(gun++%2?'up':'lo');gun++;RC[k]=0;const m=MU[k],p=PORT[k],mx=bx(m[0]),my=by(m[1]);
 BU.push({x:mx+6,y:my,v:rnd(30,34),a:rnd(-.012,.02)});FL.push({g:k,t:2.6,s:rnd(.9,1.2),rot:rnd(-.07,.07),fy:Math.random()<.5?-1:1});GL.push({x:mx,y:my,t:3,g:k});
 for(let i=0;i<5;i++)SP.push({x:mx+8,y:my,vx:rnd(5,13),vy:rnd(-3.5,3.5),life:rnd(4,8),max:8});
 WS.push({x:mx+4,y:my,vx:rnd(.4,1.1),vy:rnd(-.9,-.3),age:0,life:rnd(18,26),sz:rnd(10,16)});
 CS.push({x:bx(p[0]),y:by(p[1]),vx:rnd(-7.5,3.5),vy:rnd(-8,-5.6),r:rnd(0,6.28),vr:rnd(-.5,.5),gy:GY+rnd(-3,8),b:0,rest:false});if(CS.length>420)CS.shift()}
function launch(i,n,r){const sx=bx(OPEN[0])+rnd(-6,6),sy=by(OPEN[1]);
 const tx=ZX-85+(((i*.618)+rnd(0,.1))%1)*170,ty=GYb+rnd(10,52),ap=rnd(40,110);
 const k=GT===12?1+Math.floor(Math.random()*11):GT;let dur=(36+(tx-480)/310*10)*rnd(.94,1.06),p1=[sx+rnd(0,22),ap-110],p2=[tx-(tx-sx)*.3,ap-90];
 if(k===2){p1=[sx+rnd(0,16),ap-230];p2=[tx-(tx-sx)*.18,ap-210];dur*=1.2}
 else if(k===1){p1=[sx+30,ap-60];p2=[tx-120,ap-50];dur*=1.15}
 else if(k===9){p1=[sx+20,ap-40];p2=[tx-(tx-sx)*.55,ty-30];dur*=1.1}
 else if(k===8){dur*=1.3}
 RK.push({k,age:0,dur,r,sx,sy,p1,p2,tx,ty,em:0,x:sx,y:sy,ang:-PI/2});
 LP.push({age:0});GL.push({x:sx,y:sy,t:5,big:1})}
function bez(r,p){const q=1-p,a=q*q*q,b=3*q*q*p,c=3*q*p*p,d=p*p*p;return[a*r.sx+b*r.p1[0]+c*r.p2[0]+d*r.tx,a*r.sy+b*r.p1[1]+c*r.p2[1]+d*r.ty]}
function boom(x,y){const z=rnd(.95,1.3);EX.push({x,y,age:0,z,ph:rnd(0,6.28),b:[0,1,2,3,4,5,6].map(()=>[rnd(-1,1),rnd(-1.7,.1),rnd(.5,1)])});
 SC.push({x,y:y+4,age:0,z});if(SC.length>40)SC.shift();
 if(SP.length<900)for(let i=0;i<34;i++){const a=rnd(PI*1.04,PI*1.96),sp=rnd(6,19)*z;SP.push({x,y:y-6,px:x,py:y-6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rnd(14,30),max:30,g:.55,tr:1})}
 if(DB.length<220)for(let i=0;i<11;i++){const a=rnd(PI*1.1,PI*1.9),sp=rnd(4,12)*z;DB.push({x,y:y-4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:rnd(0,6.28),vr:rnd(-.5,.5),sz:rnd(5,11),life:rnd(26,44),g:.6,l:rnd(0,1)})}
 for(let i=0;i<14;i++)SP.push({x:x+rnd(-26,26),y:y-rnd(0,20),px:x,py:y,vx:rnd(-1.2,1.2),vy:rnd(-3,-.8),life:rnd(26,48),max:48,em:1});
 if(PF.length<640){for(let i=0;i<10;i++)PF.push({x:x+rnd(-30,30),y:y-rnd(4,26),age:-rnd(0,5),life:rnd(34,56),sz:rnd(46,84)*z,vx:rnd(-.5,.5),vy:rnd(-2,-.7),dark:1});
 for(let i=0;i<8;i++){const d=i<4?-1:1;PF.push({x:x+d*rnd(4,16),y:y-2,age:0,life:rnd(24,38),sz:rnd(34,58)*z,vx:d*rnd(2.4,6),vy:rnd(-.4,0),dark:1,flat:1})}}}
function run(dt){const p=ph;p.t+=dt*rate[p.n];
 if(p.n==='mg'){while(p.shots<10&&p.t>=p.shots*3.2){shoot();p.shots++}if(p.t>=10*3.2+4){ph=null;gap=6}}
 else if(p.n==='laser'){if(p.t>=30){ph=null;gap=6}}
 else{const tc=5+p.g*p.lv+7;lid=p.t<2?1:p.t<4?2:p.t<tc?3:p.t<tc+2?4:5;
  while(p.fired<p.lv&&p.t>=5+p.g*p.fired){launch(p.fired,p.lv,rate.rocket);p.fired++}
  if(p.t>=tc+4){ph=null;gap=6;lid=0}}}
function step(dt){
 if(drive){const dx=3.2*rf*dt;off=(off+dx)%40;for(const c of SC)c.x-=dx;for(const e of IE)e.x-=dx;for(const d of DL)d.x-=dx;for(const b of BM)b.x-=dx;for(const n of RN)n.x-=dx;for(const l of LB)l.x-=dx;for(const e of EX)e.x-=dx;for(const d of DB)d.x-=dx;for(const p of PF)if(p.dark)p.x-=dx;for(const s of SP)if(s.tr||s.em){s.x-=dx;s.px-=dx}for(const r of RK){r.tx-=dx;r.p2[0]-=dx}}
 if(drive){DA.h+=dt*rf;DA.b+=dt*rf;DA.k+=dt*rf;
  while(DA.h>=1.5){DA.h-=1.5;DU.push({im:['d-w2','d-w4','d-w1'][Math.floor(rnd(0,3))],x:bx(rnd(84,104)),y:by(rnd(392,418)),vx:-rnd(2.2,4.4)*rf,vy:rnd(-1.3,-.3),age:0,life:rnd(24,34),w0:rnd(46,62),w1:rnd(130,190),rot:rnd(-.3,.3),vr:rnd(-.02,.02),a0:.9,back:1})}
  while(DA.b>=.7){DA.b-=.7;DU.push({im:Math.random()<.5?'d-w4':'d-w2',x:bx(rnd(130,405)),y:by(426)+rnd(-3,4),vx:-3.2*rf*rnd(.6,1),vy:rnd(-.6,-.1),age:0,life:rnd(14,22),w0:rnd(24,34),w1:rnd(60,90),rot:rnd(-.2,.2),vr:0,a0:.75})}
  while(DA.k>=2.6){DA.k-=2.6;for(let i=0;i<1+(Math.random()<.5);i++)DU.push({im:['d-k2','d-k1','d-k4'][Math.floor(rnd(0,3))],x:bx(rnd(96,130)),y:by(rnd(410,422)),vx:-rnd(3,7)*rf,vy:-rnd(4,7),g:.6,age:0,life:rnd(24,32),w0:rnd(18,30),w1:0,rot:rnd(0,6.28),vr:rnd(-.3,.3),a0:1})}}
 for(const d of DU){d.age+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.rot+=d.vr*dt;if(d.g){d.vy+=d.g*dt;if(d.y>GY){d.y=GY;d.vy*=-.3;d.vx=-3.2*rf*(drive?1:0);d.vr*=.4}}}DU=DU.filter(d=>d.age<d.life&&d.x>-200);if(DU.length>260)DU.splice(0,DU.length-260);
 if(FO){FO.t-=dt;if(FO.t<=0)FO=null}if(ph||drive||FO||on.mg)idle=0;else idle+=dt;
 // jeder Lauf eigener Takt, oberer um gut ein Drittel versetzt, leicht unregelmaessig
 if(on.mg){MGT+=dt*rate.mg;for(const k of ['lo','up'])while(MGT>=MGN[k]){shoot(k);MGN[k]+=6.4*rnd(.9,1.1)}}else{MGT=0;MGN.lo=0;MGN.up=1.8}
 if(ph)run(dt);else if(KAMPF&&(single||gap<=0))startNext();else gap-=dt;
 if(ph&&ph.n==='laser'&&ph.t>=9&&ph.t<22){let n=dt*.6;while(n>0){if(Math.random()<Math.min(1,n))SP.push({x:ZX-20,y:by(LAS[1])+rnd(-6,6),vx:rnd(-9,-3),vy:rnd(-5,5),life:rnd(4,8),max:8,c:1});n-=1}}
 for(let q=RK.length-1;q>=0;q--){const r=RK[q];r.age+=dt*r.r;const u=Math.min(1,r.age/r.dur),pr=Math.pow(u,1.4);
  const a=bez(r,pr),b=bez(r,Math.min(1,pr+.02));r.x=a[0];r.y=a[1];r.ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  r.em+=dt*r.r;while(r.em>=1.2&&PF.length<650){r.em-=1.2;const bk=u<.07?1:0;PF.push({x:r.x-Math.cos(r.ang)*34,y:r.y-Math.sin(r.ang)*34,age:0,life:bk?30:rnd(22,30),sz:bk?34:rnd(20,30),vx:rnd(-.25,.25),vy:rnd(-.5,-.1),hot:u>.07})}
  if(r.k===1){r.y+=Math.sin(r.age*.7)*5;r.ang+=Math.cos(r.age*.7)*.08}
  if(u>.05){const bx2=r.x-Math.cos(r.ang)*40,by2=r.y-Math.sin(r.ang)*40;
   if(r.k===5&&Math.random()<.6*dt)SP.push({x:bx2,y:by2,vx:rnd(-1,1),vy:rnd(0,1.5),life:rnd(10,18),max:18,g:.35,col:'150,255,80'});
   if(r.k===7&&Math.random()<.8*dt){PF.push({x:bx2,y:by2,age:0,life:rnd(16,24),sz:rnd(16,26),vx:rnd(-.3,.3),vy:rnd(.1,.5)});SP.push({x:bx2+rnd(-8,8),y:by2+rnd(-8,8),vx:rnd(-.6,.6),vy:rnd(.2,1),life:rnd(8,14),max:14,col:'220,245,255'})}
   if((r.k===3||r.k===8||r.k===11)&&Math.random()<.9*dt)SP.push({x:r.x+rnd(-18,18),y:r.y+rnd(-18,18),vx:rnd(-2,2),vy:rnd(-2,2),life:rnd(3,7),max:7,c:1});
   if(r.k===10&&Math.random()<.7*dt)SP.push({x:bx2,y:by2,vx:rnd(-1.5,.5),vy:rnd(-1,1),life:rnd(6,12),max:12,em:1})}
  if(r.k===4&&u>.6){for(let i=0;i<4;i++){const tx2=Math.max(ZX-100,Math.min(ZX+100,r.tx+rnd(-110,110))),ty2=GYb+rnd(10,52);RK.push({k:'s',age:0,dur:rnd(9,13),r:r.r,sx:r.x,sy:r.y,p1:[r.x+(tx2-r.x)*.3+rnd(-20,20),r.y-rnd(10,40)],p2:[tx2-(tx2-r.x)*.2,ty2-40],tx:tx2,ty:ty2,em:0,x:r.x,y:r.y,ang:r.ang})}GL.push({x:r.x,y:r.y,t:4,big:1});for(let i=0;i<14;i++){const a=rnd(0,PI*2),sp=rnd(3,9);SP.push({x:r.x,y:r.y,px:r.x,py:r.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rnd(6,12),max:12,g:.3,tr:1})}RK.splice(q,1);continue}
  if(u>.07&&Math.random()<.5*dt)SP.push({x:r.x-Math.cos(r.ang)*42,y:r.y-Math.sin(r.ang)*42,vx:rnd(-2,0),vy:rnd(-1,1),life:rnd(4,9),max:9});
  if(u>=1){impact(r);RK.splice(q,1)}}
 for(const e of IE)e.age+=dt;IE=IE.filter(e=>e.age<e.life);
 for(const d of DL){d.t-=dt;if(d.t<=0){if(d.k===9)impact({k:9,tx:d.x,ty:d.y,armed:1});else{BM.push({x:d.x,y:d.y,age:0});boom(d.x,d.y);boom(d.x+rnd(-30,30),d.y+4);IE.push({k:10,x:d.x,y:d.y,age:0,z:1.2,life:50})}}}DL=DL.filter(d=>d.t>0);
 for(const b of BM)b.age+=dt;BM=BM.filter(b=>b.age<10);
 for(const n of RN)n.age+=dt;RN=RN.filter(n=>n.age<14);for(const l of LB)l.age+=dt;LB=LB.filter(l=>l.age<8);
 for(const p of PF){p.age+=dt;p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt}PF=PF.filter(p=>p.age<p.life);
 for(const l of LP)l.age+=dt;LP=LP.filter(l=>l.age<6);
 for(const e of EX)e.age+=dt;EX=EX.filter(e=>e.age<16);
 for(const s of SP){s.px=s.x;s.py=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.g)s.vy+=s.g*dt;if(s.em)s.vx*=.97;s.life-=dt}SP=SP.filter(s=>s.life>0);
 for(const d of DB){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=d.g*dt;d.r+=d.vr*dt;d.life-=dt;if(d.y>GYb+14){d.y=GYb+14;d.vy*=-.35;d.vx*=.6;d.vr*=.5}}DB=DB.filter(d=>d.life>0);
 for(const c of SC)c.age+=dt;SC=SC.filter(c=>c.age<420);
 for(const w of WS){w.age+=dt;w.x+=w.vx*dt;w.y+=w.vy*dt}WS=WS.filter(w=>w.age<w.life);
 for(const g of GL)g.t-=dt;GL=GL.filter(g=>g.t>0);
 for(const c of CS){if(drive)c.x-=3.2*rf*dt;if(c.rest)continue;
  c.vy+=4.76*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=c.vr*dt;
  if(c.y>=c.gy){c.y=c.gy;if(c.b<2&&Math.abs(c.vy)>1.5){c.b++;c.vy=-c.vy*.3;c.vx*=.6;c.vr*=.5}else{c.vy=0;c.vx*=Math.pow(.8,dt);c.vr*=Math.pow(.7,dt);if(Math.abs(c.vx)<.08){let n=0;for(const o of CS)if(o.rest&&Math.abs(o.x-c.x)<10)n++;c.y-=Math.min(n,8)*2.6;c.rest=true;c.vr=0;c.r=rnd(-.4,.4)}}}}
 CS=CS.filter(c=>c.x>-30);for(const b of BU){b.x+=b.v*dt;b.y+=b.v*b.a*dt}BU=BU.filter(b=>b.x<CW+80);for(const f of FL)f.t-=dt;FL=FL.filter(f=>f.t>0);RC.lo+=dt;RC.up+=dt}
const RG={};function rgs(c0,c1){const k=c0+'|'+c1;let c=RG[k];if(!c){c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(0,0,128,128);RG[k]=c}return c}
function radial(x,y,r,c0,c1,a){if(!(a>0)||!(r>0))return;cx.globalAlpha=Math.min(1,a);cx.drawImage(rgs(c0,c1),x-r,y-r,r*2,r*2);cx.globalAlpha=1}
function bullet(b){const ang=Math.atan(b.a),L=34,H=9;cx.save();cx.translate(b.x,b.y);cx.rotate(ang);
 cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(-90,0,0,0);g.addColorStop(0,'rgba(255,170,60,0)');g.addColorStop(1,'rgba(255,220,140,.7)');cx.fillStyle=g;cx.fillRect(-90,-2.5,90,5);
 radial(8,0,18,'rgba(255,230,160,.9)','rgba(255,160,40,0)',.8);cx.globalCompositeOperation='source-over';
 cx.fillStyle='#c9a24a';cx.fillRect(-L/2,-H/2,L*.62,H);cx.fillStyle='#e0a15a';cx.beginPath();cx.moveTo(L*.12,-H/2);cx.lineTo(L/2,0);cx.lineTo(L*.12,H/2);cx.closePath();cx.fill();
 cx.fillStyle='rgba(255,255,255,.55)';cx.fillRect(-L/2+2,-H/2+1.5,L*.55,2);cx.strokeStyle='rgba(30,20,10,.7)';cx.lineWidth=1.2;cx.strokeRect(-L/2,-H/2,L*.62,H);cx.restore()}
function glow(img,sc,core,x,y,a){if(!ok(img)||a<=0)return;cx.globalAlpha=Math.min(1,a);cx.drawImage(img,x-core[0]*sc,y-core[1]*sc,img.naturalWidth*sc,img.naturalHeight*sc);cx.globalAlpha=1}
function laser(t){const mx=bx(LAS[0]),my=by(LAS[1]),k=.951;cx.globalCompositeOperation='lighter';
 const bl=t<9?(t<6?t/6:1):t<22?1:Math.max(0,1-(t-22)/6);radial(mx,my,110*(.6+.4*bl),'rgba(160,240,255,.85)','rgba(40,160,255,0)',.5*bl);
 if(t<9){const s=k*.34*(t<6?.5+.5*t/6:1.05);glow(IM['l-ring'],s,[137.7,161.8],mx-6*s,my,t<6?.5+.5*t/6:1)}
 if(t>=6&&t<15){const f=t<9?1:.6*(1-(t-9)/6)+.3;glow(IM['l-flare'],k*.36*(t<9?1:.7),[166.3,168.9],mx,my,f)}
 if(t>=7&&t<23){const full=ZX-mx+40;const L=t<8?full*.26:t<9?full*.62:full;let a=1;if(t>=13&&t<19)a=.88+.12*Math.sin(t*2.3);if(t>=19)a=t<20?.7:t<21?.45:t<22?.3:.15;
  const im=IM['l-beam'];if(ok(im)){const kk=k*.5,hw=Math.max(2,(545-236)*kk),bw=Math.max(2,L-hw);
   for(const [m,al] of [[2.2,.22],[1,1]]){const th=168*kk*m;cx.globalAlpha=a*al;cx.drawImage(im,6,0,230,168,mx-2,my-89.8*kk*m,bw,th);cx.drawImage(im,236,0,309,168,mx-2+bw,my-89.8*kk*m,hw,th)}cx.globalAlpha=1}
  if(L>full*.9){radial(ZX-14,my,70,'rgba(190,250,255,.9)','rgba(60,170,255,0)',.55*a*(.8+.2*Math.sin(t*5)));}}
 if(t>=22&&t<27){const d=t-22,s=k*.4*(1+d*.1);glow(IM['l-diss'],s,[26,129],mx+10+d*14,my,1-d*.2)}
 cx.globalCompositeOperation='source-over'}
function rec(k){const u=RC[k]/6;if(u>=1)return 0;return 20*(u<.12?u/.12:Math.pow(1-(u-.12)/.88,1.6))}
function draw(){
 for(const c of SC){const a=Math.max(0,.5*(1-c.age/420));cx.globalAlpha=a;cx.fillStyle='#0f0d0b';cx.beginPath();cx.ellipse(c.x,c.y,34*c.z,9*c.z,0,0,PI*2);cx.fill();cx.globalAlpha=1}
 // Rauch hinter dem Körper
 for(const p of PF){if(p.age<0)continue;const u=p.age/p.life,sz=p.sz*(1+u*1.5)*S*1.5*(p.flat?1.5:1),a=(p.dark?.7:.55)*(1-u)*(u<.1?u/.1:1),im=p.dark?SOFTD[(p.sz|0)%2]:SOFT[(p.sz|0)%3];cx.globalAlpha=a;cx.drawImage(im,p.x-sz/2,p.y-sz/2*(p.flat?.55:1),sz,sz*(p.flat?.6:1));
  if(p.hot&&u<.22){cx.globalCompositeOperation='lighter';cx.globalAlpha=.55*(1-u/.22);cx.drawImage(SOFTH,p.x-sz*.4,p.y-sz*.4,sz*.8,sz*.8);cx.globalCompositeOperation='source-over'}cx.globalAlpha=1}
 function dust(back){for(const d of DU){if(!!d.back!==back)continue;const im=IM[d.im];if(!ok(im))continue;const u=d.age/d.life,w=d.w1?d.w0+(d.w1-d.w0)*Math.sqrt(u):d.w0,h=w*im.naturalHeight/im.naturalWidth;
  cx.globalAlpha=d.a0*(d.w1?(1-u)*(u<.12?u/.12:1):Math.min(1,(1-u)*3));cx.save();cx.translate(d.x,d.y);cx.rotate(d.rot);cx.drawImage(im,-w/2,-h*.6,w,h);cx.restore();cx.globalAlpha=1}}
 dust(true);
 for(const k of ['lo','up']){const im=IM['gun-'+k];if(ok(im)){const o=rec(k),g=GUN[k];cx.drawImage(im,bx(g[0]-o),by(g[1]),im.naturalWidth*S,im.naturalHeight*S)}}
 const ti=SKIN&&IM['t'+SKIN+'b'+lid],bi=ok(ti)?ti:IM['b'+lid];if(ok(bi))cx.drawImage(bi,PL,PT,482*S,436*S);
 {const fi=IM['face'+faceNow()];if(ok(fi)){cx.globalCompositeOperation='lighter';cx.globalAlpha=.92+.08*Math.sin(performance.now()/90);cx.drawImage(fi,bx(301),by(71),55*S,76*S);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}}
 dust(false);
 for(const l of LP){const w=(60+11*l.age)*S,a=1-l.age/6;cx.globalAlpha=a*.8;cx.drawImage(SOFT[0],bx(OPEN[0])-w/2,by(OPEN[1])-w*.6-9*l.age*S,w,w);cx.globalAlpha=1}
 // Raketen
 for(const d of DL){const u=1-d.t/d.max;if(d.k===9){const im=IM.p9;if(ok(im)){const w=66,h=w*im.naturalHeight/im.naturalWidth;cx.drawImage(im,d.x-w/2,d.y+12-h,w,h)}const on=Math.sin(u*u*40)>0;if(on){cx.globalCompositeOperation='lighter';radial(d.x,d.y+12-22,26+u*20,'rgba(255,60,40,1)','rgba(255,0,0,0)',.9);cx.globalCompositeOperation='source-over'}}
  else{const im=IM.p11;if(ok(im)){cx.save();cx.translate(d.x,d.y-6);cx.rotate(PI*.42);const w=80,h=w*im.naturalHeight/im.naturalWidth;cx.drawImage(im,-w/2,-h/2,w,h);cx.restore()}cx.globalCompositeOperation='lighter';radial(d.x,d.y-10,30+20*Math.sin(u*30),'rgba(255,60,60,1)','rgba(255,0,0,0)',.6);
   if(u>.55){const a=(u-.55)/.45;cx.globalAlpha=a*.8;cx.fillStyle='rgba(140,240,255,1)';cx.fillRect(d.x-2,0,4,d.y);cx.globalAlpha=1}cx.globalCompositeOperation='source-over'}}
 for(const b of BM){const f=1-b.age/10;cx.globalCompositeOperation='lighter';const g=cx.createLinearGradient(b.x-40,0,b.x+40,0);g.addColorStop(0,'rgba(120,220,255,0)');g.addColorStop(.5,'rgba(235,252,255,1)');g.addColorStop(1,'rgba(120,220,255,0)');cx.globalAlpha=f;cx.fillStyle=g;cx.fillRect(b.x-40*(1+b.age*.15),0,80*(1+b.age*.15),b.y+10);cx.globalAlpha=1;radial(b.x,b.y,160*f+40,'rgba(200,245,255,1)','rgba(80,180,255,0)',f*.7);cx.globalCompositeOperation='source-over'}
 for(const r of RK){const u=r.age/r.dur;if(r.k==='s'){if(!ok(IM.rakete))continue;cx.save();cx.translate(r.x,r.y);cx.rotate(r.ang);cx.globalCompositeOperation='lighter';radial(-24,0,14,'rgba(255,190,90,.9)','rgba(255,90,0,0)',.8);cx.globalCompositeOperation='source-over';cx.drawImage(IM.rakete,-26,-9,52,17);cx.restore();continue}
  if(r.k){const im=IM['p'+r.k];if(!ok(im))continue;cx.save();cx.translate(r.x,r.y);if(!G_NOROT.includes(r.k))cx.rotate(r.ang);else if(r.k===8)cx.rotate(Math.sin(r.age*.4)*.15);
  if(G_FLAME.includes(r.k)&&u>.07){cx.globalCompositeOperation='lighter';const f=26+Math.random()*20,g=cx.createLinearGradient(-50-f,0,-44,0);g.addColorStop(0,'rgba(255,90,10,0)');g.addColorStop(.55,'rgba(255,170,40,.85)');g.addColorStop(1,'rgba(255,255,230,1)');cx.fillStyle=g;cx.beginPath();cx.moveTo(-44,-8);cx.lineTo(-50-f,0);cx.lineTo(-44,8);cx.fill();cx.globalCompositeOperation='source-over'}
  if(G_GLOW.includes(r.k)){cx.globalCompositeOperation='lighter';radial(0,0,60,G_COL[r.k],'rgba(0,0,0,0)',.35+.15*Math.sin(r.age*1.3));cx.globalCompositeOperation='source-over'}
  const w=r.k===8||r.k===9?84:104,h=w*im.naturalHeight/im.naturalWidth;cx.drawImage(im,-w/2,-h/2,w,h);cx.restore();continue}
  if(!ok(IM.rakete))continue;cx.save();cx.translate(r.x,r.y);cx.rotate(r.ang);cx.scale(1.7,1.7);
  if(u>.07){cx.globalCompositeOperation='lighter';const f=22+Math.random()*16,g=cx.createLinearGradient(-30-f,0,-26,0);g.addColorStop(0,'rgba(255,90,10,0)');g.addColorStop(.55,'rgba(255,170,40,.85)');g.addColorStop(1,'rgba(255,255,230,1)');cx.fillStyle=g;cx.beginPath();cx.moveTo(-26,-5);cx.lineTo(-30-f,0);cx.lineTo(-26,5);cx.fill();radial(-28,0,22,'rgba(255,190,90,.9)','rgba(255,90,0,0)',.7);cx.globalCompositeOperation='source-over'}
  const w=128*.42*S,h=43*.42*S;cx.drawImage(IM.rakete,-w/2,-h/2,w,h);cx.restore()}
 for(const e of EX){const a=e.age,u=a/22,z=e.z;cx.globalCompositeOperation='lighter';
  if(a<5)radial(e.x,e.y-14,170*z,'rgba(255,245,210,1)','rgba(255,150,40,0)',(1-a/5)*.55);
  if(a<16){const rr=(28+a*14)*z,f=Math.max(0,1-a/16);
   radial(e.x,e.y-14,rr*1.7,'rgba(255,110,20,.9)','rgba(120,20,0,0)',f*.55);
   radial(e.x,e.y-16,rr*1.25,'rgba(255,175,50,1)','rgba(210,60,0,0)',f*.9);
   for(const b of e.b){const bx2=e.x+b[0]*rr*.6,by2=e.y-14+b[1]*rr*.75,br=rr*.62*b[2];radial(bx2,by2,br,'rgba(255,215,110,.95)','rgba(255,90,10,0)',f*.85)}
   radial(e.x,e.y-16,rr*.7,'rgba(255,255,235,1)','rgba(255,220,120,0)',Math.max(0,1-a/9))}
  for(const [d0,w] of [[0,3.5],[3,2.2]]){const aa=a-d0;if(aa>0&&aa<16){cx.globalAlpha=Math.max(0,.7*(1-aa/16));cx.strokeStyle='rgba(255,236,190,1)';cx.lineWidth=w;cx.beginPath();cx.ellipse(e.x,e.y+3,(14+aa*17)*z,(5+aa*4.6)*z,0,0,PI*2);cx.stroke();cx.globalAlpha=1}}
  if(a<10){radial(e.x,e.y+4,95*z,'rgba(255,170,70,.9)','rgba(255,90,0,0)',Math.max(0,1-a/10)*.45)}
  cx.globalCompositeOperation='source-over'}
 for(const e of IE){const im=IM['e'+e.k];if(!ok(im))continue;const a=e.age,gr=a<3?(a/3)*1.18:a<6?1.18-.18*(a-3)/3:1,fade=Math.min(1,(e.life-a)/(e.life*.4));if(fade<=0)continue;
  let w=(e.k===11?190:280)*e.z*(.35+.65*gr),h=w*im.naturalHeight/im.naturalWidth;if(e.k===10)h*=1+.06*Math.sin(a*1.7);
  const gnd=G_GROUND.includes(e.k),x=Math.min(e.x-w/2,CW-w*.92),y=gnd?e.y+14-h:e.y-30-h/2;
  if(G_GLOW.includes(e.k)){cx.globalCompositeOperation='lighter';cx.globalAlpha=fade*(.85+.15*Math.sin(a*2));cx.drawImage(im,x,y,w,h);cx.globalCompositeOperation='source-over'}else{cx.globalAlpha=fade;cx.drawImage(im,x,y,w,h)}cx.globalAlpha=1}
 cx.globalCompositeOperation='lighter';
 for(const n of RN){const a=n.age,f=1-a/14;cx.globalAlpha=f*.9;cx.strokeStyle='rgba('+n.c+',1)';cx.lineWidth=7*f+1;cx.beginPath();cx.ellipse(n.x,n.y-6,30+a*26,10+a*7,0,0,PI*2);cx.stroke();cx.lineWidth=3*f+1;cx.beginPath();cx.arc(n.x,n.y-40,20+a*22,0,PI*2);cx.stroke();cx.globalAlpha=1;if(a<4)radial(n.x,n.y-30,240*(1-a/4)+60,'rgba('+n.c+',1)','rgba(0,0,0,0)',.6*(1-a/4))}
 for(const l of LB){const f=1-l.age/8;let z=l.seed;const R=()=>(z=(z*9301+49297)%233280)/233280;cx.strokeStyle='rgba(190,240,255,'+f+')';cx.lineWidth=2.5;cx.beginPath();let x=l.x,y=l.y;cx.moveTo(x,y);const n=7;for(let i=1;i<=n;i++){const d=l.len*i/n;x=l.x+Math.cos(l.a)*d+(R()-.5)*26;y=l.y+Math.sin(l.a)*d+(R()-.5)*26;cx.lineTo(x,y)}cx.stroke()}
 cx.globalCompositeOperation='source-over';
 for(const d of DB){cx.save();cx.translate(d.x,d.y);cx.rotate(d.r);cx.globalAlpha=Math.min(1,d.life/12);cx.fillStyle=d.col||(d.l>.5?'#4a4036':'#2c2722');cx.fillRect(-d.sz/2,-d.sz/3,d.sz,d.sz*.66);cx.fillStyle='rgba(255,170,60,.5)';cx.fillRect(-d.sz/2,-d.sz/3,d.sz*.3,d.sz*.66);cx.restore()}
 // Maschinengewehr
 for(const w of WS){const u=w.age/w.life,sz=w.sz*(1+u*1.8)*S*.9;cx.globalAlpha=.35*(1-u);cx.drawImage(SOFT[1],w.x-sz/2,w.y-sz/2,sz,sz);cx.globalAlpha=1}
 cx.globalCompositeOperation='lighter';
 for(const g of GL){radial(g.x-(g.g?rec(g.g)*S:0),g.y,g.big?70:46,'rgba(255,190,90,.9)','rgba(255,120,20,0)',Math.min(1,g.t/3)*.55)}
 for(const f of FL){const im=FP[f.g],sc=.56*f.s,r=ROOT[f.g],m=MU[f.g];if(im){cx.save();cx.translate(bx(m[0]-rec(f.g)),by(m[1]));cx.rotate(f.rot);cx.scale(1,f.fy);cx.globalAlpha=Math.min(1,f.t/1.6);cx.drawImage(im,-r[0]*sc,-(f.fy>0?r[1]:r[1])*sc,im.width*sc,im.height*sc);cx.restore()}}
 for(const s of SP){const a=Math.max(0,s.life/s.max);if(s.tr){cx.strokeStyle='rgba(255,'+Math.round(150+90*a)+',70,'+a+')';cx.lineWidth=2.6*a+.6;cx.beginPath();cx.moveTo(s.px,s.py);cx.lineTo(s.x,s.y);cx.stroke()}else if(s.em){radial(s.x,s.y,5,'rgba(255,190,90,1)','rgba(255,80,0,0)',a*.9)}else{cx.fillStyle=s.col?'rgba('+s.col+','+a+')':s.c?'rgba(170,240,255,'+a+')':'rgba(255,'+Math.round(170+60*a)+',90,'+a+')';cx.fillRect(s.x-1.5,s.y-1.5,3,3)}}
 cx.globalCompositeOperation='source-over';
 if(ph&&ph.n==='laser')laser(ph.t);
 for(const b of BU)bullet(b);
 if(ok(IM.huelse))for(const c of CS){cx.save();cx.translate(c.x,c.y);cx.rotate(c.r);cx.drawImage(IM.huelse,-15,-5,30,10);cx.restore()}}

// Spiel-Anbindung: dtSek in Sekunden; zielX = Gegner in Vorschau-Pixeln (Laser-Ende, Raketen-Ziel).
export const mech={
 bereit:()=>ok(IM.b0),
 schritt(dtSek,o){KAMPF=!!o.kampf;on.mg=KAMPF;drive=!!o.faehrt;if(o.zielX)ZX=o.zielX;CW=o.cw||CW;step(Math.min(3,dtSek*1000/70))},
 zeichnen(g){cx=g;draw()},
 treffer(gross){hit(!!gross)},
 // Masse fuer die Umrechnung: linke Kante, Boden, Koerperbreite und -hoehe
 mass:{links:PL,boden:GYb,breite:482*S,hoehe:436*S}
};
