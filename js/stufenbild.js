// Bild je Stufe (Harry 28.12.2026: Werkstatt und Bunker-Räume in 12 Stufen, Plan im Brain).
// DA nennt jedes vorhandene Stufenbild ohne Ordner und Endung. Es liegt neben dem heutigen Bild:
// "werkstatt-06" = bilder/ui/werkstatt-06.webp, "pult-06" = bilder/zentrale/pult-06.webp, "raum-03-06" = bilder/bunker/raum-03-06.webp (Raum 3, Stufe 6).
// Was hier nicht steht, wird nie geladen. Neues Bild: Datei ablegen, Name hier eintragen (tests/stufenbild.test.mjs prüft beides).
export const DA = ["raum-01-03", "raum-01-06", "raum-01-09", "raum-01-12", "raum-02-03", "raum-02-06", "raum-02-09", "raum-02-12", "raum-03-03", "raum-03-06", "raum-03-09", "raum-03-12", "raum-04-03", "raum-04-06", "raum-04-09", "raum-04-12", "raum-05-03", "raum-05-06", "raum-05-09", "raum-05-12", "raum-06-03", "raum-06-06", "raum-06-09", "raum-06-12", "raum-07-03", "raum-07-06", "raum-07-09", "raum-07-12", "raum-08-03", "raum-08-06", "raum-08-09", "raum-08-12", "raum-09-03", "raum-09-06", "raum-09-09", "raum-09-12", "raum-10-03", "raum-10-06", "raum-10-09", "raum-10-12", "raum-11-03", "raum-11-06", "raum-11-09", "raum-11-12", "raum-12-03", "raum-12-06", "raum-12-09", "raum-12-12", "werkstatt-01", "werkstatt-02", "werkstatt-03", "werkstatt-04", "werkstatt-05", "werkstatt-06", "werkstatt-07", "werkstatt-08", "werkstatt-09", "werkstatt-10", "werkstatt-11", "werkstatt-12", "pult-01", "pult-02", "pult-03", "pult-04", "pult-05", "pult-06", "pult-07", "pult-08", "pult-09", "pult-10", "pult-11", "pult-12"];

// Fehlt die Stufe, gilt die nächstkleinere vorhandene, zuletzt das heutige Bild.
export function stufenBild(heute, stufe, da = DA) {
  const name = heute.slice(heute.lastIndexOf("/") + 1, -5);
  for (let s = Math.min(12, Math.floor(stufe) || 0); s > 0; s--) {
    const n = name + "-" + String(s).padStart(2, "0");
    if (da.includes(n)) return heute.slice(0, -5 - name.length) + n + ".webp";
  }
  return heute;
}

// Erst laden, dann zeigen: bis dahin (und bei einem Fehler für immer) bleibt das alte Bild stehen.
export function bildHolen(pfad, dann) {
  const b = new Image();
  b.onload = () => dann(pfad);
  b.src = pfad;
}
