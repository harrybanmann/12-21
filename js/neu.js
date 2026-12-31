// NEW-Funktionen zum Ausprobieren (Harry 24.12.2026). Jede ist einzeln abschaltbar, ändert keine Zahlen und nichts am Spielstand.
// Gefällt eine nicht: ihren Eintrag hier und ihren Aufruf in main.js löschen.
import { storyLeben } from "./story-leben.js?v=207";
import { alsPilot, pilotBild } from "./pilot.js?v=207";
const SCHLUESSEL = "the-game-neu"; // nur die ausgeschalteten
export const NEU = [
  ["boss", "Boss-Auswertung", "Nach einem verlorenen Boss steht da, wie knapp es war und was jetzt hilft."],
  ["ziel", "Nächstes Ziel", "Eine schmale Zeile im Kampf zeigt, was du gerade ausbauen kannst. Mit × ausblenden, hier wieder einschalten."],
  ["saetze", "Raketen-Auswahl", "In der Kommandozentrale: 3 Speicherplätze für deine angelegten Raketen, mit einem Tipp wechseln."],
  ["medaillen", "Boss-Medaillen", "Gold, Silber oder Bronze je Zeitalter, je schneller der Boss fällt. Nur Ehre."],
  ["ueberladung", "Überladung", "Lädt sich in 90 Sekunden auf und zündet von selbst: 6 Sekunden doppelt so schnelle Waffen."],
  ["gold", "Seltener Gegner", "NEW: Ab und zu taucht ein goldener Gegner auf. Der Mech schießt ihn selbst ab: Geld, doppeltes Geld oder volle Raketen, bis zu den ersten Dungeons auch ein Bauplan."],
  ["sound", "Ton je Waffe", "Jeder Mech-Schuss ist zu hören, ab Evo 2 klingt jede Waffe anders."],
  ["album", "Mech-Album", "Knopf hier unten: alle 12 Mechs und die schon freigeschalteten Story-Bilder."],
  ["auftritt", "Boss-Auftritt", "Vor dem Boss wird das Bild dunkel und sein Name erscheint groß. Antippen überspringt."],
  ["karten", "Story-Karten", "Beim ersten Betreten eines Zeitalters kurze Karten mit Bild. Der Kampf wartet."],
];
const aus = () => {
  try {
    const l = JSON.parse(localStorage.getItem(SCHLUESSEL));
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
};
export const neuAn = (id) => !aus().includes(id);
export function neuSchalten(id, an) {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(aus().filter((x) => x !== id).concat(an ? [] : [id])));
  } catch {
    /* Speicher voll: Schalter bleibt an */
  }
}

// Überladung: 90 s laden, 6 s doppelt so schnell. Zählt in Kampf-Zeit (Tempo-Knopf und Energie-Schub inbegriffen), steht der Kampf, lädt sie nicht
// (Balancing 28.12.2026). Nicht gespeichert, nach dem Neuladen lädt sie von vorn.
export const UEBER = { laden: 90000, heiss: 6000 };
let geladen = 0, heissRest = 0;
export const ueberStand = () => ({ heiss: heissRest > 0, rest: heissRest > 0 ? heissRest : UEBER.laden - geladen });
export function ueberSchritt(ms) {
  geladen = Math.min(UEBER.laden, geladen + Math.max(0, ms - heissRest));
  heissRest = Math.max(0, heissRest - ms);
}
export function ueberZuenden() {
  if (heissRest > 0 || geladen < UEBER.laden) return false;
  heissRest = UEBER.heiss;
  geladen = 0;
  return true;
}
// Boss-Kampf: beim Start immer geladen (Harry 28.12.2026), sie zündet dann wie sonst von selbst
export const ueberLaden = () => void (geladen = UEBER.laden);
// Nur beim allerersten Mal, und nur wenn der Kampf zu sehen ist
export function ueberErstesMal() {
  if (lesen("the-game-ueber-hinweis", 0) || document.querySelector(".fenster:not([hidden])")) return false;
  merken("the-game-ueber-hinweis", 1);
  return true;
}
// Feuertempo-Zuschlag während der Überladung: (1 + t) wird verdoppelt
export const ueberTempo = (t) => (neuAn("ueberladung") && ueberStand().heiss ? 1 + 2 * t : t);

// Goldener Gegner: der erste frühestens nach 1 Minute, dann höchstens alle 5 Minuten; 7 s im Bild, 3 Treffer
// Punkt 17 (Balancing 25.12.): alle 3 bis 6 Minuten, bleibt 12 Sekunden, der Mech schießt ihn selbst ab (nicht antippen).
export const GOLD = { erster: 60000, pause: [180000, 360000], dauer: 12000, treffer: 3, lohn: 20 };
export const goldBeute = (z) => (z < 0.6 ? "geld" : z < 0.8 ? "doppelt" : z < 0.95 ? "plan" : "lager");
let goldAb = Date.now() + GOLD.erster;
export const goldFaellig = (jetzt = Date.now()) => jetzt >= goldAb;
export function goldZeigen(ort, malen, gefangen) {
  if (!neuAn("gold")) return void document.getElementById("neu-gold")?.remove();
  if (document.getElementById("neu-gold") || document.hidden || !ort.offsetParent || !goldFaellig()) return;
  const bild = document.createElement("canvas");
  if (!malen(bild)) return;
  goldAb = Date.now() + GOLD.pause[0] + Math.random() * (GOLD.pause[1] - GOLD.pause[0]);
  const k = document.createElement("div");
  k.id = "neu-gold";
  k.style.pointerEvents = "none"; // der Mech schießt selbst, nichts anzutippen
  k.setAttribute("role", "img");
  k.setAttribute("aria-label", "Seltener goldener Gegner");
  k.append(bild);
  ort.append(k);
  k.animate([{ transform: "translate(105vw, 0)" }, { transform: "translate(62vw, -22px)", offset: 0.2 }, { transform: "translate(48vw, 10px)", offset: 0.45 }, { transform: "translate(66vw, -14px)", offset: 0.75 }, { transform: "translate(105vw, -40px)" }], { duration: GOLD.dauer, fill: "forwards" }).onfinish = () => k.remove();
  // Der Mech schießt von selbst: drei Schüsse, beim dritten fällt der Gegner.
  for (let n = 1; n <= GOLD.treffer; n++)
    setTimeout(() => {
      if (!k.isConnected) return;
      const o = ort.getBoundingClientRect(), z = k.getBoundingClientRect();
      const x = o.width * 0.28, y = o.height * 0.55, dx = z.left - o.left + z.width / 2 - x, dy = z.top - o.top + z.height / 2 - y;
      const s = document.createElement("i");
      s.style.cssText = "position:absolute;left:" + x + "px;top:" + y + "px;width:18px;height:4px;border-radius:2px;background:#ffd66b;box-shadow:0 0 8px #ffb000;pointer-events:none;z-index:30";
      ort.append(s);
      const winkel = " rotate(" + Math.atan2(dy, dx) + "rad)";
      s.animate([{ transform: "translate(0,0)" + winkel }, { transform: "translate(" + dx + "px," + dy + "px)" + winkel }], { duration: 220 }).onfinish = () => {
        s.remove();
        if (!k.isConnected) return;
        k.classList.remove("getroffen");
        void k.offsetWidth;
        k.classList.add("getroffen");
        if (n === GOLD.treffer) (k.remove(), gefangen());
      };
    }, 2600 + n * 900);
}

// Boss-Auftritt: solange er offen ist, rechnet der Kampf nicht (die 30 Sekunden laufen erst danach)
export const AUFTRITT = 3800; // geht von allein weiter, das Spiel ist Auto-Play
export const auftrittOffen = () => !!document.getElementById("neu-auftritt");
export function auftrittZeigen(name, za = 1) {
  if (!neuAn("auftritt") || auftrittOffen()) return;
  const a = document.createElement("button");
  a.type = "button";
  a.id = "neu-auftritt";
  a.innerHTML = '<i class="ba-licht"></i><i class="ba-licht r"></i><span class="gt gt-niederlage ba-schild"><span class="gt-blech"><i class="gt-kette"></i><i class="gt-kette r"></i><i class="ba-lampe"></i><i class="ba-lampe r"></i><span class="gt-glas"><b>Boss</b></span></span></span><i class="ba-boss"></i><span class="ba-name"><strong></strong></span><span class="gt-balken"><i></i></span><span class="lk-haupt gt-warn">Kampf</span>';
  a.style.setProperty("--ort", 'url("' + new URL("buehne/img/z" + String(za).padStart(2, "0") + "-s1.jpg", document.baseURI) + '")');
  a.querySelector(".ba-boss").style.backgroundImage = za <= 5 ? 'url("buehne/boss/figur-' + za + '/karte.webp")' : 'url("buehne/boss/b' + za + '-s.webp")';
  a.querySelector("strong").textContent = name;
  a.onclick = () => a.remove();
  document.body.append(a);
  setTimeout(() => a.remove(), AUFTRITT);
}

// Schutzschild oder Ziel-Drohne sind zu haben, aber nicht gekauft (Schaltzentrale 28.12.2026: Spieler hängen tagelang an Boss 4).
// fehlt = { schild: 0 | 1 | 2 (2 = bezahlbar), ziel: true | false }. reiter = Nummer des Platzes in der Kommandozentrale.
const ZUM_SCHILD = { gruppe: "held", fenster: "mech-fenster", reiter: 6 }, ZUR_DROHNE = { gruppe: "held", fenster: "mech-fenster", reiter: 5 };
// Für das Niederlage-Fenster (text, wege), die kurze Meldung (kurz) und den Satz des Vaters. was = "leben" oder "schaden" aus bossUrsache
export function fehlHinweis(fehlt = {}, was) {
  const s = !!fehlt.schild && { text: "Zum Schutzschild ›", ...ZUM_SCHILD }, z = !!fehlt.ziel && { text: "Zur Ziel-Drohne ›", ...ZUR_DROHNE };
  if (!s && !z) return null;
  const vater = s ? { text: "Ohne Schutzschild steckt er jeden Treffer voll ein. Bau ihn ein.", reiter: 6 } : { text: "Die Ziel-Drohne ist noch aus. Mit ihr trifft er den Boss härter.", reiter: 5 };
  if (s && z) return { text: "Dir fehlen noch Schutzschild und Ziel-Drohne. Beide findest du in der Kommandozentrale.", kurz: "Dir fehlen noch Schutzschild und Ziel-Drohne.", wege: was === "schaden" ? [z, s] : [s, z], vater };
  if (s) return { text: "Dir fehlt noch der Schutzschild. Er fängt Treffer für dich ab. Du findest ihn in der Kommandozentrale am Platz „Schild“.", kurz: "Dir fehlt noch der Schutzschild.", wege: [s], vater };
  return { text: "Deine Ziel-Drohne ist noch aus. Mit ihr triffst du den Boss härter. Du findest sie in der Kommandozentrale am Platz „Ziel-Drohne“.", kurz: "Deine Ziel-Drohne ist noch aus.", wege: [z], vater };
}

// Was jetzt bezahlbar ist, das Wichtigste zuerst: [{ text, gruppe, fenster, reiter }]
export const ziele = (mech, tech, truhe = false, fehlt = {}) =>
  [
    truhe && { text: "Tages-Truhe bereit", gruppe: "truhe", immer: true }, // auch bei abgeschalteten Hinweisen: Sie hilft, wenn man feststeckt
    !!fehlt.schild && { text: fehlt.schild > 1 ? "Schutzschild bezahlbar" : "Schutzschild fehlt noch", ...ZUM_SCHILD },
    !!fehlt.ziel && { text: "Ziel-Drohne ist noch aus", ...ZUR_DROHNE },
    mech > 0 && { text: mech + (mech === 1 ? " Mech-Ausbau bezahlbar" : " Mech-Ausbauten bezahlbar"), gruppe: "held", fenster: "mech-fenster" },
    tech > 0 && { text: tech + (tech === 1 ? " Tech-Knoten bezahlbar" : " Tech-Knoten bezahlbar"), gruppe: "fortschritt", fenster: "tech-fenster" },
  ].filter(Boolean);

// Woran lag es? Hätte die Zeit auch mit mehr Leben nicht gereicht, fehlte Schaden, obwohl der Mech gefallen ist.
// Ebenso, wenn die Treffer-Grenze griff.
// mal = so viel mehr Leben oder Schaden hätte bei gleichem Verlauf mindestens gereicht.
export function bossUrsache({ leben, maxLeben, zeitUm, begrenzt, dauer = 0 }, sekunden = 30) {
  const weg = Math.max(0.001, 1 - leben / maxLeben);
  return { was: zeitUm || begrenzt || dauer / weg > sekunden ? "schaden" : "leben", mal: Math.ceil(10 / weg - 1e-9) / 10 };
}
export const bossRat = (g, sekunden) => {
  const { was, mal } = bossUrsache(g, sekunden);
  return "Dir fehlte " + (was === "leben" ? "Leben" : "Schaden") + ": " + (mal > 3 ? "Du brauchst noch viel mehr davon." : "Du brauchst mindestens " + Math.max(1.1, mal).toFixed(1).replace(".", ",") + "-mal so viel.");
};

const schild = '<b style="background:#e0312e;color:#fff;border-radius:4px;padding:0 4px;font-size:12px;margin-right:6px">NEW</b>';
function knopf(ziel, oeffnen, danach) {
  const k = document.createElement("button");
  k.type = "button";
  k.className = "knopf klein";
  k.textContent = ziel.text + " ›";
  k.onclick = () => (danach?.(), oeffnen(ziel.gruppe, ziel.fenster, ziel.reiter));
  return k;
}

let zeile, stand = "";
export function zielZeigen(ort, liste, oeffnen) {
  const z = liste.find((x) => x.immer || neuAn("ziel")), neu = z ? z.text : "";
  if (neu === stand) return;
  stand = neu;
  zeile?.remove();
  if (!z) return;
  zeile = document.createElement("div");
  zeile.classList.add("neu-zeile");
  zeile.innerHTML = schild;
  const k = knopf(z, oeffnen);
  const zu = document.createElement("button");
  zu.type = "button";
  zu.className = "knopf klein still zu";
  zu.textContent = "×";
  zu.setAttribute("aria-label", "Hinweis ausblenden");
  zu.onclick = (e) => {
    e.stopPropagation(); // sonst führt der Tipp auch zum Ausbau
    zeile.remove();
    if (z.immer) return; // nur dieser Hinweis, der Schalter bleibt
    neuSchalten("ziel", false); // derselbe Schalter wie im Menü
    stand = "";
  };
  zeile.append(k, zu);
  zeile.onclick = (e) => e.target !== k && k.click(); // auch das NEW-Schild führt hin
  ort.append(zeile);
}

const lesen = (k, sonst) => {
  try {
    const x = JSON.parse(localStorage.getItem(k));
    return x && typeof x === typeof sonst ? x : sonst;
  } catch {
    return sonst;
  }
};
const merken = (k, x) => {
  try {
    localStorage.setItem(k, JSON.stringify(x));
  } catch {
    /* Speicher voll */
  }
};

// Boss-Hilfe (Schaltzentrale 28.12.2026): ab der 3. Niederlage am selben Boss zeigt das Niederlage-Fenster, was ungenutzt und bezahlbar ist,
// höchstens einmal je Boss und Tag. Gemerkt nur im Browser, nicht im Spielstand: { Zeitalter: [Niederlagen, Tag des letzten Hinweises] }
const HILFE = "the-game-boss-hilfe", HILFE_AB = 3;
// Ab diesem Boss bringt Geld kaum noch etwas, die Baupläne aus den Höhlen brechen die Wand (Balancing 29.12.2026): Höhlen zuerst
const HILFE_HOEHLEN_AB = 7;
const HOEHLEN_TEXT = {
  offen: "Kopf hoch! Baupläne aus den Höhlen machen dich jetzt am schnellsten stärker:",
  keineSchluessel: "Kopf hoch! Baupläne aus den Höhlen machen dich jetzt am schnellsten stärker. Um 0:00 Uhr gibt es 3 neue Schlüssel.",
  geholt: "Kopf hoch! Für heute hast du alle Baupläne aus den Höhlen geholt. Um 0:00 Uhr gibt es neue.",
};
const hilfeStand = (za) => {
  const x = lesen(HILFE, {})[za];
  return Array.isArray(x) ? x : [0, 0];
};
const hilfeMerken = (za, x) => merken(HILFE, { ...lesen(HILFE, {}), [za]: x });
export const hilfeNiederlage = (za) => hilfeMerken(za, [hilfeStand(za)[0] + 1, hilfeStand(za)[1]]);
export const hilfeSieg = (za) => hilfeMerken(za, [0, hilfeStand(za)[1]]);
// da = was gerade zu haben ist. Bunker und Schlüssel zuerst: Schild und Ziel-Drohne nennt das Fenster schon bei jeder Niederlage. null = nichts zeigen.
// da.hoehlen = Schlüssel in HOEHLEN_TEXT, zählt nur bei späten Bossen. Dort dürfen die Wege auch leer sein
export function bossHilfe(za, tag, da) {
  const [mal, zuletzt] = hilfeStand(za);
  if (mal < HILFE_AB || zuletzt === tag) return null;
  const spaet = za >= HILFE_HOEHLEN_AB && HOEHLEN_TEXT[da.hoehlen];
  const wege = [
    spaet && da.hoehlen === "offen" && { text: da.schluessel + " Schlüssel für die Höhlen", zeichen: "schluessel", gruppe: "kampf", fenster: "dungeon-fenster" },
    da.geschuetz && { text: "Auto-Geschütz im Bunker ausbauen", zeichen: "waffe", gruppe: "geld", fenster: "bunker-fenster", teil: 3 },
    !spaet && da.schluessel > 0 && { text: da.schluessel + (da.schluessel === 1 ? " Schlüssel für einen Dungeon" : " Schlüssel für Dungeons"), zeichen: "schluessel", gruppe: "kampf", fenster: "dungeon-fenster" },
    da.schild && { text: "Schutzschild einbauen", zeichen: "schild", ...ZUM_SCHILD },
    da.ziel && { text: "Ziel-Drohne ausbauen", zeichen: "drohnen", ...ZUR_DROHNE },
    da.bunker && { text: "Bunker ausbauen", zeichen: "geld", gruppe: "geld", fenster: "bunker-fenster" },
    da.mech && { text: "Mech-Teil ausbauen", zeichen: "mech", gruppe: "held", fenster: "mech-fenster" },
  ].filter(Boolean).slice(0, 2);
  if (!wege.length && !spaet) return null;
  hilfeMerken(za, [mal, tag]);
  if (spaet) return { text: spaet, wege };
  return { text: wege.length > 1 ? "Kopf hoch! Das hast du noch ungenutzt, und beides geht sofort:" : "Kopf hoch! Das hast du noch ungenutzt, und es geht sofort:", wege };
}

// Fähigkeiten-Sätze: nur die Auswahl wird gemerkt, nicht im Spielstand.
export const satz = (n) => {
  const x = lesen("the-game-saetze", {})[n];
  return Array.isArray(x) ? x : null;
};
export const satzMerken = (n, liste) => merken("the-game-saetze", { ...lesen("the-game-saetze", {}), [n]: liste });
export function satzLeiste(vor, faehigkeiten, danach) {
  let box = vor.parentNode.querySelector(".neu-saetze");
  if (!neuAn("saetze")) return box?.remove();
  if (!box) {
    box = document.createElement("div");
    box.className = "neu-saetze";
    box.classList.add("neu-reihe");
    vor.before(box);
  }
  box.innerHTML = "<span>" + schild + "Raketen-Auswahl speichern und mit einem Tipp wechseln</span>";
  for (const n of [1, 2, 3]) {
    const liste = satz(n);
    const laden = document.createElement("button"), sichern = document.createElement("button");
    laden.type = sichern.type = "button";
    laden.className = "knopf klein";
    sichern.className = "knopf klein still";
    laden.textContent = liste ? "Auswahl " + n + " anlegen" : "Auswahl " + n + " (leer)";
    sichern.textContent = "Speichern";
    sichern.setAttribute("aria-label", "Auswahl " + n + " speichern");
    laden.disabled = !liste;
    laden.onclick = () => faehigkeiten.belegen(liste) && danach();
    sichern.onclick = () => (satzMerken(n, faehigkeiten.belegung()), danach());
    box.append(laden, sichern);
  }
}

// Boss-Medaillen: nach der Restzeit beim Sieg. 1 = Bronze, 2 = Silber, 3 = Gold.
export const medaille = (dauer, sekunden) => (dauer <= sekunden / 3 ? 3 : dauer <= (2 * sekunden) / 3 ? 2 : 1);
export function medailleMerken(za, dauer, sekunden) {
  if (!(dauer > 0)) return;
  const alle = lesen("the-game-medaillen", {});
  alle[za] = Math.max(Number(alle[za]) || 0, medaille(dauer, sekunden));
  merken("the-game-medaillen", alle);
}
export function medaillenZeile() {
  if (!neuAn("medaillen")) return "";
  const alle = lesen("the-game-medaillen", {});
  const p = document.createElement("p");
  p.innerHTML = schild + "Boss-Medaillen: ";
  p.append(Array.from({ length: 12 }, (_, i) => i + 1 + " " + (["–", "🥉", "🥈", "🥇"][alle[i + 1]] || "–")).join("  ·  "));
  return p;
}

// Story-Karten. info(za) liefert die Karten eines Zeitalters: [[Titel, Text], ...] oder [].
let info = () => [], offen = null, gemerkt = null;
export const kartenOffen = () => !!offen;
export function kartenQuelle(f) {
  info = f;
}
export function kartenZeigen(za, nr = 0) {
  offen?.remove();
  offen = null;
  const liste = info(za), karte = liste[nr];
  if (!karte) return;
  offen = document.createElement("div");
  offen.setAttribute("role", "dialog");
  // Bild nach festem Muster bilder/geschichte/z01-1.webp; fehlt es, bleibt der Hintergrund des Zeitalters.
  const z = String(za).padStart(2, "0");
  // Sitzt die Mutter am Pult, hat die Karte ein eigenes stehendes Bild (js/pilot.js). data-bild hält den Lampenschein aus css/style.css.
  const bild = "bilder/geschichte/z" + z + "-" + (nr + 1) + ".webp", zeigt = pilotBild(bild);
  if (zeigt !== bild) offen.dataset.bild = bild;
  offen.classList.add("neu-story");
  // „center/cover“ geht nur in der Kurzform background, sonst verwirft der Browser alles
  offen.style.background = "linear-gradient(#0a0d1300 35%,#0a0d13f0 70%)," + (za > 13 ? "" : "url(" + zeigt + ") center/cover,") + "url(bilder/welt2/z" + Math.min(za, 12) + ".jpg) center/cover #06131f";
  offen.innerHTML = "<div>" + schild + (nr + 1) + " / " + liste.length + "</div><h2 style='margin:0'></h2><p style='margin:0'></p>";
  offen.querySelector("h2").textContent = karte[0];
  offen.querySelector("p").textContent = alsPilot(karte[1]);
  for (const [text, klasse, tun] of [["Weiter", "knopf", () => kartenZeigen(za, nr + 1)], ["Überspringen ✕", "knopf still klein", () => kartenZeigen(za, liste.length)]]) {
    const k = document.createElement("button");
    k.type = "button";
    k.className = klasse;
    k.textContent = text;
    k.onclick = tun;
    offen.append(k);
  }
  document.body.append(offen);
  if (zeigt === bild) storyLeben(offen, "z" + z + "-" + (nr + 1)); // die bewegten Figuren gehören zum Bild mit dem Vater
}
// Nur ein neu betretenes Zeitalter zeigt Karten. Wer schon weiter ist, bekommt die alten nicht nachgereicht.
export function kartenPruefen(za) {
  if (gemerkt === null) gemerkt = lesen("the-game-karten", {}).bis || 0;
  if (za <= gemerkt) return;
  const erstes = !gemerkt;
  gemerkt = za;
  merken("the-game-karten", { bis: za });
  if (!erstes && neuAn("karten")) kartenZeigen(za);
}

// Mech-Album: eigene und frühere Mechs farbig, spätere als Schatten. Story-Bilder bis zum erreichten Zeitalter.
export function albumZeigen({ evo, za }) {
  document.getElementById("neu-album")?.remove();
  const a = document.createElement("div");
  a.id = "neu-album";
  a.setAttribute("role", "dialog");
  a.setAttribute("aria-label", "Mech-Album");
  a.innerHTML = '<h2 class="lk-tafel">' + schild + 'Mech-Album</h2><p id="album-zahl">' + Math.min(evo, 12) + "/12</p><div></div><h3>Story-Bilder</h3><div></div>";
  const [mechs, bilder] = a.querySelectorAll("div");
  const zu = document.createElement("button");
  zu.type = "button";
  zu.className = "lk-x";
  zu.setAttribute("aria-label", "Schließen");
  zu.onclick = () => a.remove();
  a.prepend(zu);
  for (let n = 1; n <= 12; n++) {
    const f = document.createElement("figure");
    f.className = n > evo ? "zu" : n === evo ? "wahl" : "";
    // Gesperrt: nur Schloss und Kette, das Bild wird gar nicht erst geladen (Harry 28.12.: man sieht nur, was man hat)
    if (n > evo) f.setAttribute("aria-label", "Gesperrt");
    else f.innerHTML = '<img loading="lazy" alt="" src="bilder/album/mech-' + n + '.webp"><figcaption>Evo ' + n + (n === evo ? " · deiner" : "") + "</figcaption>";
    mechs.append(f);
  }
  for (let z = 1; z <= Math.max(za, gemerkt || 0); z++)
    info(z).forEach(([titel], i) => {
      const k = document.createElement("button");
      k.type = "button";
      const zz = String(z).padStart(2, "0"), w = String(Math.min(z, 12)).padStart(2, "0");
      k.style.backgroundImage = "linear-gradient(#0000 40%,#050e17e0)," + (z > 13 ? "" : "url(" + pilotBild("bilder/geschichte/z" + zz + "-" + (i + 1) + ".webp") + "),") + "url(bilder/welt2/z" + Number(w) + ".jpg)";
      k.textContent = titel;
      k.onclick = () => kartenZeigen(z, i);
      bilder.append(k);
    });
  document.body.append(a);
}

// Schalter im Menü
export function neuListe(karte, stand) {
  const s = document.createElement("section");
  s.className = "tafel";
  s.innerHTML = "<h3>NEW zum Testen</h3>";
  for (const [id, name, satz] of NEU) {
    const l = document.createElement("label");
    l.className = "schalter";
    l.innerHTML = '<input type="checkbox"> <span>' + name + ": " + satz + "</span>";
    const c = l.querySelector("input");
    c.checked = neuAn(id);
    c.onchange = () => neuSchalten(id, c.checked);
    s.append(l);
  }
  const album = document.createElement("button");
  album.type = "button";
  album.id = "neu-album-knopf";
  album.className = "knopf";
  album.textContent = "Mech-Album öffnen";
  album.style.minHeight = "44px";
  album.onclick = () => neuAn("album") && albumZeigen(stand());
  s.append(album);
  const albumDa = () => (album.hidden = !neuAn("album"));
  albumDa();
  s.addEventListener("change", albumDa);
  const nochmal = document.createElement("button");
  nochmal.type = "button";
  nochmal.className = "knopf still";
  nochmal.textContent = "Story-Karten nochmal ansehen";
  const reihe = document.createElement("div");
  reihe.classList.add("neu-reihe");
  nochmal.onclick = () => {
    reihe.replaceChildren(
      ...Array.from({ length: Math.max(1, gemerkt || 1) }, (_, i) => {
        const k = document.createElement("button");
        k.type = "button";
        k.className = "knopf klein";
        k.textContent = i < 12 ? "Zeitalter " + (i + 1) : "Schluss";
        k.onclick = () => kartenZeigen(i + 1);
        return k;
      })
    );
  };
  s.append(nochmal, reihe);
  karte.append(s);
}
