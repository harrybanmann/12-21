// Uhr-Schutz: Offline-Zeit gibt es nur für Zeit nach der spätesten gesehenen Uhrzeit. Zurück- und wieder Vorstellen bringt so nichts.
// Die Website nennt bei jeder Antwort die echte Zeit. Damit gilt nach einer falschen Uhr sofort wieder die richtige, und zu viel Bezahltes geht von späterer Offline-Zeit ab.
// Gespeichert in gemeinsam.uhr: gesehen = späteste Uhrzeit dieses Geräts (ms), schuld = zu viel bezahlte Sekunden, echt = letzte echte Zeit (ms), seit = seitdem bezahlte Sekunden,
// versatz = Uhr des Geräts minus echte Zeit bei der letzten Antwort (ms).
const zahl = (x) => Math.min(1e15, Math.max(0, Number(x) || 0));

export const uhrPruefen = (roh) => ({ gesehen: zahl(roh?.gesehen), schuld: Math.min(1e7, zahl(roh?.schuld)), echt: zahl(roh?.echt), seit: zahl(roh?.seit), versatz: Math.min(1e13, Math.max(-1e13, Number(roh?.versatz) || 0)) });

// Jeder Takt: vorher und jetzt in ms, bezahlt = Offline-Sekunden, die es ohne Schutz gäbe (0 = keine Pause). Gibt die erlaubten Sekunden zurück.
export function uhrSchritt(u, vorher, jetzt, bezahlt = 0) {
  const neu = Math.min(bezahlt, Math.max(0, (jetzt - Math.max(vorher, u.gesehen)) / 1000));
  u.gesehen = Math.max(u.gesehen, jetzt);
  const ab = Math.min(u.schuld, neu);
  u.schuld -= ab;
  u.seit += neu; // auch das Abgezogene, sonst wäre die Schuld ohne echte Zeit bezahlt
  return neu - ab;
}

// Die echte Zeit ist da: Mehr als die wirklich vergangene Zeit (und 5 Sekunden Spielraum) darf nicht bezahlt sein
export function uhrEcht(u, jetzt, echt) {
  if (!(echt > 0)) return;
  if (u.echt && echt >= u.echt) u.schuld = Math.min(1e7, u.schuld + Math.max(0, u.seit - (echt - u.echt) / 1000 - 5));
  Object.assign(u, { gesehen: jetzt, echt, seit: 0, versatz: jetzt - echt });
}

// Uhr-Trick (Balancing-Prüfung 28.12.2026): Kalendertag und Boss-Müdigkeit richten sich nach der echten Zeit, sobald die Website sie einmal genannt hat.
// Ohne Antwort gilt die Uhr des Geräts wie bisher. Eine Uhr, die weniger als eine Minute abweicht, bleibt unberührt.
export const uhrZeit = (u, jetzt) => (u?.echt > 0 && Math.abs(u.versatz) >= 60000 ? jetzt - u.versatz : jetzt);
// Für die Boss-Müdigkeit: höchstens OHNE_NETZ weiter als die letzte echte Zeit. Wer länger ohne Netz spielt, bekommt die Tage bei der nächsten Antwort nachgezählt.
export const OHNE_NETZ = 3 * 86400000;
export const uhrSicher = (u, jetzt) => (u?.echt > 0 ? Math.min(uhrZeit(u, jetzt), u.echt + OHNE_NETZ) : jetzt);

// Fragt die eigene Website nach der Zeit. Ohne Netz bleibt alles, wie es ist, beim nächsten Mal klappt es wieder.
export async function uhrFragen(uhr, { holen = fetch, seite = location.pathname, jetzt = Date.now } = {}) {
  try {
    const u = uhr(), seit = u.seit, ab = jetzt();
    const echt = Date.parse((await holen(seite, { method: "HEAD", cache: "no-store" })).headers.get("date"));
    // Schlief das Handy dazwischen, ist die Antwort zu alt
    if (uhr() === u && u.seit === seit && Math.abs(jetzt() - ab) < 30000) uhrEcht(u, jetzt(), echt);
  } catch {}
}
