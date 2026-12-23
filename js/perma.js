// Perma-Baum (Harry 16.11.2026): Punkte gibt es nur durch eine Zeitreise. Jeder Knoten hat Stufen; der nächste Knoten eines Astes
// öffnet sich, sobald der davor mindestens Stufe 1 hat. Gespeichert in gemeinsam.perma.
// „aus“ (TASK-196) = Knoten wirkt nur auf Entferntes: unsichtbar, wird übersprungen, Punkte kommen zurück.

export const reiseExp = (za, stufe) => Math.round((10 * za ** 1.5 * stufe) / 100);

export function permaSystem(api) {
  const d = () => api.daten();
  const p = () => api.permaStand(); // { punkte, stufen: {}, neustarts, exp }

  const stufe = (id) => p().stufen[id] || 0;
  const ast = (id) => d().aeste.find((a) => a.id === id);
  const kosten = (k) => d().kosten.grund + d().kosten.jeStufe * stufe(k.id);

  // Knoten i eines Astes ist offen, wenn der Knoten davor mindestens Stufe 1 hat.
  function offen(astId, i) {
    const vorher = ast(astId).knoten.slice(0, i).filter((k) => !k.aus).pop();
    return !vorher || stufe(vorher.id) >= 1;
  }

  function wert(wirkung) {
    let summe = 0;
    for (const a of d().aeste) for (const k of a.knoten) if (k.wirkung === wirkung && !k.aus) summe += stufe(k.id) * k.wert;
    return summe;
  }

  // Zeitreise-Level (Blatt Balancing, Abschnitt 2): EXP je Reise 10 · ZA^1,5 · Level/100, nötig sind 50 · L^1,6, höchstens Level 100.
  const levelBei = (exp) => {
    let l = 0;
    while (l < 100 && exp >= Math.round(50 * (l + 1) ** 1.6)) l++;
    return l;
  };
  const reiseLevel = () => levelBei(p().exp || 0);

  // Punkte für eine Zeitreise: je erreichtem Zeitalter (ab dem zweiten) und je paar Stufen.
  function punkteFuer(zeitalterNummer, kampfStufe) {
    const b = d().belohnung;
    return Math.max(0, (zeitalterNummer - 1) * b.jeZeitalter + Math.floor(kampfStufe / b.stufenJePunkt));
  }

  return {
    aeste: () => d().aeste,
    stufe,
    kosten,
    offen,
    wert,
    punkte: () => p().punkte,
    neustarts: () => p().neustarts || 0,
    punkteFuer,
    reiseLevel,
    levelNach: (za, stufe) => levelBei((p().exp || 0) + reiseExp(za, stufe)),
    ertrag: () => 1 + 0.12 * reiseLevel(), // Geld und Ressourcen, +12 % je Zeitreise-Level (Q32)
    gutschreiben(n, za, stufe) {
      p().punkte += n;
      p().exp = (p().exp || 0) + reiseExp(za, stufe);
      p().neustarts = (p().neustarts || 0) + 1;
    },
    // Punkte aus ausgeblendeten Knoten zurückgeben (Stufe n hat grund + jeStufe·(n−1) gekostet).
    erstatten() {
      let zurueck = 0;
      for (const a of d().aeste)
        for (const k of a.knoten) {
          if (!k.aus) continue;
          const n = Math.min(k.max, stufe(k.id));
          zurueck += n * d().kosten.grund + (d().kosten.jeStufe * n * (n - 1)) / 2;
          delete p().stufen[k.id];
        }
      p().punkte += zurueck;
      return zurueck;
    },
    // Gibt einen Fehlertext zurück oder null bei Erfolg.
    kaufen(astId, i) {
      const k = ast(astId).knoten[i];
      if (k.aus) return "Diesen Knoten gibt es nicht mehr.";
      if (!offen(astId, i)) return "Erst den Knoten davor einmal kaufen.";
      if (stufe(k.id) >= k.max) return "Schon auf Höchststufe.";
      if (p().punkte < kosten(k)) return "Zu wenig Perma-Punkte. Die gibt es nur durch eine Zeitreise.";
      p().punkte -= kosten(k);
      p().stufen[k.id] = stufe(k.id) + 1;
      return null;
    },
  };
}
