// Fähigkeiten (TASK-202, Harry 23.12.2026): 12 Raketen aus dem Rucksack und 12 passive Verbesserungen, je 6 angelegt.
// Nummer 0 bis 11 = Rakete, 12 bis 23 = Verbesserung der Rakete (Nummer − 12).
// Gespeichert ist je Fähigkeit eine Stufe: −1 = Bauplan fehlt, sonst 0 bis 143 (Qualität = Stufe ÷ 12, Level = Rest + 1).
// Auf Level 12 geht es erst weiter, wenn der Bauplan der nächsten Qualität gefunden ist. Er hebt gratis auf deren Level 1.
export const ANZAHL = 24;
export const LETZTE = 143;
const ganz = (x, min) => Math.max(min, Math.floor(Number(x)) || 0);

// Aus dem Spielstand: null = noch nicht umgestellt (vor V139)
export function raketenPruefen(r) {
  if (!r || !Array.isArray(r.stufe)) return null;
  const stufe = Array.from({ length: ANZAHL }, (_, i) => (Number(r.stufe[i]) >= 0 ? Math.min(LETZTE, ganz(r.stufe[i], 0)) : -1));
  stufe[0] = Math.max(0, stufe[0]);
  return { stufe, an: [...new Set(Array.isArray(r.an) ? r.an : [])].filter((i) => stufe[i] >= 0), plaetze: ganz(r.plaetze, 0), frei: ganz("frei" in r ? r.frei : r.plaetze, 1), bonus: Math.max(1, Number(r.bonus) || 1) };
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
    return { stufe, an: an.concat(an.map((i) => i + 12).filter((i) => stufe[i] >= 0)), plaetze: frei, frei, bonus: 1 };
  }
  const r = () => f().raketen || (f().raketen = umrechnen(f()));
  const aktive = () => r().an.filter((i) => i < 12).slice(0, plaetze());
  const passive = () => r().an.filter((i) => i >= 12).slice(0, plaetze());
  const passivAn = (i) => (passive().includes(i + 12) ? passivWert(r().stufe[i + 12]) : 0);
  const voll = (i) => r().stufe[i] % 12 === 11;
  const nebenwert = (a, s) => a.von + ((a.bis - a.von) * s) / LETZTE;
  const salve = (i) => d().aktiv[i].wert * d().wachstum ** r().stufe[i] * (1 + passivAn(i));
  const levelKosten = (i) => d().kosten[Math.floor(r().stufe[i] / 12)];

  // Freie Plätze füllen: erst die stärksten Raketen, dann die Verbesserungen angelegter Raketen
  function fuellen() {
    const x = r(), n = plaetze();
    for (const i of beste(x.stufe, 12)) if (aktive().length < n && !x.an.includes(i)) x.an.push(i);
    for (const i of aktive()) if (passive().length < n && x.stufe[i + 12] >= 0 && !x.an.includes(i + 12)) x.an.push(i + 12);
    x.plaetze = n;
  }

  // Laufender Kampf-Zustand (nicht gespeichert).
  let uhren = {}, bis = {}, staerke = {}, brennt = [], zeit = 0;
  const gewollt = new Set(); // von Hand ausgelöst
  const takt = (i) => (api.takt ? api.takt(d().aktiv[i].wert ? "schaden" : "") : 1);
  const an = (art) => zeit < (bis[art] || 0);
  const mark = () => (an("mark") ? 1 + staerke.mark : 1);

  function starten(i, kampf, ziele) {
    const a = d().aktiv[i], s = r().stufe[i], z = ziele[0], dauer = api.dauer ? api.dauer() : 1;
    if (a.wert) {
      const m = api.grundSchaden() * salve(i) * mark() * (a.gross && (z.boss || z.zwischen || z.typ === "elite") ? 1 + a.gross : 1);
      if (a.brennt) {
        brennt.push({ g: z, rest: a.brennt, jeSekunde: m / a.brennt });
        kampf.treffen(0, a.id, z);
      } else kampf.treffen(m, a.id, z);
      if (a.flaeche) for (const g of ziele.slice(1, 1 + (a.hoechstens || Infinity))) kampf.treffen(m * a.flaeche, a.id, g, "mitSchlag");
    }
    if (a.art === "heil") return kampf.heilen(nebenwert(a, s) * (1 + passivAn(i)), "heilung", a.id);
    if (!a.art) return;
    staerke[a.art] = nebenwert(a, s);
    bis[a.art] = zeit + (a.art === "stoer" ? staerke.stoer * (z.boss ? 0.5 : 1) : a.dauer * dauer);
    if (a.art === "mark") kampf.zeigen("staerke", a.id);
  }

  return {
    plaetze,
    plaetzeAngriff: () => d().plaetzeAngriff,
    voll,
    levelKosten,
    aktive,
    raketen: r,
    // Baupläne, die jetzt gefunden werden können: neue Raketen, Verbesserungen gefundener Raketen, nächste Qualität ab Level 12
    suche(za) {
      const s = r().stufe;
      return s.flatMap((x, i) => {
        if (x >= 0) return voll(i) && x < LETZTE ? [i] : [];
        return i < 12 ? (za >= (d().aktiv[i].abZeitalter || 1) ? [i] : []) : s[i - 12] >= 0 ? [i] : [];
      });
    },
    bauplan(i) {
      const neu = r().stufe[i] < 0;
      r().stufe[i] += 1;
      if (neu) fuellen();
    },
    // Neuer Platz durch den Tech-Baum: gleich füllen
    schrittPlaetze: () => void (r().plaetze !== plaetze() && fuellen()),
    werte(i) {
      const s = r().stufe[i], a = d().aktiv[i % 12], q = Math.max(0, Math.floor(s / 12)), prozent = (x) => Math.round(x * 100) + " %";
      const neben = { frost: () => prozent(nebenwert(a, s)) + " langsamer", nebel: () => prozent(nebenwert(a, s)) + " schwächer", stoer: () => nebenwert(a, s).toFixed(1).replace(".", ",") + " Sek.", heil: () => prozent(nebenwert(a, s) * (1 + passivAn(i))) + " Leben", mark: () => prozent(nebenwert(a, s)) + " mehr Schaden" };
      return {
        nr: i,
        id: a.id,
        bild: a.bild,
        passiv: i >= 12,
        name: i < 12 ? a.name : d().passiv[i - 12],
        text: i < 12 ? a.text : a.name + (a.wert ? " macht mehr Schaden." : " repariert mehr.") + " Wirkt nur, wenn sie angelegt ist.",
        wirkung: s < 0 ? "" : i >= 12 ? "+" + prozent(passivWert(s)) : [a.wert && "Schaden ×" + salve(i).toFixed(1).replace(".", ","), a.art && neben[a.art]()].filter(Boolean).join(", "),
        abklingen: i < 12 ? a.abklingen : 0,
        abZeitalter: a.abZeitalter || 1,
        gefunden: s >= 0,
        rang: q,
        seltenheit: api.seltenheiten()[q],
        level: s < 0 ? 0 : (s % 12) + 1,
        wartet: s >= 0 && s < LETZTE && voll(i),
        angelegt: (i < 12 ? aktive() : passive()).includes(i),
      };
    },
    // Gibt die Zahl der gekauften Level zurück
    levelKaufen(i, n = 1) {
      let k = 0;
      while (k < n && r().stufe[i] >= 0 && !voll(i) && api.bezahlen(levelKosten(i))) {
        r().stufe[i] += 1;
        k++;
      }
      return k;
    },
    // Rakete und Verbesserung gehören zusammen: beide werden gemeinsam an- und abgelegt.
    ausruesten(i) {
      if (r().stufe[i] < 0) return false;
      const n = i % 12, rest = r().an.filter((x) => x % 12 !== n);
      const raketen = rest.filter((x) => x < 12);
      const weg = raketen.length >= plaetze() ? raketen[0] : -1;
      r().an = rest.filter((x) => x % 12 !== weg).concat([n, n + 12].filter((x) => r().stufe[x] >= 0));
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
      uhren = {};
      bis = {};
      brennt = [];
      zeit = 0;
    },
    // Lässt die Zeit laufen und startet fällige Raketen. Eine geladene Rakete wartet, bis ein Gegner in Reichweite ist.
    schritt(sekunden, kampf) {
      zeit += sekunden;
      for (const b of brennt) {
        kampf.treffen(b.jeSekunde * Math.min(b.rest, sekunden), "brand", b.g, "");
        b.rest -= sekunden;
      }
      brennt = brennt.filter((b) => b.rest > 1e-9 && b.g.leben > 0);
      for (const i of aktive()) {
        uhren[i] = (uhren[i] || 0) + sekunden * takt(i);
        if (uhren[i] < d().aktiv[i].abklingen) continue;
        const ziele = kampf.ziele();
        if (!ziele.length) continue;
        if (api.auto && !api.auto() && !gewollt.delete(i)) continue; // Auto aus: wartet auf den Tipp
        uhren[i] = 0;
        starten(i, kampf, ziele);
      }
    },
    // Kampf-Anzeige: Rest der Abklingzeit in Sekunden und als Anteil.
    rest(i) {
      const a = d().aktiv[i], offen = Math.max(0, a.abklingen - (uhren[i] || 0));
      return { sekunden: offen / takt(i), anteil: offen / a.abklingen };
    },
    ausloesen: (i) => void gewollt.add(i),
    flaeche: () => 0, // seit V139 trifft nur noch Raketen-Schaden mehrere Gegner
    schadenFaktor: mark,
    schutzFaktor: () => (an("stoer") ? 0 : (an("frost") ? 1 - staerke.frost : 1) * (an("nebel") ? 1 - staerke.nebel : 1)),
  };
}
