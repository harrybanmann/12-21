// Geld je Zeitalter (Harry 4.12.2026): Upgrades kosten ×1,25 je Stufe ohne Rückfall, also ×9,31 je Zeitalter (10 Stufen).
// Alles andere, was in Zeitalter-Währung rechnet (Beute, Gehalt, Firma, Mining-Preise, ₿-Kurs), wächst genauso mit.
export const GELD_JE_ZEITALTER = Math.pow(1.25, 10);
export const geldFaktor = (nr) => Math.pow(GELD_JE_ZEITALTER, Math.max(1, nr) - 1);

const mal = (o, felder, f) => ({ ...o, ...Object.fromEntries(felder.map((k) => [k, o[k] * f])) });
const runden = (x) => (x >= 100 ? Math.round(x) : x);

// Rechnet die geladenen Daten einmal um. Haushalt und Farm liefern danach die Preise des jeweiligen Zeitalters.
export function geldDaten(daten) {
  const jeNr = (bauen) => {
    const fertig = {};
    return (nr) => (fertig[nr] = fertig[nr] || bauen(geldFaktor(nr)));
  };
  for (const z of daten.zeitalter) {
    const f = geldFaktor(z.nummer), g = daten.gegner[z.id];
    z.waehrung.btcProStueck /= f;
    for (const x of [...Object.values(g.typen), g.boss]) x.beute = runden(x.beute * f);
  }
  const h = daten.haushalt, fa = daten.farm;
  daten.haushaltIn = jeNr((f) => ({
    ...h,
    zinsStufen: h.zinsStufen.map((s) => mal(s, ["ab"], f)),
    firma: mal(h.firma, ["gruenden", "ausbauGrund", "einkommenJeStufeProMinute"], f),
    jobs: Object.fromEntries(Object.entries(h.jobs).map(([id, j]) => [id, mal(j, ["gehaltProMinute", "rechnungProStunde"], f)])),
    aussehen: h.aussehen.map((a) => mal(a, ["preis"], f)),
  }));
  daten.farmIn = jeNr((f) => ({
    ...fa,
    farm: {
      ...fa.farm,
      rechner: fa.farm.rechner.map((r) => mal(r, ["preis"], f)),
      teilKosten: mal(fa.farm.teilKosten, ["grund"], f),
      energie: fa.farm.energie.map((e) => mal(e, ["kauf", "preisJeWattStunde"], f)),
    },
  }));
  return daten;
}

// Alte Spielstände (bis V126): vorhandenes Geld behält seinen Wert. Läuft je Seite genau einmal (Marke geldV).
export function geldUmstellen(seite, zeitalter) {
  if (!seite || seite.geldV) return seite;
  const nr = (zeitalter.find((z) => z.id === seite.zeitalter) || zeitalter[0]).nummer, f = geldFaktor(nr);
  for (const z of zeitalter) if (seite.waehrungen[z.waehrung.id]) seite.waehrungen[z.waehrung.id] *= geldFaktor(z.nummer);
  if (seite.kampf && seite.kampf.rate) seite.kampf.rate *= f;
  if (seite.haushalt && seite.haushalt.schulden) seite.haushalt.schulden *= f;
  for (const p of (seite.trading && seite.trading.positionen) || []) p.einsatz *= f;
  seite.geldV = 2;
  return seite;
}

// V135 (TASK-016): Block und Ausweichen gibt es nicht mehr. Alles dafür ausgegebene Geld kommt einmal zurück.
export function abwehrErstatten(seite, waehrungId) {
  for (const id of ["block", "ausweichen"]) {
    const n = seite.upgrades[id] || 0;
    if (n) seite.waehrungen[waehrungId] = (seite.waehrungen[waehrungId] || 0) + (200 * (Math.pow(1.25, n) - 1)) / 0.25;
    delete seite.upgrades[id];
  }
}

// Stufen über der Wirkungs-Grenze (Balancing 24.12.2026): das Geld dafür kommt einmal zurück, die Stufe fällt auf die Grenze.
export function ueberErstatten(seite, waehrungId, liste) {
  for (const u of liste) {
    const n = seite.upgrades[u.id] || 0;
    if (!u.grenze || n <= u.grenze) continue;
    let summe = 0;
    for (let s = u.grenze; s < n; s++) summe += Math.ceil(u.grundKosten * Math.pow(u.kostenFaktor, s));
    seite.waehrungen[waehrungId] = (seite.waehrungen[waehrungId] || 0) + summe;
    seite.upgrades[u.id] = u.grenze;
  }
}

// Zeitalter-Auswahl (Q48): in ein Zeitalter dieses Durchlaufs wechseln. Der Kampf-Stand jedes Zeitalters bleibt in zaKampf,
// Geld behält seinen Betrag. Ein schon besiegtes Zeitalter ohne Stand beginnt auf Level 99, der Boss wartet.
export function zeitalterWechseln(seite, alt, neu, besiegt) {
  const merker = (seite.zaKampf = seite.zaKampf || {});
  merker[alt.nummer] = seite.kampf;
  if (alt.waehrung.id !== neu.waehrung.id) umtauschen(seite, alt.waehrung.id, neu.waehrung.id, 1);
  seite.zeitalter = neu.id;
  seite.kampf = merker[neu.nummer] || { index: 0, rate: 0, raten: {}, stufe: besiegt ? 99 : 1, welle: 1, bossWartet: besiegt };
  delete merker[neu.nummer];
}

// Aufstieg: Vorrat, Schulden und der Einsatz in Aktien wechseln zum selben Kurs in die neue Währung. Gibt den getauschten Vorrat zurück.
export function umtauschen(seite, altId, neuId, kurs) {
  const getauscht = (seite.waehrungen[altId] || 0) * kurs;
  seite.waehrungen[altId] = 0;
  seite.waehrungen[neuId] = (seite.waehrungen[neuId] || 0) + getauscht;
  if (seite.haushalt) seite.haushalt.schulden = (seite.haushalt.schulden || 0) * kurs;
  for (const p of (seite.trading && seite.trading.positionen) || []) p.einsatz *= kurs;
  return getauscht;
}

// Zeitreise (Q40): nur Zeitalter und Level beginnen von vorn. Vorrat, Schulden und Aktien behalten ihren Betrag.
export function zurueckAufAnfang(seite, altId, start) {
  if (altId !== start.waehrung.id) umtauschen(seite, altId, start.waehrung.id, 1);
  seite.zeitalter = start.id;
  delete seite.zaKampf;
  seite.kampf = { index: 0, rate: 0, raten: {}, stufe: 1, welle: 1 };
}
