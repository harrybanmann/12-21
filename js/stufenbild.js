// Bild je Stufe (Harry 28.12.2026: Werkstatt und Bunker-Räume in 12 Stufen, Plan im Brain).
// DA nennt jedes vorhandene Stufenbild ohne Ordner und Endung. Es liegt neben dem heutigen Bild:
// "werkstatt-06" = bilder/ui/werkstatt-06.webp, "raum-03-06" = bilder/bunker/raum-03-06.webp (Raum 3, Stufe 6).
// Was hier nicht steht, wird nie geladen. Neues Bild: Datei ablegen, Name hier eintragen (tests/stufenbild.test.mjs prüft beides).
export const DA = ["raum-01-06", "raum-01-12"];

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
