// Töne und Musik (Q39, Q71): alles im Browser erzeugt, keine Dateien. Musik anderer Apps läuft weiter („ambient“).
export const TON_START = { fx: 50, musik: 25, fxAus: false, musikAus: false, aus: false, vibration: true };
const regler = (x, std) => (Number.isFinite(x) ? Math.min(100, Math.max(0, Math.round(x))) : std);
// Aus dem Spielstand, fehlende oder kaputte Werte werden ersetzt
export const tonWerte = (roh, e = roh || {}) => ({
  fx: regler(e.fx, TON_START.fx),
  musik: regler(e.musik, TON_START.musik),
  ...Object.fromEntries(["fxAus", "musikAus", "aus", "vibration"].map((k) => [k, typeof e[k] === "boolean" ? e[k] : TON_START[k]])),
});
export const lautstaerke = (w) => ({ fx: w.aus || w.fxAus ? 0 : w.fx / 100, musik: w.aus || w.musikAus ? 0 : w.musik / 100 });

// Je Ton: [Mindestabstand in Sekunden, Noten…], Note = [Form, Hz am Anfang, Hz am Ende, Dauer, Stärke, Start]. „rauschen“: Hz = Filter.
export const TOENE = {
  schuss: [0.12, ["rauschen", 2600, 500, 0.07, 0.22, 0], ["square", 320, 90, 0.06, 0.1, 0]],
  // NEW Sound je Waffe (Evo 2–12; Evo 1 behält „schuss“): MG, Laser, Schiene, Trommel, Kanone, Flamme, Eis, Gift, Tesla, Magma, Plasma
  waffe2: [0.12, ["rauschen", 3200, 700, 0.05, 0.22, 0], ["square", 240, 110, 0.04, 0.12, 0], ["rauschen", 3000, 700, 0.04, 0.16, 0.06]],
  waffe3: [0.15, ["sawtooth", 1800, 420, 0.12, 0.09, 0]],
  waffe4: [0.3, ["sine", 200, 1600, 0.08, 0.2, 0], ["rauschen", 6000, 300, 0.18, 0.22, 0.08]],
  waffe5: [0.12, ["square", 210, 80, 0.035, 0.13, 0], ["square", 230, 80, 0.035, 0.13, 0.04], ["square", 250, 80, 0.035, 0.13, 0.08]],
  waffe6: [0.3, ["sine", 150, 40, 0.22, 0.4, 0], ["rauschen", 1200, 90, 0.2, 0.3, 0]],
  waffe7: [0.2, ["rauschen", 500, 1500, 0.2, 0.28, 0]],
  waffe8: [0.2, ["triangle", 2200, 3000, 0.07, 0.12, 0], ["triangle", 1650, 2100, 0.1, 0.1, 0.04]],
  waffe9: [0.2, ["sine", 420, 130, 0.09, 0.26, 0], ["sine", 300, 640, 0.07, 0.2, 0.07]],
  waffe10: [0.2, ["sawtooth", 95, 900, 0.05, 0.12, 0], ["sawtooth", 800, 120, 0.05, 0.12, 0.05], ["rauschen", 7000, 2000, 0.08, 0.14, 0.03]],
  waffe11: [0.25, ["sawtooth", 90, 45, 0.2, 0.2, 0], ["rauschen", 700, 150, 0.22, 0.26, 0]],
  waffe12: [0.2, ["sine", 500, 1500, 0.1, 0.18, 0], ["triangle", 1500, 350, 0.12, 0.14, 0.05]],
  krit: [0.25, ["square", 880, 1320, 0.09, 0.16, 0], ["rauschen", 4000, 900, 0.08, 0.2, 0]],
  rakete: [0.4, ["rauschen", 500, 2200, 0.35, 0.2, 0], ["rauschen", 700, 80, 0.4, 0.4, 0.35]],
  nachladen: [0.5, ["square", 180, 180, 0.03, 0.14, 0], ["square", 260, 260, 0.03, 0.14, 0.12]],
  boss: [2, ["sawtooth", 110, 104, 0.45, 0.22, 0], ["sawtooth", 110, 82, 0.7, 0.24, 0.5]],
  sieg: [1, ["square", 523, 523, 0.12, 0.16, 0], ["square", 659, 659, 0.12, 0.16, 0.12], ["square", 784, 784, 0.12, 0.16, 0.24], ["square", 1047, 1047, 0.4, 0.18, 0.36]],
  level: [0.5, ["triangle", 523, 523, 0.09, 0.3, 0], ["triangle", 784, 784, 0.18, 0.3, 0.09]],
  kauf: [0.05, ["triangle", 660, 990, 0.08, 0.3, 0]],
  fund: [0.3, ["triangle", 988, 988, 0.08, 0.26, 0], ["triangle", 1319, 1319, 0.22, 0.26, 0.08]],
  jackpot: [1, ...[523, 659, 784, 1047, 1319, 1568].map((f, i) => ["square", f, f, 0.12, 0.14, i * 0.07])],
  tod: [1, ["sawtooth", 300, 50, 0.7, 0.22, 0]],
};

// Musik: 4 Takte zu je 8 Achteln in a-Moll, Bass und gebrochene Akkorde
const AKKORDE = [[110, 220, 262, 330], [87, 175, 220, 262], [131, 262, 330, 392], [98, 196, 247, 294]];
const ACHTEL = 0.24;

export function tonSystem(werte) {
  let ctx = null, fx, musik, rauschen, naechste = 0, schritt = 0, still = false;
  const zuletzt = {};
  function note([form, von, bis, dauer, staerke, start], ziel, t0) {
    const t = t0 + start, g = ctx.createGain();
    g.gain.setValueAtTime(staerke, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    g.connect(ziel);
    let q;
    if (form === "rauschen") {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(von, t);
      f.frequency.exponentialRampToValueAtTime(bis, t + dauer);
      q = ctx.createBufferSource();
      q.buffer = rauschen;
      q.loop = true;
      q.connect(f).connect(g);
    } else {
      q = ctx.createOscillator();
      q.type = form;
      q.frequency.setValueAtTime(von, t);
      q.frequency.exponentialRampToValueAtTime(bis, t + dauer);
      q.connect(g);
    }
    q.start(t);
    q.stop(t + dauer);
  }
  const stumm = () => still || document.hidden || !Object.values(lautstaerke(werte())).some((v) => v > 0);
  function setzen() {
    if (!ctx) return;
    const l = lautstaerke(werte());
    fx.gain.value = l.fx;
    musik.gain.value = l.musik;
    if (stumm()) ctx.suspend();
    else ctx.resume().catch(() => {});
  }
  // Browser erlauben Ton erst nach einem Tipp; das iPhone hält ihn z. B. nach einem Anruf wieder an, darum bei jedem Tipp.
  function wecken() {
    if (stumm() || (ctx && ctx.state === "running")) return;
    if (!ctx) {
      if (navigator.userActivation?.isActive === false) return; // beim Start noch nicht
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        if (navigator.audioSession) navigator.audioSession.type = "ambient";
      } catch {}
      ctx = new AC();
      const grenze = ctx.createDynamicsCompressor();
      grenze.connect(ctx.destination);
      [fx, musik] = [ctx.createGain(), ctx.createGain()];
      fx.connect(grenze);
      musik.connect(grenze);
      rauschen = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = rauschen.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    setzen();
  }
  function musikSchritt() {
    if (!ctx || ctx.state !== "running" || !(lautstaerke(werte()).musik > 0)) return;
    if (naechste < ctx.currentTime) naechste = ctx.currentTime + 0.05;
    for (; naechste < ctx.currentTime + 0.4; naechste += ACHTEL, schritt++) {
      const a = AKKORDE[Math.floor(schritt / 8) % 4], i = schritt % 8;
      if (i % 4 === 0) note(["triangle", a[0], a[0], 0.8, 0.5, 0], musik, naechste);
      const f = a[1 + [0, 1, 2, 1, 2, 1, 0, 1][i]] * (Math.floor(schritt / 32) % 2 ? 2 : 1);
      note(["square", f, f, 0.2, 0.09, 0], musik, naechste);
    }
  }
  // Ein Finger zählt erst beim Loslassen als Tipp, die Maus schon beim Drücken
  for (const art of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) document.addEventListener(art, wecken, true);
  document.addEventListener("visibilitychange", setzen);
  setInterval(musikSchritt, 150);
  return {
    setzen: () => (wecken(), setzen()),
    // Zeitraffer: ganz still
    stillen: (an) => still !== an && ((still = an), setzen()),
    spielen(name) {
      if (!ctx || ctx.state !== "running" || !(lautstaerke(werte()).fx > 0)) return;
      const [abstand, ...noten] = TOENE[name];
      if (ctx.currentTime - (zuletzt[name] ?? -9) < abstand) return;
      zuletzt[name] = ctx.currentTime;
      for (const n of noten) note(n, fx, ctx.currentTime);
    },
    // Safari auf dem iPhone kann nicht vibrieren, dort passiert nichts.
    vibrieren(ms) {
      const w = werte();
      if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false && w.vibration && !w.aus && !still && !document.hidden) navigator.vibrate(ms);
    },
  };
}
