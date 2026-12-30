// Weicher Übergang zwischen zwei gemalten Haltungen: beide Bilder liegen auf einem Netz, das sich von der einen zur anderen verformt.
// Die Bewegung je Netzpunkt ist vorab gerechnet (uebergang-daten.js). Ohne Daten oder ohne WebGL bleibt es beim harten Schnitt.
window.UEBERGANG = (() => {
  const fertig = {};
  const weich = (w) => w * w * (3 - 2 * w);
  // Weg 0..1 mit Gewicht: läuft weich an, schwingt um den Anteil zuviel über das Ziel und pendelt aus (ruhig nach etwa 2,6 T)
  function schwung(t, T, zuviel) { const b = Math.PI / (1.25 * T), a = (-Math.log(zuviel) * b) / Math.PI; return 1 - Math.exp(-a * t) * (Math.cos(b * t) + (a / b) * Math.sin(b * t)); }
  // Fluss von Haltung a nach b, null ohne Daten. Rückwärts ist es derselbe Weg mit umgekehrtem Vorzeichen
  function fluss(k, a, b) {
    const name = k + '|' + a + '>' + b;
    if (name in fertig) return fertig[name];
    if (!window.UEBERGANG_DATEN) return null; // kommt mit einer eigenen Datei nach
    const F = UEBERGANG_DATEN[k], vor = F?.p[a + '>' + b], t = vor || F?.p[b + '>' + a];
    if (!t || a === b) return (fertig[name] = null);
    const s = atob(t), z = vor ? 3 : -3, d = new Float32Array(s.length);
    for (let i = 0; i < d.length; i++) d[i] = ((s.charCodeAt(i) << 24) >> 24) * z;
    let weit = 1; for (let i = 0; i < d.length; i += 2) weit = Math.max(weit, Math.hypot(d[i], d[i + 1]));
    return (fertig[name] = { g: F.g, d, zuviel: Math.max(0.015, Math.min(0.1, 16 / weit)) }); // höchstens 16 Punkte über das Ziel hinaus
  }
  // Ersatz für ein Paar ohne gerechneten Weg: das Netz folgt den bekannten Stellen [von x, von y, nach x, nach y], jede zieht ihre Umgebung mit
  function grob(k, a, b, P) {
    const name = k + '|~' + a + '>' + b, g = window.UEBERGANG_DATEN?.[k]?.g;
    if (!g || fertig[name]) return fertig[name] || null;
    const [zelle, nx, ny] = g, d = new Float32Array(nx * ny * 2); let weit = 1;
    for (let i = 0; i < nx * ny; i++) {
      const x = (i % nx) * zelle, y = Math.floor(i / nx) * zelle; let sx = 0, sy = 0, sw = 1e-9;
      for (const [ax, ay, bx, by] of P) { const w = 1 / (((ax + bx) / 2 - x) ** 2 + ((ay + by) / 2 - y) ** 2 + 900) ** 1.5; sx += w * (bx - ax); sy += w * (by - ay); sw += w; }
      d[2 * i] = sx / sw; d[2 * i + 1] = sy / sw; weit = Math.max(weit, Math.hypot(d[2 * i], d[2 * i + 1]));
    }
    return (fertig[name] = { g, d, zuviel: Math.max(0.015, Math.min(0.1, 16 / weit)) });
  }
  // Netz ohne eigene Bewegung: damit lassen sich auch in einer gehaltenen Stellung einzelne Stellen ziehen
  const halt = (k) => { const g = window.UEBERGANG_DATEN?.[k]?.g; return g ? (fertig[k] ||= { g, d: new Float32Array(g[1] * g[2] * 2) }) : null; };
  // Wohin ein Punkt durch die Züge [x, y, dx, dy] rutscht; dieselbe Glocke wie im Vertex-Programm
  const WEITE = 95, gezogen = (Z, x, y) => (Z || []).reduce((s, q) => { const e = Math.exp(-((x - q[0]) ** 2 + (y - q[1]) ** 2) / WEITE ** 2); return [s[0] + q[2] * e, s[1] + q[3] * e]; }, [0, 0]);
  let GL;
  function start() {
    const c = document.createElement('canvas'), g = c.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!g) return {};
    const p = g.createProgram(), teil = (art, text) => { const o = g.createShader(art); g.shaderSource(o, text); g.compileShader(o); g.attachShader(p, o); };
    teil(g.VERTEX_SHADER, 'attribute vec2 c;attribute vec2 d;uniform vec4 z;uniform vec4 a;uniform vec4 b;uniform float w;uniform vec4 q[5];varying vec2 u;varying vec2 v;void main(){vec2 p=c+d*(w-.5),o=p;for(int i=0;i<5;i++){vec2 f=o-q[i].xy;p+=q[i].zw*exp(-dot(f,f)/' + (WEITE * WEITE).toFixed(1) + ');}u=(c-d*.5-a.xy)/a.zw;v=(c+d*.5-b.xy)/b.zw;gl_Position=vec4((p.x-z.x)/z.z*2.-1.,1.-(p.y-z.y)/z.w*2.,0,1);}');
    teil(g.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;varying vec2 v;uniform sampler2D A;uniform sampler2D B;uniform float m;vec4 bild(sampler2D t,vec2 q){vec2 i=step(vec2(0.),q)*step(q,vec2(1.));return texture2D(t,q)*i.x*i.y;}void main(){gl_FragColor=mix(bild(A,u),bild(B,v),m);}');
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return {};
    g.useProgram(p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const u = {}; for (const n of ['z', 'a', 'b', 'w', 'm', 'A', 'B', 'q']) u[n] = g.getUniformLocation(p, n);
    g.uniform1i(u.A, 0); g.uniform1i(u.B, 1);
    const puffer = (n) => { const b = g.createBuffer(), l = g.getAttribLocation(p, n); g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); return b; };
    c.addEventListener('webglcontextlost', () => { GL = undefined; });
    return { c, g, u, pc: puffer('c'), pd: puffer('d'), pi: g.createBuffer(), T: new Map() };
  }
  // Bild auf die Grafikkarte; die letzten acht bleiben liegen, ein lebendes Bild (Gelenke) wird jedes Mal neu geholt
  function textur(G, im, lebt) {
    const g = G.g; let t = G.T.get(im);
    if (t) { G.T.delete(im); G.T.set(im, t); g.bindTexture(g.TEXTURE_2D, t); if (!lebt) return; } else {
      t = g.createTexture(); G.T.set(im, t); g.bindTexture(g.TEXTURE_2D, t);
      for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
      if (G.T.size > 8) { const [alt, x] = G.T.entries().next().value; g.deleteTexture(x); G.T.delete(alt); }
    }
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
  }
  // Q = Fluss (T = Dauer in Takten), w = 0..1, A und B = { im, x, y, w, h, lebt } im selben Rahmen, Z = [x, y, Breite, Höhe] des Ausschnitts, s = Pixel je Einheit. Gibt eine Leinwand zurück oder null
  // zug = bis zu fünf Stellen [x, y, dx, dy], die gerade gezogen werden
  function malen(Q, w, A, B, Z, s, T, zug) {
    if (GL?.g?.isContextLost()) GL = undefined;
    GL ||= start();
    const G = GL, g = G.g;
    if (!g) return null;
    const W = Math.ceil(Z[2] * s), H = Math.ceil(Z[3] * s), [zelle, nx, ny] = Q.g;
    if (G.c.width !== W || G.c.height !== H) (G.c.width = W), (G.c.height = H);
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const netz = Q.g.join();
    if (G.netz !== netz) {
      G.netz = netz; const C = [], I = [];
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { C.push(x * zelle, y * zelle); if (x < nx - 1 && y < ny - 1) { const a = y * nx + x; I.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); } }
      G.n = I.length; g.bindBuffer(g.ARRAY_BUFFER, G.pc); g.bufferData(g.ARRAY_BUFFER, new Float32Array(C), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, G.pi); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW);
    }
    if (G.Q !== Q) (G.Q = Q), g.bindBuffer(g.ARRAY_BUFFER, G.pd), g.bufferData(g.ARRAY_BUFFER, Q.d, g.STATIC_DRAW);
    // erst B, dann A: so kann das Aufräumen alter Bilder keines der beiden treffen
    g.activeTexture(g.TEXTURE1); textur(G, B.im, B.lebt); g.activeTexture(g.TEXTURE0); textur(G, A.im, A.lebt);
    g.uniform4f(G.u.z, ...Z); g.uniform4f(G.u.a, A.x, A.y, A.w, A.h); g.uniform4f(G.u.b, B.x, B.y, B.w, B.h);
    // Von Bild zu Bild wechselt es immer gleich schnell (etwa 70 ms in der Mitte), sonst schiene die Figur bei langsamen Übergängen durch
    const q = new Float32Array(20); (zug || []).forEach((v, i) => q.set(v, i * 4)); g.uniform4fv(G.u.q, q);
    g.uniform1f(G.u.w, w); g.uniform1f(G.u.m, weich(Math.max(0, Math.min(1, (w - 0.5) * T / 1.5 + 0.5))));
    g.drawElements(g.TRIANGLES, G.n, g.UNSIGNED_SHORT, 0);
    return G.c;
  }
  return { fluss, grob, halt, schwung, gezogen, malen, weich };
})();
