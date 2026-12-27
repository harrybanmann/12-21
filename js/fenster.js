// Ist das Spiel zweimal offen, gehört der Spielstand dem zuletzt geöffneten Fenster.
const SCHLUESSEL = "the-game-fenster";
export function fensterWache(ablage, nr = Date.now().toString(36) + Math.random().toString(36).slice(2)) {
  return {
    nehmen() {
      try {
        ablage.removeItem(SCHLUESSEL); // ist der Speicher voll, bleibt er leer statt beim alten Fenster
        ablage.setItem(SCHLUESSEL, nr);
      } catch {}
    },
    meins() {
      try {
        const wer = ablage.getItem(SCHLUESSEL);
        return !wer || wer === nr;
      } catch {
        return true;
      }
    },
  };
}
