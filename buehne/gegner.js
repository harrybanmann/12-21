// Bewegung der normalen Gegner aus ihrem eigenen Bild: Beine, Flügel, Schwanz, Arm und Kiefer werden aus dem Bild geschnitten und an Gelenken bewegt,
// Räder drehen, Ketten laufen, Bohrer drehen, Rohre schlagen beim Schuss zurück. index.html lädt die Datei vor dem Haupt-Skript.
// Wer hier nicht steht, bewegt sich wie bisher (animation.js), nur der Rückstoß beim Schuss ist für alle normalen Gegner gleich.
// Alle Punkte in Figur-Koordinaten ab Fuß. J = Beine (v Umriss, cut Schnitthöhe am Körper, p Hüfte/Knie/Knöchel, f Schrittphase),
// T = Teile (v Umriss, d Gelenk, r Überlappung, w Weite, h = hinter dem Körper), R = Rohr (Mündung, Ende, Radius, Rückstoß), W = Räder (Mitte, Halbachsen),
// K = Ketten (Breite, Linie), B = Bohrer (Spitze, Mitte und Halbachsen hinten), halt = bleibt am Körper (Waffe vor dem Bein), D/hub = Schrittweite und -höhe
(() => {
  const BEW = {
    "1a|0": {"J":[{"v":[0,-133,15,-116,11,-94,0,-77,4,-50,7,-20,-61,-9,-65,-24,-37,-42,-41,-77,-41,-94,-26,-111],"cut":-111,"p":[0,-129,-15,-82,-13,-35],"f":0},{"v":[48,-129,74,-131,83,-90,96,-59,104,-24,109,2,65,2,68,-20,52,-63,52,-81,44,-103],"cut":-113,"p":[57,-124,70,-77,87,-24],"f":0.5}],"T":[{"art":"arm","v":[78,-196,100,-203,122,-194,141,-146,141,-107,98,-109,96,-146,98,-168,78,-177],"d":[96,-190],"r":16,"w":0.2}],"R":[-126,-307,-43,-216,28,12],"D":30,"hub":22},
    "1a|3": {"J":[{"v":[-66,-116,-45,-136,-29,-129,-12,-120,-10,-105,5,-86,3,-62,10,-27,-40,-9,-97,-16,-97,-36,-71,-55,-71,-83],"cut":-105,"p":[-29,-149,-24,-94,-14,-44],"f":0},{"v":[68,-109,77,-114,108,-103,129,-105,147,-79,153,-36,164,0,94,0,79,-18,79,-44,75,-70,79,-83],"cut":-94,"p":[90,-140,102,-92,121,-40],"f":0.5}],"R":[-201,-183,21,-162,36,14],"D":28,"hub":18},
    "1b|0": {"J":[{"v":[-4,-142,11,-118,7,-96,-2,-83,2,-57,8,-22,-56,-7,-80,-12,-78,-31,-56,-44,-56,-83,-51,-105,-39,-122],"cut":-118,"p":[-15,-126,-22,-87,-17,-37],"f":0},{"v":[65,-83,105,-94,115,-74,115,-48,124,-35,129,1,113,1,78,1,65,-22,64,-39,59,-57,58,-74],"cut":-52,"p":[83,-105,84,-55,94,-24],"f":0.5}],"R":[13,-57,96,-148,20,10],"halt":[[70,-96,105,-96,111,-66,105,-52,87,-53,68,-83]],"D":26,"hub":18},
    "1b|3": {"J":[{"v":[-120,-149,-98,-158,-59,-145,-59,-119,-81,-88,-94,-62,-102,-40,-163,-24,-197,-36,-197,-58,-155,-84,-142,-105],"cut":-136,"p":[-83,-171,-78,-134,-107,-69],"f":0.5},{"v":[61,-145,67,-160,93,-160,118,-132,116,-105,106,-66,93,-52,48,-57,40,-75,67,-88,76,-110,63,-127],"cut":-149,"p":[80,-175,106,-125,98,-79],"f":0.25},{"v":[141,-153,180,-164,220,-138,224,-101,225,-79,222,-47,195,-37,153,-45,153,-62,180,-79,180,-105,158,-116,139,-136],"cut":-142,"p":[172,-179,208,-127,215,-77],"f":0.75},{"v":[-7,-125,2,-145,50,-153,61,-132,60,-105,38,-84,35,-40,32,-21,-15,1,-66,-7,-66,-29,-34,-62,-15,-101],"cut":-132,"p":[37,-171,39,-133,26,-58],"f":0}],"T":[{"art":"schwanz","v":[161,-269,189,-269,200,-325,214,-325,214,-284,189,-248,167,-245],"d":[171,-255],"r":14,"w":0.16}],"R":[-211,-197,-102,-253,55,9],"D":34,"hub":22},
    "1e|0": {"J":[{"v":[-38,-103,-28,-113,5,-105,4,-68,-2,-50,6,-21,-62,-9,-85,-13,-78,-29,-51,-42,-51,-81,-54,-89],"cut":-100,"p":[-17,-129,-25,-85,-23,-35],"f":0},{"v":[57,-107,72,-124,105,-122,109,-89,123,-59,134,-24,138,1,90,1,87,-24,83,-42,72,-72,72,-89],"cut":-105,"p":[81,-124,91,-83,107,-35],"f":0.5}],"R":[-162,-155,55,-185,28,14],"D":28,"hub":20},
    "1e|3": {"J":[{"v":[-98,-105,-89,-113,-30,-109,-30,-74,-45,-44,-40,-21,-76,-16,-116,-18,-118,-37,-109,-66,-99,-83],"cut":-103,"p":[-65,-144,-67,-100,-65,-50],"f":0.5},{"v":[90,-92,111,-100,117,-44,80,-34,78,-53,89,-87],"cut":-87,"p":[102,-127,99,-87,98,-61],"f":0.25},{"v":[139,-109,146,-122,207,-122,214,-87,221,-61,227,-33,194,-21,154,-23,154,-40,158,-66,150,-87,141,-92],"cut":-109,"p":[176,-161,178,-105,194,-57],"f":0.75},{"v":[11,-100,20,-113,80,-118,89,-87,77,-48,80,-9,37,1,-5,-4,-10,-22,1,-66,13,-87],"cut":-96,"p":[48,-144,44,-98,48,-46],"f":0}],"T":[{"art":"schwanz","v":[202,-198,215,-196,228,-144,241,-118,241,-97,219,-117,214,-161,207,-183],"d":[209,-192],"r":8,"w":0.14}],"R":[-220,-53,-150,-109,36,14],"D":30,"hub":18},
    "1f|0": {"J":[{"v":[26,-129,42,-113,39,-100,29,-83,34,-61,29,-44,39,-23,-13,-13,-42,-17,-35,-27,-6,-40,-9,-70,-17,-79,-16,-94,9,-118],"cut":-109,"p":[29,-122,15,-83,15,-35],"f":0},{"v":[85,-122,100,-133,122,-105,127,-74,142,-48,147,-26,156,0,115,0,110,-22,99,-57,93,-74,82,-100],"cut":-109,"p":[96,-122,107,-79,126,-31],"f":0.5}],"T":[{"art":"arm","v":[115,-183,135,-191,157,-176,178,-176,178,-135,171,-100,144,-95,128,-109,137,-135,131,-153,118,-169],"d":[133,-176],"r":18,"w":0.17}],"R":[-174,-174,9,-179,32,14],"D":30,"hub":22},
    "1f|3": {"J":[{"v":[-38,-104,-25,-126,14,-128,28,-98,23,-54,13,-45,27,-20,-25,-9,-73,-14,-72,-37,-46,-50,-45,-76,-52,-80],"cut":-104,"p":[-12,-128,-20,-84,-7,-41],"f":0},{"v":[77,-115,88,-132,132,-124,136,-89,154,-76,161,-45,174,0,154,1,101,0,94,-24,94,-45,87,-67,87,-84],"cut":-102,"p":[106,-128,117,-84,132,-37],"f":0.5}],"R":[-229,-93,-68,-119,40,14],"D":28,"hub":18},
    "1g|0": {"J":[{"v":[-30,-109,-4,-122,9,-104,5,-83,-3,-70,1,-52,8,-23,-35,-12,-81,-9,-81,-28,-58,-39,-54,-65,-61,-78,-58,-98],"cut":-96,"p":[-17,-126,-26,-87,-17,-39],"f":0},{"v":[65,-87,109,-100,123,-70,123,-43,130,-35,136,0,78,0,69,-17,73,-43,62,-61],"cut":-83,"p":[87,-113,88,-56,105,-30],"f":0.5}],"R":[-8,-63,105,-152,20,10],"halt":[[-21,-63,13,-89,29,-67,-4,-53,-15,-53],[71,-102,95,-106,105,-51,80,-51]],"D":26,"hub":18},
    "1g|3": {"J":[{"v":[-131,-140,-116,-153,-61,-144,-70,-109,-93,-83,-104,-57,-111,-37,-179,-24,-213,-35,-213,-55,-166,-83,-146,-112],"cut":-131,"p":[-90,-170,-88,-131,-116,-66],"f":0.5},{"v":[67,-144,71,-162,101,-159,128,-131,122,-105,113,-66,99,-59,54,-52,42,-65,75,-88,84,-109,71,-127],"cut":-149,"p":[88,-175,114,-127,106,-81],"f":0.25},{"v":[149,-149,188,-164,223,-144,237,-129,237,-96,244,-77,237,-43,210,-35,164,-41,164,-59,193,-79,193,-109,162,-118,147,-136],"cut":-144,"p":[182,-183,221,-129,227,-79],"f":0.75},{"v":[-7,-118,6,-144,54,-151,64,-123,63,-101,41,-79,37,-44,33,-20,-16,1,-71,-6,-71,-29,-33,-62,-16,-101],"cut":-127,"p":[40,-170,40,-131,27,-55],"f":0}],"T":[{"art":"schwanz","v":[171,-268,201,-273,219,-329,231,-329,228,-283,201,-250,180,-246],"d":[181,-256],"r":14,"w":0.16}],"R":[-233,-196,-125,-253,55,9],"D":34,"hub":22},
    "1|1": {"R":[-109,-257,13,-248,32,20],"W":[[3,-50,21.7,32.6],[163,-72,26.1,32.6],[57,-83,8.7,10.4],[112,-91,7.8,9.6]],"K":[[41,-44,-81,-43,-53,-37,-26,-24,-9],[37,-170,-87,-169,-61,-163,-39,-150,-24],[7,-22,-7,13,-3,82,-15,152,-30,178,-43,187,-70,187,-100]]},
    "1a|1": {"W":[[74,-36,14.5,23.6],[157,-96,12.7,15.0],[187,-54,18.2,22.7],[107,-29,9.1,11.4],[132,-33,9.1,11.4],[156,-38,9.1,11.4]],"K":[[39,38,-43,38,-27,45,-11],[34,-103,-58,-101,-40,-92,-27],[7,49,-8,81,-3,145,-15,190,-24,206,-36,206,-63,190,-88,165,-113]],"B":[-210,-128,-80,-143,32,55]},
    "1b|1": {"R":[-20,-258,121,-204,60,13],"W":[[9,-47,16.4,21.8],[144,-69,14.5,19.1],[52,-66,6.4,8.2],[105,-74,6.8,8.2],[30,-23,11.8,16.8],[56,-27,11.8,16.4],[80,-32,11.8,16.4],[103,-37,11.8,15.9],[126,-42,10.0,14.5]],"K":[[40,-25,-56,-25,-35,-15,-17],[39,-147,-69,-146,-49,-136,-31],[7,-2,-6,30,-1,85,-12,139,-26,158,-44,163,-76]]},
    "1e|1": {"R":[-195,-246,9,-237,34,22],"W":[[11,-56,27.3,35.5],[188,-79,26.4,29.5],[71,-88,10.0,11.4],[134,-96,10.0,11.4]],"K":[[50,-34,-69,-32,-42,-22,-19],[48,-194,-82,-193,-51,-182,-30],[7,-13,-14,14,-6,91,-16,173,-34,212,-52,218,-82,211,-105]]},
    "1f|1": {"W":[[79,-36,19.1,29.5],[170,-100,13.6,16.8],[201,-56,20.5,26.4],[114,-31,10.5,13.6],[143,-35,10.5,14.1],[168,-40,10.0,13.6]],"K":[[39,41,-44,42,-28,50,-12],[41,-107,-55,-105,-37,-95,-24],[7,53,-9,87,-3,137,-13,196,-24,220,-38,222,-60,205,-91,182,-115]],"B":[-227,-133,-88,-145,35,60]},
    "1g|1": {"R":[-26,-282,147,-218,60,13],"W":[[7,-61,20.5,30.9],[184,-83,18.2,25.0],[69,-88,7.7,9.1],[132,-94,7.7,9.1],[37,-28,12.7,17.3],[71,-34,12.7,17.3],[100,-37,12.3,16.8],[129,-43,11.8,16.4],[157,-50,10.9,15.9]],"K":[[43,-37,-66,-36,-41,-26,-21],[41,-193,-80,-192,-59,-178,-39],[7,-12,-8,31,-2,101,-15,169,-31,200,-55,207,-87,203,-109]]},
    "1|2": {"T":[{"art":"kiefer","v":[-77,-43,-58,-28,-19,-43,-3,-50,3,-89,29,-98,28,-50,-3,-23,-34,0,-73,-10],"d":[16,-89],"r":12,"w":0.17},{"art":"flamme","v":[84,-137,134,-137,134,-91,84,-95],"d":[86,-115],"r":4,"w":0.3}],"R":[-123,-50,-21,-69,14,10]},
    "1a|2": {"T":[{"art":"fluegel","v":[-150,-230,-93,-223,-63,-201,-55,-169,-50,-162,-61,-146,-79,-147,-106,-175],"d":[-43,-139],"r":8,"w":-0.3,"h":1},{"art":"fluegel","v":[-4,-107,12,-139,14,-178,3,-201,25,-210,71,-226,151,-238,107,-170,75,-117,25,-89,7,-102],"d":[0,-111],"r":14,"w":0.34},{"art":"schwanz","v":[37,-71,62,-74,98,-83,128,-69,62,-52,35,-61],"d":[37,-67],"r":10,"w":0.18}]},
    "1b|2": {"T":[{"art":"surren","v":[-57,-238,-46,-238,-29,-205,-12,-200,-12,-165,-33,-161],"d":[-24,-159],"r":6,"w":-0.22,"h":1},{"art":"surren","v":[-1,-156,49,-210,108,-241,108,-213,64,-165,6,-146],"d":[2,-152],"r":6,"w":0.2},{"art":"surren","v":[8,-149,83,-175,102,-167,74,-141,10,-141],"d":[12,-145],"r":6,"w":0.26}]},
    "1e|2": {"T":[{"art":"flamme","v":[83,-173,132,-173,132,-133,84,-134],"d":[85,-152],"r":4,"w":0.3}],"R":[-111,-23,16,-54,32,12]},
    "1f|2": {"T":[{"art":"fluegel","v":[-162,-215,-107,-206,-75,-185,-63,-158,-59,-149,-72,-135,-93,-146,-116,-162],"d":[-52,-129],"r":8,"w":-0.3,"h":1},{"art":"fluegel","v":[-7,-98,9,-131,7,-197,25,-197,71,-215,163,-223,107,-157,78,-107,21,-81,5,-89],"d":[-7,-100],"r":14,"w":0.34},{"art":"schwanz","v":[34,-67,103,-85,136,-70,62,-50,37,-55],"d":[37,-62],"r":10,"w":0.18}]},
    "1g|2": {"T":[{"art":"surren","v":[-69,-241,-58,-242,-34,-216,-31,-199,-18,-192,-14,-171,-26,-162,-36,-162,-49,-189,-64,-214],"d":[-26,-164],"r":6,"w":-0.18,"h":1},{"art":"surren","v":[2,-156,22,-181,56,-212,87,-232,125,-245,127,-234,104,-202,82,-187,118,-171,117,-161,101,-151,67,-142,14,-138],"d":[6,-151],"r":6,"w":0.16}]},
    "1|0": {"R":[-139,-169,20,-180,24,13]},
    "1|3": {"R":[-202,-75,-120,-135,34,14]}
  };
  const S = Math.sin, KG = .9375;
  const daten = (f) => f.hw || f.boss || f.kr ? undefined : BEW[f.za.replace?.('x', '') + '|' + f.s];
  // Winkel und Streckung eines Teils. Der Flügel schlägt und wird dabei kürzer, die Flamme flackert.
  const regung = (q, h, t) => {
    const w = q.w;
    if (q.art === 'arm') return [w * S(h.p) * h.w + .035 * S(t * .13) * (1 - h.w) - .12 * h.ru, 1];
    if (q.art === 'schwanz') return [w * S(t * .2) + .3 * w * S(t * .47), 1];
    if (q.art === 'fluegel') return [w * S(t * .62) + .1 * w, 1 - .14 * (1 + S(t * .62 + .9))];
    if (q.art === 'surren') return [w * S(t * 2.7), 1];
    if (q.art === 'kiefer') return [-w * Math.max(h.l, h.ru, .16 * (1 + S(t * .19))), 1];
    return [.06 * S(t * 3.1), 1 + q.w * S(t * 2.3) * S(t * 1.1 + 2)];
  };
  const weg = (d) => { const p = new Path2D(); for (let i = 0; i < d.length; i += 2) p[i ? 'lineTo' : 'moveTo'](d[i], d[i + 1]); return p; };
  const flaeche = (o) => { const p = new Path2D(); p.rect(o.ox, o.oy, o.w, o.h); return p; };

  // Beim Ausschneiden bleiben am Rand einzelne Krümel stehen: alles bis auf die großen Flächen weg
  const krumen = (c) => {
    const w = c.width, h = c.height, g = c.getContext('2d'), I = g.getImageData(0, 0, w, h), d = I.data, da = new Uint8Array(w * h);
    for (let s = 0; s < da.length; s++) {
      if (da[s] || !d[s * 4 + 3]) continue;
      const L = [s]; da[s] = 1;
      for (let k = 0; k < L.length; k++) { const p = L[k], x = p % w; for (const n of [x && p - 1, x < w - 1 && p + 1, p >= w && p - w, p + w < da.length && p + w]) if (n && !da[n] && d[n * 4 + 3]) { da[n] = 1; L.push(n); } }
      if (L.length < 500) for (const p of L) d[p * 4 + 3] = 0;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(I, 0, 0);
    return c;
  };

  // Leben im Stand (Harry 30.12.: „gegner sollen auch bisschen nicht nur starr dastehen“): jeder hat eigenen Takt und eigene Laune.
  // f.schritt = wie weit er gerade neben seinem Platz stehen will, kein Ducken (Harry 31.12.2026). dt in Sekunden, von/bis = erlaubter Schrittbereich
  const zufall = (a, b) => a + Math.random() * (b - a);
  const leben = (f, dt, von, bis) => {
    const z = f.lz || (f.lz = { p: zufall(0, 6.28), v: zufall(.85, 1.2), wann: zufall(.1, .7) });
    f.lebt = Math.min(1, (f.lebt || 0) + dt * 2.5);
    if ((z.wann -= dt) > 0 || f.q) return;
    z.wann = zufall(.9, 1.8);
    if (f.s !== 2) { const alt = f.schritt || 0, weit = zufall(65, 115), hin = alt > 0 ? -1 : alt < 0 ? 1 : Math.random() < .5 ? -1 : 1; f.schritt = Math.max(von, Math.min(bis, alt + hin * weit)); }
  };

  window.GEGNER = Object.assign(({ foeW: foeW0, haltung: haltung0, beinH, beinW, ss }) => {
    const haltung = (f) => {
      const h = haltung0(f), d = daten(f);
      if (f.hw || f.boss || f.kr) return h;
      h.ru = f.ru || 0; h.R = d && d.R;
      // Harry 31.12. „Animation passt nicht zum Schuss“: bei den schweren Trupps ab Z2 (Z1 ist abgenommen) schlägt jeder Lauf selbst zurück, nicht nur der Rumpf
      h.M = f.s === 3 && parseInt(f.za) >= 2 && f.lauf?.some((m) => Math.hypot(m[0] - f.lauf[0][0], m[1] - f.lauf[0][1]) >= 25) ? f.lauf : undefined;
      if (d && d.J) { h.D = d.D; h.hub = d.hub; h.fuss = undefined; }
      if (f.s === 2) { if (d) h.F = 0; h.a += .1 * h.ru; h.ox += 16 * h.ru; if (d && d.T && d.T.some((q) => q.art === 'fluegel')) h.oy += 9 * S(f.t * .62 + 2.2); }
      else if (f.s === 1) { h.k += 22 * h.ru; h.a += .022 * h.ru; }
      else { h.k += 34 * h.ru; h.a += .1 * h.ru - .035 * h.l; h.by += 5 * h.l + 6 * h.ru; } // Rückstoß, dann zurück in den Stand
      if (f.lebt) {
        const L = f.lebt, z = f.lz, t = f.t * z.v /* f.t: rund 6,4 je Sekunde */, W = (v, k = 0) => L * S(t * v + z.p * (1 + k)), fl = f.s === 2, pz = f.s === 1;
        if (fl) { h.oy += 34 * W(.42); h.ox += 40 * W(.27, 1); h.a += .1 * W(.27, 2); }
        else {
          h.ruht = { hoch: h.H, tief: (pz ? 0 : 9 * (L + W(.55))), lehn: (pz ? 4 : 17) * W(.38, 1), ziel: (pz ? 15 : 17) * W(.5, 2) };
          h.a += pz ? .022 * W(.46) : .05 * W(.42, 3);
        }
      }
      return h;
    };
    const foeW = (h, x, y) => {
      const q = foeW0(h, x, y), R = h.R, r = h.ruht;
      if (r) { // Füße bleiben am Boden, Knie und Hüfte geben nach, die Waffe sucht das Ziel
        const u = Math.min(1, Math.max(0, -y / (r.hoch * .42)));
        q[0] += r.lehn * Math.max(0, -y / r.hoch); q[1] += r.tief * u * u * (3 - 2 * u);
        q[1] += r.ziel * ss(h.c + 20, h.c - 110, x) * Math.exp(-Math.pow((y - h.my) / 75, 2));
      }
      if (h.ru && h.M) for (const [mx, my] of h.M) { const a = Math.hypot(x - mx - 25, y - my) / 62; q[0] += 24 * h.ru * Math.exp(-a * a * a * a); }
      if (!R || !h.ru) return q;
      const dx = R[2] - R[0], dy = R[3] - R[1], l = dx * dx + dy * dy, u = Math.max(-.2, Math.min(1, ((x - R[0]) * dx + (y - R[1]) * dy) / l));
      const a = Math.hypot(x - R[0] - u * dx, y - R[1] - u * dy) / R[4], g = Math.exp(-a * a * a * a) * (1 - ss(.55, 1, u)) * R[5] * h.ru / Math.sqrt(l);
      q[0] += dx * g; q[1] += dy * g;
      return q;
    };
    // Schichten für foeMesh, hinten zuerst: Beine, hintere Teile, Körper mit Löchern, vordere Teile
    const LAG = new WeakMap(); // je Bild: gibt die Bühne das Bild frei (fremdeWeg), gehen die Schichten mit
    const schichten = (f, h, o, im) => {
      const d = daten(f);
      if (!d || !d.J && !d.T) return null;
      const k = f.za + '|' + f.s;
      let je = LAG.get(im);
      if (!je) LAG.set(im, je = {});
      const L = je[k] = je[k] || (() => {
        const halt = (d.halt || []).map(weg), schnitt = (v, id, extra) => {
          let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          for (let i = 0; i < v.length; i += 2) { x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1]); }
          const b = { id, ox: x0, oy: y0, w: x1 - x0, h: y1 - y0, ...extra };
          b.bild = () => {
            const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const g = c.getContext('2d');
            g.translate(-x0, -y0); g.save(); g.clip(weg(v)); g.drawImage(im, o.x, 0, o.w, o.h, o.ox, o.oy, o.w, o.h); g.restore();
            g.globalCompositeOperation = 'destination-out'; for (const p of halt) g.fill(p);
            return c;
          };
          return b;
        };
        const J = (d.J || []).map((q, i) => { const [hx, hy, kx, ky, ax, ay] = q.p; return schnitt(q.v, 'j' + i, { bein: { p: q.p, f: q.f, q: .5, b: kx <= hx + (ax - hx) * (ky - hy) / (ay - hy) ? 1 : -1 } }); });
        const T = (d.T || []).map((q, i) => schnitt(q.v, 't' + i, { teil: q }));
        const koerper = { id: 'k', ox: o.ox, oy: o.oy, w: o.w, h: o.h, bild: () => {
          const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; const g = c.getContext('2d');
          g.translate(-o.ox, -o.oy); g.drawImage(im, o.x, 0, o.w, o.h, o.ox, o.oy, o.w, o.h); g.globalCompositeOperation = 'destination-out';
          for (const p of halt) { const q = flaeche(o); q.addPath(p); g.clip(q, 'evenodd'); }
          for (const q of d.J || []) { g.save(); g.beginPath(); g.rect(o.ox, q.cut, o.w, 999); g.clip(); g.fill(weg(q.v)); g.lineWidth = 7; g.stroke(weg(q.v)); g.restore(); }
          for (const q of d.T || []) { g.save(); const p = flaeche(o); p.moveTo(q.d[0] + q.r, q.d[1]); p.arc(q.d[0], q.d[1], q.r, 0, 7); g.clip(p, 'evenodd'); g.fill(weg(q.v)); g.lineWidth = 5; g.stroke(weg(q.v)); g.restore(); }
          return krumen(c);
        } };
        return [...T.filter((b) => b.teil.h), ...J, koerper, ...T.filter((b) => !b.teil.h)];
      })();
      for (const b of L) {
        if (b.bein) { const q = beinH(h, b.bein); b.punkt = (x, y) => beinW(q, x, y); }
        else if (b.teil) {
          const q = b.teil, [a, z] = regung(q, h, f.t), c = Math.cos(a), s = S(a), [X, Y] = q.d;
          b.punkt = q.art === 'flamme' ? (x, y) => foeW(h, X + (x - X) * z, Y + (y - Y) * (.6 + .4 * z)) : (x, y) => foeW(h, X + (x - X) * c - (y - Y) * z * s, Y + (x - X) * s + (y - Y) * z * c);
        } else b.punkt = (x, y) => foeW(h, x, y);
      }
      return L;
    };
    // Ketten, Räder und Bohrer über das fertige Fahrzeug (cx steht am Fußpunkt)
    const RAD = {};
    const fahrwerk = (cx, f, h, o, im) => {
      const d = daten(f);
      if (!d || !d.W) return;
      const weit = f.gg / .03 / KG; // gefahrener Weg in Figur-Einheiten
      cx.save(); cx.lineJoin = 'round'; cx.lineCap = 'butt';
      for (const [br, ...v] of d.K) {
        const p = weg(v), breit = br > 12, takt = breit ? 21 : 13;
        cx.setLineDash([]); cx.strokeStyle = '#17120f'; cx.lineWidth = br; cx.stroke(p);
        cx.setLineDash([takt - (breit ? 4 : 3), breit ? 4 : 3]); cx.lineDashOffset = -weit % takt;
        cx.strokeStyle = breit ? '#4d4a49' : '#51453d'; cx.lineWidth = br - (breit ? 5 : 2); cx.stroke(p);
        if (breit) { cx.strokeStyle = '#6d6a68'; cx.lineWidth = br * .42; cx.setLineDash([takt - 11, 11]); cx.lineDashOffset = -(weit - 3.5) % takt; cx.stroke(p); }
      }
      cx.setLineDash([]);
      d.W.forEach(([x, y, a, b], i) => {
        const k = f.za + '|' + f.s + '|' + i, n = Math.ceil(b * 2);
        if (!RAD[k]) { const c = RAD[k] = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.arc(n / 2, n / 2, n / 2, 0, 7); g.clip(); g.drawImage(im, o.x + x - o.ox - a, y - o.oy - b, a * 2, b * 2, 0, 0, n, n); }
        const q = foeW(h, x, y);
        cx.save(); cx.translate(q[0], q[1]); cx.scale(a / b, 1); cx.rotate(-weit / b); cx.drawImage(RAD[k], -b, -b, b * 2, b * 2); cx.restore();
      });
      if (d.B) {
        const [sx, sy, mx, my, a, b] = d.B, q = foeW(h, mx, my), vor = 7 * h.l - 10 * h.ru, n = 6, dreh = (f.t * .16 * (1 + h.w + 1.5 * h.l)) % 1;
        cx.translate(q[0] - mx - vor, q[1] - my); cx.lineWidth = 3; cx.strokeStyle = '#15110f';
        const v = cx.createLinearGradient(0, my - b, 0, my + b);
        for (const [s, c] of [[0, '#6f7074'], [.28, '#d9dade'], [.5, '#94959a'], [.8, '#4a4a4e'], [1, '#29282b']]) v.addColorStop(s, c);
        for (let i = 0; i <= n; i++) { // Windungen wandern von der Spitze nach hinten
          const u = i ? Math.pow((n - i + dreh) / n, .85) : 1, X = sx + (mx - sx) * u, Y = sy + (my - sy) * u;
          cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(X, Y - b * u); cx.ellipse(X, Y, a * u, b * u, 0, -Math.PI / 2, Math.PI / 2); cx.closePath(); cx.fillStyle = v; cx.fill(); cx.stroke();
          cx.save(); cx.strokeStyle = 'rgba(235,238,245,.55)'; cx.beginPath(); cx.ellipse(X - 5 * u, Y, a * u, b * u, 0, -1.2, .5); cx.stroke(); cx.restore();
        }
      }
      cx.restore();
    };
    return { haltung, foeW, schichten, fahrwerk };
  }, { BEW, daten, leben, weite: (f) => { const d = daten(f); return d && d.D && d.D * KG; } }); // Schrittweite auf der Straße: Figuren sind mit KG verkleinert
})();
