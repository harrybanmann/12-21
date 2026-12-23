// Dungeons (Harry 16.11.2026): Jedes Zeitalter hat einen eigenen Dungeon.
// Ein Schlüssel = ein Sieg. Jeden Tag gibt es 12 gratis (Q64), sie verfallen um 0:00 Uhr und werden zuerst verbraucht.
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

  // Belohnung: Baupläne (Zahl in „teile“). Meilensteine geben mehr, Tech und Perma-Baum die Chance auf eines dazu.
  function belohnen(zId, st) {
    const x = api.teilGlueck();
    const plus = Math.floor(x) + (Math.random() < x % 1 ? 1 : 0);
    return { teile: 1 + (st % d().meilensteinAlle === 0 ? d().meilensteinTeile : 0) + plus };
  }

  const gratis = () => api.gratis();
  const schluessel = () => gratis().frei + s().schluessel;
  const verbrauchen = () => (gratis().frei > 0 ? (gratis().frei -= 1) : (s().schluessel -= 1));

  return {
    stufe,
    schluessel,
    schluesselPlatz: () => Math.max(0, d().schluesselMax + (api.schluesselPlus ? api.schluesselPlus() : 0) - s().schluessel),
    schluesselGeben(n) {
      s().schluessel = Math.min(d().schluesselMax + (api.schluesselPlus ? api.schluesselPlus() : 0), s().schluessel + n);
    },
    // Ergebnis: { text, teile } – teile = Zahl der gewonnenen Baupläne.
    kaempfen(zId) {
      if (schluessel() <= 0) return { text: "Kein Schlüssel. Um 0:00 Uhr gibt es 12 neue, Gegner lassen manchmal welche fallen." };
      const st = stufe(zId);
      if (schaffbar(zId, st)) {
        verbrauchen();
        s().stufe[zId] = st + 1;
        return { sieg: true, stufe: st, ...belohnen(zId, st) };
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
