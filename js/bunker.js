// Bunker (TASK-210 Paket C): 12 Module mit je 12 Stufen. Zahlen aus der Balancing-Notiz Abschnitt 4 (Vorschlag, außer Q57–59).
// Stufe n gibt es ab Zeitalter n, Preis 6 × Tech-Preis. Bleibt bei Zeitreisen.
const p = (x) => String(+x.toFixed(2)).replace(".", ",");
export const MODULE = [
  ["01-hauptgebaeude", "Bunker-Quartier", (n) => "Schild " + p(8 + (n - 1) * 16 / 11) + " Std."],
  ["02-energie", "Energie", (n) => "Energie-Tempo +" + 5 * n + " % länger", 4],
  ["03-lager", "Vorratslager", (n) => "Überfall nimmt höchstens " + p(12 - 0.5 * n) + " %, Offline-Geld +" + p(0.5 * n) + " %", 2],
  ["04-sicherheit", "Auto-Geschütz", (n) => "Abwehr " + (20 + 5 * n) + " %, Boss-Schaden +" + p(0.5 * n) + " %", 3],
  ["05-arbeitsplatz", "Epochen-Schürfer", (n) => "+" + p(0.25 * n) + " % Tageseinkommen am Tag", 5],
  ["06-firma", "Widerstands-Depot", (n) => "+" + p(0.25 * n) + " % Tageseinkommen am Tag", 6],
  ["07-tresor", "Tresor", (n) => p(0.25 * n) + " % Zinsen am Tag", 7],
  ["08-handels-terminal", "Handels-Terminal", (n) => "Trading-Gewinn +" + 2 * n + " %", 8],
  ["09-mining-rack", "Mining-Rack", (n) => "Bitcoin-Ertrag +" + 2 * n + " %", 9],
  ["10-missions-zentrale", "Missions-Zentrale", (n) => "Geld aus Belohnungen +" + 3 * n + " %", 10],
  ["11-auto-sammler", "Sammler-Station", (n) => "Geld aus Beute +" + p(0.5 * n) + " %", 11],
  ["12-dungeon-kommando", "Kommandostand", (n) => p(8.3 * n) + " % Chance auf 1 Bauplan mehr", 12],
];
// Reihenfolge im Bild wie in der Notiz. n(nr) zählt dagegen nach der Liste oben (2 Energie, 3 Lager, 4 Geschütz).
const REIHE = [0, 2, 3, 1, 4, 5, 6, 7, 8, 9, 10, 11];
export const MAX = 12;
// Funksprüche von Frau und Tochter (Blatt „Spieltexte & Story“, F2): einer je Stufe des Bunker-Quartiers
const FUNK = ["Hallo mein Schatz... die Notbeleuchtung summt wieder, dank deinen Satoshis. Pass da draußen auf dich auf!", "Papa! Ich habe ein Bild von dir mit der dicken Minigun gemalt. Es hängt jetzt direkt über meinem Bett!", "Die Frischluftfilter laufen wieder ruhig. Das Knacken der Zeitstrahlung draußen macht mir weniger Angst, wenn ich deine Stimme höre.", "Papa, wann kommst du wieder runter? Mama hat gesagt, wenn du alle Kampfmaschinen besiegt hast, backen wir Pfannkuchen!", "Die hydroponischen Beete schlagen erste grüne Triebe. Echte Vitamine für die Kleine – du vollbringst da oben Wunder.", "Ich habe heute durchs Periskop geschaut! Der Himmel hat für eine Sekunde ganz blau geleuchtet, genau wie in meinem Märchenbuch!", "Unser Trinkwasser-Recycler ist jetzt voll isoliert. Die Kleine schläft endlich wieder durch, ohne Husten. Danke, mein Held.", "Papa! Schau mal, ich habe einen kleinen Roboter aus Draht gebaut! Er passt auf die Funkstation auf, solange du kämpfst.", "Die seismischen Sensoren melden ruhigere Messwerte. Dein Vorstoß drängt den Zeitsturm spürbar zurück.", "Mama sagt, du bist der mutigste Zeitspringer der ganzen Welt! Ich flechte dir ein Glücks-Armband für deinen nächsten Run!", "Die Strahlungsmesser vor der Bunkertür fallen zum ersten Mal ins Grüne. Wir spüren, dass die Befreiung kurz bevorsteht.", "Papa! Wir hören den Zeitriss leiser werden! Du hast das 21M-Netzwerk stabilisiert – komm bald nach Hause, wir lieben dich!"];
export const funkspruch = (n) => (n > 0 ? (n === MAX ? "Frau & Tochter" : n % 2 ? "Ehefrau" : "Tochter") + ": „" + FUNK[n - 1] + "“" : "Funk still. Bau das Bunker-Quartier aus.");
export const bunkerPruefen = (roh) => Array.from({ length: MAX }, (_, i) => Math.min(MAX, Math.max(0, Math.floor(Number(Array.isArray(roh) && roh[i])) || 0)));

export function bunkerSystem(api) {
  const n = (nr) => api.stand()[nr - 1]; // nr = Modul in der Liste MODULE, 1 bis 12
  const preis = (stufe) => 6 * api.kosten(stufe);
  const darf = (i) => api.stand()[i] < MAX && api.stand()[i] < api.hoechstes() && (i !== 5 || api.hoechstes() >= 4);
  return {
    // Zusatz ohne Überfall (Balancing 24.12.2026, Vorschlag): je Stufe +0,5 %.
    offlinePlus: () => 0.005 * (n(3) || 0),
    bossPlus: () => 0.005 * (n(4) || 0),
    n,
    preis,
    darf,
    kaufen(i) {
      if (!darf(i) || !api.bezahlen(preis(api.stand()[i]))) return false;
      api.stand()[i] += 1;
      return true;
    },
    // Module 5, 6, 7: Geld je Sekunde
    proSekunde(einkommen, guthaben, bonus) {
      return (einkommen * 0.0025 * (n(5) + n(6)) + (Math.min(guthaben, 86400 * einkommen) * 0.0025 * n(7)) / 86400) * (1 + bonus);
    },
    // Überfall: nur auf Offline-Geld nach Schild-Ende + 1 Stunde. Gibt die Änderung am Offline-Geld zurück.
    ueberfall(menge, sekunden, einkommen, zufall = Math.random) {
      if (!n(1)) return 0;
      const sicher = (8 + (n(1) - 1) * 16 / 11 + 1) * 3600;
      if (sekunden <= sicher) return 0;
      if (n(4) && zufall() < 0.2 + 0.05 * n(4)) return einkommen * 600; // abgewehrt
      return -menge * ((sekunden - sicher) / sekunden) * (0.12 - 0.005 * n(3));
    },
  };
}

export function bunkerSeite(wurzel, bunker, api) {
  const karte = wurzel.querySelector(".karte");
  karte.innerHTML = '<h2>Bunker</h2><p class="hinweis bunker-funk"></p><div class="bunker-raster">' + REIHE.map((i) => '<button type="button" class="bunker-modul" data-i="' + i + '"><img src="bilder/bunker/' + MODULE[i][0] + '.webp" alt=""><b>' + MODULE[i][1] + "</b><span></span><i></i><em></em></button>").join("") + "</div>";
  const knoepfe = [...karte.querySelectorAll(".bunker-modul")];
  const zeichnen = () => {
    karte.querySelector(".bunker-funk").textContent = "📻 " + funkspruch(api.stand()[0]);
    knoepfe.forEach((b) => {
      const i = +b.dataset.i, s = api.stand()[i];
      b.querySelector("span").textContent = "Stufe " + s + "/" + MAX;
      b.querySelector("i").textContent = MODULE[i][2](Math.max(1, s));
      b.querySelector("em").textContent = s >= MAX ? "Fertig" : bunker.darf(i) ? api.zahl(bunker.preis(s)) : "Ab Zeitalter " + Math.max(s + 1, i === 5 ? 4 : 1);
      b.classList.toggle("leer", !s);
      b.classList.toggle("bereit", bunker.darf(i) && api.guthaben() >= bunker.preis(s));
    });
  };
  knoepfe.forEach((b) => b.addEventListener("click", () => bunker.kaufen(+b.dataset.i) && (api.gekauft(), zeichnen())));
  return zeichnen;
}
