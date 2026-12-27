// Dungeons (Harry 16.11.2026): Jedes Zeitalter hat einen eigenen Dungeon.
// Ein Schlüssel = ein Sieg. Jeden Tag gibt es 3 gratis (FRAGE-175), sie verfallen um 0:00 Uhr und werden zuerst verbraucht.
// Gefundene Schlüssel bleiben. Eine Niederlage kostet keinen Schlüssel und bringt nichts, geschaffte Stufen gehen per Auto.
// Belohnung: Zufalls-Baupläne (js/bauplaene.js). Sets gibt es nicht mehr (Harry 23.12.2026, FRAGE-140).

export function dungeonSystem(api) {
  const d = () => api.daten();
  const s = () => api.seite().dungeons;

  const faktor = (stufe) => Math.pow(d().stufenFaktor, stufe - 1);
  const stufe = (zId) => s().stufe[zId] || 1;

  function schaffbar(zId, st) {
    const basis = api.gegnerBasis(zId);
    const leben = basis.leben * d().gegner.lebenFaktor * faktor(st);
    const schaden = basis.schaden * d().gegner.schadenFaktor * faktor(st);
    const spieler = api.spieler();
    const runden = Math.ceil(leben / spieler.schaden);
    return (runden - 1) * schaden < spieler.leben;
  }

  // Belohnung: 3 Baupläne (Harry 27.12.2026, Zahl in „teile“). Meilensteine geben mehr, Tech und Perma-Baum die Chance auf einen dazu.
  // Boni auf Baupläne nehmen die Menge mal (Harry 28.12.2026), der Rest hinter dem Komma ist die Chance auf einen mehr.
  const menge = (st) => (3 + (st % d().meilensteinAlle === 0 ? d().meilensteinTeile : 0)) * (api.bauplanMal?.() ?? 1) + api.teilGlueck();
  const sicher = (x) => Math.floor(x + 1e-9); // 3 × 1,1 × … darf nicht knapp unter der ganzen Zahl landen
  const lohn = (st) => sicher(menge(st)); // so viele gibt es sicher
  function belohnen(zId, st) {
    const x = menge(st), n = sicher(x);
    return { teile: n + (Math.random() < x - n ? 1 : 0) };
  }

  const gratis = () => api.gratis();
  const schluessel = () => gratis().frei + s().schluessel;
  const verbrauchen = () => (gratis().frei > 0 ? (gratis().frei -= 1) : (s().schluessel -= 1));

  // Ein Gegner nach alter Rechnung; der Kampf teilt ihn auf 3 Kammern auf. Die Faktoren stellt Balancing nach.
  function kampfWerte(zId) {
    const basis = api.gegnerBasis(zId), f = faktor(stufe(zId)), k = d().kampf || {};
    const i = d().sets?.findIndex((x) => x.zeitalter === zId), mal = (x) => (Array.isArray(x) ? x[i] : x) || 1; // Zahl oder Liste je Zeitalter
    return {
      leben: basis.leben * d().gegner.lebenFaktor * f * mal(k.lebenMal),
      schaden: basis.schaden * d().gegner.schadenFaktor * f * mal(k.schadenMal),
    };
  }
  function sieg(zId) {
    if (schluessel() <= 0) return null;
    const st = stufe(zId);
    verbrauchen();
    s().stufe[zId] = st + 1;
    return { sieg: true, stufe: st, ...belohnen(zId, st) };
  }

  return {
    stufe,
    lohn,
    kampfWerte,
    sieg,
    schluessel,
    schluesselPlatz: () => Math.max(0, d().schluesselMax + (api.schluesselPlus ? api.schluesselPlus() : 0) - s().schluessel),
    schluesselGeben(n) {
      s().schluessel = Math.min(d().schluesselMax + (api.schluesselPlus ? api.schluesselPlus() : 0), s().schluessel + n);
    },
    // Ergebnis: { text, teile } – teile = Zahl der gewonnenen Baupläne.
    kaempfen(zId) {
      if (schluessel() <= 0) return { text: "Kein Schlüssel. Um 0:00 Uhr gibt es 3 neue." };
      const st = stufe(zId);
      if (schaffbar(zId, st)) {
        return sieg(zId);
      }
      return { text: "Stufe " + st + " war zu stark. Der Schlüssel bleibt dir. " + (st > 1 ? "Stufe " + (st - 1) + " geht mit Auto." : "Rüste erst auf.") };
    },
    autoClear(zId) {
      const st = stufe(zId) - 1;
      if (st < 1 || schluessel() <= 0) return null;
      verbrauchen();
      return { sieg: true, auto: true, stufe: st, ...belohnen(zId, st) };
    },
  };
}
