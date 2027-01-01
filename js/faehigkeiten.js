// Fähigkeiten (TASK-202, Harry 23.12.2026): 12 Raketen aus dem Rucksack und 12 passive Verbesserungen, je 6 angelegt.
// Nummer 0 bis 11 = Rakete, 12 bis 23 = Verbesserung der Rakete (Nummer − 12).
// Harry 01.01.2027: je Rakete 12 Evos × 12 Upgrades × Level 0 bis 12, ab Zeitalter 1, ohne Bauplan (Zahlen: balancing-raketen-und-3-6-12.md).
// Gespeichert: up[Rakete] = { evo, lv[12] }. stufe[i] ist das abgerundete Mittel (0 bis 143, −1 = Bauplan fehlt) und trägt die Wirkung;
// die Verstärkung (i + 12) läuft mit der Rakete, ein höherer alter Wert bleibt.
export const ANZAHL = 24;
export const LETZTE = 143;
const ganz = (x, min) => Math.max(min, Math.floor(Number(x)) || 0);

// [Name, Symbol]: die zwölf Upgrades jeder Rakete
export const RAKETEN_UPDATES = [["Sprengkopf", "kritSchaden"], ["Zünder", "krit"], ["Treibstoff", "tempo"], ["Düse", "perma-zeitalter-tempo"], ["Leitwerk", "ausweichen"], ["Zielsensor", "bossjaeger"], ["Gehäuse", "block"], ["Ladung", "perma-startstaerke"], ["Lenkrechner", "sammler"], ["Kühlung", "regeneration"], ["Stabilisator", "schutzschild"], ["Splittermantel", "raub"]];
const neuesUp = (s) => ({ evo: Math.floor(s / 12) + 1, lv: Array(12).fill(s % 12) });
const upPruefen = (u) => (Array.isArray(u?.lv) ? { evo: Math.min(12, ganz(u.evo, 1)), lv: Array.from({ length: 12 }, (_, k) => Math.min(12, ganz(u.lv[k], 0))) } : null);
// Genaue Stufe 0 bis 143 aus den zwölf Upgrades
const mittel12 = (u) => Math.min(LETZTE, (u.evo - 1) * 12 + u.lv.reduce((a, b) => a + b, 0) / 12);
// Die Upgrades der Rakete i, bei Bedarf aus der alten Stufe; alle auf 12: nächste Evo
function upVon(r, i) {
  const u = ((r.up ||= Array(12).fill(null))[i] ||= neuesUp(r.stufe[i]));
  while (u.evo < 12 && u.lv.every((v) => v >= 12)) u.evo++, u.lv.fill(0);
  return u;
}
function gleichen(r, i) {
  r.stufe[i] = Math.max(0, Math.floor(mittel12(upVon(r, i))));
  if (r.stufe[i + 12] >= 0) r.stufe[i + 12] = Math.max(r.stufe[i + 12], r.stufe[i]);
}
// Wartezeit um: das bezahlte Level gutschreiben
export function raketeBuchen(r, [i, k], n) {
  if (!(r?.stufe[i] >= 0) || !(k >= 0 && k < 12)) return;
  const u = upVon(r, i);
  u.lv[k] = Math.min(12, u.lv[k] + n);
  gleichen(r, i);
}

// Aus dem Spielstand: null = noch nicht umgestellt (vor V139)
// Lager und Bau-Fortschritt werden gespeichert, sonst füllt ein Neuladen die Wartezeit auf
const gemerkt = (r, feld) => {
  const l = Object.entries(r[feld] && typeof r[feld] === "object" ? r[feld] : {}).filter(([, v]) => Number(v) >= 0).map(([k, v]) => [k, Number(v)]);
  return l.length ? { [feld]: Object.fromEntries(l) } : {};
};

export function raketenPruefen(r) {
  if (!r || !Array.isArray(r.stufe)) return null;
  const stufe = Array.from({ length: ANZAHL }, (_, i) => (Number(r.stufe[i]) >= 0 ? Math.min(LETZTE, ganz(r.stufe[i], 0)) : -1));
  stufe[0] = Math.max(0, stufe[0]);
  const up = Array.from({ length: 12 }, (_, i) => (stufe[i] >= 0 ? upPruefen(r.up?.[i]) : null));
  return { stufe, up, an: [...new Set(Array.isArray(r.an) ? r.an : [])].filter((i) => stufe[i] >= 0), plaetze: ganz(r.plaetze, 0), frei: ganz("frei" in r ? r.frei : r.plaetze, 1), bonus: Math.max(1, Number(r.bonus) || 1), werkstatt: Math.min(12, ganz(r.werkstatt, 0)), ...gemerkt(r, "vorrat"), ...gemerkt(r, "bau") };
}

export function faehigkeitenSystem(api) {
  const d = () => api.daten();
  const f = () => api.seite().faehigkeiten;
  const offen = (liste) => liste.filter((ab) => api.level() >= ab).length;
  // Plätze je Art: 1 am Anfang, je voll erforschtem Angriff-Knoten einer mehr (FRAGE-158). „frei“ = vor V148 schon offene Plätze bleiben.
  const plaetze = () => Math.min(d().plaetzeAngriff.length + 1, Math.max(r().frei, 1 + api.angriffPlaetze()));
  const paar = (i) => (i < 12 ? i + 12 : i - 12);
  const passivWert = (s) => (s < 0 ? 0 : d().passivStart + d().passivJeLevel * s);
  // Schaden je Sekunde in normalen Schüssen, Flächenschaden zählt 40 %
  const kraft = (i, stufe, mitPassiv = true) => {
    const a = d().aktiv[i];
    return ((a.wert * (1 + (a.flaeche || 0) * 0.4)) / a.abklingen) * d().wachstum ** stufe[i] * (mitPassiv ? 1 + passivWert(stufe[i + 12]) : 1);
  };
  const beste = (stufe, n) => [...Array(12).keys()].filter((i) => stufe[i] >= 0).sort((a, b) => kraft(b, stufe) - kraft(a, stufe)).slice(0, n);

  // Alter Stand: jede alte Art schaltet ihre Rakete frei, dann gratis Level, bis die Kraft 3-mal so hoch ist wie vorher.
  // Die alte Sammlung bleibt unverändert gespeichert.
  function umrechnen(x) {
    const alt = d().alt, frei = Math.max(1, offen(alt.plaetzeBisV147)), stufe = Array(ANZAHL).fill(-1), vorlage = (e) => alt.liste.find((v) => v.id === e.id);
    const q = (e) => (Number.isFinite(e.q) ? e.q : vorlage(e).seltenheit);
    stufe[0] = 0;
    const da = (x.sammlung || []).filter(vorlage);
    for (const e of da) stufe[vorlage(e).ziel] = stufe[vorlage(e).ziel + 12] = 0;
    let schaden = 0, flaeche = 0, mehr = 0;
    for (const key of (x.ausgeruestet || []).slice(0, offen(alt.plaetzeAbLevel))) {
      const e = da.find((y) => key === y.id + "@" + q(y) || key === y.id);
      if (!e) continue;
      const v = vorlage(e), k = v.wert * (1 + (e.level - 1) * alt.levelBonus) * (1 + e.sterne * alt.sternBonus) * (1 + alt.qualitaetBonus * q(e));
      if (v.art === "schaden") schaden += k / v.abklingen;
      if (v.art === "flaeche") flaeche += k;
      if (v.art === "staerke") mehr += (k * v.dauer) / v.abklingen;
    }
    const soll = alt.kraftMal * (schaden + Math.min(1, flaeche) * 0.4) * (1 + mehr);
    const summe = (an) => an.reduce((s, i) => s + kraft(i, stufe), 0);
    let an = beste(stufe, frei);
    for (;;) {
      if (summe(an) >= soll) break;
      const l = an.flatMap((i) => [i, i + 12]).filter((i) => stufe[i] >= 0 && stufe[i] < LETZTE).sort((a, b) => stufe[a] - stufe[b]);
      if (!l.length) break;
      stufe[l[0]] += 1;
      an = beste(stufe, frei);
    }
    return { stufe, up: Array(12).fill(null), an: an.concat(an.map((i) => i + 12).filter((i) => stufe[i] >= 0)), plaetze: frei, frei, bonus: 1, werkstatt: 0 };
  }
  const r = () => f().raketen || (f().raketen = umrechnen(f()));
  const aktive = () => r().an.filter((i) => i < 12).slice(0, plaetze());
  const passive = () => r().an.filter((i) => i >= 12).slice(0, plaetze());
  const passivAn = (i) => (passive().includes(i + 12) ? passivWert(wirk(i + 12)) : 0);
  const nebenwert = (a, s) => a.von + ((a.bis - a.von) * s) / LETZTE;
  const up = (i) => upVon(r(), i % 12);
  // Genaue Stufe (mit Bruchteil), −1 = nicht gefunden
  const wirk = (i) => (r().stufe[i] < 0 ? -1 : i < 12 ? mittel12(up(i)) : Math.max(r().stufe[i], r().stufe[i - 12] >= 0 ? mittel12(up(i)) : 0));
  const wirkAlle = () => r().stufe.map((_, i) => wirk(i));
  const salve = (i) => d().aktiv[i].wert * d().wachstum ** wirk(i) * (1 + passivAn(i));
  const levelKosten = (i) => Math.ceil(d().kosten[up(i).evo - 1] / 6);
  // Ohne Angabe: das niedrigste Upgrade
  const naechstes = (i) => up(i).lv.indexOf(Math.min(...up(i).lv));
  const fertig = (i) => up(i).evo >= 12 && up(i).lv.every((v) => v >= 12);

  // Freie Plätze füllen: erst die stärksten Raketen, dann die Verbesserungen angelegter Raketen
  function fuellen() {
    const x = r(), n = plaetze();
    for (const i of beste(x.stufe, 12)) if (aktive().length < n && !x.an.includes(i)) x.an.push(i);
    for (const i of aktive()) if (passive().length < n && x.stufe[i + 12] >= 0 && !x.an.includes(i + 12)) x.an.push(i + 12);
    x.plaetze = n;
  }

  // Laufender Kampf-Zustand (nicht gespeichert).
  // Raketen-Lager (Nachtliste 13, Zahlen Balancing 25.12.): jede Art wird laufend gebaut und feuert aus dem Lager.
  // Harry 01.01.: das Lager füllt sich auch in der Offline-Zeit (nachholen).
  const vorrat = () => (r().vorrat ||= {}), bau = () => (r().bau ||= {});
  let letzte = {}, bis = {}, staerke = {}, brennt = [], zeit = 0;
  const PAUSE = 2; // je Art höchstens alle 2 Sekunden
  const FLUG = 3.15; // Sekunden vom Abschuss bis zum Einschlag, passend zur Bühne: (5 + 40 Takte) × 70 ms
  const ABSTAND = 1.5; // zwischen zwei Raketen, gleich welcher Art (Balancing 27.12.)
  const BAU_MIN = 12; // schneller wird keine Rakete fertig, der Überschuss wird Schaden
  const BAU_WARTEN = 44; // Harry 01.01. abends: höchstens 1 Minute je Rakete (ohne Werkstatt 60 s, mit Werkstatt 12 44 s)
  const JE = BAU_WARTEN / 300; // Balancing 01.01.: kürzere Bauzeit, je Rakete entsprechend weniger, Schaden und Reparatur je Zeit bleiben
  let flug = []; // abgeschossen, noch nicht eingeschlagen
  let letzteRakete = -ABSTAND, gebaut = 0; // gebaut: zählt fertige Raketen, für die Kisten-Uhr
  const werk = () => r().werkstatt || 0;
  const plaetzeLager = () => 1 + Math.floor(werk() / 6) + (api.lagerPlus?.() || 0); // lagerPlus: Tech-Knoten „Raketen-Lager“, bis 24
  // Kisten gleichzeitig im Bau (Harry 30.12.): eine je Zeitalter, höchstens 12. Erst die leersten Lager, dann die weiteste Kiste.
  const bauMax = () => Math.min(12, Math.max(1, api.hoechstes?.() ?? 12));
  const imBau = () => feuernd().filter((i) => lager(i) < plaetzeLager()).sort((a, b) => lager(a) - lager(b) || (bau()[b] || 0) - (bau()[a] || 0)).slice(0, bauMax());
  // Fusion (Nachtliste 10): sind beide Raketen eines Paares angelegt, baut die Werkstatt statt der zwei die neue. Index = erste des Paares.
  const fusion = (i) => (d().fusion || []).find((f) => f.paar.includes(i) && f.paar.every((k) => aktive().includes(k))) || null;
  const feuernd = () => aktive().filter((i) => (fusion(i)?.paar[0] ?? i) === i);
  const bauRoh = (i) => (fusion(i) || d().aktiv[i]).abklingen * (1 - 0.03 * werk());
  const bauzeit = () => BAU_WARTEN * (1 + 0.03 * (12 - werk()));
  // Schneller bauen (Tech) verkürzt die Wartezeit nicht, es wird Schaden
  const schub = (i) => (takt(i) * Math.max(bauRoh(i), BAU_MIN)) / bauRoh(i);
  const lager = (i) => Math.min(plaetzeLager(), vorrat()[i] ?? plaetzeLager());
  const takt = (i) => (api.takt ? api.takt(d().aktiv[i].wert ? "schaden" : "") : 1);
  const an = (art) => zeit < (bis[art] || 0);
  const mark = () => (an("mark") ? 1 + staerke.mark : 1);

  // Baut die Raketen im Bau weiter
  function bauen(dran, sekunden) {
    for (const i of dran) {
      let n = lager(i);
      bau()[i] = (bau()[i] || 0) + sekunden;
      while (n < plaetzeLager() && bau()[i] >= bauzeit(i) - 1e-9) (bau()[i] -= bauzeit(i)), n++, gebaut++;
      if (n >= plaetzeLager()) bau()[i] = 0;
      vorrat()[i] = n;
    }
  }

  function starten(i, kampf, ziele) {
    const f = fusion(i), teile = f ? f.paar : [i], a = f ? { ...f, id: d().aktiv[i].id } : d().aktiv[i];
    const mittel = (wert) => teile.reduce((x, k) => x + wert(k), 0) / teile.length;
    const s = mittel((k) => wirk(k)), dauer = api.dauer ? api.dauer() : 1;
    const liste = a.schwach ? [...ziele].sort((x, y) => x.leben - y.leben) : ziele, z = liste[0];
    // Der Schaden kommt erst mit dem sichtbaren Einschlag (Harry 30.12.: Gegner starben viel später als die Rakete ankam)
    const schlag = (m, ziel, haupt) => flug.push({ t: zeit + (api.flug ?? FLUG), m, id: a.id, brennt: a.brennt, g: ziel, haupt });
    for (let n = f ? 2 : 1; n > 0; n--) {
      if (a.wert) {
        const staerkeSalve = f ? f.wert * d().wachstum ** s * (1 + mittel(passivAn)) : salve(i);
        const m = api.grundSchaden() * staerkeSalve * JE * schub(i) * mark() * (a.gross && (z.boss || z.zwischen || z.typ === "elite") ? 1 + a.gross : 1);
        kampf.zeigen("zauber", a.id); // Abschuss: Bild und Ton
        schlag(m, z, true);
        if (a.flaeche) for (const g of liste.slice(1, 1 + (a.hoechstens || Infinity))) schlag(m * a.flaeche, g);
        for (const g of liste.slice(1, 1 + (a.spruenge || 0))) schlag(m / 2, g);
      }
      for (const k of teile) {
        const art = d().aktiv[k].art, x = d().aktiv[k];
        if (art === "heil") kampf.heilen(nebenwert(x, s) * JE * (1 + passivAn(k)), "heilung", x.id);
        else if (art) {
          staerke[art] = nebenwert(x, s);
          // EMP-Kälte: erst lahm, danach langsamer
          bis[art] = zeit + (art === "stoer" ? staerke.stoer * (z.boss ? 0.5 : 1) : x.dauer * dauer);
          if (art === "frost" && f) bis.frost += nebenwert(d().aktiv[f.paar[1]], s) * (z.boss ? 0.5 : 1);
          if (art === "mark") kampf.zeigen("staerke", x.id);
        }
      }
    }
  }

  // Ist das Ziel schon tot, trifft die Rakete den vordersten Gegner, wie auf der Bühne; ohne Gegner wartet sie kurz.
  function einschlagen(kampf) {
    if (!flug.length) return;
    flug = flug.filter((f) => {
      if (f.t > zeit + 1e-9) return true;
      const da = kampf.ziele(), da1 = da.includes(f.g) ? f.g : f.haupt ? da[0] : null;
      if (!da1) return f.haupt && zeit < f.t + 3;
      if (!f.brennt) kampf.treffen(f.m, f.id, da1, "mitSchlag");
      else brennt.push({ g: da1, rest: f.brennt, jeSekunde: f.m / f.brennt });
      return false;
    });
  }

  return {
    plaetze,
    levelKosten,
    naechstes,
    aktive,
    raketen: r,
    // Baupläne, die jetzt gefunden werden können: neue Raketen und Verbesserungen gefundener Raketen
    suche(za) {
      const s = r().stufe;
      // Harry 31.12.2026: ein Raketentyp je Zeitalter. Wer schon mehr hat, behält sie.
      const platz = s.slice(0, 12).filter((x) => x >= 0).length < Math.max(za, api.hoechstes?.() || 0);
      return s.flatMap((x, i) => {
        if (x >= 0) return []; // Evos brauchen keinen Bauplan mehr
        return i < 12 ? (platz && za >= (d().aktiv[i].abZeitalter || 1) ? [i] : []) : s[i - 12] >= 0 ? [i] : [];
      });
    },
    alleDa: () => r().stufe.every((x) => x >= 0),
    bauplan(i) {
      const neu = r().stufe[i] < 0;
      if (!neu) return;
      r().stufe[i] = i < 12 ? 0 : Math.max(0, r().stufe[i - 12]);
      fuellen();
    },
    // Neuer Platz durch den Tech-Baum: gleich füllen
    schrittPlaetze: () => void (r().plaetze !== plaetze() && fuellen()),
    werte(i) {
      const s = wirk(i), a = d().aktiv[i % 12], da = s >= 0, u = da && up(i), q = da ? u.evo - 1 : 0, prozent = (x) => (x * 100).toFixed(1).replace(".", ",") + " %"; // eine Stelle, sonst steht „+16 % auf +16 %“ da
      const neben = { frost: (s) => prozent(nebenwert(a, s)) + " langsamer", nebel: (s) => prozent(nebenwert(a, s)) + " schwächer", stoer: (s) => nebenwert(a, s).toFixed(1).replace(".", ",") + " Sek.", heil: (s) => prozent(nebenwert(a, s) * JE * (1 + passivAn(i))) + " Leben", mark: (s) => prozent(nebenwert(a, s)) + " mehr Schaden" };
      const wirkungBei = (s) => (i >= 12 ? "+" + prozent(passivWert(s)) : [a.wert && "Schaden ×" + (a.wert * JE * d().wachstum ** s * (1 + passivAn(i)) * schub(i)).toFixed(2).replace(".", ","), a.art && neben[a.art](s)].filter(Boolean).join(", "));
      return {
        nr: i,
        sorte: i < 12 ? a.sorte || "" : "",
        fusionNr: i < 12 && fusion(i) ? d().fusion.indexOf(fusion(i)) + 1 : 0, // eigenes Bild, solange fusioniert
        // Fusions-Partner und was daraus wird
        fusion: i < 12 ? (d().fusion || []).filter((f) => f.paar.includes(i)).map((f) => ({ name: f.name, text: f.text, mit: d().aktiv[f.paar.find((k) => k !== i)].name, aktiv: !!fusion(i) }))[0] : null,
        id: a.id,
        bild: a.bild,
        passiv: i >= 12,
        name: i < 12 ? a.name : d().passiv[i - 12],
        text: i < 12 ? a.text : a.wert ? "Verstärkung für " + a.name + ": mehr Schaden. Wirkt nur, wenn sie angelegt ist." : "Verstärkung für " + a.name + ": mehr Reparatur. Wirkt nur, wenn sie angelegt ist.",
        wirkung: da ? wirkungBei(s) : "",
        naechste: da && s < LETZTE ? wirkungBei(Math.min(LETZTE, s + 1 / 12)) : "",
        abklingen: i < 12 ? Math.round(bauzeit(i)) : 0,
        abZeitalter: a.abZeitalter || 1,
        gefunden: s >= 0,
        rang: q,
        seltenheit: api.seltenheiten()[q],
        level: da ? Math.floor(u.lv.reduce((x, y) => x + y, 0) / 12) : 0,
        lv: da ? [...u.lv] : [],
        fertig: da && fertig(i),
        angelegt: (i < 12 ? aktive() : passive()).includes(i),
      };
    },
    // Schaden-Plus durch ein Level. Reine Wirk-Raketen zählen 0.
    zuwachs(i) {
      const n = i % 12;
      if (!d().aktiv[n].wert) return 0;
      const s = wirkAlle(), neu = [...s];
      neu[i] += 1 / 12;
      return kraft(n, neu) - kraft(n, s);
    },
    // Stärkste gefundene Schaden-Rakete, ohne Fund undefined
    staerkste: () => beste(r().stufe, 12).find((i) => d().aktiv[i].wert),
    // Alle Fusionen mit dem, was noch fehlt
    fusionen: () => (d().fusion || []).map((f, i) => ({ nr: i + 1, name: f.name, text: f.text, paar: f.paar.map((k) => d().aktiv[k].name), aktiv: f.paar.every((k) => aktive().includes(k)), ohnePlan: f.paar.filter((k) => r().stufe[k] < 0).map((k) => d().aktiv[k].name), ab: f.paar.filter((k) => !aktive().includes(k)).map((k) => d().aktiv[k].name) })),
    // Für die Bühne: je Rakete der Combo-Partner (-1 = keiner) und ob ihre Verstärkung angelegt ist
    kampfArt: () => d().aktiv.map((_, i) => ({ mit: fusion(i)?.paar.find((k) => k !== i) ?? -1, plus: passive().includes(i + 12) })),
    // Gibt die Zahl der gekauften Level zurück. k = Upgrade 0 bis 11, ohne Angabe das niedrigste; i + 12 baut an derselben Rakete
    levelKaufen(i, n = 1, k) {
      if (api.belegt?.("rakete") || !(r().stufe[i] >= 0)) return 0;
      const m = i % 12;
      let gekauft = 0;
      while (gekauft < n && !fertig(m)) {
        const ziel = k ?? naechstes(m);
        if (up(m).lv[ziel] >= 12 || !api.bezahlen(levelKosten(m))) break;
        if (api.starten) return api.starten("rakete", [m, ziel], up(m).lv[ziel]), 1;
        raketeBuchen(r(), [m, ziel], 1);
        gekauft++;
      }
      return gekauft;
    },
    // Rakete und Verbesserung gehören zusammen: beide werden gemeinsam an- und abgelegt.
    ausruesten(i) {
      if (r().stufe[i] < 0) return false;
      const n = i % 12, rest = r().an.filter((x) => x % 12 !== n);
      const raketen = rest.filter((x) => x < 12);
      const weg = raketen.length >= plaetze() ? raketen[0] : -1;
      const vorher = fusion(n);
      r().an = rest.filter((x) => x % 12 !== weg).concat([n, n + 12].filter((x) => r().stufe[x] >= 0));
      const f = fusion(n);
      if (f && !vorher) globalThis.dispatchEvent?.(new CustomEvent("fusion", { detail: { nr: d().fusion.indexOf(f) + 1, paar: f.paar, name: f.name } }));
      return true;
    },
    // Für die Fähigkeiten-Sätze (js/neu.js): was angelegt ist, und einen gemerkten Satz wieder anlegen.
    belegung: () => [...r().an],
    belegen(liste) {
      const gut = [...new Set(liste)].filter((i) => r().stufe[i] >= 0);
      if (gut.length) r().an = gut;
      return gut.length > 0;
    },
    ablegen(i) {
      r().an = r().an.filter((x) => x !== i && x !== paar(i));
    },
    // ---------- Kampf ----------
    kampfStart() {
      letzte = {}; // Lager und Bau-Fortschritt bleiben
      bis = {};
      brennt = [];
      flug = [];
      zeit = 0;
      letzteRakete = -ABSTAND;
    },
    // Lässt die Zeit laufen, baut nach und feuert aus dem Lager, sobald ein Gegner in Reichweite ist.
    schritt(sekunden, kampf) {
      zeit += sekunden;
      for (const b of brennt) {
        kampf.treffen(b.jeSekunde * Math.min(b.rest, sekunden), "brand", b.g, "");
        b.rest -= sekunden;
      }
      brennt = brennt.filter((b) => b.rest > 1e-9 && b.g.leben > 0);
      einschlagen(kampf);
      bauen(imBau(), sekunden);
      for (const i of feuernd()) {
        const n = (vorrat()[i] = lager(i));
        if (!n || zeit - (letzte[i] ?? -PAUSE) < PAUSE - 1e-9 || zeit - letzteRakete < ABSTAND - 1e-9) continue;
        const ziele = kampf.ziele(), arten = (fusion(i)?.paar || [i]).map((k) => d().aktiv[k].art).filter(Boolean);
        if (!ziele.length) continue;
        const laeuft = arten.filter((x) => x !== "heil");
        // Wirkung läuft noch oder nichts zu reparieren: Rakete aufheben
        if (laeuft.length ? laeuft.some(an) : arten.length && kampf.voll?.()) continue;
        // Fast alles besiegt: das erledigt der nächste Schuss, die Rakete bleibt für die nächsten Gegner
        if (d().aktiv[i].wert && ziele.reduce((s, g) => s + g.leben, 0) - flug.reduce((s, f) => s + f.m, 0) <= api.grundSchaden()) continue;
        vorrat()[i] = n - 1;
        letzte[i] = letzteRakete = zeit;
        starten(i, kampf, ziele);
      }
    },
    // Kampf-Anzeige: Vorrat; ist er leer, Rest der Bauzeit in Sekunden und als Anteil.
    rest(i) {
      const n = lager(i), offen = n ? 0 : Math.max(0, bauzeit(i) - (bau()[i] || 0));
      return { sekunden: offen, anteil: offen / bauzeit(i), vorrat: n, lager: plaetzeLager() };
    },
    // Offline: bis zum nächsten fertigen Stück springen, dann die freien Bauplätze neu verteilen. Gibt die Zahl der neuen Raketen zurück.
    nachholen(sekunden) {
      const vorher = gebaut;
      for (let offen = sekunden, dran; offen > 1e-9 && (dran = imBau()).length; ) {
        const s = Math.min(offen, Math.max(0.01, Math.min(...dran.map((i) => bauzeit(i) - (bau()[i] || 0)))));
        bauen(dran, s);
        offen -= s;
      }
      return gebaut - vorher;
    },
    feuernd,
    fusion,
    gebaut: () => gebaut,
    kisten: () => ({ bau: imBau().length, max: bauMax(), fertig: feuernd().reduce((s, i) => s + lager(i), 0) }),
    // Nächste Kiste: die angelegte Rakete, die zuerst fertig wird, auch wenn noch eine im Lager liegt; null = alle Lager voll
    naechste: () => imBau().map((i) => ({ i, sekunden: Math.max(0, bauzeit(i) - (bau()[i] || 0)), anteil: (bau()[i] || 0) / bauzeit(i) })).sort((a, b) => a.sekunden - b.sekunden)[0] || null,
    // Eigene Fusions-Paare; beste = höchste Schaden-Wertung (gerechnet, Balancing 27.12.), abwehr = Schutzschirm
    combos() {
      const l = (d().fusion || []).map((f, i) => ({ nr: i + 1, name: f.name, paar: f.paar, wert: f.wertung * d().wachstum ** Math.max(0, r().stufe[f.paar[0]]) * (1 + passivWert(Math.max(0, r().stufe[f.paar[0] + 12])) * (r().stufe[f.paar[0] + 12] >= 0)), abwehr: !!f.abwehr })).filter((f) => f.paar.every((k) => r().stufe[k] >= 0));
      const top = Math.max(...l.map((f) => f.wert));
      return l.map((f) => ({ ...f, beste: f.wert === top }));
    },
    lagerFuellen: () => void (r().vorrat = {}),
    werkstatt: () => ({ stufe: werk(), max: Math.min(12, api.hoechstes?.() ?? 12), plaetze: plaetzeLager(), kosten: werk() < 12 ? api.werkstattKosten(werk() + 1) : 0 }),
    werkstattKaufen() {
      const s = werk();
      if (s >= Math.min(12, api.hoechstes?.() ?? 12) || api.belegt?.("werkstatt") || !api.bezahlen(api.werkstattKosten(s + 1))) return false;
      api.starten ? api.starten("werkstatt", 0, s) : (r().werkstatt = s + 1);
      return true;
    },
    flaeche: () => 0, // seit V139 trifft nur noch Raketen-Schaden mehrere Gegner
    schadenFaktor: mark,
    schutzFaktor: () => (an("stoer") ? 0 : (an("frost") ? 1 - staerke.frost : 1) * (an("nebel") ? 1 - staerke.nebel : 1)),
  };
}
