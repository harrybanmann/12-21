// Bunker als Querschnitt (Grafik-Chat, TASK-214). Nur Aussehen: Kaufen und Zahlen bleiben in bunker.js.
// Antippen öffnet seit Nachtliste 22 die Raum-Ansicht (bunker.js), darum fängt diese Datei keine Klicks mehr ab.
const BILD = Array.from({ length: 12 }, (_, i) => "bilder/bunker/raum-" + String(i + 1).padStart(2, "0") + ".webp");
const stufe = (k) => +(k.querySelector("span")?.textContent.match(/\d+/) || [0])[0];

function malen() {
  const karte = document.querySelector(".bunker-raster")?.closest(".karte");
  if (!karte) return;
  karte.querySelectorAll(".bunker-raster .bunker-modul").forEach((k) => {
    const s = stufe(k), i = +k.dataset.i, hell = String(Math.min(1.25, 0.85 + s * 0.035));
    k.classList.toggle("bild", !!BILD[i] && s > 0);
    if (BILD[i] && s > 0) k.style.setProperty("--raum", `url("../${BILD[i]}")`);
    k.style.setProperty("--hell", hell);
  });
  const q = karte.querySelector('.bunker-modul[data-i="0"]');
  karte.querySelector(".bunker-raster").classList.toggle("schild", !!q && stufe(q) > 0);
}

// Die Seite zeichnet bunker.js neu; so lange sie zu sehen ist, ziehen wir nach
setInterval(() => document.querySelector(".bunker-raster")?.offsetParent && malen(), 400);
