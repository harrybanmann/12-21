// Baupläne (Harry 23.12.2026, TASK-202, FRAGE-151 bis 153). Mech: 12 Bauteile × 12 Evos in fester Reihenfolge, sicher von Leveln und Bossen.
// Fähigkeiten: 24 × 12 Qualitäten, Tech-Baum: 1 je Knoten. Beide durch Zufall, von Bossen und aus Belohnungen, Fähigkeiten auch von Leveln.
// Alle Mengen stehen in data/einstellungen.json unter „bauplaene“.
import { KNOTEN } from "./forschung.js?v=145";

const ganz = (x) => Math.max(0, Math.floor(Number(x)) || 0);
export const MECH_PLAENE = 144;
export const TECH_PLAENE = 12 * KNOTEN.filter((k) => !k.ohne).length;
// skill = schon vergebene Level-Baupläne für Fähigkeiten, nachholen = Boss-Baupläne, die ein alter Stand noch bekommt
export const neueBauplaene = () => ({ mech: 0, tech: ["0-0"], skill: 0, nachholen: 0, tag: 0, dungeon: 0 });

// Baupläne, die jetzt gefunden werden können: erreichtes Zeitalter und am Anfang oder neben einem gefundenen.
export function techSuche(tech, za) {
  const da = new Set(tech), l = [];
  for (let z = 0; z < za; z++) KNOTEN.forEach((k, i) => !k.ohne && !da.has(z + "-" + i) && (!k.vor.length || k.vor.some((v) => da.has(z + "-" + v))) && l.push(z + "-" + i));
  return l;
}
const einer = (l, zufall) => l[Math.floor(zufall() * l.length)];

// Fehlt das Fach, ist es ein Stand vor V138: Evo und erforschte Knoten gelten als gefunden, je besiegtem Boss kommt 1 Tech-Bauplan dazu.
export function bauplaenePruefen(roh, mech, forschung, bosse, zufall = Math.random) {
  const b = neueBauplaene();
  if (roh && typeof roh === "object") {
    const gibt = (s) => /^(\d|1[01])-(\d|1[01])$/.test(s) && !KNOTEN[+s.split("-")[1]].ohne;
    Object.assign(b, { mech: ganz(roh.mech), skill: ganz(roh.skill), nachholen: "skill" in roh ? ganz(roh.nachholen) : bosse, tag: ganz(roh.tag), dungeon: ganz(roh.dungeon), tech: [...new Set(["0-0", ...(Array.isArray(roh.tech) ? roh.tech : []).filter(gibt)])] });
  }
  b.mech = Math.min(MECH_PLAENE, roh ? b.mech : 12 * mech.evo);
  forschung.stufen.forEach((zeile, z) => zeile.forEach((n, k) => n > 0 && !b.tech.includes(z + "-" + k) && b.tech.push(z + "-" + k)));
  if (!roh) b.nachholen = bosse;
  if (!roh)
    for (let i = 0; i < bosse; i++) {
      const l = techSuche(b.tech, forschung.za);
      if (l.length) b.tech.push(einer(l, zufall));
    }
  return b;
}

export function bauplanSystem(api) {
  const zufall = api.zufall || Math.random;
  const b = () => api.stand(), d = () => api.daten();
  const jeZa = () => d().mechLevel.length + d().mechBoss;
  const leer = () => ({ neu: [], skills: [], sterne: 0 });
  // Je zur Hälfte Fähigkeit oder Tech. Ist ein Bereich voll, geht alles an den anderen.
  function neu(r, art) {
    const k = art === "tech" ? [] : api.skills.suche(api.zeitalter()), l = art === "skill" ? [] : techSuche(b().tech, api.zeitalter());
    if (k.length && (!l.length || zufall() < 0.5)) {
      const i = einer(k, zufall);
      api.skills.bauplan(i);
      r.skills.push(i);
      return true;
    }
    if (!l.length) return false;
    const s = einer(l, zufall);
    b().tech.push(s);
    r.neu.push(s.split("-").map(Number));
    return true;
  }
  // Doppelter Bauplan: ★ wie einige Minuten Farmen
  function doppelt(r) {
    const n = Math.max(1, Math.round(api.sterneJeMinute() * d().doppeltMinuten));
    api.sterneGeben(n);
    r.sterne += n;
  }
  const fund = (r) => (zufall() < d().fehlendAnteil && neu(r)) || doppelt(r);
  const mehrere = (n, was) => {
    const r = leer();
    for (let i = 0; i < n; i++) was(r);
    return r;
  };
  const wurf = (x) => Math.floor(x) + (zufall() < x % 1 ? 1 : 0);
  return {
    mech: () => b().mech,
    tech: () => b().tech.length,
    hatTech: (z, k) => b().tech.includes(z + "-" + k),
    // Es zählt das weiteste Level des höchsten Zeitalters, deshalb bringt Wiederholen nichts. Gibt die neuen Nummern zurück.
    mechSchritt(za, weit) {
      const soll = Math.min(MECH_PLAENE, d().mechStart + (za - 1) * jeZa() + d().mechLevel.filter((l) => weit > l).length);
      const neue = [];
      while (b().mech < soll) neue.push(b().mech++);
      return neue;
    },
    // Fähigkeits-Baupläne: 5 Level je Zeitalter, nur beim ersten Mal; dazu die nachgeholten von Bossen
    skillSchritt(za, weit) {
      const soll = Math.min(12, za - 1) * d().skillLevel.length + (za > 12 ? 0 : d().skillLevel.filter((l) => weit > l).length);
      const n = Math.max(0, soll - b().skill) + b().nachholen;
      b().skill = Math.max(b().skill, soll);
      b().nachholen = 0;
      return mehrere(n, (r) => neu(r, "skill") || doppelt(r));
    },
    // Wo der Mech-Bauplan mit dieser Nummer liegt
    fundort(nr) {
      const n = nr - d().mechStart, za = Math.floor(n / jeZa()) + 1, level = d().mechLevel[n % jeZa()];
      return level ? "Zeitalter " + za + ", Level " + level : "Boss von Zeitalter " + za;
    },
    // Nach Spielzeit statt nach Gegnern: schnelle Spieler finden nicht mehr als langsame.
    sieg: (sekunden, mal) => mehrere(wurf((d().jeStunde * mal * Math.min(d().hoechstSekunden, sekunden)) / 3600), fund),
    offline: (sekunden, mal) => mehrere(wurf((d().jeStunde * mal * sekunden) / 3600), fund),
    belohnung: (n) => mehrere(n, fund),
    boss: (n) => mehrere(n, (r) => ["tech", "skill"].forEach((art) => neu(r, art) || doppelt(r))),
    // Dungeons geben nur einige Baupläne am Tag, danach ★
    dungeon(n, heute) {
      if (heute > b().tag) Object.assign(b(), { tag: heute, dungeon: 0 });
      return mehrere(n, (r) => (b().dungeon < d().dungeonJeTag ? (b().dungeon++, fund(r)) : doppelt(r)));
    },
  };
}
