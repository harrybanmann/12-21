// Bauplan-Moment nach dem Dungeon-Sieg (Harry 27.12.2026): Baupläne kommen groß ins Bild, drehen sich ins Licht und fliegen zu ihrem Reiter.
// Nur Anzeige, der Fund ist vorher gutgeschrieben. Ein Tipp oder eine Taste überspringt. „Effekte aus“ und „weniger Bewegung“: alles steht still.
import { blitzen, ruhig } from "./tipp.js?v=179";

const HOECHSTENS = 5; // so viele Karten passen auf ein kleines iPhone, der Rest steht als „+3“ darunter
let laufend = null;

// karten: { plan, bild, groesse, stelle, farbe, name, zeile, ziel, geld } – geld = { bild, text }: doppelter Bauplan, wird zu Geld
// kurz (Auto): kleine Karten, ohne Drehen, das Spiel bleibt bedienbar. danach läuft genau einmal, auch beim Überspringen.
export function bauplanMoment(karten, kurz, danach = () => {}) {
  laufend?.();
  if (!karten.length || document.hidden) return danach();
  const still = ruhig(), zeigen = karten.slice(0, HOECHSTENS), uhren = [], neu = (klasse, wo, text) => {
    const e = document.createElement("div");
    e.className = klasse;
    if (text) e.textContent = text;
    wo.append(e);
    return e;
  };
  const buehne = neu("bp-moment" + (kurz ? " kurz" : ""), document.body);
  buehne.setAttribute("aria-hidden", "true"); // Vorlesen übernimmt der Streifen danach
  buehne.dataset.zahl = zeigen.length;
  const spaeter = (tun, ms) => uhren.push(setTimeout(tun, ms));
  const weg = () => {
    if (laufend !== weg) return;
    laufend = null;
    uhren.forEach(clearTimeout);
    removeEventListener("click", weg, true);
    removeEventListener("keydown", taste, true);
    buehne.remove();
    danach();
  };
  const taste = (e) => {
    if (!kurz) e.preventDefault(); // sonst löst Enter noch den Knopf dahinter aus
    weg();
  };
  laufend = weg;
  addEventListener("click", weg, true);
  addEventListener("keydown", taste, true);

  const feld = neu("bp-karten", buehne);
  const teile = zeigen.map((k, i) => {
    const karte = neu("bp-karte", feld), licht = neu("bp-licht", karte), blatt = neu("bp-blatt", karte);
    karte.style.setProperty("--f", k.farbe);
    const hinten = neu("bp-hinten", blatt), vorn = neu("bp-vorn", blatt), text = neu("bp-text", karte);
    vorn.style.backgroundImage = k.plan;
    if (k.bild) Object.assign(neu("bp-teil", vorn).style, { backgroundImage: k.bild, backgroundSize: k.groesse || "contain", backgroundPosition: k.stelle || "center" });
    neu("bp-name", text, k.name);
    neu("bp-zeile", text, k.zeile);
    const geld = k.geld && neu("bp-geld", blatt);
    if (geld) geld.style.backgroundImage = k.geld.bild;
    const zuGeld = () => {
      karte.classList.add("ist-geld");
      text.lastChild.textContent = k.geld.text;
    };
    if (still) {
      hinten.remove();
      if (geld) zuGeld();
      return { k, karte, blatt };
    }
    if (kurz) {
      hinten.remove();
      if (geld) zuGeld();
      karte.animate([{ transform: "translateY(30px) scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, delay: i * 60, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "backwards" });
      return { k, karte, blatt };
    }
    const ab = i * 130;
    karte.animate([{ transform: "translateY(45vh) scale(.35)", opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }], { duration: 480, delay: ab, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
    // Zwei Hälften statt preserve-3d: das zeigt Safari ohne Flackern
    hinten.animate([{ transform: "perspective(700px) rotateY(0)" }, { transform: "perspective(700px) rotateY(90deg)" }], { duration: 230, delay: ab + 420, easing: "ease-in", fill: "both" });
    vorn.animate([{ transform: "perspective(700px) rotateY(-90deg)" }, { transform: "perspective(700px) rotateY(10deg)", offset: 0.7 }, { transform: "none" }], { duration: 380, delay: ab + 650, easing: "ease-out", fill: "backwards" });
    licht.animate([{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.15) rotate(18deg)", offset: 0.25 }, { opacity: 0.55, transform: "scale(1) rotate(60deg)" }], { duration: 2000, delay: ab + 600, easing: "ease-out", fill: "both" });
    text.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: ab + 850, fill: "backwards" });
    if (geld) {
      vorn.animate([{ transform: "none", opacity: 1 }, { transform: "scale(1.08)", opacity: 1, offset: 0.25 }, { transform: "scale(.2) rotate(25deg)", opacity: 0 }], { duration: 380, delay: ab + 1500, easing: "ease-in", fill: "forwards" }).onfinish = zuGeld;
      geld.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }], { duration: 420, delay: ab + 1740, easing: "ease-out", fill: "backwards" });
    }
    return { k, karte, blatt };
  });
  if (karten.length > HOECHSTENS) neu("bp-mehr", buehne, "+" + (karten.length - HOECHSTENS) + " weitere");

  // Zeit zum Lesen: eine Karte 1,3 s, jede weitere 0,35 s mehr
  const fertig = kurz ? 1100 : 1000 + (zeigen.length - 1) * 130 + 1300 + (zeigen.length - 1) * 350 + (zeigen.some((k) => k.geld) ? 500 : 0);
  if (still) return spaeter(weg, fertig + 600);
  // Der Ablauf hängt an den Animationen, nicht an der Uhr: ruckelt das Handy, wartet das Fliegen, bis alles zu sehen war
  buehne.animate([{ opacity: 1 }, { opacity: 1 }], fertig).onfinish = () => {
    if (laufend !== weg) return;
    buehne.classList.add("fliegt");
    teile.forEach(({ k, blatt }, i) => {
      const ziel = k.ziel?.(), a = blatt.getBoundingClientRect(), b = ziel?.getBoundingClientRect();
      const wohin = b?.width ? `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.18)` : "scale(.6)";
      blatt.animate([{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: wohin, opacity: 0 }], { duration: 360, delay: i * 50, easing: "cubic-bezier(.5,0,.8,.6)", fill: "both" }).onfinish = () => {
        if (laufend !== weg) return;
        if (b?.width) blitzen(ziel);
        if (i === teile.length - 1) weg();
      };
    });
  };
  spaeter(weg, fertig * 3); // falls der Browser die Animationen anhält, etwa im Hintergrund
}
