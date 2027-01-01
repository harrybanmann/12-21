// Kampf-Bühne (Artefakt „Hintergründe und Mech“, Harry 22.12.2026): buehne/index.html zeichnet Welt, Mech, Gegner und Bosse.
// Gerechnet wird weiter nur in kampf.js; hier werden Leben, Schaden und Treffer an die Bühne gemeldet.
import { kreuzerNah } from "./kampf.js?v=229";
import { zahl } from "./format.js?v=229";
import { grossVorladen } from "./gross.js?v=229";

let rahmen = null, letzte = 0, voraus = 0, begonnen = false, startFertig;
// Erst wenn Welt und Mech im Kampf zu sehen sind, darf der Rest laden (Effekte, Upgrade-Bilder, Gegner)
export const nachStart = new Promise((ok) => (startFertig = ok));
let ruhigFertig;
// Danach erst Effekte und Symbole (2,7 MB): Sonst nehmen sie den Gegnern des ersten Kampfs die Leitung weg
export const nachGegnern = new Promise((ok) => (ruhigFertig = ok));
const vorher = new WeakMap(); // Gegner -> Leben beim letzten Zeichnen
// Konnte die Bühne nicht laden (Netz weg), liegt eine fremde Fehlerseite im Rahmen und jeder Zugriff wirft: dann gilt sie als nicht da und das Spiel läuft weiter
export const buehnenFenster = () => {
  try {
    const w = rahmen?.contentWindow;
    void w?.BUEHNE;
    return w || undefined;
  } catch {}
};
const B = () => buehnenFenster()?.BUEHNE;
// Nicht geladen heißt: fremde Seite, oder fertig geladen und trotzdem ohne Bühne. Lädt sie nur langsam, wird gewartet
const gescheitert = () => {
  const w = buehnenFenster();
  return !w || (!w.BUEHNE && w.document?.readyState === "complete" && w.location.href !== "about:blank");
};

export function buehneStarten(szene, fertig) {
  const laden = () => {
    rahmen?.remove(); // immer ein frischer Rahmen: in einem gescheiterten lädt nicht jeder Browser neu
    rahmen = document.createElement("iframe");
    rahmen.id = "buehne";
    rahmen.title = "Kampf";
    rahmen.tabIndex = -1;
    rahmen.setAttribute("aria-hidden", "true");
    rahmen.src = "buehne/index.html?v=229";
    rahmen.addEventListener("load", () => {
      const w = buehnenFenster();
      if (!w?.BUEHNE) return;
      w.ZAHL = zahl;
      fertig(w); // auch nach jedem neuen Laden
    });
    szene.prepend(rahmen);
  };
  laden();
  setInterval(() => !document.hidden && gescheitert() && laden(), 5000).unref?.();
  // Ohne Startbild (Neuladen, Sprachwechsel) stand der Mech kurz ohne Welt in der Ecke: erst zeigen, wenn beides da ist.
  // Hängt ein Bild, kommt die Bühne nach 8 Sekunden trotzdem
  szene.classList.add("laedt");
  Promise.race([nachStart, new Promise((ok) => setTimeout(ok, 8000))]).then(() => szene.classList.remove("laedt"));
}

// Heilung der Welt nach Zeitreisen (FRAGE-121: Run 1–2 / 3–6 / 7–14 / 15+), Bild 5 „Befreit“ nach dem Endboss ab Run 15 (FRAGE-122).
export const heilStufe = (zeitreisen, befreit) => {
  const run = zeitreisen + 1;
  return run >= 15 ? (befreit ? 5 : 4) : run >= 7 ? 3 : run >= 3 ? 2 : 1;
};
// Tageszeit nach Kampfstufe: Morgen bis 24, Tag bis 49, Abend bis 74, dann Nacht; Boss hat eigenen Himmel.
export const tagesZeit = (stufe, boss) => (boss ? 4 : stufe < 25 ? 0 : stufe < 50 ? 1 : stufe < 75 ? 2 : 3);

// Kulisse (und Gegner) vorher laden, sonst sieht man bei langsamem Netz nur Himmel
// heil 0 = nur die Gegner (Höhlen haben ihr eigenes Bild)
export function kulisseLaden(za, heil, gegner) {
  const n = String(za).padStart(2, "0");
  const q = heil ? [`img/z${n}-s${heil}-loop.webp?v=14`, `tz/m${n}-${heil}-loop.webp?v=14`] : [];
  if (gegner) q.push(`img/gegner3-z${n}.webp`, ...["a", "b", "e", "f", "g"].map((x) => `img/gegner3-z${za}${x}.webp`));
  return Promise.all(q.map((x) => new Promise((ok) => {
    const i = new Image();
    i.onload = i.onerror = ok;
    i.src = "buehne/" + x;
  })));
}

// z = kampf.zustand(); o: za, evo, zeitreisen, befreit, tempo (Schläge je Sekunde), schaden (am Helden), verdeckt, spielTempo (1–3), ohneZahlen, raketen (Kennungen), mitRaketen
// Kreuzer hinten am Himmel: auf 8 und 9, auf 10 nur bis der echte da ist, nie bei Boss, Dungeon oder Turm
export const kreuzerHinten = (z, o) => !z.boss && !o.dungeon && !z.kosmos && kreuzerNah(z.stufe) && (z.stufe % 10 > 0 || z.gegner.some((g) => g.kreuzer && g.leben > 0));
export function buehneZeigen(z, o) {
  const b = B();
  if (!b) return;
  const w = buehnenFenster();
  // Vor dem Aufstieg schon die Welt des nächsten Zeitalters
  if (z.stufe >= 90 && !z.kosmos && voraus !== o.za) {
    voraus = o.za;
    kulisseLaden((o.za % 12) + 1, heilStufe(o.zeitreisen + (o.za === 12 ? 1 : 0), false), true);
    grossVorladen(o.za, o.evo);
  }
  w.NURMENUE = window.VERDECKT = o.verdeckt; // VERDECKT hält auch die Sammel-Drohne an (drohne-bild.js)
  w.TEMPO = o.spielTempo;
  w.RAKNAME = o.raketen; // Ton je Raketen-Typ
  w.RAKART = o.raketenArt; // Combo und Verstärkung sichtbar (Harry 31.12.2026)
  w.OHNEZAHLEN = o.ohneZahlen;
  // Fallendes Geld fliegt zur Anzeige oben
  w.GELDORT ||= () => {
    const r = document.querySelector("#chip-geld .stein").getBoundingClientRect(), f = rahmen.getBoundingClientRect();
    return r.width ? [r.x + r.width / 2 - f.x, r.y + r.height / 2 - f.y] : null;
  };
  w.GELDDA ||= () => document.querySelector("#chip-geld .stein").animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], 180);
  w.EFFEKTE = window.EFFEKTE;
  w.WETTER_STUFE = window.WETTER_STUFE;
  const krit = new Set(z.effekte.filter((e) => e.was === "krit").map((e) => e.g));
  const tot = z.effekte.some((e) => e.art === "heldTod");
  if (!document.hidden && !o.verdeckt) {
    // Auch Gegner der letzten Welle, die seit dem letzten Bild gefallen sind.
    for (const g of new Set([...z.effekte.map((e) => e.g).filter(Boolean), ...z.gegner])) {
      const weniger = (vorher.get(g) ?? g.maxLeben) - g.leben;
      if (weniger > 0.001) b.schaden(g, weniger, krit.has(g));
      vorher.set(g, g.leben);
    }
    if (tot) b.tod();
    else if (o.schaden > 0.001 && performance.now() - letzte > 350) {
      letzte = performance.now();
      b.treffer(o.schaden, o.schaden > z.maxLeben * 0.1);
    }
    for (const n of new Set(z.effekte.filter((e) => e.art === "zauber" || e.art === "heldZauber").map((e) => o.raketen.indexOf(e.id || e.was)))) if (n >= 0) b.salve(n);
  }
  b.stand({
    za: o.dungeon ? o.dungeon.nummer : o.za, // jeder Dungeon in seiner eigenen Welt (FRAGE-208)
    waehrung: o.za, // im Dungeon bleibt es die eigene Währung
    evo: o.evo,
    schildFarbe: o.schildFarbe,
    heil: heilStufe(o.zeitreisen, o.befreit),
    zeit: tagesZeit(z.stufe, z.boss),
    turm: !!z.kosmos,
    boss: z.boss,
    wut: z.bossWut, // Boss holt zum schweren Treffer aus
    gegner: z.gegner,
    muniBild: o.muniBild || 0, // Nachtliste 14: gewähltes Munitions-Aussehen, 0 = wie Mech-Evo
    ereignis: z.ereignis, // Nachtliste 15: Horde, Nachschub, Meteor
    ziel: z.ziel,
    leben: z.spielerLeben / z.maxLeben,
    tod: z.tod, // so lange brennt das Wrack noch
    schild: z.schild && z.schild.voll, // Schutzschild 0 bis 1, null = keiner; Treffer, Bruch und Aufladen liest die Bühne daran ab
    tempo: o.tempo,
    laden: z.nachladen > 0,
    ladung: z.nachladen, // 0-1, Balken über dem Mech
    faehrt: z.heldLaeuft,
    vollgas: z.vollgas,
    anfahrtArt: z.anfahrtArt,
    vorschiff: kreuzerHinten(z, o),
    marken: o.marken || [], // Ziel-Drohne: Nummern in z.gegner
    zieldrohne: o.zieldrohne || 0, // Ausbau 1-12, 0 = aus
    zielkampf: o.zielkampf, // {schwach: Stufe, stoer: Zähler der Impulse, schild: 1 = lädt gerade mit Schild-Hilfe}
    raketen: o.mitRaketen, // sonst schießt der Rucksack von selbst
    dungeon: o.dungeon, // TASK-213: {nummer, kammer, waechter} oder leer
  });
  if (begonnen || !w.Image) return;
  begonnen = true;
  // Dasselbe Bild wie die Bühne, im selben Dokument: wird nicht doppelt geladen
  const heil = heilStufe(o.zeitreisen, o.befreit), welt = new w.Image();
  // Auch auf den Mech warten: sonst nehmen Effekte und Video seinen Ketten die Leitung weg und er erscheint Sekunden später
  const bis = Date.now() + 60000, mechDa = () => (w.BUEHNE.fertig(o.evo) || Date.now() > bis ? startFertig() : setTimeout(mechDa, 100));
  welt.onload = welt.onerror = mechDa;
  setTimeout(startFertig, 60000); // hängt das Bild ohne Netz, kommt weder load noch error
  welt.src = `img/z${String(o.za).padStart(2, "0")}-s${heil}-loop.webp?v=14`;
  nachStart.then(() => {
    kulisseLaden(o.za, heil, true).then(ruhigFertig);
    setTimeout(ruhigFertig, 20000); // hängt ein Bild, geht es trotzdem weiter
  });
}
