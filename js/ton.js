// Töne und Musik (Q39, Q71): im Browser erzeugt, dazu Dateien aus ton/ (alle CC0, Liste in ton/DANKE.md). Fehlt eine Datei, spielt der alte Ton. Musik anderer Apps läuft weiter („ambient“).
export const TON_START = { fx: 50, musik: 25, fxAus: false, musikAus: false, aus: false, vibration: true };
const regler = (x, std) => (Number.isFinite(x) ? Math.min(100, Math.max(0, Math.round(x))) : std);
// Aus dem Spielstand, fehlende oder kaputte Werte werden ersetzt
export const tonWerte = (roh, e = roh || {}) => ({
  fx: regler(e.fx, TON_START.fx),
  musik: regler(e.musik, TON_START.musik),
  ...Object.fromEntries(["fxAus", "musikAus", "aus", "vibration"].map((k) => [k, typeof e[k] === "boolean" ? e[k] : TON_START[k]])),
});
export const lautstaerke = (w) => ({ fx: w.aus || w.fxAus ? 0 : w.fx / 100, musik: w.aus || w.musikAus ? 0 : w.musik / 100 });

import { klang, platz, GEGNER, LEISER } from "./ton-kampf.js?v=185";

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

// Ton aus Dateien: [Mindestabstand in Sekunden, Dateien…], bei mehreren wechselt es zufällig
export const DATEIEN = {
  rakete: [0.4, "rakete"],
  boss: [2, "boss_alarm"],
  level: [0.5, "level"],
  portal: [1, "portal"],
  muenze: [0.25, "muenze1", "muenze2", "muenze3", "muenze4"],
};
// Musik aus Dateien: [Anfang, Schleife von, Schleife bis] in Sekunden. Vor und hinter der Schleife liegen 0,2 s Zugabe,
// damit der Vorlauf der AAC-Dateien keine Lücke macht.
export const MUSIK = { kampf1: [0.2, 0.2, 48.807596], kampf2: [0.2, 0.2, 80.759433], boss: [0.2, 18.2, 82.2], bunker: [0.2, 0.2, 55.057143] };
export const musikStueck = ({ zeitalter = 1, boss = false, bunker = false } = {}) => (bunker ? "bunker" : boss ? "boss" : zeitalter > 6 ? "kampf2" : "kampf1");
const BLENDE = 1.2; // Sekunden

// Musik: 4 Takte zu je 8 Achteln in a-Moll, Bass und gebrochene Akkorde
const AKKORDE = [[110, 220, 262, 330], [87, 175, 220, 262], [131, 262, 330, 392], [98, 196, 247, 294]];
const ACHTEL = 0.24;

// pfad: Ordner der Tondateien, ohne ihn bleibt alles im Code erzeugt
export function tonSystem(werte, pfad) {
  let ctx = null, fx, musik, rauschen, naechste = 0, schritt = 0, still = false;
  const zuletzt = {}, puffer = {}, fehler = {};
  let gruppen = null, stimmen = [], dauerfeuer = { seit: -9, zuletzt: -9 }, daempfer;
  let wunsch = null, laedt = null, spielt = null, wartetSeit = 0;
  // Ladefehler zählen eine Minute lang, dann der nächste Versuch
  const kaputt = (name) => fehler[name] > Date.now() - 60000;
  async function holen(name) {
    try {
      const a = await fetch(pfad + name + ".m4a");
      if (!a.ok) throw new Error(a.status);
      return await ctx.decodeAudioData(await a.arrayBuffer());
    } catch {
      fehler[name] = Date.now();
      return null;
    }
  }
  async function geraeuscheLaden() {
    for (const [, ...namen] of Object.values(DATEIEN))
      for (const name of namen) {
        const b = await holen(name);
        if (!b) continue;
        const d = b.getChannelData(0), i = d.findIndex((x) => Math.abs(x) > 0.003);
        puffer[name] = [b, Math.max(0, i) / b.sampleRate]; // Stille am Anfang überspringen
      }
  }
  // Alle Kampf-Töne in einer Datei, kampf.json sagt, wo welche Gruppe liegt: { Gruppe: [[ab, Dauer], …] }
  async function kampfLaden() {
    try {
      const b = await holen("kampf"), a = b && (await fetch(pfad + "kampf.json"));
      if (a?.ok) gruppen = { b, wo: await a.json() };
    } catch {}
  }
  function leiser(name) {
    const t = ctx.currentTime, d = LEISER[name];
    if (!d) return;
    daempfer.gain.cancelScheduledValues(t);
    daempfer.gain.setTargetAtTime(0.35, t, 0.05);
    daempfer.gain.setTargetAtTime(1, t + d, 0.4);
  }
  // true = erledigt (gespielt oder absichtlich weggelassen), false = keine Datei dafür
  function kampfTon(name) {
    const r = gruppen && klang(name);
    if (!r || !gruppen.wo[r[2][0]]) return false;
    const [abstand, stark, ...alle] = r, teile = alle.filter(([g]) => gruppen.wo[g]), t = ctx.currentTime, gegner = GEGNER.test(name);
    if (t - (zuletzt[name] ?? -9) < abstand) return true;
    zuletzt[name] = t;
    let laut = stark;
    if (/^(schuss|waffe\d+)$/.test(name)) {
      // Dauerfeuer: nach 2 Sekunden auf 60 %, bis eine Pause kommt
      if (t - dauerfeuer.zuletzt > 0.8) dauerfeuer.seit = t;
      dauerfeuer.zuletzt = t;
      laut *= 1 - 0.4 * Math.min(1, Math.max(0, t - dauerfeuer.seit - 2));
    }
    for (const [g, tempo = 1, l = 1, start = 0] of teile) {
      const weg = platz(stimmen, laut * l, gegner);
      if (weg === false) continue;
      if (weg) {
        weg.g.gain.setTargetAtTime(0, t, 0.01);
        weg.q.stop(t + 0.05);
        stimmen = stimmen.filter((x) => x !== weg);
      }
      const L = gruppen.wo[g], [ab, dauer] = L[Math.floor(Math.random() * L.length)], q = ctx.createBufferSource(), k = ctx.createGain();
      q.buffer = gruppen.b;
      q.playbackRate.value = tempo * (0.94 + Math.random() * 0.12);
      k.gain.value = laut * l;
      q.connect(k).connect(fx);
      q.start(t + start, ab, dauer);
      const stimme = { q, g: k, laut: laut * l, gegner };
      stimmen.push(stimme);
      q.onended = () => (stimmen = stimmen.filter((x) => x !== stimme));
    }
    return true;
  }
  function ausblenden() {
    if (!spielt) return;
    const { q, g } = spielt, t = ctx.currentTime;
    spielt = null; // gibt auch die dekodierte Musik frei
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0, t, BLENDE / 4);
    q.stop(t + BLENDE * 1.5);
  }
  async function musikWechseln() {
    if (!pfad || !wunsch || laedt || spielt?.name === wunsch || kaputt(wunsch)) return;
    const name = (laedt = wunsch), b = await holen(name);
    laedt = null;
    if (!b || name !== wunsch) return; // inzwischen etwas anderes gewünscht: der nächste Takt lädt es
    const q = ctx.createBufferSource(), g = ctx.createGain(), [anfang, von, bis] = MUSIK[name], t = ctx.currentTime;
    ausblenden();
    q.buffer = b;
    q.loop = true;
    q.loopStart = von;
    q.loopEnd = bis;
    g.gain.setValueAtTime(0, t);
    g.gain.setTargetAtTime(1, t, BLENDE / 4);
    q.connect(g).connect(daempfer);
    q.start(t, anfang);
    spielt = { name, q, g };
  }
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
      daempfer = ctx.createGain();
      daempfer.connect(musik);
      if (pfad) geraeuscheLaden().then(kampfLaden);
    }
    setzen();
  }
  function musikSchritt() {
    if (!ctx || ctx.state !== "running" || !(lautstaerke(werte()).musik > 0)) return;
    if (pfad && wunsch) {
      musikWechseln();
      if (kaputt(wunsch)) ausblenden();
      else if (spielt) return (wartetSeit = 0);
      else if (ctx.currentTime - (wartetSeit ||= ctx.currentTime) < 4) return; // kurz auf die Datei warten, dann die alte Musik
    }
    if (naechste < ctx.currentTime) naechste = ctx.currentTime + 0.05;
    for (; naechste < ctx.currentTime + 0.4; naechste += ACHTEL, schritt++) {
      const a = AKKORDE[Math.floor(schritt / 8) % 4], i = schritt % 8;
      if (i % 4 === 0) note(["triangle", a[0], a[0], 0.8, 0.5, 0], daempfer, naechste);
      const f = a[1 + [0, 1, 2, 1, 2, 1, 0, 1][i]] * (Math.floor(schritt / 32) % 2 ? 2 : 1);
      note(["square", f, f, 0.2, 0.09, 0], daempfer, naechste);
    }
  }
  // Ein Finger zählt erst beim Loslassen als Tipp, die Maus schon beim Drücken
  for (const art of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) document.addEventListener(art, wecken, true);
  document.addEventListener("visibilitychange", setzen);
  setInterval(musikSchritt, 150);
  return {
    setzen: () => (wecken(), setzen()),
    // Welche Musik gerade passt: { zeitalter, boss, bunker }
    szene: (s) => (wunsch = s && musikStueck(s)),
    // Läuft der Ton und ist die Datei da? (für die Hörprobe)
    bereit: (name) => ctx?.state === "running" && (!pfad || (DATEIEN[name] ? DATEIEN[name].slice(1).every((x) => puffer[x] || fehler[x]) : !!(gruppen || fehler.kampf))),
    stimmen: () => stimmen.length,
    laeuft: () => spielt?.name || null,
    // Zeitraffer: ganz still
    stillen: (an) => still !== an && ((still = an), setzen()),
    spielen(name) {
      if (!ctx || ctx.state !== "running" || !(lautstaerke(werte()).fx > 0)) return;
      leiser(name);
      if (kampfTon(name)) return;
      const [abstand, ...namen] = (pfad && DATEIEN[name]) || [], da = namen.filter((x) => puffer[x]);
      if (da.length) {
        if (ctx.currentTime - (zuletzt[name] ?? -9) < abstand) return;
        zuletzt[name] = ctx.currentTime;
        const [b, ab] = puffer[da[Math.floor(Math.random() * da.length)]], q = ctx.createBufferSource();
        q.buffer = b;
        q.connect(fx);
        return q.start(0, ab);
      }
      if (!TOENE[name]) return; // neuer Ton ohne alten Ersatz
      const [abstandAlt, ...noten] = TOENE[name];
      if (ctx.currentTime - (zuletzt[name] ?? -9) < abstandAlt) return;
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
