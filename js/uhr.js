// Uhr-Schutz: Offline-Zeit, die es durch eine vorgestellte Uhr schon gab, geht nach dem Zurückstellen von späterer Offline-Zeit ab.
// Gespeichert in gemeinsam.uhr: gesehen = letzte Uhrzeit (ms), schuld = zu viel bezahlte Sekunden, pausen = [Ende (ms), Länge, bezahlt] (Sekunden).
// Abgezogen wird nur, was wirklich zu viel bezahlt wurde. Eine kurz falsche Uhr kostet darum höchstens die Höchstzeit einer Pause.
const PAUSEN = 60;
const zahl = (x) => Math.min(1e15, Math.max(0, Number(x) || 0));

export const uhrPruefen = (roh) => ({
  gesehen: zahl(roh?.gesehen),
  schuld: Math.min(1e7, zahl(roh?.schuld)),
  pausen: (Array.isArray(roh?.pausen) ? roh.pausen : []).filter(Array.isArray).slice(-PAUSEN).map((p) => [zahl(p[0]), zahl(p[1]), Math.min(zahl(p[1]), zahl(p[2]))]),
});

// Jeder Takt: vorher und jetzt in ms, bezahlt = Offline-Sekunden, die es ohne Schutz gäbe (0 = keine Pause). Gibt die erlaubten Sekunden zurück.
export function uhrSchritt(u, vorher, jetzt, bezahlt = 0) {
  const tief = Math.min(vorher, jetzt); // auch „vorher“: gespeichert wird manchmal nach dem Zurückstellen ohne Takt
  let zurueck = (u.gesehen - tief) / 1000;
  if (zurueck > 0) {
    // Die längsten Pausen seitdem erklären den Sprung zuerst, echte Nächte dazwischen bleiben bezahlt
    for (const p of u.pausen.filter((x) => x[0] > tief).sort((a, b) => b[1] - a[1])) {
      const falsch = Math.min(zurueck, p[1]), zuViel = Math.max(0, p[2] - (p[1] - falsch));
      zurueck -= falsch;
      u.schuld += zuViel;
      p[0] = tief;
      p[1] -= falsch;
      p[2] -= zuViel;
    }
    u.pausen = u.pausen.filter((p) => p[2] > 0);
  }
  u.gesehen = jetzt;
  if (!(bezahlt > 0)) return 0;
  const ab = Math.min(u.schuld, bezahlt);
  u.schuld -= ab;
  u.pausen.push([jetzt, (jetzt - vorher) / 1000, bezahlt]);
  if (u.pausen.length > PAUSEN) {
    // shortcut: nur 60 Pausen, die zwei kürzesten Nachbarn werden eine; reicht, solange niemand über 60 große Sprünge nacheinander macht
    let i = 0;
    for (let n = 1; n < u.pausen.length - 1; n++) if (u.pausen[n][1] + u.pausen[n + 1][1] < u.pausen[i][1] + u.pausen[i + 1][1]) i = n;
    const [a, b] = u.pausen.splice(i, 2);
    u.pausen.splice(i, 0, [b[0], a[1] + b[1], a[2] + b[2]]);
  }
  return bezahlt - ab;
}
