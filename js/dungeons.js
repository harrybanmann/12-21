// Dungeons (Harry 16.11.2026): Jedes Zeitalter hat einen eigenen Dungeon.
// Ein Schlüssel = ein Durchlauf. Schlüssel fallen im normalen Kampf, es gibt kein tägliches Warten mehr.
// Ein Schlüssel geht nie verloren: Wer die neue Stufe nicht schafft, bekommt die Belohnung der letzten geschafften.
// Belohnung: Mech-Teile. Sets gibt es nicht mehr (Harry 23.12.2026, FRAGE-140).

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

  // Belohnung: Mech-Teile (FRAGE-140). Meilensteine geben mehr, Tech und Perma-Baum die Chance auf eines dazu.
  function belohnen(zId, st) {
    const x = api.teilGlueck();
    const plus = Math.floor(x) + (Math.random() < x % 1 ? 1 : 0);
    return { teile: 1 + (st % d().meilensteinAlle === 0 ? d().meilensteinTeile : 0) + plus };
  }

  return {
    stufe,
    schluessel: () => s().schluessel,
    schluesselPlatz: () => Math.max(0, d().schluesselMax + (api.schluesselPlus ? api.schluesselPlus() : 0) - s().schluessel),
    schluesselGeben(n) {
      s().schluessel = Math.min(d().schluesselMax + (api.schluesselPlus ? api.schluesselPlus() : 0), s().schluessel + n);
    },
    // Ergebnis: { text, teile } – teile = Zahl der gewonnenen Mech-Teile.
    kaempfen(zId) {
      if (s().schluessel <= 0) return { text: "Kein Schlüssel. Gegner lassen manchmal welche fallen." };
      const st = stufe(zId);
      if (schaffbar(zId, st)) {
        s().schluessel -= 1;
        s().stufe[zId] = st + 1;
        return { sieg: true, stufe: st, ...belohnen(zId, st) };
      }
      if (st > 1) {
        s().schluessel -= 1;
        return { sieg: false, stufe: st - 1, ...belohnen(zId, st - 1) };
      }
      return { text: "Stufe 1 war zu stark. Der Schlüssel bleibt dir. Rüste erst auf." };
    },
    autoClear(zId) {
      const st = stufe(zId) - 1;
      if (st < 1 || s().schluessel <= 0) return null;
      s().schluessel -= 1;
      return { sieg: true, auto: true, stufe: st, ...belohnen(zId, st) };
    },
  };
}
