// Bunker (TASK-210 Paket C): 12 Module mit je 12 Stufen. Zahlen aus der Balancing-Notiz Abschnitt 4 (Vorschlag, außer Q57–59).
// Stufe n gibt es ab Zeitalter n, Preis 6 × Tech-Preis. Bleibt bei Zeitreisen.
import { alsPilot, pilot } from "./pilot.js?v=215";
import { oberwelt } from "./oberwelt.js?v=215";
import { roboterStarten } from "./roboter.js?v=215";
import { stufenBild, bildHolen } from "./stufenbild.js?v=215";
import { aus } from "./anim.js?v=215";
import { querschnittLeben } from "./bunker-leben.js?v=215";

// Oberwelt: Geschütz und Mauer, je 12 Stufen (Zahlen Vorschlag Bau-Chat, Balancing offen).
export const WEHR = [["Geschütz", (n) => "Überfall-Abwehr +" + n + "\u00a0%"], ["Mauer", (n) => "Überfall nimmt " + 4 * n + "\u00a0% weniger"]];
export const wehrPruefen = (roh) => WEHR.map((_, i) => Math.min(12, Math.max(0, Math.floor(Number(Array.isArray(roh) && roh[i])) || 0)));
const schildStd = (n) => 8 + ((n - 1) * 8) / 11;
const p = (x) => String(+x.toFixed(2)).replace(".", ",");
export const MODULE = [
  ["01-hauptgebaeude", "Bunker-Quartier", (n) => "Schild " + p(schildStd(n)) + " Std., Offline-Geld +" + p(0.5 * n) + "\u00a0%"],
  ["02-energie", "Energie", (n) => "Energie-Schub +" + 5 * n + "\u00a0% länger", 4],
  ["03-lager", "Vorratslager", (n) => "Überfall nimmt höchstens " + p(6 - 0.25 * n) + "\u00a0%, Offline-Geld +" + p(0.5 * n) + "\u00a0%", 2],
  ["04-sicherheit", "Auto-Geschütz", (n) => "Abwehr " + (20 + 5 * n) + "\u00a0%, Boss-Schaden +" + p(0.5 * n) + "\u00a0%", 3],
  ["05-arbeitsplatz", "Epochen-Schürfer", (n) => "+" + p(0.25 * n) + "\u00a0% Tageseinkommen am Tag", 5],
  ["06-firma", "Widerstands-Depot", (n) => "+" + p(0.25 * n) + "\u00a0% Tageseinkommen am Tag", 6],
  ["07-tresor", "Tresor", (n) => p(0.25 * n) + "\u00a0% Zinsen am Tag", 7],
  ["08-handels-terminal", "Handels-Terminal", (n) => "Trading-Gewinn +" + 2 * n + "\u00a0%", 8],
  ["09-mining-rack", "Mining-Rack", (n) => "Bitcoin-Ertrag +" + 2 * n + "\u00a0%", 9],
  ["10-missions-zentrale", "Missions-Zentrale", (n) => "Geld aus Belohnungen +" + 3 * n + "\u00a0%", 10],
  ["11-auto-sammler", "Sammler-Station", (n) => "Geld aus Beute +" + p(0.5 * n) + "\u00a0%", 11],
  ["12-dungeon-kommando", "Kommandostand", (n) => p(8.3 * n) + "\u00a0% Chance auf 1 Bauplan mehr", 12],
];
// Reihenfolge im Bild wie in der Notiz. n(nr) zählt dagegen nach der Liste oben (2 Energie, 3 Lager, 4 Geschütz).
const REIHE = [0, 2, 3, 1, 4, 5, 6, 7, 8, 9, 10, 11];
export const MAX = 12;
// Zeitalter, ab dem ein Raum ausgebaut werden kann: Depot 4; Handels-Terminal und Mining-Rack erst mit Bitcoin (einstellungen.freischalten.bitcoin).
export const AB = { 5: 4, 7: 12, 8: 12 };
// Funksprüche von Frau und Tochter (Blatt „Spieltexte & Story“, F2): einer je Stufe des Bunker-Quartiers
const FUNK = ["Hallo, mein Schatz … die Notbeleuchtung summt wieder, dank dir. Mach mal Pause, dein Tee steht neben dem Steuerpult!", "Papa! Ich habe deinen Mech mit den dicken Kanonen gemalt. Das Bild hängt jetzt direkt über meinem Bett!", "Die Frischluftfilter laufen wieder ruhig. Das Knacken der Zeitstrahlung draußen macht mir weniger Angst, wenn ich dich in der Werkstatt hämmern höre.", "Papa, wann kommst du aus der Werkstatt? Mama hat gesagt, wenn alle Kampfmaschinen besiegt sind, backen wir Pfannkuchen!", "Die hydroponischen Beete schlagen erste grüne Triebe. Echte Vitamine für die Kleine – mit deinem Mech vollbringst du Wunder.", "Ich habe heute durchs Periskop geschaut! Der Himmel hat für eine Sekunde ganz blau geleuchtet, genau wie in meinem Märchenbuch!", "Unser Trinkwasser-Recycler ist jetzt voll isoliert. Die Kleine schläft endlich wieder durch, ohne Husten. Danke, mein Held.", "Papa! Schau mal, ich habe einen kleinen Roboter aus Draht gebaut! Er passt auf dein Steuerpult auf, solange du schläfst.", "Die seismischen Sensoren melden ruhigere Messwerte. Dein Mech drängt den Zeitsturm spürbar zurück.", "Mama sagt, du bist der mutigste Papa der ganzen Welt! Ich flechte deinem Mech ein Glücks-Armband für den nächsten Kampf!", "Die Strahlungsmesser vor der Bunkertür steigen nicht mehr. Sie stehen noch auf Rot, aber zum ersten Mal habe ich wieder Hoffnung.", "Papa! Der Bunker ist jetzt richtig fertig, und ich helfe dir am Steuerpult! Egal was da draußen kommt, wir sind bei dir. Wir lieben dich!"];
export const funkspruch = (n) => (n > 0 ? (n === MAX ? alsPilot("Frau & Tochter") : n % 2 ? alsPilot("Ehefrau") : "Tochter") + ": „" + alsPilot(FUNK[n - 1]) + "“" : "Funk still. Bau das Bunker-Quartier aus.");
export const bunkerPruefen = (roh) => Array.from({ length: MAX }, (_, i) => Math.min(MAX, Math.max(0, Math.floor(Number(Array.isArray(roh) && roh[i])) || 0)));

export function bunkerSystem(api) {
  const n = (nr) => api.stand()[nr - 1]; // nr = Modul in der Liste MODULE, 1 bis 12
  const preis = (stufe) => 6 * api.kosten(stufe);
  const darf = (i) => api.stand()[i] < MAX && api.stand()[i] < api.hoechstes() && api.hoechstes() >= (AB[i] || 1);
  return {
    // Lager und Quartier: je Stufe +0,5 % (Balancing 24. und 27.12.2026).
    offlinePlus: () => 0.005 * ((n(3) || 0) + (n(1) || 0)),
    bossPlus: () => 0.005 * (n(4) || 0),
    n,
    preis,
    darf,
    wehrDarf: (i) => api.wehr()[i] < MAX && api.wehr()[i] < api.hoechstes(),
    wehrKaufen(i) {
      if (!this.wehrDarf(i) || !api.bezahlen(preis(api.wehr()[i]))) return false;
      api.wehr()[i] += 1;
      return true;
    },
    kaufen(i) {
      if (!darf(i) || !api.bezahlen(preis(api.stand()[i]))) return false;
      api.stand()[i] += 1;
      return true;
    },
    // Module 5, 6, 7: Geld je Sekunde
    proSekunde(einkommen, guthaben, bonus) {
      return (einkommen * 0.0025 * (n(5) + n(6)) + (Math.min(guthaben, 86400 * einkommen) * 0.0025 * n(7)) / 86400) * (1 + bonus);
    },
    // Überfall: nur auf Offline-Geld nach Schild-Ende + 1 Stunde, erst mit Quartier und Auto-Geschütz. Gibt die Änderung am Offline-Geld zurück.
    ueberfall(menge, sekunden, einkommen, zufall = Math.random) {
      if (!n(1) || !n(4)) return 0;
      const sicher = (schildStd(n(1)) + 1) * 3600;
      if (sekunden <= sicher) return 0;
      const [geschuetz, mauer] = api.wehr ? api.wehr() : [0, 0];
      const abwehr = 0.2 + 0.05 * n(4) + 0.01 * geschuetz;
      if (zufall() < abwehr) return einkommen * 1800; // abgewehrt
      return -menge * ((sekunden - sicher) / sekunden) * (0.06 - 0.0025 * n(3)) * (1 - 0.04 * mauer);
    },
  };
}

// Frau und Tochter wohnen im Quartier; die Roboter laufen davor vorbei
// Sitzt die Mutter am Steuerpult, steht der Vater im Quartier (sein Bild ist höher geschnitten, deshalb 46 %)
const familie = () => '<img class="familie" src="' + (pilot() === "mutter" ? 'bilder/familie/vater-stehend.webp" alt="" style="height:46%' : 'bilder/familie/mutter.webp" alt="" style="height:43%') + ';left:73%"><img class="familie" src="bilder/familie/tochter.webp" alt="" style="height:28%;left:64%">';
// Gemalter Film statt Code-Robotern (Harry-Abnahme 01.01.2027), bisher nur Werkstatt auf der Anfangsstufe. Läuft nur, solange man ihn sieht
const FILME = { "raum-05": "bilder/video/bunker-raum-05.mp4" };
function raumFilm(flaeche, src, ersatz) {
  const v = Object.assign(document.createElement("video"), { muted: true, playsInline: true, loop: true, src });
  v.setAttribute("aria-hidden", "true");
  v.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover";
  v.onerror = () => (v.remove(), ersatz());
  new IntersectionObserver(([e]) => (e.isIntersecting && !aus() ? v.play().catch(() => {}) : v.pause())).observe(v);
  flaeche.append(v);
}
export function bunkerSeite(wurzel, bunker, api) {
  const karte = wurzel.querySelector(".karte");
  karte.innerHTML = '<h2>Bunker</h2><style>.wehr{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}.ow-raub{width:100%;min-height:44px;margin-top:6px;border:1px solid #ff8a6a;border-radius:8px;background:#2a100acc;color:#ffd9cc;font:700 14px Rajdhani,Inter,sans-serif}.ow-raub[hidden]{display:none}.ow{width:100%;border-radius:9px;display:block}.raum{position:relative;aspect-ratio:1;border-radius:9px;overflow:hidden;background:center/cover}</style>' +
    '<p class="hinweis">Verteidigung</p><canvas class="ow" width="640" height="360" role="img" aria-label="Angriff auf den Bunker"></canvas><button type="button" class="ow-raub" hidden></button><div class="wehr">' + WEHR.map((w, i) => '<button type="button" class="bunker-modul" data-w="' + i + '"><b>' + w[0] + "</b><span></span><i></i><em></em></button>").join("") + "</div>" +
    '<p class="hinweis bunker-funk" style="font-family:monospace;border:3px ridge #3b4a66;border-radius:8px"></p><div class="ansicht" hidden></div><div class="bunker-raster">' + REIHE.map((i) => '<button type="button" class="bunker-modul" data-i="' + i + '"><img loading="lazy" src="bilder/bunker/' + MODULE[i][0] + '.webp" alt=""><b>' + MODULE[i][1] + "</b><span></span><i></i><em></em></button>").join("") + "</div>";
  const knoepfe = [...karte.querySelectorAll(".bunker-modul[data-i]")], wehr = [...karte.querySelectorAll(".bunker-modul[data-w]")];
  const ansicht = karte.querySelector(".ansicht"), raster = karte.querySelector(".bunker-raster");
  const starten = oberwelt(karte.querySelector(".ow"), () => ({ za: api.za(), evo: api.evo(), geschuetz: api.wehr()[0], mauer: api.wehr()[1], mauerStufe: api.wehr()[1], drohne: api.drohne?.() })); // Mauer: Stufen 1-12 abgenommen (26.12.)
  querschnittLeben(raster, () => REIHE.flatMap((i, platz) => (api.stand()[i] > 0 ? [platz] : [])));
  const raubKnopf = karte.querySelector(".ow-raub");
  let offen = -1, gezeigt = 0;
  const text = (b, i) => {
    const s = api.stand()[i];
    b.querySelector("span").textContent = "Stufe " + s + "/" + MAX;
    b.querySelector("i").textContent = MODULE[i][2](Math.max(1, s));
    b.querySelector("em").textContent = s >= MAX ? "Fertig" : bunker.darf(i) ? api.zahl(bunker.preis(s)) + " " + api.waehrung() : "Ab Zeitalter " + Math.max(s + 1, AB[i] || 1);
    b.classList.toggle("leer", !s);
    b.classList.toggle("bereit", bunker.darf(i) && api.guthaben() >= bunker.preis(s));
  };
  const zeichnen = () => {
    karte.querySelector(".bunker-funk").textContent = "🖥 " + funkspruch(api.stand()[0]);
    knoepfe.forEach((b) => text(b, +b.dataset.i));
    wehr.forEach((b) => {
      const i = +b.dataset.w, s = api.wehr()[i];
      b.querySelector("span").textContent = "Stufe " + s + "/" + MAX;
      b.querySelector("i").textContent = WEHR[i][1](Math.max(1, s));
      b.querySelector("em").textContent = s >= MAX ? "Fertig" : bunker.wehrDarf(i) ? api.zahl(bunker.preis(s)) + " " + api.waehrung() : "Ab Zeitalter " + (s + 1);
      b.classList.toggle("bereit", bunker.wehrDarf(i) && api.guthaben() >= bunker.preis(s));
    });
    raster.hidden = offen >= 0;
    raster.style.display = offen >= 0 ? "none" : "";
    ansicht.hidden = offen < 0;
    if (offen >= 0) text(ansicht.querySelector(".bunker-modul"), offen);
    const u = api.ueberfall?.() || 0, raub = { betrag: u, text: u < 0 ? "−" + api.zahl(-u) + " gestohlen" : "Abgewehrt: +" + api.zahl(u) };
    raubKnopf.hidden = !u;
    raubKnopf.textContent = "▶ Überfall: " + raub.text;
    raubKnopf.onclick = () => starten(raub);
    starten(u && u !== gezeigt ? raub : null);
    gezeigt = u;
  };
  // Antippen öffnet den Raum; dort laufen Roboter und dort wird ausgebaut.
  const raumBild = (i) => stufenBild("bilder/bunker/raum-" + MODULE[i][0].slice(0, 2) + ".webp", api.stand()[i]);
  const raum = (i) => {
    offen = i;
    const pfad = raumBild(i), alt = ansicht.querySelector(".raum");
    ansicht.innerHTML = '<div class="raum" data-bild="' + pfad + '" style="background-image:url(' + pfad + ')">' + (i ? "" : familie()) + '</div><div class="wehr"><button type="button" class="bunker-modul" data-i="' + i + '"><b>' + MODULE[i][1] + ' ausbauen</b><span></span><i></i><em></em></button><button type="button" class="bunker-modul zurueck"><b>← Alle Räume</b></button></div>';
    ansicht.querySelector(".bunker-modul").addEventListener("click", () => {
      if (!bunker.kaufen(i)) return;
      api.gekauft();
      zeichnen();
      // Neue Stufe, neues Bild: erst laden, dann den Raum neu aufbauen (das alte Bild blendet darüber aus)
      const neu = raumBild(i);
      if (neu !== ansicht.querySelector(".raum").dataset.bild) bildHolen(neu, () => offen === i && raum(i));
    });
    const flaeche = ansicht.querySelector(".raum");
    const datei = pfad.slice(pfad.lastIndexOf("/") + 1, -5), roboter = () => roboterStarten(flaeche, i, datei); // Raum lebt, jeder Roboter hat eine Aufgabe
    FILME[datei] && !aus() ? raumFilm(flaeche, FILME[datei], roboter) : roboter();
    if (alt && alt.dataset.bild !== pfad && window.EFFEKTE !== "aus" && alt.animate) {
      alt.style.cssText += ";position:absolute;inset:0;width:100%;height:100%;margin:0";
      flaeche.append(alt);
      alt.animate({ opacity: [1, 0] }, 600).onfinish = () => alt.remove();
    }
    ansicht.querySelector(".zurueck").addEventListener("click", () => ((offen = -1), zeichnen()));
    zeichnen();
    // Ausbau-Knopf unter dem Raum nie hinter der unteren Leiste lassen (Tester 30.12.2026)
    const knopf = ansicht.querySelector(".bunker-modul");
    knopf.style.scrollMarginBottom = "130px";
    knopf.scrollIntoView?.({ block: "nearest" });
  };
  knoepfe.forEach((b) => b.addEventListener("click", () => raum(+b.dataset.i)));
  wehr.forEach((b) => b.addEventListener("click", () => bunker.wehrKaufen(+b.dataset.w) && (api.gekauft(), zeichnen())));
  return zeichnen;
}
