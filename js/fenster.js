// Ist das Spiel zweimal offen, gehört der Spielstand dem zuletzt geöffneten Fenster.
const SCHLUESSEL = "the-game-fenster";
export function fensterWache(ablage, nr = Date.now().toString(36) + Math.random().toString(36).slice(2)) {
  let hatte = false; // stand die eigene Nummer schon einmal drin?
  const schreiben = () => {
    try {
      ablage.setItem(SCHLUESSEL, nr);
      return (hatte = true);
    } catch {
      return false;
    }
  };
  return {
    nehmen() {
      if (schreiben()) return;
      try {
        ablage.removeItem(SCHLUESSEL); // Speicher voll: Platz machen, das alte Fenster merkt es am leeren Platz
      } catch {}
      schreiben();
    },
    meins() {
      try {
        const wer = ablage.getItem(SCHLUESSEL);
        // Leer, obwohl die eigene Nummer da war: Daten gelöscht (dann geht das Schreiben wieder) oder ein neueres Fenster bei vollem Speicher
        return wer ? wer === nr : !hatte || schreiben();
      } catch {
        return true;
      }
    },
  };
}
