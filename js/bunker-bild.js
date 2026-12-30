// Bunker als Querschnitt (Grafik-Chat, TASK-214). Nur Aussehen: Kaufen und Zahlen bleiben in bunker.js.
// Antippen öffnet seit Nachtliste 22 die Raum-Ansicht (bunker.js), darum fängt diese Datei keine Klicks mehr ab.
import { stufenBild, bildHolen } from "./stufenbild.js?v=204";
const BILD = Array.from({ length: 12 }, (_, i) => "bilder/bunker/raum-" + String(i + 1).padStart(2, "0") + ".webp");
const stufe = (k) => +(k.querySelector("span")?.textContent.match(/\d+/) || [0])[0];

function malen() {
  const karte = document.querySelector(".bunker-raster")?.closest(".karte");
  if (!karte) return;
  karte.querySelectorAll(".bunker-raster .bunker-modul").forEach((k) => {
    const s = stufe(k), i = +k.dataset.i, hell = String(Math.min(1.25, 0.85 + s * 0.035));
    k.classList.toggle("bild", !!BILD[i] && s > 0);
    // Bild je Stufe: das erste direkt, ein neues erst nach dem Laden (bis dahin bleibt das alte)
    const b = BILD[i] && s > 0 ? stufenBild(BILD[i], s) : "";
    if (b && b !== k.dataset.bild) {
      const zeigen = (p) => p === k.dataset.bild && k.style.setProperty("--raum", `url("../${p}")`);
      const direkt = !k.dataset.bild;
      k.dataset.bild = b;
      direkt ? zeigen(b) : bildHolen(b, zeigen);
    }
    k.style.setProperty("--hell", hell);
  });
  const q = karte.querySelector('.bunker-modul[data-i="0"]');
  karte.querySelector(".bunker-raster").classList.toggle("schild", !!q && stufe(q) > 0);
}

// Die Seite zeichnet bunker.js neu; so lange sie zu sehen ist, ziehen wir nach
setInterval(() => document.querySelector(".bunker-raster")?.offsetParent && malen(), 400);
