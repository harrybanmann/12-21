// Bunker als Querschnitt (Grafik-Chat, TASK-214). Nur Aussehen: Kaufen und Zahlen bleiben in bunker.js.
// Antippen wählt den Raum, „Ausbauen“ im Feld löst den alten Knopf aus.
const BILD = Array.from({ length: 12 }, (_, i) => "bilder/bunker/raum-" + String(i + 1).padStart(2, "0") + ".webp");
let wahl = null, durch = false, feld = null;

const stufe = (k) => +(k.querySelector("span")?.textContent.match(/\d+/) || [0])[0];

function malen() {
  const karte = document.querySelector(".bunker-raster")?.closest(".karte");
  if (!karte) return;
  if (!feld || !feld.isConnected) {
    feld = document.createElement("div");
    feld.className = "bunker-feld";
    feld.hidden = true;
    feld.innerHTML = '<i></i><div><b></b><span></span></div><button type="button"></button>';
    feld.querySelector("button").addEventListener("click", () => {
      const k = wahl, vor = stufe(k);
      durch = true;
      k.click();
      durch = false;
      if (stufe(k) > vor) { k.classList.remove("bau"); void k.offsetWidth; k.classList.add("bau"); }
      malen();
    });
    karte.append(feld);
  }
  karte.querySelectorAll(".bunker-modul").forEach((k) => {
    const s = stufe(k), i = +k.dataset.i, hell = String(Math.min(1.25, 0.85 + s * 0.035));
    k.classList.toggle("bild", !!BILD[i] && s > 0);
    k.classList.toggle("wahl", k === wahl);
    if (BILD[i] && s > 0) k.style.setProperty("--raum", `url("${BILD[i]}")`);
    k.style.setProperty("--hell", hell);
  });
  const q = karte.querySelector('.bunker-modul[data-i="0"]');
  karte.querySelector(".bunker-raster").classList.toggle("schild", !!q && stufe(q) > 0);
  if (!wahl || !wahl.isConnected) { feld.hidden = true; return; }
  const i = +wahl.dataset.i, preis = wahl.querySelector("em").textContent, bereit = wahl.classList.contains("bereit");
  feld.hidden = false;
  const bild = feld.querySelector("i");
  bild.hidden = !BILD[i];
  if (BILD[i]) bild.style.backgroundImage = `url("${BILD[i]}")`;
  const setze = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  setze(feld.querySelector("b"), wahl.querySelector("b").textContent);
  setze(feld.querySelector("span"), wahl.querySelector("span").textContent + " · " + wahl.querySelector("i").textContent);
  const knopf = feld.querySelector("button");
  setze(knopf, preis === "Fertig" || preis.startsWith("Ab ") ? preis : "Ausbauen " + preis);
  knopf.disabled = !bereit;
}

document.addEventListener("click", (e) => {
  const k = e.target.closest?.(".bunker-modul");
  if (!k || durch) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  wahl = wahl === k ? null : k;
  malen();
}, true);

// Die Seite zeichnet bunker.js neu; so lange sie zu sehen ist, ziehen wir nach
setInterval(() => document.querySelector(".bunker-raster")?.offsetParent && malen(), 400);
