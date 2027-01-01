// Seiten aus dem Artefakt „Hintergründe und Mech“ (Harry 22.12.2026). Jede Seite liegt in einem Schatten-Bereich,
// damit sich ihre Namen und Farben nicht mit css/style.css mischen. Entwurfsbreite 405, wird auf die Fensterbreite skaliert.
import { LEBEN_FLUESSIG } from "./farben.js?v=215";
import { METALLE } from "./look.js?v=215";
import { KNOTEN } from "./forschung.js?v=215";
import { BAUTEILE, MUNITION } from "./bauteile.js?v=215";
import { DROHNEN } from "./drohne.js?v=215";
import { ZIEL_UPDATES } from "./zieldrohne.js?v=215";
import { SCHILD_STUFEN } from "./schild.js?v=215";
import { MECH_PLAENE, TECH_PLAENE } from "./bauplaene.js?v=215";
import { blitzen, zaehlen } from "./tipp.js?v=215";
import { stufenBild, bildHolen } from "./stufenbild.js?v=215";
import { zielRaum } from "./zielraum.js?v=215";
import { pilotBild } from "./pilot.js?v=215";
import { gleiten } from "./bedienung.js?v=215";
import { fehlen } from "./antwort.js?v=215";
import { karte as ausbauKarte, karteHtml as ausbauHtml, knopfUhr, laufText, soviel } from "./ausbau-karte.js?v=215";
import { restKurz } from "./bauzeit.js?v=215";
import { aufstellen, auffahren, ausruesten, buehneHtml, linienZeichnen, neuOffen, platzHtml, titelVon, ueberspringen, vaterSatz, wechseln } from "./zentrale.js?v=215";
import { gebaut as teilGebaut, karteHtml, leuchten, naechster } from "./bauteil-ansicht.js?v=215";
import { teilKlein, teilZeigen } from "./teil-bild.js?v=215";
import { armAuftrag, armTakt } from "./zentrale-arme.js?v=215";
import { holoHtml, holoTakt } from "./zentrale-holo.js?v=215";
import "./intro.js?v=215";

// Preis im Knopf; reicht das Geld nicht einmal für eine Stufe, steht dort, wie viel fehlt
const preisOder = (api, eine, alle = eine) => (api.guthaben() < eine ? fehlen(eine, api.guthaben()) : api.zahl(alle));

// Tafel erst mit fertigem Aussehen zeigen. Lädt eine CSS-Datei nicht (schlechtes Netz): einmal neu anfordern, nach 4 Sekunden trotzdem zeigen
function zeigenWennGeladen(schatten, tafel, letzte) {
  const links = [...schatten.querySelectorAll("link")], zeigen = () => (tafel.hidden = false);
  links.at(letzte ? -1 : 0).addEventListener("load", zeigen);
  for (const l of links) l.addEventListener("error", () => (l.href += "&neu"), { once: true });
  setTimeout(zeigen, 4000);
}
function seiteBauen(fenster, html) {
  const karte = fenster.querySelector(".karte");
  karte.classList.add("artefakt");
  const wirt = document.createElement("div");
  karte.replaceChildren(wirt);
  wirt.dataset.effekte = window.EFFEKTE || "";
  wirt.classList.add("effekt-wirt");
  const schatten = wirt.attachShadow({ mode: "open" });
  schatten.innerHTML = '<link rel="stylesheet" href="css/artefakt-ui.css?v=215"><link rel="stylesheet" href="css/ausbau-karte.css?v=215"><link rel="stylesheet" href="css/karten.css?v=215"><link rel="stylesheet" href="css/holo-b.css?v=215"><link rel="stylesheet" href="css/look.css?v=215"><div class="uhtml einzeln" hidden>' + html + "</div>";
  const tafel = schatten.querySelector(".uhtml");
  zeigenWennGeladen(schatten, tafel);
  // erst im nächsten Bild ändern, sonst meldet der Browser „ResizeObserver loop …“
  new ResizeObserver(() => requestAnimationFrame(() => {
    if (!karte.clientWidth) return;
    tafel.style.zoom = karte.clientWidth / 405;
    tafel.style.setProperty("--platz", (karte.clientHeight * 405) / karte.clientWidth + "px"); // sichtbare Höhe in Entwurfs-Punkten
  })).observe(karte);
  return (s) => schatten.querySelector(s);
}
const txt = (e, t) => {
  if (e.textContent !== t) e.textContent = t;
};
const mal12 = (f) => Array.from({ length: 12 }, (_, i) => f(i)).join("");

const ruhig = () => window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches;
// Erforscht: der Knoten leuchtet weich auf, das Licht läuft über die Linien, dann werden die neu geöffneten Knoten farbig
function aufgehen(feld, von, neue) {
  if (ruhig()) return;
  const kt = feld.querySelectorAll(".kt");
  kt[von].animate([{ filter: "none" }, { filter: "brightness(1.6) drop-shadow(0 0 12px #3fe8ff)", offset: 0.3 }, { filter: "none" }], { duration: 900, easing: "ease-out" });
  for (const n of neue) {
    feld.querySelectorAll(`path[data-v="${von}"][data-n="${n}"]`).forEach((l) => l.animate([{}, { stroke: "#eaffff", offset: 0.4 }, {}], { duration: 1100, delay: 150, fill: "backwards", easing: "ease-out" }));
    kt[n].animate([{ filter: "grayscale(1) brightness(.55)", scale: 1 }, { filter: "brightness(1.35)", scale: 1.1, offset: 0.55 }, { filter: "none", scale: 1 }], { duration: 900, delay: 450, fill: "backwards", easing: "ease-in-out" });
  }
}
// Funke in den Leitungen des gewählten Knotens, immer zu ihm hin. <polyline>, weil jeder <path> als Verbindung zählt.
// Neu gebaut nur bei anderer Wahl oder anderen Leitungen, sonst begänne er bei jedem Zeichnen von vorn.
function funken(felder, za, wahl) {
  felder.forEach((p, z) => {
    const rohre = z !== za ? [] : [...p.querySelectorAll("path.rohr")].filter((l) => l.style.display !== "none");
    let an = rohre.filter((l) => +l.dataset.n === wahl);
    const hinein = an.length > 0;
    if (!hinein) an = rohre.filter((l) => +l.dataset.v === wahl); // Startknoten: rückwärts zu ihm
    const stand = an.map((l) => l.dataset.v + ">" + l.dataset.n).join();
    if ((p.dataset.funke || "") === stand) return;
    p.dataset.funke = stand;
    p.querySelectorAll(".funke").forEach((f) => f.remove());
    for (const l of an) {
      const [x, y, knick, x2, y2] = l.getAttribute("d").match(/-?[\d.]+/g);
      const punkte = [`${x},${y}`, `${x},${knick}`, `${x2},${knick}`, `${x2},${y2}`];
      if (!hinein) punkte.reverse();
      for (const art of ["funke hof", "funke"]) {
        const f = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
        f.setAttribute("points", punkte.join(" "));
        f.setAttribute("class", art);
        f.setAttribute("pathLength", "100");
        l.parentNode.append(f);
      }
    }
  });
}
export function techSeite(fenster, api) {
  const fo = api.forschung;
  const q = seiteBauen(
    fenster,
    '<section id="tech-seite"><div id="toben"><div id="tkopf"><span class="ik" style="--i:0"></span><span><b class="go" id="tpunkte"></b><small>Baum fertig = nächster öffnet</small></span><span id="tstand"><b></b><small></small></span></div>' +
      '<div id="treiter" role="tablist">' + mal12((i) => `<button class="tr" role="tab" type="button" aria-label="Zeitalter ${i + 1}"><i style="background-position:${-22 * i}px 0"></i><span>${i + 1}</span></button>`) + "</div>" +
      '<div id="tfeld"><div id="tbaum">' + mal12(() => '<div class="tp"><div class="tin"><svg class="tlinien" viewBox="0 0 405 482" preserveAspectRatio="none" aria-hidden="true">' +
      KNOTEN.map((k, i) => [...k.vor, ...k.vor.flatMap((v) => KNOTEN[v].vor)].flatMap((v) => ["rand", "rohr"].map((art) => `<path class="${art}" data-v="${v}" data-n="${i}" d="M${KNOTEN[v].x} ${KNOTEN[v].y}V${KNOTEN[v].y - 48}H${k.x}V${k.y}"/>`)).join("")).join("") +
      "</svg>" + KNOTEN.map((k, i) => `<button class="kt" type="button" style="left:${k.x}px;top:${(k.y / 482) * 100}%"><i style="background-position:${-66 * i}px 0"></i><span>${k.name}</span><b></b></button>`).join("") + "</div></div>") + "</div></div></div>" +
      '<div id="tkarte"><div><span class="h" id="tname"></span><br><span class="mu" id="tinfo"></span></div><button class="mal" type="button">×1</button><button class="mal" type="button">×12</button><button class="mal" type="button">MAX</button><button class="kn lk-haupt" id="forschen" type="button">Forschen<small id="tkosten"></small></button></div></section>',
  );
  let za = null, wahl = 0, menge = 0, wischt = 0, lief = null;
  const zu = (z) => !fo.offen(z) && !fo.summe(z);
  const zuText = (z) => (z < api.zeitalterNummer() ? "Erst Baum " + (fo.baum() + 1) + " ganz ausbauen" : "Kommt mit Zeitalter " + (z + 1));
  // Warum der gewählte Knoten noch nicht geht, sonst ""
  const sperre = () => (!fo.offen(za) ? "Erst Baum " + (fo.baum() + 1) + " ganz ausbauen" : !fo.hatPlan(za, wahl) ? "🔒 Bauplan fehlt" : fo.erreichbar(za, wahl) ? "" : "Erst " + fo.vor(wahl).map((v) => fo.knoten(v).name).join(" oder ") + " erforschen");
  const MENGEN = [1, 12, Infinity];
  const reiter = [...q("#treiter").children], felder = [...q("#tbaum").children], mengen = [...q("#tkarte").querySelectorAll(".mal")];
  function zeichnen() {
    if (za === null) za = Math.min(fo.baum(), api.zeitalterNummer() - 1);
    const k = fo.knoten(wahl), st = fo.stufe(za, wahl), n = fo.kaufbar(za, wahl, MENGEN[menge]), gz = fo.gesperrt(wahl), frei = !gz && !sperre() && st < 12;
    zaehlen(q("#tpunkte"), api.guthaben(), api.zahl);
    // dieselbe Münze wie oben statt Atom-Zeichen (Tester 31.12.); volle Adresse, sonst sucht css/ sie im falschen Ordner
    q("#tpunkte").style.setProperty("--muenze", api.geldBild().replace(/url\("?([^")]+)"?\)/, (_, u) => `url("${new URL(u, document.baseURI)}")`));
    txt(q("#tstand").firstChild, "Level " + fo.summe(za) + "/" + fo.summeMax());
    txt(q("#tstand").lastChild, "Baupläne " + api.bauplaene.tech() + "/" + TECH_PLAENE);
    reiter.forEach((b, i) => {
      b.setAttribute("aria-selected", i === za);
      b.classList.toggle("zu", !fo.offen(i));
      b.classList.toggle("neu", fo.moeglichIn(i) > 0);
    });
    // Neue Spieler sehen nur, was da ist, und den nächsten Baum. Schon erforschte Stufen bleiben immer sichtbar.
    const letzter = Math.max(fo.baum(), api.zeitalterNummer() - 1, ...reiter.map((_, i) => (fo.summe(i) ? i : 0))) + 1;
    [reiter, felder].forEach((l) => l.forEach((b, i) => (b.style.display = i > letzter ? "none" : "")));
    const weiter = fo.naechster(za);
    felder.forEach((p, z) => {
      p.classList.toggle("zu", zu(z));
      p.dataset.zu = zuText(z);
      p.querySelectorAll(".kt").forEach((b, i) => {
        const s = fo.stufe(z, i);
        b.hidden = !fo.sichtbar(z, i);
        const a = fo.knoten(i);
        txt(b.children[1], a.name);
        b.firstElementChild.style.backgroundPosition = -66 * a.bild + "px 0";
        txt(b.lastElementChild, fo.gesperrt(i) || fo.hatPlan(z, i) ? s + "/12" : "🔒 Plan");
        b.classList.toggle("leer", !s);
        b.classList.toggle("schloss", !s && (!!fo.gesperrt(i) || !fo.hatPlan(z, i) || !fo.erreichbar(z, i)));
        b.classList.toggle("bereit", fo.kaufbar(z, i, 1) > 0);
        b.classList.toggle("up", fo.kaufbar(z, i, 1) > 0);
        b.classList.toggle("naechster", z === za && i === weiter);
        b.classList.toggle("wahl", z === za && i === wahl);
        b.setAttribute("aria-pressed", z === za && i === wahl);
      });
      p.querySelectorAll("path").forEach((l) => {
        const i = +l.dataset.n;
        l.style.display = fo.vor(i).includes(+l.dataset.v) && fo.sichtbar(z, +l.dataset.v) && fo.sichtbar(z, i) ? "" : "none";
        l.classList.toggle("an", fo.stufe(z, i) > 0);
      });
    });
    funken(felder, za, wahl);
    const baum = q("#tbaum"), ziel = felder[za].offsetLeft - felder[0].offsetLeft;
    if (!wischt && baum.clientWidth && Math.abs(baum.scrollLeft - ziel) > 4) baum.scrollTo({ left: ziel });
    txt(q("#tname"), k.name + " " + st + "/12");
    const platz = wahl === 0 ? api.raketenPlatz() : 0;
    txt(q("#tinfo"), gz || (sperre() ? k.text + ". " + (fo.offen(za) && !fo.hatPlan(za, wahl) ? "Fundort: " + api.bauplaene.quellenText("tech") + "." : "") : "+" + String(+(k.prozent * st).toFixed(1)).replace(".", ",") + " % " + k.text + (k.dazu ? ", " + (k.dazuJe > 0 ? "+" : "−") + String(+Math.abs(k.dazuJe * st).toFixed(1)).replace(".", ",") + " % " + k.dazu : "")) + sperre() + (platz ? " · Raketen-Platz: Baum " + platz : ""));
    txt(q("#tkosten"), gz ? "Gesperrt" : !fo.hatPlan(za, wahl) ? "🔒 Bauplan fehlt" : st >= 12 ? "Fertig" : !frei ? "Gesperrt" : preisOder(api, fo.kosten(za, wahl, 1), fo.kosten(za, wahl, Math.max(1, n))));
    q("#forschen").classList.toggle("arm", !n);
    // Wartezeit (Harry 01.01.2027): Restzeit im Knopf und am Knoten, sonst die Dauer neben dem Preis
    const lauf = api.ausbauLauf(), uhr = !gz && st < 12 && !sperre() ? laufText(lauf, "tech", [za, wahl]) : null;
    if (uhr) txt(q("#tkosten"), uhr.text), q("#forschen").classList.add("arm");
    else if (n) txt(q("#tkosten"), api.zahl(fo.kosten(za, wahl, n)) + " · " + restKurz(api.bauzeit(st, n)));
    knopfUhr(q("#forschen"), uhr);
    // Erste Stufe fertig: die Knoten dahinter gehen auf
    if (lief && !lauf && fo.stufe(...lief.i) === lief.n) aufgehen(felder[lief.i[0]], lief.i[1], KNOTEN.map((_, i) => i).filter((i) => fo.vor(i).includes(lief.i[1]) && !fo.stufe(lief.i[0], i) && fo.sichtbar(lief.i[0], i)));
    lief = lauf?.art === "tech" ? lauf : null;
    felder.forEach((p, z) => p.querySelectorAll(".kt").forEach((b, i) => {
      const hier = lauf?.art === "tech" && lauf.i[0] === z && lauf.i[1] === i;
      b.classList.toggle("laeuft", hier);
      if (hier) txt(b.lastElementChild, restKurz(lauf.rest));
    }));
    mengen.forEach((m, i) => m.setAttribute("aria-pressed", i === menge));
  }
  reiter.forEach((b, i) =>
    b.addEventListener("click", () => {
      // Schon erforschte Stufen späterer Bäume darf man ansehen
      if (zu(i)) return api.meldung(zuText(i));
      za = i;
      wahl = 0;
      zeichnen();
    }),
  );
  felder.forEach((p, z) => p.querySelectorAll(".kt").forEach((b, i) => b.addEventListener("click", () => (zu(z) ? api.meldung(zuText(z)) : ((za = z), (wahl = i), zeichnen())))));
  q("#tbaum").addEventListener("scroll", () => {
    clearTimeout(wischt);
    wischt = setTimeout(() => {
      const br = felder[1].offsetLeft - felder[0].offsetLeft;
      if (!br) return (wischt = 0);
      const z = Math.max(0, Math.min(11, Math.round(q("#tbaum").scrollLeft / br)));
      if (z !== za) (za = z), (wahl = 0);
      zeichnen();
      wischt = 0;
    }, 160);
  });
  mengen.forEach((b, i) => b.addEventListener("click", () => ((menge = i), zeichnen())));
  q("#forschen").addEventListener("click", () => {
    if (fo.gesperrt(wahl)) return api.meldung(fo.gesperrt(wahl));
    if (fo.stufe(za, wahl) >= 12) return api.meldung("Schon auf Stufe 12");
    if (sperre()) return api.meldung(sperre() + (fo.hatPlan(za, wahl) || !fo.offen(za) ? "" : ". Fundort: " + api.bauplaene.quellenText("tech")));
    if (api.ausbauLauf()) return api.meldung("Erst fertig warten: noch " + restKurz(api.ausbauLauf().rest));
    const n = fo.forschen(za, wahl, MENGEN[menge]);
    api.zaehlen("forschung", n);
    if (!n) return api.meldung("Zu wenig Geld");
    zeichnen();
    api.geaendert();
  });
  return zeichnen;
}

// ---------- Geld ----------

const G44 = (x, y, art = "") => `<i class="g ${art}" style="--x:${x};--y:${y}"></i>`;
const kachel = (x, y, name) => `<button class="kl" type="button">${G44(x, y)}<span>${name}</span><b></b></button>`;
const kinder = (e) => [...e.children];
const vorzeichen = (e, v) => {
  e.classList.toggle("plus", v >= 0);
  e.classList.toggle("minus", v < 0);
};
const proz = (v) => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(1).replace(".", ",") + " %";

export function haushaltSeite(fenster, api) {
  const { haushalt, zahl } = api;
  const wert = (x, name) => `<div class="wt">${G44(x, 0)}<div><span class="mu">${name}</span><br><b></b></div></div>`;
  const q = seiteBauen(
    fenster,
    '<section id="geld-seite"><div class="gs an" id="haushalt"><div id="strasse"><div id="hhaus"><i class="hb"></i><span class="h">Zuhause</span></div><div id="hfirma"><i class="hb"></i><span class="h"></span></div></div>' +
      '<div class="zl" id="hjob"><i class="hb"></i><div><span class="h"></span><br><span class="mu"></span></div><b></b></div>' +
      `<div class="zl" id="hfkarte">${G44(1, 0)}<div><span class="h"></span><br><span class="mu"></span></div><button class="kn" id="hbau" type="button"><span></span><small></small></button></div>` +
      `<div id="hwerte">${wert(0, "Einnahmen")}${wert(2, "")}${wert(3, "Sparzins")}${wert(4, "Schulden")}</div>` +
      '<div class="fuss" id="hsumme"><span>Übrig pro Stunde</span><b class="go"></b></div></div></section>',
  );
  q("#hbau").addEventListener("click", () => {
    if (!api.frei("firma")) return api.meldung("Die Firma kommt mit Zeitalter " + api.abZeitalter("firma"));
    if (haushalt.firmaVoll()) return api.meldung("Höchste Stufe");
    if (!haushalt.firmaAusbauen()) return api.meldung("Zu wenig Geld");
    zeichnen();
    api.geaendert();
  });
  function zeichnen() {
    const z = api.zeitalterNummer(), j = haushalt.job(), h = api.stand(), bremse = 1 - haushalt.bremse();
    const lohn = haushalt.gehaltProMinute() * 60, ertrag = haushalt.firmaEinkommenProMinute() * 60, zins = haushalt.zinsProTag();
    const ein = (lohn + ertrag) * bremse, firmaDa = api.frei("firma"), voll = haushalt.firmaVoll();
    q("#haushalt").style.setProperty("--za", z - 1);
    txt(q("#hfirma .h"), j.firma);
    q("#hfirma").style.filter = h.firma ? "" : "grayscale(1) brightness(.45)";
    txt(q("#hjob .h"), j.job);
    txt(q("#hjob .mu"), "Dein Job in Zeitalter " + z);
    txt(q("#hjob>b"), "+" + zahl(lohn) + " / Std.");
    txt(q("#hfkarte .h"), j.firma);
    txt(q("#hfkarte .mu"), !firmaDa ? "Kommt mit Zeitalter " + api.abZeitalter("firma") : h.firma ? "Stufe " + h.firma + ", +" + zahl(ertrag) + " / Std." : "Noch nicht gegründet");
    txt(q("#hbau span"), h.firma ? "Ausbauen" : "Gründen");
    txt(q("#hbau small"), !firmaDa ? "Gesperrt" : voll ? "Fertig" : preisOder(api, haushalt.firmaKosten()));
    q("#hbau").classList.toggle("arm", !firmaDa || voll || api.guthaben() < haushalt.firmaKosten());
    const w = kinder(q("#hwerte")).map((e) => e.querySelector("b"));
    txt(w[0], zahl(ein) + " / Std.");
    txt(q("#hwerte").children[1].querySelector(".mu"), j.rechnungen);
    txt(w[1], zahl(haushalt.rechnungProStunde()) + " / Std.");
    txt(w[2], api.frei("bank") ? (zins * 100).toFixed(1).replace(".", ",") + " % am Tag" : "ab Zeitalter " + api.abZeitalter("bank"));
    txt(w[3], h.schulden > 0 ? zahl(h.schulden) : "Keine");
    const rest = ein + haushalt.zinsenProTag() / 24 - haushalt.rechnungProStunde();
    txt(q("#hsumme b"), (rest < 0 ? "−" : "+") + zahl(Math.abs(rest)));
  }
  return zeichnen;
}

const AKTIEN = ["Feuerstein", "Mammutmilch", "Muschel & S.", "Banana Bank", "Kuhfladen", "Bronze-Bros", "Krösus Gold", "MoonCoin"];

export function tradingSeite(fenster, api) {
  const { farm, zahl } = api;
  const q = seiteBauen(
    fenster,
    '<section id="geld-seite"><div class="gs an" id="trading"><div id="twerte">' + AKTIEN.map((n, i) => kachel(i, 1, n)).join("") + "</div>" +
      '<div id="tchart"><div id="tkurs"><span class="h"></span><b></b><em></em></div><i class="g" id="ttier"></i><svg viewBox="0 0 389 190" preserveAspectRatio="none" aria-hidden="true"><path class="fl"/><path class="ln"/></svg></div>' +
      `<div id="tnews">${G44(7, 0)}<span>Der Markt ist ruhig</span></div>` +
      '<div class="zl" id="tdepot"><div><span class="h"></span><br><span class="mu"></span></div><b></b></div>' +
      '<div id="tknopf"><button class="mal" type="button">×1</button><button class="mal" type="button">×12</button><button class="mal" type="button">MAX</button><button class="kn kauf" id="tkauf" type="button">Kaufen<small></small></button><button class="kn verk" id="tverk" type="button">Verkaufen<small></small></button></div></div></section>',
  );
  const MENGEN = [1, 12, Infinity], tasten = kinder(q("#twerte")), mengen = [...q("#tknopf").querySelectorAll(".mal")];
  let wahl = 0, menge = 0;
  const komma = (n) => (n < 1000 ? n.toFixed(2).replace(".", ",") : zahl(n));
  const wandel = (id) => {
    const v = farm.verlauf(id);
    return v.length > 1 ? (v[v.length - 1] / v[0] - 1) * 100 : 0;
  };
  const kaufbar = (w) => Math.min(MENGEN[menge], Math.floor(api.guthaben() / farm.preis(w.id)));
  const verkaufbar = (w) => Math.min(MENGEN[menge], farm.depot(w.id).stueck);
  function zeichnen() {
    const alle = farm.alleWerte(), w = alle[wahl], p = farm.preis(w.id), d = wandel(w.id), v = farm.verlauf(w.id), depot = farm.depot(w.id);
    tasten.forEach((b, i) => {
      const offen = farm.offen(alle[i]), x = wandel(alle[i].id);
      b.classList.toggle("leer", !offen);
      txt(b.lastElementChild, offen ? proz(x) : "ab ZA " + alle[i].ab);
      vorzeichen(b.lastElementChild, x);
      b.classList.toggle("wahl", i === wahl);
      b.setAttribute("aria-pressed", i === wahl);
    });
    txt(q("#tkurs .h"), w.name);
    txt(q("#tkurs b"), komma(p));
    txt(q("#tkurs em"), proz(d));
    vorzeichen(q("#tkurs em"), d);
    q("#ttier").style.cssText = "--x:" + (d >= 0 ? 5 : 6) + ";--y:0";
    const lo = Math.min(...v), hi = Math.max(...v);
    const l = v.map((y, i) => ((i * 389) / Math.max(1, v.length - 1)).toFixed(1) + " " + (180 - ((y - lo) / (hi - lo || 1)) * 165).toFixed(1)).join("L");
    q("#tchart").style.setProperty("--f", d >= 0 ? "#34d399" : "#f87171");
    q("#tchart .ln").setAttribute("d", l ? "M" + l : "");
    q("#tchart .fl").setAttribute("d", l ? "M" + l + "L389 190L0 190Z" : "");
    txt(q("#tdepot .h"), depot.short ? "Alte Short-Wette" : "Depot: " + zahl(depot.stueck) + " Stück");
    txt(q("#tdepot .mu"), depot.short ? "Verkaufen schließt sie" : depot.stueck ? "Gekauft für " + komma(depot.einstieg) + " je Stück" : "Noch nichts gekauft");
    txt(q("#tdepot>b"), (depot.gewinn < 0 ? "−" : depot.gewinn > 0 ? "+" : "") + zahl(Math.abs(depot.gewinn)));
    vorzeichen(q("#tdepot>b"), depot.gewinn);
    mengen.forEach((m, i) => m.setAttribute("aria-pressed", i === menge));
    const k = kaufbar(w), n = verkaufbar(w);
    txt(q("#tkauf small"), !farm.offen(w) ? "ab Zeitalter " + w.ab : k ? zahl(k) + " für " + komma(k * p) : fehlen(p, api.guthaben()));
    txt(q("#tverk small"), depot.short ? "Short schließen" : n ? zahl(n) + " für " + komma(n * p) : "Nichts da");
  }
  tasten.forEach((b, i) => b.addEventListener("click", () => ((wahl = i), zeichnen())));
  mengen.forEach((b, i) => b.addEventListener("click", () => ((menge = i), zeichnen())));
  const fertig = () => (zeichnen(), api.geaendert());
  q("#tkauf").addEventListener("click", () => {
    const w = farm.alleWerte()[wahl], n = kaufbar(w);
    if (!farm.offen(w)) return api.meldung("Kommt mit Zeitalter " + w.ab);
    if (!n || !farm.eroeffnen(w.id, "long", n * farm.preis(w.id))) return api.meldung("Zu wenig Geld");
    fertig();
  });
  q("#tverk").addEventListener("click", () => {
    const w = farm.alleWerte()[wahl], erg = farm.verkaufen(w.id, verkaufbar(w));
    if (erg === null) return api.meldung("Du hast keine Stücke");
    api.meldung("Verkauft: " + (erg < 0 ? "−" : "+") + zahl(Math.abs(erg)) + " Gewinn");
    fertig();
  });
  return (nachricht) => {
    if (nachricht) txt(q("#tnews span"), nachricht);
    zeichnen();
  };
}

// Text und Knopf eines Teils (Bauplan schaltet frei, Geld levelt), gleich für Mining und Zeitmaschine.
function teilZustand(api, id) {
  const teile = api.teile, g = teile.besteQ(id), l = teile.level(id);
  return { g, l, bereit: teile.baubar(id), knopf: g < 0 ? "Gesperrt" : "Ausbauen", klein: teile.fertig(id) ? "Fertig" : teile.fehltPlan(id) ? "🔒 Bauplan fehlt" : preisOder(api, teile.kosten(id)),
    prozent: String(Math.round(teile.prozent(id) * 10) / 10).replace(".", ","), name: g < 0 ? "🔒 Plan" : "Lv " + l };
}
function teilAusbauen(api, id, danach) {
  if (api.teile.fertig(id)) return api.meldung("Schon auf höchster Stufe");
  if (api.teile.fehltPlan(id)) return api.meldung("🔒 Bauplan fehlt. Fundort: " + api.bauplaene.quellenText("teil") + ". Zeitmaschine ab Zeitalter 10, Mining ab Zeitalter 12");
  if (!api.teile.ausbauen(id)) return api.meldung("Zu wenig Geld");
  danach();
  api.geaendert();
}

export function miningSeite(fenster, api) {
  const { farm, teile, zahl } = api;
  const RECHNER = ["Netbook", "Laptop", "Tower-PC", "Büro-PC", "Profi-PC", "Gaming-PC", "2× Grafik", "Grafik-Rig", "Schrank", "Server", "Halle", "Miner"], RECHNER_BILD = [[0, 2], [0, 7], [1, 7], [1, 2], [2, 7], [2, 2], [3, 7], [3, 2], [4, 7], [4, 2], [5, 7], [5, 2]];
  const STROM = ["Steckdose", "Balkon", "Windrad", "Solar", "Solarpark", "Windpark", "Biogas", "Wasser", "Staudamm", "Erdwärme", "Fusion", "Kraftwerk"];
  const STROM_BILD = [[6, 2], [0, 6], [1, 6], [7, 2], [2, 6], [3, 6], [4, 6], [0, 3], [5, 6], [6, 6], [7, 6], [1, 3]], R = RECHNER.length, S = STROM.length, TEILE = ["Öko-Strom", "Rechnerteil", "Netzteil", "Kühlung", "Internet", "Regal"];
  const TEIL_ID = ["mi-oekostrom", "mi-rechnerteil", "mi-netzteil", "mi-kuehlung", "mi-internet", "mi-regal"], AUSBAU = [null, null, "netzteil", "kuehlung", "internet", "regale"];
  const q = seiteBauen(
    fenster,
    '<section id="geld-seite"><div class="gs an" id="mining"><div id="mraum"></div><div id="mzeile"><span><span class="mu">Ertrag</span> <b class="go"></b></span><span><span class="mu">Strom</span> <b></b></span><span><span class="mu">Plätze</span> <b></b></span></div>' +
      '<div class="kr" id="mrechner">' + RECHNER.map((n, i) => kachel(...RECHNER_BILD[i], n)).join("") + '</div><div class="kr vier" id="mstrom">' + STROM.map((n, i) => kachel(...STROM_BILD[i], n)).join("") + '</div><div class="kr" id="mteile">' + TEILE.map((n, i) => kachel(2 + i, 3, n)).join("") + "</div>" +
      '<div class="zl" id="mkarte"><div><span class="h"></span><br><span class="mu"></span></div><button class="kn" id="mkauf" type="button"><span></span><small></small></button></div></div></section>',
  );
  let wahl = 0, raum = null;
  const tasten = [...kinder(q("#mrechner")), ...kinder(q("#mstrom")), ...kinder(q("#mteile"))];
  // Strompreise liegen oft unter 1, zahl() würde sie auf 0 runden.
  const preisText = (x) => (x >= 100 ? zahl(x) : x.toLocaleString("de-DE", { maximumSignificantDigits: 3 }));
  function zeichnen() {
    const re = farm.rechnerListe(), strom = farm.energieListe(), kosten = farm.stromProStunde(), z = kinder(q("#mzeile")).map((e) => e.lastElementChild);
    txt(z[0], farm.allesVerteilt() ? "alle 21 Mio. ₿ voll" : api.btc(farm.btcProStunde()) + " ₿ / Std.");
    txt(z[1], farm.allesVerteilt() ? "aus" : farm.stromFehlt() ? "Geld fehlt" : kosten > 0 ? "−" + preisText(kosten) + " / Std." : "0 / Std.");
    txt(z[2], farm.anzahlRechner() + " / " + farm.plaetze());
    const jetzt = re.map((r) => r.anzahl).join();
    if (jetzt !== raum) {
      raum = jetzt;
      let platz = 0, html = "";
      // 4 Regale mit je 5 Böden und 2 Rechnern je Boden, die stärksten zuerst
      for (let i = re.length - 1; i >= 0; i--)
        for (let m = 0; m < re[i].anzahl && platz < 40; m++, platz++) {
          const s = platz >> 1;
          html += `<i class="g lauf" style="--x:${RECHNER_BILD[i][0]};--y:${RECHNER_BILD[i][1]};left:${[0.207, 0.402, 0.6, 0.796][s % 4] * 405 + (platz % 2 ? 12 : -12)}px;top:${[0.387, 0.4975, 0.608, 0.719, 0.82][4 - (s >> 2)] * 225.8}px;animation-delay:-${(platz * 0.37) % 1.6}s"></i>`;
        }
      q("#mraum").innerHTML = html;
    }
    tasten.forEach((b, i) => {
      b.classList.toggle("wahl", i === wahl);
      b.setAttribute("aria-pressed", i === wahl);
    });
    kinder(q("#mrechner")).forEach((b, i) => {
      txt(b.lastElementChild, re[i].offen ? "×" + re[i].anzahl : "ZA " + re[i].ab);
      b.classList.toggle("leer", !re[i].anzahl);
    });
    kinder(q("#mstrom")).forEach((b, i) => {
      txt(b.lastElementChild, preisText(strom[i].preisJeWattStunde) + " / Wh");
      b.classList.toggle("leer", i > farm.energieStufe());
      b.style.setProperty("--q", i === farm.energieStufe() ? "#10B981" : "#2A3346");
    });
    kinder(q("#mteile")).forEach((b, i) => {
      const t = teilZustand(api, TEIL_ID[i]);
      // Ausbau (bis 12) steht vorn, sonst zeigt „Lv 12“ das Bauteil und die Plätze bleiben rätselhaft (Harry 26.12.)
      txt(b.lastElementChild, AUSBAU[i] ? "St. " + farm.teilStufe(AUSBAU[i]) + "/" + farm.teilMax() : t.name);
      b.style.setProperty("--q", t.g < 0 ? "#3a465c" : api.farbe(t.g));
    });
    const [name, info, knopf, klein, arm] = karte();
    txt(q("#mkarte .h"), name);
    txt(q("#mkarte .mu"), info);
    txt(q("#mkauf span"), knopf);
    txt(q("#mkauf small"), klein);
    q("#mkauf").classList.toggle("arm", arm);
  }
  function karte() {
    const geld = api.guthaben();
    if (wahl < R) {
      const r = farm.rechnerListe()[wahl], p = farm.rechnerPreis(r);
      return [r.name, "Leistung " + zahl(r.hash) + ", braucht " + String(r.watt).replace(".", ",") + " W", "Kaufen", r.offen ? zahl(p) : "ab Zeitalter " + r.ab, !r.offen || geld < p || farm.allesVerteilt()];
    }
    if (wahl < R + S) {
      const i = wahl - R, s = farm.energieListe()[i], da = i <= farm.energieStufe();
      return [s.name, "Strom kostet " + preisText(s.preisJeWattStunde) + " je Wattstunde", da ? "Gekauft" : "Kaufen", da ? "Fertig" : zahl(s.kauf), da || geld < s.kauf || farm.allesVerteilt()];
    }
    const i = wahl - R - S, t = teilZustand(api, TEIL_ID[i]), aus = AUSBAU[i], name = teile.alle().find((x) => x.id === TEIL_ID[i]).name;
    const bonus = t.g < 0 ? "Bauplan fehlt" : "Qualität " + (t.g + 1) + ", Level " + t.l + "/12, +" + t.prozent + " % Leistung";
    if (t.bereit || !aus) return [name, bonus, t.knopf, t.klein, !t.bereit];
    const st = farm.teilStufe(aus), voll = st >= farm.teilMax();
    return [name + " Stufe " + st, farm.teileListe().find((x) => x.id === aus).text + ", " + bonus, voll ? "Fertig" : "Ausbauen", voll ? "Höchste Stufe" : zahl(farm.teilKosten(aus)), voll || geld < farm.teilKosten(aus)];
  }
  tasten.forEach((b, i) => b.addEventListener("click", () => ((wahl = i), zeichnen())));
  q("#mkauf").addEventListener("click", () => {
    let fehler;
    if (wahl < R) fehler = farm.rechnerKaufen(farm.rechnerListe()[wahl]);
    else if (wahl < R + S) fehler = farm.energieKaufen(wahl - R);
    else {
      const i = wahl - R - S;
      if (!AUSBAU[i] || teile.baubar(TEIL_ID[i])) return teilAusbauen(api, TEIL_ID[i], zeichnen);
      fehler = farm.teilKaufen(AUSBAU[i]);
    }
    if (fehler) return api.meldung(fehler);
    zeichnen();
    api.geaendert();
  });
  return zeichnen;
}

// ---------- Zeitreise ----------

export function zeitreiseSeite(fenster, api) {
  const { teile } = api, ids = teile.alle().filter((t) => t.gruppe === "zeit");
  const q = seiteBauen(
    fenster,
    '<section id="zeit-seite"><div id="zkopf"><span class="h go"></span><b id="zpunkte" class="go" title="Neue Perma-Punkte"></b><span id="zperma"></span></div><div id="zbuehne"><i id="zmaschine"></i><i id="zwirbel"></i><span class="h" id="zstand"></span></div>' +
      '<div class="kr" id="zteile">' + ids.map((t) => `<button class="kl" type="button">${G44(t.nr % 8, t.nr < 8 ? 4 : 5)}<span>${t.name}</span><em></em><small>${t.kurz || t.text}</small><b></b></button>`).join("") + "</div>" +
      '<div class="zl" id="zkarte"><div><span class="h"></span><br><span class="mu"></span></div><button class="kn" id="zbau" type="button"><span></span><small></small></button></div>' +
      '<div id="zsprung"><div><span>Alles bleibt</span><span id="zgegner"></span><span>Start in Zeitalter 1</span></div><button class="kn lk-haupt" id="zstart" type="button">Zeitreise<small></small></button></div></section>',
  );
  let wahl = 0;
  const karten = kinder(q("#zteile"));
  function zeichnen() {
    const da = ids.filter((t) => teile.besteQ(t.id) >= 0).length, auf = api.zeitreiseFrei();
    txt(q("#zkopf .h"), "Zeitreisen: " + api.zeitreisen() + (api.zeitreisen() ? ", Level " + api.reise().level + " (Ertrag +" + Math.round((api.reise().ertrag - 1) * 100) + " %)" : ""));
    txt(q("#zperma"), api.permaPunkte() + " Perma-Punkte");
    q("#zmaschine").style.setProperty("--m", da === ids.length ? 2 : da ? 1 : 0);
    q("#zwirbel").classList.toggle("an", da === ids.length);
    txt(q("#zstand"), da === ids.length ? "Zeitmaschine läuft" : da + "/" + ids.length + " Teile");
    karten.forEach((b, i) => {
      const t = teilZustand(api, ids[i].id);
      txt(b.lastElementChild, t.name);
      txt(b.children[2], "+" + (t.g < 0 ? 0 : t.prozent) + " %");
      b.classList.toggle("leer", t.g < 0);
      b.classList.toggle("up", !!t.bereit);
      b.style.setProperty("--q", t.g < 0 ? "#3a465c" : api.farbe(t.g));
      b.classList.toggle("wahl", wahl === i);
      b.setAttribute("aria-pressed", wahl === i);
    });
    const t = teilZustand(api, ids[wahl].id);
    txt(q("#zkarte .h"), ids[wahl].name);
    txt(q("#zkarte .mu"), t.g < 0 ? "Bauplan fehlt noch, bringt " + ids[wahl].text : "Qualität " + (t.g + 1) + ", Level " + t.l + "/12, +" + t.prozent + " % " + ids[wahl].text);
    txt(q("#zbau span"), t.knopf);
    txt(q("#zbau small"), t.klein);
    q("#zbau").classList.toggle("arm", !t.bereit);
    txt(q("#zpunkte"), "+" + api.neuePunkte());
    txt(q("#zgegner"), api.gegnerFaktor() > 1 ? "Gegner ×" + api.gegnerFaktor().toFixed(2).replace(".", ",") : "Gegner gleich stark");
    q("#zstart").classList.toggle("zu", !auf);
    txt(q("#zstart small"), auf ? "starten" : "nach Boss 12");
  }
  karten.forEach((b, i) => b.addEventListener("click", () => ((wahl = i), zeichnen())));
  q("#zbau").addEventListener("click", () => teilAusbauen(api, ids[wahl].id, zeichnen));
  q("#zstart").addEventListener("click", () => (api.zeitreiseFrei() ? api.zeitreise() : api.meldung("Die Zeitreise öffnet sich nach dem Boss von Zeitalter 12")));
  return zeichnen;
}

// ---------- Mech ----------

// Aussehen: drei Farben und ein neutrales Metall, getrennt wählbar. Gesperrt = ein Schloss ohne Bild, Name und Nummer.
const LOOK = [["rahmen", "Rahmen"], ["metall", "Metall"], ["schrift", "Schrift"], ["schildFarbe", "Schild"]];
const SCHLOSS = '<button class="lk-feld lk-zu" type="button" aria-label="Gesperrt">🔒</button>';

export function mechSeite(fenster, api) {
  const { bauteile: bt, drohne: dr, zahl } = api;
  const dez = (v) => (v < 0 ? "−" : "+") + String(Math.round(Math.abs(v) * 100) / 100).replace(".", ",") + " %";
  const p = (v) => String(Math.round(v * 1000) / 10).replace(".", ",") + " %";
  const q = seiteBauen(
    fenster,
    '<link rel="stylesheet" href="css/zentrale.css?v=215"><link rel="stylesheet" href="css/zentrale-effekte.css?v=215"><link rel="stylesheet" href="css/zentrale-holo.css?v=215"><link rel="stylesheet" href="css/bauteil-ansicht.css?v=215"><link rel="stylesheet" href="css/teil-bild.css?v=215"><section id="ausruestung-bereich"><div id="werte-zeile"><span><span class="go">DPS</span> <b id="dps"></b></span><span><span class="go">Kampfkraft</span> <b id="kk2"></b></span><button id="wertknopf" type="button" data-nr="4"><b>Alle Werte ›</b><small></small></button></div>' +
      '<div id="buehne"><canvas id="mechbild" width="810" height="692" role="img" aria-label="Dein Mech"></canvas><img id="pultbild" alt=""><img id="vater" alt=""><img id="vatertipp" alt=""><img id="vatertipp2" alt="">' + buehneHtml + holoHtml + '<div id="mszene" hidden></div></div>' + platzHtml() +
      '<div id="auswahl" hidden><div id="wahlkopf"><b class="h" id="wahltitel"></b><button id="wahlzu" type="button" aria-label="Auswahl schließen">✕</button></div><p id="vatersatz" hidden></p>' +
      '<div class="seite" id="bauteile">' + karteHtml +
      '<div id="evo"><b class="go" id="evotext"></b><div class="bal"><i id="evobalken"></i></div><span id="evozahl"></span></div></div>' +
      '<div class="seite" id="munition"><div id="munis">' + MUNITION.map((m, i) => `<button class="mu12" type="button"><span class="kug" style="background-position:${-60 * i}px 0"></span><b>${m.name}</b><span></span><small></small></button>`).join("") + "</div>" +
      '<div id="mkarte"><div><span class="h" id="mname"></span><br><span class="mu" id="minfo"></span></div><button class="mal" type="button">×1</button><button class="mal" type="button">×12</button><button class="kn" id="mbauen" type="button">Ausbauen<small id="mkosten"></small></button></div><button id="mbild" type="button" style="width:100%;margin-top:6px;padding:8px;border-radius:8px;border:1px solid #2b6c8f;background:#0d2236;color:inherit;font:inherit"></button></div>' +
      '<div class="seite" id="drohne">' + ausbauHtml("d", Array.from({ length: DROHNEN }, (_, i) => ({ name: api.qualitaet(i), bild: `url(bilder/sammler/${i + 1}.webp) 0 center/300% auto no-repeat` })), "dr") + "</div>" +
      '<div class="seite" id="aussehen"><video id="mechdreh" muted playsinline preload="none" aria-hidden="true"></video><p class="lk-info">Wähle, wie dein Mech aussieht. Menüs und Knöpfe bekommen seine Farbe. Deine Werte bleiben gleich.</p><h4 class="h">Mech</h4><div id="skins" class="lk-reihe">' + Array.from({ length: 12 }, (_, i) => `<button class="lk-feld" type="button" hidden><img alt=""><b>Evo ${i + 1}</b></button>`).join("") + SCHLOSS + "</div>" +
      LOOK.map(([art, name]) => `<h4 class="h">${name}</h4><div class="lk-reihe" role="group" data-art="${art}"><button class="lk-feld lk-mech" type="button">${art === "metall" ? "Kein Metall" : "Wie mein Mech"}</button>` + Array.from({ length: 12 }, (_, i) => `<button class="lk-feld lk-farbe${art === "metall" ? " lk-metall" : ""}" type="button" hidden><i>${art === "schrift" ? "12:21" : art === "metall" ? METALLE[i] : ""}</i></button>`).join("") + SCHLOSS + "</div>").join("") + "</div>" +
      '<div class="seite" id="werte"><dl></dl></div>' +
      '<div class="seite" id="ziel" style="overflow-y:auto">' + ausbauHtml("z", ZIEL_UPDATES.map((u, i) => ({ name: u[0], bild: "url(bilder/drohne/ziel-" + (u[2] || String(i + 1).padStart(2, "0")) + ".webp) center/contain no-repeat" }))) +
      '<canvas id="zraum" aria-label="Testraum: die Ziel-Drohne zielt auf Zielscheiben" role="img" style="display:block;width:100%;height:190px;flex:none;border-radius:10px;grid-column:1/-1"></canvas><div class="h" style="padding:6px 8px">Ziel-Drohne: markiert Gegner, der Mech greift sie an. Geld und Baupläne bringt die Sammel-Drohne</div></div>' +
      '<div class="seite" id="schild">' + ausbauHtml("s", Array.from({ length: SCHILD_STUFEN }, (_, i) => ({ name: "Stufe " + (i + 1), bild: "url(bilder/gemini/upgrade-symbole/schutzschild.webp) center/contain no-repeat" }))) + '<p>Fängt Treffer ab, bevor der Mech Leben verliert. Lädt sich nach 2 Sekunden ohne Treffer wieder auf.</p><div id="schips"></div></div>' +
      '<div class="seite" id="waffe"><slot name="waffe"></slot></div>' +
      '<div class="seite" id="raketen"><button class="kn" id="rbauen" type="button"><span></span><small></small></button><p id="rzu">Raketen sind noch gesperrt.</p><slot name="raketen"></slot></div></div></section>',
  );
  const alle = (w) => [...q(".uhtml").querySelectorAll(w)];
  // Upgrades und Raketen zeichnet js/main.js im normalen Dokument, hier stehen sie nur an ihrem Platz
  for (const [name, elemente] of Object.entries(api.fremd)) for (const e of elemente) (e.slot = name), q(".uhtml").getRootNode().host.append(e);
  const teile = alle(".pl"), reiter = Array.from({ length: 9 }, (_, i) => q(`[data-nr="${i}"]`)), seiten = alle(".seite"), mengen = alle("#bk .mal"), mMengen = alle("#mkarte .mal"), munis = alle("#munis .mu12"), drohnen = alle(".dr"), skins = alle("#skins .lk-feld:not(.lk-zu)"), looks = alle("[data-art]").map((d) => ({ art: d.dataset.art, name: d.previousElementSibling.textContent, felder: [...d.querySelectorAll(".lk-feld:not(.lk-zu)")] })), schloesser = alle(".lk-zu");
  let tab = -1, wahl = 0, gezeigt = -1, menge = 0, malt = false, mWahl = bt.muniOffen() - 1, mMenge = 1, zWahl = 0;
  // ×1 und ×12 bauen das gewählte Teil, MAX alle Teile (billige zuerst)
  const auftrag = () => (menge === 2 ? [null, 12] : [wahl, [1, 12][menge]]);
  const gesucht = (evo) => "Nächster Bauplan: " + api.bauplaene.fundort(bt.nummer(wahl, evo));
  // Warum die gewählte Munition noch fehlt
  const muniZu = () => (mWahl >= bt.evo() ? "Kommt mit Evo " + (mWahl + 1) : "Bauplan: Zeitalter " + mWahl + ", Level 90");
  const fehlt = () => (menge === 2 ? api.bauplaene.mech() < Math.min(MECH_PLAENE, 12 * bt.evo()) : !bt.hatPlan(wahl));
  let gemalt = 0, steht = 0, holoWerte = [];
  function malen(jetzt = performance.now()) {
    if (fenster.hidden || document.hidden) {
      // Werkstatt-Video läuft einmal je Öffnen (Harry 24.12.): beim Schließen zurückspulen
      const v = q("#mechdreh");
      v.pause();
      if (fenster.hidden && v.currentTime) v.currentTime = 0;
      return void (malt = false);
    }
    malt = true;
    requestAnimationFrame(malen);
    if (jetzt - gemalt < (window.EFFEKTE === "voll" ? 15 : 30)) return; // Akku: 30 Bilder
    gemalt = jetzt;
    if (steht !== api.ansicht()) aufstellen(q, (steht = api.ansicht()));
    api.malen(q("#mechbild"));
    armTakt(q, jetzt);
    holoTakt(q, { ansicht: steht, platz: tab, werte: holoWerte, jetzt });
  }
  // TASK-216: Wartungs-Video, nur bei offener Mech-Seite geladen; ohne Video oder bei "weniger Bewegung" bleibt das Standbild
  function dreh(evo) {
    const v = q("#mechdreh"), datei = { 1: "bilder/video/mech-evo1-wartung.mp4", 2: "bilder/video/mech-evo2-wartung.mp4", 3: "bilder/video/mech-evo3-wartung.mp4", 4: "bilder/video/mech-evo4-wartung.mp4", 5: "bilder/video/mech-evo5-wartung.mp4", 6: "bilder/video/mech-evo6-wartung.mp4", 7: "bilder/video/mech-evo7-wartung.mp4", 8: "bilder/video/mech-evo8-wartung.mp4", 9: "bilder/video/mech-evo9-wartung.mp4", 10: "bilder/video/mech-evo10-wartung.mp4", 11: "bilder/video/mech-evo11-wartung.mp4", 12: "bilder/video/mech-evo12-wartung.mp4" }[evo];
    if (fenster.hidden || tab !== 3 || !datei || window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion: reduce)").matches) return v.pause(), v.classList.remove("an");
    if (v.dataset.datei !== datei) {
      v.muted = true;
      if (!v.dataset.datei) {
        v.addEventListener("playing", () => v.classList.add("an"));
        // Stromsparmodus sperrt Autoplay: dann startet der nächste Fingertipp das Video
        document.addEventListener("pointerup", () => { if (!fenster.hidden) dreh(api.ansicht()); });
      }
      v.classList.remove("an");
      v.src = v.dataset.datei = datei;
    }
    if (v.paused && !v.ended) v.play().catch(() => {});
  }
  function zeichnen() {
    if (!malt) malen();
    const w = api.werte(), e = bt.evo(), l = bt.level(wahl), plan = bt.plan(...auftrag()), name = BAUTEILE[wahl];
    dreh(api.ansicht());
    // Halle der Kommandozentrale je Evo (js/stufenbild.js). Ohne Stufenbild bleibt das heutige aus css/zentrale.css.
    // Beim ersten Mal und bei geschlossener Seite direkt setzen (lädt erst, wenn man sie sieht), sonst vorladen und überblenden (CSS)
    const HALLE = "bilder/ui/werkstatt.webp", ws = stufenBild(HALLE, e), bu = q("#buehne");
    if (ws !== (bu.dataset.bild || HALLE)) {
      const zeigen = (p) => {
        if (p !== (bu.dataset.bild || HALLE)) return;
        bu.classList.toggle("stufe", p !== HALLE);
        p === HALLE ? bu.style.removeProperty("--werkstatt") : bu.style.setProperty("--werkstatt", 'url("' + new URL(p, document.baseURI) + '")');
      };
      const direkt = !bu.dataset.bild || !bu.offsetParent || ws === HALLE;
      bu.dataset.bild = ws;
      direkt ? zeigen(ws) : bildHolen(ws, zeigen);
    }
    // Das Pult wächst mit der Halle (Harry 29.12.2026: „neue Halle aber immer das selbe pullt“): eigenes Bild je Evo, unter der Figur.
    // Erst laden, dann tauschen, sonst steht die Figur kurz ohne Pult da.
    const PULT = "bilder/zentrale/pult.webp", ps = stufenBild(PULT, e), pb = q("#pultbild");
    if (ps !== pb.dataset.bild) {
      const erstes = !pb.dataset.bild;
      pb.dataset.bild = ps;
      erstes ? (pb.src = ps) : bildHolen(ps, (p) => p === pb.dataset.bild && (pb.src = p));
    }
    q("#pult").hidden = ps !== PULT; // Bildschirm und Lämpchen sitzen nur beim heutigen Pult an diesen Stellen (Grafik 1, 29.12.2026)
    // Am Pult steht, wer gewählt ist (js/pilot.js); geladen werden nur dessen drei Bilder: Ruhe und zwei Tipp-Stellungen, gleiche Namen mit -tipp und -tipp-2
    const figur = pilotBild("bilder/zentrale/vater.webp").slice(0, -5);
    [["#vater", ""], ["#vatertipp", "-tipp"], ["#vatertipp2", "-tipp-2"]].forEach(([wo, art]) => {
      const b = q(wo), datei = figur + art + ".webp";
      if (b.getAttribute("src") !== datei) b.src = datei;
    });
    zaehlen(q("#dps"), w.dps, zahl);
    zaehlen(q("#kk2"), w.kraft, zahl);
    platzStand(w, e);
    seiten.forEach((s, i) => s.classList.toggle("an", i === tab));
    teile.forEach((b, i) => {
      txt(b.lastElementChild, bt.hatPlan(i) ? "Lv " + bt.level(i) : "🔒");
      txt(b.children[2], dez(bt.wert(i)));
      teilZeigen(b.firstChild, i, bt.level(i), !bt.hatPlan(i));
      b.style.setProperty("--q", api.farbe(bt.level(i) - 1));
      b.classList.toggle("ohne", !bt.hatPlan(i));
      b.classList.toggle("fertig", bt.level(i) >= 12);
      const bau = bt.plan(i, 1);
      b.classList.toggle("up", bau.length > 0 && api.guthaben() >= bt.kosten(bau[0][1]));
      b.classList.toggle("wahl", i === wahl && menge !== 2);
      b.setAttribute("aria-pressed", i === wahl);
    });
    const max = menge === 2, sperre = !bt.hatPlan(wahl), bis = Math.min(12, l + (menge ? 12 : 1)), bk = q("#bk");
    bk.style.setProperty("--q", api.farbe(l - 1));
    bk.classList.toggle("ohne", sperre && !max);
    txt(q("#kname"), max ? "Alle Bauteile" : name[0]);
    q("#kart").hidden = q(".bk-wert").hidden = q(".bk-stufen").hidden = max;
    txt(q("#kart"), name[1] + ", Stufe " + l);
    zaehlen(q("#kwert"), bt.wert(wahl), dez, gezeigt !== wahl); // anderes Teil: springen, sonst sieht es wie ein Rückschritt aus
    gezeigt = wahl;
    txt(q("#kneu"), sperre || l >= 12 ? "" : "› " + dez(bt.wert(wahl, bis)));
    [...q(".bk-stufen").children].forEach((s, i) => (s.className = i < l ? "an" : i < bis && !sperre ? "neu" : ""));
    txt(q("#kinfo"), max ? "Bis das Geld reicht, billige zuerst" : sperre ? gesucht(e) : l < 12 ? "" : e >= 12 ? "Fertig" : bt.hatPlan(wahl, e + 1) ? `Bauplan Evo ${e + 1} da` : gesucht(e + 1));
    txt(q("#kosten"), plan.length ? preisOder(api, bt.kosten(plan[0][1]), bt.preis(plan)) : fehlt() ? "🔒 Bauplan fehlt" : "Fertig");
    q("#bauen").classList.toggle("zu", !plan.length);
    q("#bauen").classList.toggle("arm", !!plan.length && api.guthaben() < bt.kosten(plan[0][1]));
    mengen.forEach((m, i) => m.setAttribute("aria-pressed", i === menge));
    txt(q("#evotext"), "Evo " + e);
    q("#evobalken").style.width = (bt.summe() - 12) / 1.32 + "%";
    txt(q("#evozahl"), e < 12 ? teile.filter((_, i) => bt.level(i) >= 12).length + "/12 Teile für Evo " + (e + 1) : "Höchste Evo");
    const offen = bt.muniOffen();
    munis.forEach((m, i) => {
      m.style.setProperty("--q", api.farbe(i));
      m.classList.toggle("aus", i >= offen);
      const mp = i < offen && bt.muniPreis(i, 1);
      m.classList.toggle("up", !!mp && api.guthaben() >= mp);
      m.classList.toggle("an", i === offen - 1);
      m.classList.toggle("wahl", i === mWahl);
      m.setAttribute("aria-pressed", i === mWahl);
      txt(m.children[2], bt.munition(i).text);
      txt(m.children[3], i < offen ? "Lv " + bt.muniLevel(i) + (i < offen - 1 ? " · 30 %" : "") : i < e ? "Bauplan" : "Evo " + (i + 1));
    });
    const ml = bt.muniLevel(mWahl), zu = mWahl >= offen, preis = bt.muniPreis(mWahl, mMenge);
    txt(q("#mname"), bt.munition(mWahl).name + (zu ? "" : " " + ml + "/12"));
    txt(q("#minfo"), zu ? muniZu() : ml >= 12 ? bt.munition(mWahl).text + ", fertig" : "Lv " + Math.min(12, ml + mMenge) + ": " + bt.munition(mWahl, Math.min(12, ml + mMenge)).text + ", " + dez(0.5 * Math.min(12 - ml, mMenge)) + " Schaden für immer");
    txt(q("#mkosten"), zu ? "Gesperrt" : ml >= 12 ? "Fertig" : preisOder(api, bt.muniPreis(mWahl, 1), preis));
    const bild = api.muniBild() || bt.evo();
    txt(q("#mbild"), zu ? "Aussehen: erst freischalten" : bild === mWahl + 1 ? "✓ Schüsse sehen so aus" : "Dieses Aussehen benutzen");
    q("#mbauen").classList.toggle("arm", !preis || api.guthaben() < bt.muniPreis(mWahl, 1));
    mMengen.forEach((b, i) => b.setAttribute("aria-pressed", mMenge === [1, 12][i]));
    const geld = api.guthaben(), lauf = api.ausbauLauf();
    const nr = dr.nr(), dLv = dr.level(), dGrenze = Math.min(dr.kaufbar(12), dLv < 12 ? 12 - dLv : 1), dKauf = soviel(dKarte.menge(), dGrenze, geld, dr.preisBei);
    const je = (f) => (dGrenze && dez(f(dKauf.n)) !== dez(f()) ? dez(f()) + " › " + dez(f(dKauf.n)) : dez(f())), hundert = (f) => (n) => 100 * f(n); // alter Bonus kann höher sein, dann ändert die Stufe nichts
    dKarte.zeigen({
      art: "drohne", i: 0, lauf, geld, wahl: nr,
      kacheln: drohnen.map((_, i) => ({ text: i < nr ? "Lv 12" : i === nr ? "Lv " + dLv : "", zu: i > nr, fertig: i < nr, up: i === nr && !!dGrenze && geld >= dr.preisBei(0) })),
      name: api.qualitaet(nr), was: "Geld", stufe: dLv, n: dKauf.n, preis: dKauf.preis, zeit: dGrenze ? api.bauzeit(nr * 12 + dLv - 1, dKauf.n) : 0,
      wert: dez(100 * dr.geld()), nachher: dGrenze ? dez(100 * dr.geld(dKauf.n)) : "",
      info: "Beute " + je(hundert(dr.beute)) + (api.bauplaene.welt() ? ", Baupläne " : ", Baupläne aus Dungeons ") + je(hundert(dr.bauplaene)) + (!dGrenze && !dr.fertig() ? ". Nächste: Boss Zeitalter " + (nr + 1) : ""),
      grund: dGrenze ? "" : dr.fertig() ? "Fertig" : "🔒 Bauplan fehlt",
    }, zahl);
    const sk = api.skin() || bt.evo();
    skins.forEach((b, i) => {
      b.hidden = i >= bt.evo();
      if (!b.hidden && !b.firstChild.src) b.firstChild.src = `bilder/album/mech-${i + 1}.webp`; // gesperrte Mechs gar nicht erst laden
      b.classList.toggle("wahl", i + 1 === sk);
      b.setAttribute("aria-pressed", i + 1 === sk);
    });
    for (const { art, name, felder } of looks) {
      const w = api.lookWahl(art);
      felder.forEach((b, i) => {
        b.hidden = i > bt.evo();
        b.classList.toggle("wahl", i === w);
        b.setAttribute("aria-pressed", i === w);
        if (!i || b.hidden || b.ariaLabel) return;
        b.ariaLabel = name + ": " + (art === "metall" ? METALLE[i - 1] : "Evo " + i);
        b.style.setProperty("--f", api.lookFarbe(art, i)), art === "metall" && (b.dataset.name = METALLE[i - 1]), art === "metall" && b.style.setProperty("--kachel", `url(${new URL("bilder/look/metall/" + (i + 12) + "/kachel.webp", document.baseURI)})`);
      });
    }
    schloesser.forEach((b) => (b.hidden = bt.evo() >= 12)); // ein Schloss, damit niemand zählen kann, wie viele noch kommen
    const zd = api.zielDrohne, zGrund = (i) => (zd.stufe(i) >= 12 ? "Fertig" : zd.gesperrt(i) ? "Erst Schutzschild kaufen" : zd.stufe(i) >= zd.max() ? "ab Zeitalter " + (zd.stufe(i) + 1) : "");
    const zSt = zd.stufe(zWahl), zKauf = soviel(zKarte.menge(), zGrund(zWahl) ? 0 : zd.max() - zSt, geld, (k) => zd.preis(zWahl, k));
    zKarte.zeigen({
      art: "ziel", i: zWahl, lauf, geld, wahl: zWahl,
      kacheln: ZIEL_UPDATES.map((_, i) => ({ text: "Lv " + zd.stufe(i), zu: zd.stufe(i) < 12 && !!zGrund(i), fertig: zd.stufe(i) >= 12, weg: !zd.sichtbar(i), up: !zGrund(i) && geld >= zd.preis(i) })),
      name: ZIEL_UPDATES[zWahl][0], was: "Ziel-Drohne", stufe: zSt, n: zKauf.n, preis: zKauf.preis, zeit: zKauf.n ? api.bauzeit(zSt, zKauf.n) : 0,
      wert: "", info: (zSt ? "Jetzt: " + ZIEL_UPDATES[zWahl][1](zSt) : "") + (zKauf.n ? (zSt ? " › " : "Stufe 1: ") + ZIEL_UPDATES[zWahl][1](zSt + zKauf.n) : ""),
      grund: zGrund(zWahl),
    }, zahl);
    const sd = api.schild, sn = sd.stufe(), sGrenze = sd.grenze(), sKauf = soviel(sKarte.menge(), sGrenze, geld, sd.preis);
    const haelt = (n) => zahl(api.schildLeben(sd.anteil(n)));
    sKarte.zeigen({
      art: "schild", i: 0, lauf, geld, wahl: Math.max(0, sn - 1),
      kacheln: Array.from({ length: SCHILD_STUFEN }, (_, i) => ({ text: p(sd.anteil(i + 1)), zu: i >= sn, fertig: i < sn, up: i === sn && sd.baubar() })),
      name: "Schutzschild", was: "Hält aus", stufe: sn, n: sKauf.n, preis: sKauf.preis, zeit: sKauf.n ? api.bauzeit(sn, sKauf.n) : 0,
      wert: sn ? p(sd.anteil()) : "0 %", nachher: sKauf.n ? p(sd.anteil(sn + sKauf.n)) : "",
      info: !sd.hatPlan() ? "Bauplan: Boss von Zeitalter 1" : "Leben im Schild: " + (sn ? haelt(sn) : "0") + (sKauf.n ? " › " + haelt(sn + sKauf.n) : ""),
      grund: sd.fertig() ? "Fertig" : !sd.hatPlan() ? "🔒 Bauplan fehlt" : sGrenze ? "" : "ab Zeitalter " + sd.ab(),
    }, zahl);
    // Punkt am Platz: hier geht gerade ein Ausbau (dieselben Regeln wie die rote Zahl unten)
    const up = (liste) => liste.some((b) => b.classList.contains("up")), rak = api.raketen();
    const neu = [up(teile), up(munis), up(drohnen), false, false, ZIEL_UPDATES.some((_, n) => !api.zielDrohne.gesperrt(n) && api.zielDrohne.stufe(n) < api.zielDrohne.max() && api.guthaben() >= api.zielDrohne.preis(n)), sd.baubar(), api.waffe().bezahlbar, rak.frei || (!!rak.ziel && api.guthaben() >= rak.ziel.preis)];
    reiter.forEach((t, i) => t.classList.toggle("neu", neu[i]));
    szene();
    q("#rzu").hidden = rak.offen;
    q("#rbauen").hidden = !rak.ziel;
    if (rak.ziel) {
      txt(q("#rbauen span"), rak.ziel.name + " Lv " + rak.ziel.level + " auf " + (rak.ziel.level + 1) + ": " + (rak.ziel.vorher + " auf " + rak.ziel.nachher));
      txt(q("#rbauen small"), api.guthaben() < rak.ziel.preis ? preisOder(api, rak.ziel.preis) : "Ausbauen · " + api.zahl(rak.ziel.preis) + " " + api.waehrung());
      q("#rbauen").classList.toggle("arm", api.guthaben() < rak.ziel.preis);
    }
    // Schild: Werte und alle Stufen (data/einstellungen.json „schild“)
    const sw = sd.werte();
    txt(q("#schips"), sn ? "Von leer bis voll in " + String(Math.round(sw.laden * 10) / 10).replace(".", ",") + " s" : "");
    if (tab !== 4) return;
    const zeilen = [...api.kernwerte(), ["Munition", bt.munition().name + " Lv " + bt.muniLevel(offen - 1) + ": " + bt.munition().text]];
    const html = zeilen.map((z) => `<div><dt>${z[0]}</dt><dd>${z[1]}</dd></div>`).join("");
    if (q("#werte dl").dataset.t !== html) q("#werte dl").innerHTML = q("#werte dl").dataset.t = html;
  }
  // Kleine Zeile unter jedem Platz, sein Bild und die beiden Drohnen am Mech
  function platzStand(w, e) {
    const nr = dr.nr(), rak = api.raketen(), zs = Array.from({ length: 12 }, (_, i) => api.zielDrohne.stufe(i)), zd = Math.max(...zs), sd = api.schild, off = bt.muniOffen();
    const klein = ["Evo " + e, bt.munition().name + " " + bt.muniLevel(off - 1) + "/12", api.qualitaet(nr) + " " + dr.level() + "/12", "Aussehen", "", zd ? "Stufe " + zd : "noch keine", sd.stufe() ? "Stufe " + sd.stufe() : sd.hatPlan() ? (sd.baubar() ? "Jetzt bauen" : sd.offen() ? "Kostet " + api.zahl(sd.preis()) : "ab Zeitalter " + sd.ab()) : "🔒 Noch gesperrt. Bauplan: Boss in Zeitalter 1", "Stufe " + api.waffe().stufe, rak.offen ? (rak.anzahl ? rak.anzahl + " angelegt" : "Nichts angelegt. Tippe, um zu wählen.") : "🔒 Noch gesperrt"];
    const muni = `url(bilder/ui/muni-12.webp) ${-42 * (off - 1)}px center/504px 21px no-repeat`;
    const bild = [teilKlein(wahl, bt.level(wahl), 28), muni, `url(bilder/sammler/${nr + 1}.webp) 0 center/300% auto no-repeat`, `url(bilder/album/mech-${api.skin() || e}.webp) center/contain no-repeat`, "", "url(bilder/drohne/ziel-01.webp) center/contain no-repeat", "url(bilder/gemini/upgrade-symbole/schutzschild.webp) center/contain no-repeat", "url(bilder/gemini/upgrade-symbole/keule.webp) center/contain no-repeat", rak.bild ? rak.bild + " center/contain no-repeat" : ""];
    reiter.forEach((t, i) => {
      txt(t.lastElementChild, klein[i]);
      const b = t.querySelector(".pb");
      if (b && b.dataset.b !== bild[i]) b.style.background = b.dataset.b = bild[i];
    });
    for (const [id, da, url] of [["#zd-beute", dr.level() || nr, `bilder/sammler/${nr + 1}.webp`], ["#zd-kampf", zd, "buehne/s/zieldrohne/" + String(zd).padStart(2, "0") + ".webp"]]) {
      const d = q(id);
      d.hidden = !da;
      if (da && d.dataset.b !== url) d.style.backgroundImage = `url(${(d.dataset.b = url)})`;
    }
    holoWerte = [{ nr: 7, name: "DPS", wert: zahl(w.dps) }, sd.stufe() && { nr: 6, name: "Schild", wert: zahl(api.schildLeben(sd.anteil())) }, (dr.level() || nr) && { nr: 2, name: "Drohne", wert: dr.level() + "/12" }, zd && { nr: 5, name: "Ziel-Drohne", wert: zd + "/12" }].filter(Boolean);
    const zu = [!rak.offen && 8, !sd.hatPlan() && !sd.stufe() && 6].filter(Boolean);
    reiter.forEach((t, i) => t.classList.toggle("zu", zu.includes(i)));
    for (const i of neuOffen([6, 8].filter((x) => !zu.includes(x)))) reiter[i].classList.add("aufgegangen");
  }
  // Beim Öffnen steht schon das erste Teil bereit, das sich bezahlen lässt: zwei Tipps bis zum Ausbau
  function oeffnen(nr) {
    tab = nr;
    q("#auswahl").hidden = nr < 0;
    q("#ausruestung-bereich").classList.toggle("offen", nr >= 0);
    q("#ausruestung-bereich").classList.toggle("teileplan", nr === 0);
    if (nr >= 0) txt(q("#wahltitel"), titelVon(nr));
    const satz = nr < 0 || reiter[nr].classList.contains("zu") ? "" : vaterSatz(nr);
    q("#vatersatz").hidden = !satz;
    txt(q("#vatersatz"), satz);
    api.oeffnet(nr);
    const erstes = (liste) => liste.findIndex((b) => b.classList.contains("up"));
    if (nr === 0 && menge !== 2 && erstes(teile) >= 0) wahl = erstes(teile);
    if (nr === 1 && erstes(munis) >= 0) mWahl = erstes(munis);
    if (nr < 0) dreh(0);
    zeichnen();
    szene();
    linienZeichnen(q);
    for (const g of alle("#zlinien g")) g.classList.toggle("an", g.dataset.l === String(nr));
    if (nr >= 0) q("#auswahl").scrollTop = 0;
    const rollt = q("#ausruestung-bereich"); // nur im Querformat: Mech und Überschrift der Auswahl zusammen zeigen
    rollt.scrollTop = nr < 0 ? 0 : q("#auswahl").offsetTop + 46 + (q("#mtabs")?.offsetHeight || 0) - rollt.clientHeight;
    armAuftrag(q, nr >= 0 && reiter[nr].classList.contains("zu") ? -1 : nr); // ein Arm nach dem anderen arbeitet an dieser Stelle
  }
  reiter.forEach((b, i) => b.addEventListener("click", () => oeffnen(i)));
  // Neue Menüs (Abnahme 30.12., „Menü passt“): Umschalter zwischen vier Menüs, dazu ein Bild oben statt der Werkstatt. Die Ziel-Drohne bekommt ihr Bild erst mit der neuen Probe.
  const MENUE = [[5, "Ziel-Drohne"], [2, "Sammel-Drohne"], [8, "Raketen"], [6, "Schild"]], mtabs = document.createElement("nav");
  mtabs.id = "mtabs";
  mtabs.append(...MENUE.map(([nr, name]) => Object.assign(document.createElement("button"), { type: "button", textContent: name, onclick: () => oeffnen(nr) })));
  q("#auswahl").prepend(mtabs);
  // Produktions-Film oben (Tester 30.12.): läuft nur, solange er zu sehen ist und Effekte an sind, sonst steht die Werkbank
  const kistenFilm = Object.assign(document.createElement("video"), { id: "kisten-video", className: "bank", muted: true, playsInline: true, preload: "none", poster: "bilder/menue/werkbank.webp" });
  // Anfang und Ende passen nicht aneinander: das letzte Bild blendet über dem neuen Durchlauf aus
  const kistenNaht = Object.assign(document.createElement("canvas"), { id: "kisten-naht", width: 640, height: 360 });
  let imBild = false;
  const filmAn = () => {
    const voll = api.raketen().voll;
    kistenFilm.poster = voll ? "bilder/menue/werkbank-leer.jpg" : "bilder/menue/werkbank.webp"; // Standbild ohne Effekte: bei vollem Lager ohne Kiste
    if (!imBild || window.EFFEKTE === "aus") return kistenFilm.pause();
    // Lager voll: leere Werkbank in Ruhe statt Standbild (Harry 31.12.2026). Film wird erst geladen, wenn er zu sehen ist
    const datei = "bilder/video/raketen-" + (voll ? "leerlauf" : "kiste") + ".mp4";
    if (kistenFilm.getAttribute("src") !== datei) kistenFilm.src = datei;
    kistenFilm.play().catch(() => {});
  };
  kistenFilm.addEventListener("ended", () => {
    kistenNaht.getContext("2d").drawImage(kistenFilm, 0, 0, 640, 360);
    kistenNaht.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" });
    kistenFilm.currentTime = 0;
    filmAn();
  });
  new IntersectionObserver(([e]) => ((imBild = e.isIntersecting), filmAn())).observe(kistenFilm);
  document.addEventListener("pointerup", () => kistenFilm.paused && filmAn()); // Stromsparmodus sperrt Autoplay: der nächste Tipp startet
  setInterval(() => imBild && filmAn(), 1000); // Lager wird voll oder wieder frei
  // Kampf-Schild im Schild-Raum: läuft nur, solange er zu sehen ist; ohne Effekte steht er still
  function schildLaufen(c) {
    let zuletzt = performance.now();
    const bild = (jetzt) => {
      if (!c.isConnected || tab !== 6) return;
      requestAnimationFrame(bild);
      if (jetzt - zuletzt < 33 || !c.offsetParent) return;
      const ruhig = window.EFFEKTE === "aus" || matchMedia("(prefers-reduced-motion:reduce)").matches;
      api.schildMalen(c, ruhig ? 0 : Math.min(3, ((jetzt - zuletzt) / 1000) * 14));
      zuletzt = jetzt;
    };
    requestAnimationFrame(bild);
  }
  function szene() {
    const s = q("#mszene"), da = tab === 2 || tab === 8 || (tab === 6 && !!api.schild.stufe()); // ohne Ausbau bleibt die bewegte Werkstatt zu sehen
    s.hidden = !da;
    mtabs.hidden = !MENUE.some(([nr]) => nr === tab);
    [...mtabs.children].forEach((b, i) => (b.setAttribute("aria-pressed", MENUE[i][0] === tab), (b.disabled = reiter[MENUE[i][0]].classList.contains("zu"))));
    if (!da) return void (s.dataset.t = "");
    if (s.dataset.t !== String(tab)) {
      s.dataset.t = tab;
      s.innerHTML = tab === 2 ? '<i class="boden"></i><i class="sstrahl"></i><i class="smuenze"></i><i class="smuenze"></i><i class="smuenze"></i><i class="sdrohne"></i><b class="wert"></b>' : tab === 8 ? "" : '<canvas width="810" height="705"></canvas><b class="wert"></b>';
      if (tab === 8) s.append(kistenFilm, kistenNaht), filmAn();
      if (tab === 6) schildLaufen(s.querySelector("canvas"));
    }
    const wert = s.querySelector(".wert");
    if (tab === 2) {
      const nr = dr.nr();
      s.querySelector(".sdrohne").style.backgroundImage = `url(bilder/sammler/${nr + 1}.webp)`;
      txt(wert, api.qualitaet(nr) + " " + dr.level() + "/12");
    }
    if (tab === 6) {
      txt(wert, "Stufe " + api.schild.stufe() + "/" + SCHILD_STUFEN);
    }
  }
  q("#wahlzu").addEventListener("click", () => oeffnen(-1));
  q("#buehne").addEventListener("click", (e) => {
    if (tab !== 0 || ueberspringen()) return;
    const n = naechster(e.clientX, e.clientY, q("#mechbild").getBoundingClientRect());
    if (n >= 0) teile[n].click();
  });
  q("#buehne").addEventListener("click", (e) => tab !== 0 && !e.target.closest("[data-nr]") && !ueberspringen() && tab >= 0 && oeffnen(-1));
  // Die Bühne wird sichtbar (Seite geht auf): Hebebühne fährt herauf, Scheinwerfer gehen an
  let da = false;
  new ResizeObserver(() => requestAnimationFrame(() => {
    linienZeichnen(q);
    const jetzt = !!q("#buehne").offsetWidth;
    if (jetzt && !da) auffahren(q);
    da = jetzt;
  })).observe(q("#buehne"));
  q("#rbauen").addEventListener("click", () => api.raketeAusbauen() || api.meldung("Zu wenig Geld. Besiegte Gegner bringen Beute"));
  zielRaum(q("#zraum"), () => Math.max(1, ...Array.from({ length: 12 }, (_, i) => api.zielDrohne.stufe(i))));
  // Läuft schon etwas, sagt der Knopf es; sonst Wartezeit starten (js/main.js „warten“)
  const besetzt = () => api.ausbauLauf() && (api.meldung("Erst fertig warten: noch " + restKurz(api.ausbauLauf().rest)), true);
  const gestartet = (n, feld, platz) => {
    if (!n) return api.meldung("Zu wenig Geld. Besiegte Gegner bringen Beute");
    api.zaehlen("mech", api.ausbauLauf()?.n || 1);
    blitzen(feld);
    ausruesten(q, platz);
    api.geaendert();
  };
  const dKarte = ausbauKarte(q("#d-ab"), {
    neu: () => zeichnen(),
    kaufen(menge) {
      if (besetzt()) return;
      if (dr.fertig()) return api.meldung("Schon auf höchster Stufe");
      if (!dr.kaufbar(1)) return api.meldung("Der Bauplan der nächsten Drohne kommt vom Boss von Zeitalter " + (dr.nr() + 1));
      gestartet(dr.bauen(Math.min(menge || 12, dr.level() < 12 ? 12 - dr.level() : 1)), drohnen[dr.nr()], 2);
    },
  });
  const zKarte = ausbauKarte(q("#z-ab"), {
    neu: () => zeichnen(),
    waehlen: (i) => (zWahl = i),
    kaufen(menge) {
      const zd = api.zielDrohne;
      if (besetzt()) return;
      if (zd.stufe(zWahl) >= 12) return api.meldung("Schon auf höchster Stufe");
      if (zd.gesperrt(zWahl)) return api.meldung("Erst Schutzschild kaufen");
      if (zd.stufe(zWahl) >= zd.max()) return api.meldung("Die nächste Stufe gibt es ab Zeitalter " + (zd.stufe(zWahl) + 1));
      gestartet(zd.kaufen(zWahl, menge || 12), q("#z-ab").firstChild.children[zWahl], 5);
    },
  });
  const sKarte = ausbauKarte(q("#s-ab"), {
    neu: () => zeichnen(),
    kaufen(menge) {
      const sd = api.schild;
      if (besetzt()) return;
      if (sd.fertig()) return api.meldung("Schon auf höchster Stufe");
      if (!sd.hatPlan()) return api.meldung("Den Bauplan gibt der Boss von Zeitalter 1");
      if (!sd.offen()) return api.meldung("Die nächste Stufe gibt es ab Zeitalter " + sd.ab());
      gestartet(sd.kaufen(menge || 12), q("#s-ab").firstChild.children[sd.stufe()], 6);
    },
  });
  teile.forEach((b, i) =>
    b.addEventListener("click", () => {
      wahl = i;
      if (menge === 2) menge = 0;
      zeichnen();
      leuchten(q, i);
    }),
  );
  mengen.forEach((b, i) => b.addEventListener("click", () => ((menge = i), zeichnen())));
  munis.forEach((b, i) => b.addEventListener("click", () => ((mWahl = i), zeichnen())));
  mMengen.forEach((b, i) => b.addEventListener("click", () => ((mMenge = [1, 12][i]), zeichnen())));
  skins.forEach((b, i) => b.addEventListener("click", () => wechseln(q, () => (api.skinSetzen(i + 1), zeichnen()))));
  for (const { art, felder } of looks) felder.forEach((b, i) => b.addEventListener("click", () => (api.lookSetzen(art, i), zeichnen())));
  schloesser.forEach((b) => b.addEventListener("click", () => api.meldung("Noch gesperrt.")));
  // Nur Aussehen; die Munition der eigenen Evo heißt 0 und wandert beim nächsten Evo mit
  q("#mbild").addEventListener("click", () => {
    if (mWahl >= bt.muniOffen()) return api.meldung(muniZu());
    api.muniBildSetzen(mWahl + 1 === bt.evo() ? 0 : mWahl + 1);
    zeichnen();
  });
  q("#mbauen").addEventListener("click", () => {
    if (mWahl >= bt.muniOffen()) return api.meldung(muniZu());
    if (bt.muniLevel(mWahl) >= 12) return api.meldung("Schon auf Level 12");
    const n = bt.muniBauen(mWahl, mMenge);
    if (!n) return api.meldung("Zu wenig Geld. Besiegte Gegner bringen Beute");
    api.zaehlen("mech", n);
    blitzen(munis[mWahl]);
    ausruesten(q, 1);
    api.meldung(bt.munition(mWahl).name + " +" + n + " Level");
    zeichnen();
    api.geaendert();
  });
  q("#bauen").addEventListener("click", () => {
    const [teil, n] = auftrag();
    if (!bt.plan(teil, n).length) return api.meldung(fehlt() ? "🔒 Bauplan fehlt. Fundort: " + api.bauplaene.fundort(teil === null ? api.bauplaene.mech() : bt.nummer(teil)) : "Schon auf Level 12");
    const altWert = bt.wert(wahl), altMuni = bt.muniOffen(), { gebaut, evo } = bt.bauen(teil, n), neuMuni = bt.muniOffen() > altMuni;
    api.zaehlen("mech", gebaut);
    if (neuMuni) mWahl = bt.muniOffen() - 1;
    if (!gebaut) return api.meldung("Zu wenig Geld. Besiegte Gegner bringen Beute");
    if (!evo) teilGebaut(q, wahl, teil === null ? "+" + gebaut : dez(bt.wert(wahl) - altWert));
    api.meldung(evo ? "EVO " + evo + "!" + (neuMuni ? " Neue Munition: " + bt.munition().name : "") : gebaut + " Level gebaut");
    // Neue Evo: Der alte Mech fährt hinunter, der neue herauf. Sonst bringen die Greifarme das Teil.
    if (evo) wechseln(q, zeichnen);
    else ausruesten(q, 0), zeichnen();
    api.geaendert();
  });
  return Object.assign(zeichnen, { ausruesten: (nr) => ausruesten(q, nr), oeffnen, suche: q, wegZum: (nr) => (tab === nr ? null : tab < 0 ? reiter[nr] : q("#wahlzu")) });
}

// ---------- Kampf-Anzeige ----------

// Liegt über der Bühne. Obere Kante = Kopfzeile des Entwurfs (42 px), untere = seine Leiste (48 px).
export function kampfAnzeige(szene, api) {
  const { bauteile: bt, zahl } = api;
  const wirt = document.createElement("div");
  wirt.id = "anzeige";
  szene.append(wirt);
  const schatten = wirt.attachShadow({ mode: "open" });
  schatten.innerHTML =
    '<link rel="stylesheet" href="css/artefakt-ui.css?v=215"><link rel="stylesheet" href="css/karten.css?v=215"><link rel="stylesheet" href="css/holo-b.css?v=215"><link rel="stylesheet" href="css/mech-anzeige.css?v=215"><link rel="stylesheet" href="css/look.css?v=215"><div class="uhtml kampf" hidden><div id="spiel">' +
    '<button id="ziele-knopf" type="button" aria-label="Ziele"><span><span id="zielwort">Gegner</span> <b class="go" id="zielzahl"></b></span><span id="zielrechts"></span><div class="bal"><i id="zielbalken"></i></div></button>' +
    '<div id="stufe"><span class="h" id="stufe-text"></span><div class="bal"><i id="wellenbalken"></i></div></div>' +
    '<button id="tempo" class="h" type="button"></button>' +
    '<div id="boss-knopf" hidden><div><span id="bossname"></span><span id="bosszahl"></span></div><div class="bal"><u id="bossrest"></u><i id="bossbalken"></i></div><div class="bal" id="wutleiste"><i id="wutbalken"></i></div><div id="wuttext"></div></div>' +
    '<button id="herausfordern" class="h" type="button" hidden>Boss herausfordern</button>' +
    '<button id="weiter" class="h" type="button" hidden>Level bleibt stehen<br><b>Antippen: weiter</b></button>' +
    '<div id="verlust" aria-hidden="true"></div>' +
    // Mech-Anzeige ohne Knöpfe (css/mech-anzeige.css): Raketen und Überladung lösen von allein aus, die Zeichen zeigen nur, was lädt
    '<div id="ma"><b id="ma-evo"><span>Evo </span><em></em></b><div id="ma-zahl"><span>Leben </span><b></b></div><div id="ma-z" aria-hidden="true"></div>' +
    '<div id="ma-muni"><span></span><i class="mz"></i></div><div class="ma-t"><span>Schild </span><em></em></div><div class="ma-b s"><u></u><i></i></div><div class="ma-b l"><u></u><i></i></div><div class="ma-b e"><i></i></div><div id="ma-seg" aria-hidden="true">' + "<s></s>".repeat(12) + "</div></div></div></div>";
  let lebenVorher = 1, lebenMarke = 1, muniVorher = 0, evoVorher = 0, verlust = 0, verlustBis = 0;
  const q = (s) => schatten.querySelector(s), tafel = q(".uhtml");
  zeigenWennGeladen(schatten, tafel, true);
  new ResizeObserver(() => requestAnimationFrame(() => {
    const f = Math.min(szene.clientWidth / 405, Math.max(0.9, szene.clientHeight / 330)); // Querformat: nicht mit der Breite mitwachsen, sonst deckt die Anzeige den Kampf zu
    if (!szene.clientWidth) return;
    q("#spiel").style.width = szene.clientWidth / f + "px";
    const hoch = szene.clientHeight / f + 90;
    tafel.style.zoom = f;
    tafel.style.height = q("#spiel").style.height = hoch + "px";
    q("#spiel").style.setProperty("--tipp", Math.max(44, 44 / f) + "px"); // 44 echte Pixel, auch auf schmalen Handys
  })).observe(szene);
  q("#ziele-knopf").addEventListener("click", api.ziele);
  q("#herausfordern").addEventListener("click", api.boss);
  q("#weiter").addEventListener("click", api.levelWeiter);
  q("#tempo").addEventListener("click", api.tempoWechseln);
  let gezeigt = "", farbe = "", uhr = 0, schildVorher = 0;
  const vorrat = {}, zahlen = {};
  // Zahlen zählen weich zum neuen Wert; mit „Effekte aus“ springen sie
  const zaehl = (n, soll, takt) => {
    const alt = zahlen[n], neu = alt === undefined || !takt ? soll : alt + (soll - alt) * takt;
    return Math.ceil((zahlen[n] = Math.abs(soll - neu) < Math.max(0.5, soll * 0.002) ? soll : neu));
  };
  // Level-Anzeige erst wechseln, wenn der letzte Gegner auch im Bild gefallen ist (die Bühne lässt ihn bis 0,8 s sterben)
  let stufeGezeigt = 0, stufeAb = 0;
  const stufeSpaet = (n) => {
    if (n === stufeGezeigt) return (stufeAb = 0), n;
    stufeAb ||= performance.now() + 900;
    if (n < stufeGezeigt || !stufeGezeigt || performance.now() >= stufeAb) (stufeGezeigt = n), (stufeAb = 0);
    return stufeGezeigt;
  };
  return (z) => {
    const ko = z.kosmos, m = z.spielerLeben / z.maxLeben, evo = bt.evo();
    txt(q("#zielzahl"), ko ? "Bestes " + ko.beste : z.lebend + "/" + z.gesamt);
    q("#zielwort").hidden = !!ko;
    txt(q("#zielrechts"), api.frei("dungeons") ? "Schlüssel " + api.schluessel() : "Ziele");
    q("#zielrechts").classList.toggle("neu", api.zieleNeu());
    txt(q("#tempo"), api.tempo() + "×");
    q("#tempo").setAttribute("aria-label", "Kampf-Tempo " + api.tempo() + "-fach, antippen zum Wechseln");
    q("#zielbalken").style.width = api.fortschritt() * 100 + "%";
    txt(q("#stufe-text"), z.dungeon ? (z.dungeon.waechter ? "Dungeon · Wächter" : "Kammer " + z.dungeon.kammer + "/3") : z.boss ? "Boss · " + Math.ceil(z.bossRest) + " Sek." : ko ? "Stockwerk " + ko.welle : "Level " + stufeSpaet(z.stufe) + "/100" + (z.elite ? " · Elite" : ""));
    q("#wellenbalken").style.width = (z.boss ? (100 * z.bossRest) / 30 : Math.min(100, ko ? ((ko.welle - 1) % 10) * 10 + 10 : z.stufe)) + "%";
    const g = z.gegner.find((x) => (x.boss || x.zwischen) && x.leben > 0);
    q("#boss-knopf").hidden = !g;
    q("#herausfordern").hidden = !z.bossWartet || !!document.getElementById("dungeon-leiste"); // sonst liegt der Knopf über dem Wächter
    txt(q("#herausfordern"), "Boss herausfordern" + (z.bossSchwach ? "\nnoch zu schwach" : ""));
    q("#weiter").hidden = !z.haelt || z.bossWartet || !!document.getElementById("dungeon-leiste");
    if (g) {
      const p = Math.min(100, Math.ceil((100 * g.leben) / g.maxLeben - 1e-9)); // Rundungsreste zeigten 101 %
      txt(q("#bossname"), g.boss ? "Boss Zeitalter " + api.zeitalterNummer() : g.dungeon ? g.name : "Anführer");
      txt(q("#bosszahl"), p + " %");
      q("#bossbalken").style.width = q("#bossrest").style.width = p + "%"; // der helle Rest läuft per CSS nach
      q("#wutleiste").hidden = !g.boss;
      q("#wutbalken").style.width = z.bossWut * 100 + "%";
      const naht = g.boss && z.bossWut > 0.75;
      q("#wuttext").hidden = !g.boss;
      txt(q("#wuttext"), naht ? "Schwerer Treffer kommt!" : "Wut: Ist sie voll, schlägt er doppelt zu");
      q("#boss-knopf").classList.toggle("naht", naht);
    }
    const ma = q("#ma"), ue = api.ueberladung();
    txt(q("#ma-evo em"), String(evo));
    const nun = performance.now(), still = window.EFFEKTE === "aus", takt = still ? 0 : 1 - Math.exp(-Math.min(500, nun - uhr) / 160);
    uhr = nun;
    ma.classList.toggle("still", still);
    txt(q("#ma-zahl b"), zaehl("leben", Math.max(0, Math.min(100, m * 100)), takt) + " %"); // Harry 30.12.: Prozent wie beim Schild
    const lz = api.lebenFarben();
    ma.style.setProperty("--lz-s", lz.schrift);
    // Start-Grün behält den Wechsel zu Rot bei wenig Leben, eine gewählte Farbe bleibt
    if (lz.fluessig === LEBEN_FLUESSIG[0][1]) ma.style.removeProperty("--lf");
    else ma.style.setProperty("--lf", lz.fluessig);
    const ton = api.schildTon();
    if (ton !== farbe) ma.style.setProperty("--sf", (farbe = ton));
    ma.style.setProperty("--ton", Math.round(m > 0.6 ? 150 : m > 0.3 ? 32 + ((m - 0.3) / 0.3) * 118 : Math.max(0, (m - 0.1) / 0.2) * 32)); // Grün über Orange zu Rot
    ma.style.setProperty("--m", m);
    ma.style.setProperty("--s", z.schild ? z.schild.voll : 0);
    ma.style.setProperty("--e", ue ? ue.voll : 0);
    ma.classList.toggle("not", m < 0.25);
    ma.classList.toggle("heiss", !!ue?.heiss);
    for (const e of [".ma-b.s", ".ma-t"]) q(e).hidden = !z.schild;
    q(".ma-b.e").hidden = !ue;
    if (z.schild) txt(q(".ma-t em"), zaehl("schild", z.schild.voll * 100, takt) + " %");
    // Heilen und Evo-Aufstieg: kurzes Aufleuchten. 12 Abschnitte = Teile auf Level 12.
    const anstoss = (k, l = ma) => { l.classList.remove(k); void l.offsetWidth; l.classList.add(k); };
    const teil = (k, x, y, dx, dy) => {
      const p = document.createElement("span");
      p.className = k;
      p.style.cssText = `left:${x}px;top:${y}px;--dx:${dx}px;--dy:${dy}px`;
      ma.append(p);
      setTimeout(() => p.remove(), 650);
    };
    lebenMarke = Math.max(lebenMarke, m);
    if (m > lebenVorher + 0.04) anstoss("heilt");
    else if (m < lebenMarke - 0.02) { // Schaden tröpfelt: ab 2 % Verlust seit dem letzten Ruck, nicht je Bild
      lebenMarke = m;
      anstoss("treffer");
      const b = q(".ma-b.l"), x = b.offsetLeft + b.offsetWidth * (1 - m), y = b.offsetTop + b.offsetHeight; // Funken an der Abrisskante
      if (!still) for (let i = 0; i < 10; i++) teil("ma-funke", x, y, (Math.random() - 0.5) * 70, 6 + Math.random() * 26);
    }
    if (z.schild && !z.schild.voll && schildVorher > 0) anstoss("bruch");
    schildVorher = z.schild ? z.schild.voll : 0;
    // Boss-Kampf: verlorenes Leben als Zahl über dem Balken; Treffer kurz hintereinander zählen zusammen
    const jetzt = performance.now(), weg = z.boss ? lebenVorher - m : 0;
    if (jetzt > verlustBis || !z.boss) verlust = 0;
    if (weg > 0) (verlust += weg), (verlustBis = jetzt + 700);
    txt(q("#verlust"), verlust >= 0.01 ? "−" + Math.round(verlust * 100) + " % Leben" : "");
    q("#verlust").classList.toggle("schwer", verlust >= 0.15);
    if (evoVorher && evo > evoVorher) anstoss("heilt");
    lebenVorher = m;
    evoVorher = evo;
    const voll = Array.from({ length: 12 }, (_, i) => bt.level(i)).filter((l) => l >= 12).length;
    q("#ma-seg").childNodes.forEach((e, i) => { e.className = evo >= 12 || i < voll ? "voll" : i === voll ? "naechst" : ""; });
    txt(q("#ma-muni span"), z.nachladen > 0 ? "…" : String(z.muni));
    if (z.muni < muniVorher && !still) { // Schuss: die Zahl springt, eine Hülse fliegt raus
      const a = q("#ma-muni");
      anstoss("schuss", a);
      teil("ma-huelse", a.offsetLeft + a.offsetWidth, a.offsetTop + 4, 14 + Math.random() * 12, 0);
    }
    muniVorher = z.muni;
    q("#ma-muni i").style.backgroundPositionX = -22 * (bt.muniOffen() - 1) + "px"; // wirkt nur, was Evo erreicht und Bauplan hat
    const skills = api.skills(), k = skills.map((s) => s.key).join(), zeichen = q("#ma-z");
    if (k !== gezeigt) {
      gezeigt = k;
      zeichen.replaceChildren(...skills.map((s) => {
        const e = document.createElement("i");
        e.innerHTML = "<u></u><u></u>";
        e.onanimationend = () => e.classList.remove("los"); // sonst leuchtet es beim Zurückkommen in den Kampf noch einmal
        for (const u of e.children) u.style.backgroundImage = s.bild;
        return e;
      }));
    }
    skills.forEach(({ key, rest }, i) => {
      const e = zeichen.children[i];
      e.style.setProperty("--r", rest.anteil);
      // Ausgelöst: Vorrat sinkt oder das Laden beginnt von vorn (fertig und im selben Moment abgefeuert)
      const v = rest.vorrat - rest.anteil;
      if (v < vorrat[key]) anstoss("los", e);
      vorrat[key] = v;
    });
  };
}
