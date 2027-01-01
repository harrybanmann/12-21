// Himmel in Bewegung (Harry 28.12.2026: „Der Himmel bleibt animiert bei Bossen“). Liegt genau auf dem Standbild in .weit > .wh und malt dasselbe Bild,
// nur ziehen die Wolken. Beim Boss dreht sich der rote Wirbel wie vor der Endlos-Welt (88b4d9a^, Harry 28.12.: „Der Strudel beim Boss soll sich wieder drehen“),
// mit Blitzen und Funken von damals, aber unverzerrt auf dem Bild von heute.
// Bei „Effekte aus“, „weniger Bewegung“, ohne WebGL oder bei window.HIMMEL_STEHT bleibt das Standbild darunter zu sehen.
(() => {
  // je Zeitalter: Farbe der Wolken, Menge, Tempo, Streckung (groß = lange Schleier)
  const WELTEN = [0,
    ['#ffffff', 0.68, 1, 1], ['#fffaf0', 0.64, 1, 1.1], ['#f4dcae', 0.6, 1.7, 2.2], ['#ffffff', 0.62, 0.9, 1], ['#fff6ea', 0.58, 0.8, 1.2], ['#eceff2', 0.76, 1.1, 1],
    ['#dfe5ea', 0.8, 1.3, 1.1], ['#ffffff', 0.68, 1.6, 1.2], ['#d9d6cf', 0.76, 0.8, 1.3], ['#b8a78f', 0.72, 0.6, 1.5], ['#e8f0f7', 0.62, 0.9, 1.5], ['#c6ecff', 0.62, 1.2, 2.4]];
  // je Tageszeit: Bild, Hintergrund-Lage, Licht auf den Wolken, wie stark das Bild selbst fließt, Sterne
  const ZEITEN = [['morgen', 0, [1, 0.9, 0.85], 0.03, 0], ['tag', 0, [1, 1, 1], 0.03, 0], ['abend', 1, [0.93, 0.62, 0.5], 0.022, 0], ['nacht', 0.5, [0.17, 0.22, 0.4], 0, 1], ['boss', 0.5, [0.3, 0.09, 0.08], 0.022, 0]];
  const BOSS = 4, KERN = [0.5, 0.672];
  // Wie „background-size: cover“ unten bündig: Bildpunkt = (Ort - [ox, oy]) / [bw, bh], alles in Pixeln des Kastens
  const deckung = (W, H, iw, ih, px) => { const s = Math.max(W / iw, H / ih); return { bw: iw * s, bh: ih * s, ox: (W - iw * s) * px, oy: H - ih * s }; };
  const takt = (effekte, boss) => (effekte === 'aus' ? 0 : effekte === 'sparsam' ? (boss ? 24 : 15) : boss ? 30 : 20); // Bilder je Sekunde
  if (typeof document === 'undefined') { globalThis.HIMMELTEST = { deckung, takt, WELTEN, ZEITEN }; return; }
  const LINKS = 0.28906, BREIT = 0.4219; // sichtbarer Teil von .weit
  const flaeche = () => { const c = document.createElement('canvas'); c.style.cssText = `position:absolute;left:${LINKS * 100}%;top:0;width:${BREIT * 100}%;height:100%`; c.hidden = true; return c; };
  const A = flaeche(), F = flaeche(), f = F.getContext('2d'), bilder = {};
  let G = null, U, kasten = null, W = 0, H = 0, geladen = -1, vor = 0, blitze = [], funken = [], naechster = 1.5, hell = 0, ort = [0.5, 0.4];
  const FRAGMENT = `precision highp float;varying vec2 v;uniform sampler2D i;uniform float t,fluss,stern,menge,strecke,hell,boss;uniform vec2 K;uniform vec4 D;uniform vec3 farbe;uniform vec2 ort,kern;
float z(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 a=floor(q),b=fract(q);b=b*b*(3.-2.*b);return mix(mix(z(a),z(a+vec2(1,0)),b.x),mix(z(a+vec2(0,1)),z(a+1.),b.x),b.y);}
float w(vec2 q){float s=0.,a=.5;for(int j=0;j<4;j++){s+=a*n(q);q=q*2.07+vec2(17.3,5.1);a*=.5;}return s;}
vec3 b(vec2 u){return texture2D(i,clamp(u,.001,.999)).rgb;}
// Boss-Wirbel: dreht das Bild um den Kern, innen schneller, und zieht es leicht hinein. k = Zeit in dieser Runde, -.5 bis .5
const float SA=1.629,SE=.45;
vec3 h(vec2 u,float r,float k){float m=smoothstep(1.35,.75,r),w=(.3+.34/(.22+r))*m*k,s=1.+.16*k*m,c=cos(w),n=sin(w);vec2 e=vec2((u.x-kern.x)*SA,(u.y-kern.y)/SE);
 e=vec2(e.x*c-e.y*n,e.x*n+e.y*c)*s;vec2 o=vec2(e.x/SA,e.y*SE)+kern;o.x-=(1.-m)*k*.05;o=1.-abs(1.-abs(o)); // am Bildrand gespiegelt statt verschmiert
 vec3 z=b(o);float x=max(z.r,max(z.g,z.b)),j=(x-min(z.r,min(z.g,z.b)))/(x+.01);
 return mix(z,dot(z,vec3(.33))*vec3(.62,.2,.17),smoothstep(.55,.25,j)*smoothstep(.64,.74,o.y));} // graue Lichtstrahlen unten wegfaerben, sie wuerden sich mitbiegen
void main(){vec2 p=vec2(${LINKS}+v.x*${BREIT},v.y)*K,u=(p-D.zw)/D.xy;
 vec2 l=(v-ort)*vec2(1.,K.y/(K.x*${BREIT}));
 if(boss>.5){l.x*=K.x*${BREIT}/K.y;l.y*=K.x*${BREIT}/K.y;vec2 e=vec2((u.x-kern.x)*SA,(u.y-kern.y)/SE);float r=length(e)/.72,q=t/8.+r*.45,k1=fract(q),k2=fract(q+.5);
  vec3 c=mix(h(u,r,k2-.5),h(u,r,k1-.5),1.-abs(2.*k1-1.));
  float g=.5+.5*sin(t*1.5),y=pow(.5+.5*sin(r*9.+t*1.3+2.*atan(e.y,e.x)),5.)*smoothstep(1.2,.5,r); // Lichtband laeuft nach innen
  c*=1.+.38*y;c+=vec3(1.,.2,.1)*exp(-r*r*26.)*(.12+.3*g)+vec3(1.,.75,.5)*exp(-r*r*190.)*(.2+.3*g);
  c+=(c*.9+vec3(.09,.03,.03))*hell*exp(-dot(l,l)*9.)+c*hell*.08;gl_FragColor=vec4(c,1.);return;}
 // Das Bild fließt: zwei Fassungen laufen seitlich und blenden ineinander, zum Horizont hin steht es
 float ruhe=smoothstep(1.,.6,u.y),k=t/22.,k1=fract(k),k2=fract(k+.5);vec2 weg=vec2(fluss*ruhe,0.);
 vec3 c=mix(b(u-weg*(k2-.5)),b(u-weg*(k1-.5)),1.-abs(2.*k1-1.));
 // Funkeln nur an echten Sternen: heller Punkt in dunklem Himmel. Ohne die Nachbar-Probe lag ein Karomuster ueber hellem Himmel (Harry 01.01.2027)
 if(stern>.5){float x=max(c.r,max(c.g,c.b));vec3 l=b(u-vec2(.012,0.)),r=b(u+vec2(.012,0.));float um=max(max(l.r,max(l.g,l.b)),max(r.r,max(r.g,r.b)));
 c*=1.+smoothstep(.35,.7,x)*smoothstep(.06,.2,x-um)*smoothstep(.55,.35,um)*(.5*sin(t*1.7+floor(u.x*90.)*2.7+floor(u.y*70.)*1.9)-.1);}
 // Ziehende Wolken je Welt
 vec2 q=vec2(p.x/(K.y*.62*strecke),p.y/(K.y*.2));q.x-=t*.017/strecke;float m=w(q+w(q*1.7+3.)*.5),s=w(q+vec2(.05,-.16)+w(q*1.7+3.)*.5);
 float d=smoothstep(.6-menge*.3,.8-menge*.3,m)*smoothstep(1.02,.55,v.y)*smoothstep(-.1,.18,v.y);
 c=mix(c,mix(c*.74,farbe,clamp(.6+(m-s)*6.,0.,1.)),d*.85); // oben hell, unten ein dunklerer Ton des Himmels
 gl_FragColor=vec4(c,1.);}`;
  function start() {
    const g = A.getContext('webgl', { alpha: false });
    if (!g) return false;
    const p = g.createProgram();
    for (const [typ, text] of [[g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, FRAGMENT]]) {
      const s = g.createShader(typ); g.shaderSource(s, text); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.error('himmel: ' + g.getShaderInfoLog(s)); return false; }
      g.attachShader(p, s);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return false;
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    for (const [n, w] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, n, w);
    U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = g.getUniformLocation(p, n))) });
    return g;
  }
  A.addEventListener('webglcontextlost', () => { G = false; A.hidden = true; });
  const R = Math.random, zahl = (h) => [1, 3, 5].map((k) => parseInt(h.substr(k, 2), 16) / 255);
  function gluehen(x, y, r, farbe) { const g = f.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, farbe + ',1)'); g.addColorStop(1, farbe + ',0)'); f.fillStyle = g; f.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // Blitz = Zickzack durch Halbieren, mit Nebenästen; w Breite
  function ast(x0, y0, x1, y1, w, tief, out) {
    let P = [[x0, y0], [x1, y1]], k = Math.hypot(x1 - x0, y1 - y0) * 0.2;
    for (let n = 0; n < 5 && k > 1.2; n++, k *= 0.54) {
      const Q = [P[0]];
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = (R() - 0.5) * 2 * k; Q.push([(a[0] + b[0]) / 2 - (b[1] - a[1]) / l * o, (a[1] + b[1]) / 2 + (b[0] - a[0]) / l * o], b); }
      P = Q;
    }
    out.push({ p: P, w });
    if (tief > 0) for (let n = 0; n < 2 + tief; n++) {
      const i = 2 + Math.floor(R() * (P.length - 5)), c = P[i]; if (!c) continue;
      const h = Math.atan2(y1 - y0, x1 - x0) + (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.6), L = Math.hypot(x1 - x0, y1 - y0) * (1 - i / P.length) * (0.35 + R() * 0.4);
      ast(c[0], c[1], c[0] + Math.cos(h) * L, c[1] + Math.sin(h) * L, w * 0.5, tief - 1, out);
    }
    return out;
  }
  // Boss: Funken ziehen auf Spiralen in den Kern (X, Y), Blitze zucken aus dem Wirbel in die Wolken. S = Rand des Wirbels waagerecht
  function bossMalen(dt, t, sparsam, X, Y, S) {
    const w = F.width, h = F.height, m = w / 720, zug = (l) => { f.beginPath(); l.forEach((q, i) => f[i ? 'lineTo' : 'moveTo'](q[0], q[1])); f.stroke(); };
    f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1; f.clearRect(0, 0, w, h); f.globalCompositeOperation = 'lighter'; f.lineCap = f.lineJoin = 'round';
    if (funken.length < (sparsam ? 30 : 46) && R() < dt * 16) funken.push({ a: R() * 6.283, r: 0.35 + R() * 0.6, z: (1.2 + R() * 2.2) * m, s: R() * 6 });
    for (const p of funken) {
      p.a -= (0.1 + 0.09 / (0.12 + p.r)) * dt; p.r -= dt * (0.035 + 0.012 / (p.r + 0.05));
      const x = X + Math.cos(p.a) * p.r * S, y = Y + Math.sin(p.a) * p.r * S * 0.45, b = p.a + 0.16, q = p.r + 0.012, l = Math.min(1, (p.r - 0.05) * 9) * (0.65 + 0.35 * Math.sin(t * 5 + p.s));
      if (l <= 0) continue;
      f.globalAlpha = l; f.strokeStyle = 'rgba(255,150,60,.9)'; f.lineWidth = p.z; zug([[X + Math.cos(b) * q * S, Y + Math.sin(b) * q * S * 0.45], [x, y]]); gluehen(x, y, p.z * 3.2, 'rgba(255,190,90');
    }
    funken = funken.filter((p) => p.r > 0.06);
    hell = Math.max(0, hell - dt * 2.4);
    if ((naechster -= dt) < 0) {
      naechster = 1.8 + R() * 3;
      for (let n = R() < 0.4 ? 2 : 1; n--;) {
        const a = R() * 6.283, r0 = 0.12 + R() * 0.25, x0 = X + Math.cos(a) * r0 * S, y0 = Y + Math.sin(a) * r0 * S * 0.45, w0 = R() < 0.7 ? -Math.PI * (0.15 + R() * 0.7) : a, L = h * (0.3 + R() * 0.25);
        const x1 = Math.max(20, Math.min(w - 20, x0 + Math.cos(w0) * L)), y1 = Math.max(30, y0 + Math.sin(w0) * L * 0.9);
        blitze.push({ a: ast(x0, y0, x1, y1, 6.5 * m, 2, []), x: x0, y: y0, t: -n * 0.12 }); ort = [(x0 + x1) / 2 / w, (y0 + y1) / 2 / h];
      }
      hell = 1;
    }
    for (const b of blitze) {
      const vorher = b.t; b.t += dt; if (vorher < 0.14 && b.t >= 0.14) hell = Math.max(hell, 0.75); if (b.t < 0) continue;
      const u = b.t, al = u < 0.14 ? 1 - u * 3.5 : u < 0.28 ? 1 - (u - 0.14) * 4 : Math.max(0, 0.75 - (u - 0.28) * 1.6);
      for (const [breit, farbe] of [[7, 'rgba(255,40,30,.16)'], [3.2, 'rgba(255,80,50,.5)'], [1.5, 'rgba(255,170,120,.95)'], [0.6, '#fff']]) { f.strokeStyle = farbe; for (const k of b.a) { f.globalAlpha = al * Math.min(1, 0.45 + k.w / m / 5); f.lineWidth = Math.max(0.6, k.w * breit * 0.75); zug(k.p); } }
      f.globalAlpha = al * 0.8; gluehen(b.x, b.y, 120 * m, 'rgba(255,120,80');
    }
    blitze = blitze.filter((b) => b.t < 0.75);
  }
  const weg = () => { A.hidden = F.hidden = true; };
  // t Sekunden, za 1-12, zt Tageszeit 0-4, w = Kasten mit dem Standbild
  window.himmelMalen = (t, za, zt, w) => {
    const boss = zt === BOSS, fps = window.HOEHLE?.an || window.HIMMEL_STEHT || document.body.classList.contains('turm') ? 0 : takt(window.EFFEKTE, boss);
    if (!fps || G === false) return weg();
    if (t - vor < 0.97 / fps) return;
    const dt = Math.min(0.1, t - vor); vor = t;
    if (!kasten) { kasten = w; w.append(A, F); new ResizeObserver(() => { W = w.clientWidth; H = w.clientHeight; }).observe(w); }
    const Z = ZEITEN[zt], im = bilder[zt] || (bilder[zt] = Object.assign(new Image(), { src: 'tz/' + Z[0] + '.jpg' })), E = WELTEN[za] || WELTEN[1];
    if (!W || !H || !im.naturalWidth) return weg();
    if (G === null && !(G = start())) return weg();
    if (geladen !== zt) { G.texImage2D(G.TEXTURE_2D, 0, G.RGB, G.RGB, G.UNSIGNED_BYTE, im); geladen = zt; blitze = []; funken = []; hell = 0; }
    const cw = window.EFFEKTE === 'sparsam' ? 480 : 640, // „Sparsam“ haben alle neuen Spieler: alles bleibt sichtbar, nur gröber und seltener
       ch = Math.round(cw * H / (W * BREIT));
    if (A.height !== ch || A.width !== cw) { A.width = F.width = cw; A.height = F.height = ch; }
    const d = deckung(W, H, im.naturalWidth, im.naturalHeight, Z[1]), c = zahl(E[0]).map((x, k) => x * Z[2][k]);
    G.viewport(0, 0, cw, ch);
    G.uniform1f(U.t, (t * (boss ? 1 : E[2])) % 5280); G.uniform1f(U.fluss, Z[3]); G.uniform1f(U.stern, Z[4]); G.uniform1f(U.menge, E[1]); G.uniform1f(U.strecke, E[3]);
    G.uniform1f(U.boss, boss ? 1 : 0); G.uniform1f(U.hell, boss ? hell : 0); G.uniform2f(U.K, W, H); G.uniform4f(U.D, d.bw, d.bh, d.ox, d.oy); G.uniform3f(U.farbe, c[0], c[1], c[2]);
    G.uniform2f(U.ort, ort[0], ort[1]); G.uniform2f(U.kern, KERN[0], KERN[1]);
    G.drawArrays(G.TRIANGLE_STRIP, 0, 4);
    A.hidden = false; F.hidden = !boss;
    if (boss) bossMalen(dt, t, window.EFFEKTE === 'sparsam', ((KERN[0] * d.bw + d.ox) / W - LINKS) / BREIT * cw, (KERN[1] * d.bh + d.oy) / H * ch, 1.17 * d.bh / H * ch);
  };
})();
