// Bilder, die ohne Netz nicht kamen, noch einmal holen. Läuft als erstes Skript im Spiel und in der Bühne.
(() => {
  const kaputt = new Map(); // Bild → Versuche
  const merken = (i) => kaputt.set(i, (kaputt.get(i) || 0) + 1);
  window.Image = new Proxy(window.Image, {
    construct(Z, a) {
      const i = new Z(...a);
      i.addEventListener("error", () => merken(i));
      i.addEventListener("load", () => kaputt.delete(i));
      return i;
    },
  });
  // <img> in der Seite: error steigt nicht auf, kommt aber beim Einfangen vorbei
  const lauschen = (wurzel) => {
    wurzel.addEventListener("error", (e) => e.target.tagName === "IMG" && !kaputt.has(e.target) && merken(e.target), true);
    wurzel.addEventListener("load", (e) => kaputt.delete(e.target), true);
  };
  lauschen(document);
  // Aus einem Shadow DOM (Mech, Tech, Geld) kommen error und load nie bis zum Dokument
  const schatten = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (o) {
    const wurzel = schatten.call(this, o);
    lauschen(wurzel);
    return wurzel;
  };
  const holen = () => {
    if (navigator.onLine === false) return;
    for (const [i, n] of kaputt) {
      if (n > 30) { // die Datei gibt es wohl nicht: loslassen, sonst bleibt das Bild im Speicher
        kaputt.delete(i);
        continue;
      }
      kaputt.set(i, n + 1);
      i.src = i.src;
    }
  };
  window.addEventListener("online", () => {
    for (const i of kaputt.keys()) kaputt.set(i, 1);
    holen();
  });
  setInterval(holen, 10000); // schlechtes Netz meldet kein „online“
})();
