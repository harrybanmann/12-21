// NEW-Funktionen zum Ausprobieren (Harry 24.12.2026). Jede ist einzeln abschaltbar, ändert keine Zahlen und nichts am Spielstand.
// Gefällt eine nicht: ihren Eintrag hier und ihren Aufruf in main.js löschen.
const SCHLUESSEL = "the-game-neu"; // nur die ausgeschalteten
export const NEU = [
  ["boss", "Boss-Auswertung", "Nach einem verlorenen Boss steht da, wie knapp es war und was jetzt hilft."],
  ["ziel", "Nächstes Ziel", "Eine schmale Zeile im Kampf zeigt, was du gerade ausbauen kannst. Mit × ausblenden, hier wieder einschalten."],
  ["saetze", "Fähigkeiten-Sätze", "3 Speicherplätze für deine angelegten Raketen, mit einem Tipp wechseln."],
  ["medaillen", "Boss-Medaillen", "Gold, Silber oder Bronze je Zeitalter, je schneller der Boss fällt. Nur Ehre."],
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

// Was jetzt bezahlbar ist, das Wichtigste zuerst: [{ text, gruppe, fenster }]
export const ziele = (mech, tech) =>
  [
    mech > 0 && { text: mech + (mech === 1 ? " Mech-Ausbau bezahlbar" : " Mech-Ausbauten bezahlbar"), gruppe: "held", fenster: "mech-fenster" },
    tech > 0 && { text: tech + (tech === 1 ? " Tech-Knoten bezahlbar" : " Tech-Knoten bezahlbar"), gruppe: "fortschritt", fenster: "tech-fenster" },
  ].filter(Boolean);

export const bossBericht = ({ leben, maxLeben, zeitUm }) =>
  "Der Boss hatte noch " + Math.max(1, Math.round((100 * leben) / maxLeben)) + " % Leben. " + (zeitUm ? "Dir fehlte Schaden: die Zeit war um." : "Dir fehlte Leben: der Mech ist gefallen.");

const schild = '<b style="background:#e0312e;color:#fff;border-radius:4px;padding:0 4px;font-size:10px;margin-right:6px">NEW</b>';
function knopf(ziel, oeffnen, danach) {
  const k = document.createElement("button");
  k.type = "button";
  k.className = "knopf klein";
  k.textContent = ziel.text + " ›";
  k.onclick = () => (danach?.(), oeffnen(ziel.gruppe, ziel.fenster));
  return k;
}

export function bossZeigen(gegner, liste, oeffnen) {
  document.getElementById("neu-boss")?.remove();
  const box = document.createElement("div");
  box.id = "neu-boss";
  box.classList.add("neu-fenster");
  box.innerHTML = "<p style='margin:0'>" + schild + bossBericht(gegner) + "</p>";
  for (const z of liste.slice(0, 2)) box.append(knopf(z, oeffnen, () => box.remove()));
  const zu = document.createElement("button");
  zu.type = "button";
  zu.className = "knopf klein still";
  zu.textContent = "Schließen";
  zu.onclick = () => box.remove();
  box.append(zu);
  document.body.append(box);
}

let zeile, stand = "";
export function zielZeigen(ort, liste, oeffnen) {
  const z = neuAn("ziel") ? liste[0] : null, neu = z ? z.text : "";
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
    neuSchalten("ziel", false); // derselbe Schalter wie im Menü
    zeile.remove();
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
  box.innerHTML = schild;
  for (const n of [1, 2, 3]) {
    const liste = satz(n);
    const laden = document.createElement("button"), sichern = document.createElement("button");
    laden.type = sichern.type = "button";
    laden.className = "knopf klein";
    sichern.className = "knopf klein still";
    laden.textContent = "Satz " + n;
    sichern.textContent = "💾";
    sichern.setAttribute("aria-label", "Satz " + n + " speichern");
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
  offen.classList.add("neu-story");
  offen.style.backgroundImage = "linear-gradient(#0a0d1300 35%,#0a0d13f0 70%),url(bilder/geschichte/z" + z + "-" + (nr + 1) + ".webp) center/cover,url(bilder/welt2/z" + String(Math.min(za, 12)).padStart(2, "0") + "-stufe1.jpg) center/cover";
  offen.innerHTML = "<div>" + schild + (nr + 1) + " / " + liste.length + "</div><h2 style='margin:0'></h2><p style='margin:0'></p>";
  offen.querySelector("h2").textContent = karte[0];
  offen.querySelector("p").textContent = karte[1];
  for (const [text, klasse, tun] of [["Weiter", "knopf", () => kartenZeigen(za, nr + 1)], ["Überspringen ✕", "knopf still klein", () => kartenZeigen(za, liste.length)]]) {
    const k = document.createElement("button");
    k.type = "button";
    k.className = klasse;
    k.textContent = text;
    k.onclick = tun;
    offen.append(k);
  }
  document.body.append(offen);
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

// Schalter im Menü
export function neuListe(karte) {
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
