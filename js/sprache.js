// Sprache (Harry 28.12.2026: „Kannst Website und Spiel auch zusätzlich in Englisch machen?“)
// Der deutsche Text bleibt im Code und ist der Schlüssel in js/en.js ({0}, {1} … stehen für eingesetzte Werte). Übersetzt wird erst
// beim Anzeigen, deshalb braucht neuer Code nichts Besonderes. Fehlt ein Eintrag, erscheint Deutsch. Auf Deutsch passiert hier nichts.
const FACH = "the-game-sprache";
const wahl = () => {
  try {
    const w = localStorage.getItem(FACH);
    if (w === "de" || w === "en") return w;
  } catch {}
  return /^de\b/i.test(globalThis.navigator?.language || "de") ? "de" : "en";
};
export function spracheMerken(w) {
  try {
    localStorage.setItem(FACH, w);
  } catch {}
}

const BUCHSTABEN = /[A-Za-zÄÖÜäöüß]{2}/, EINHEIT = /\d(?:[KMBT]|[a-z]{2})(?![A-Za-zÄÖÜäöüß])/g;
const zahlen = (s) => s.replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2").replace(/(\d)\s%/g, "$1%");
const LISTE = /(, | und | \+ | = )/;
const MENGE = /^([+−×-]?[\d.,/]+(?:[KMBT]|[a-z]{2})?(?: ?%)? )([\s\S]+)$/;
const RAND = [
  [/^([^A-Za-zÄÖÜäöüß0-9+−-]+)([\s\S]*?)([“”)]*)$/, 2],
  [MENGE, 2],
  [/^([\s\S]+?)(\s*[›→▶✕]+)$/, 1],
  [/^([\s\S]+?)([.:!?…]+)$/, 1],
];
const sauber = (s) => s.replace(/\s+/g, " ").trim();

// Baut aus dem Wörterbuch die Funktion Text → Text. Zusammengesetzte Texte werden Stück für Stück übersetzt.
export function uebersetzer(woerter) {
  const genau = new Map(), muster = [], merk = new Map();
  const eintragen = (k, en) => {
    const teile = k.split(/\{\w+\}/);
    if (teile.length === 1) return genau.set(k, en);
    const reg = (loch) => new RegExp("^" + teile.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+")).join(loch) + "$");
    muster.push({
      en,
      namen: k.match(/\{\w+\}/g),
      laenge: teile.join("").length,
      anker: teile.reduce((a, b) => (b.length > a.length ? b : a)).trim(),
      regs: [reg("([\\s\\S]*?)"), ...(teile.length > 2 ? [reg("([\\s\\S]*)")] : [])], // erst kurze Löcher, dann lange
    });
  };
  const rest = [];
  for (const [de, en] of Object.entries(woerter)) {
    const k = sauber(de), a = MENGE.exec(zahlen(k)), b = MENGE.exec(en);
    eintragen(k, en);
    // „+10 Schaden im Kampf“ gilt auch für jede andere Menge
    if (a && b && a[1] === b[1]) rest.push([a[2], b[2]]);
  }
  for (const [de, en] of rest) if (!(de in woerter)) eintragen(de, en);
  muster.sort((a, b) => b.laenge - a.laenge);

  // Beide geben [Text, ganz übersetzt?]. direkt = ein Eintrag passt, kern = zusammengesetzt
  function direkt(s, tief) {
    const k = sauber(s);
    if (genau.has(k)) return [genau.get(k), true];
    if (!BUCHSTABEN.test(k.replace(EINHEIT, "")) || /^\S+@\S+$/.test(k)) return [s, true];
    const zitat = /^„([^„“]*)“$/.exec(k);
    if (zitat) {
      const [text, ganz] = stueck(zitat[1], tief + 1);
      return ganz ? ["“" + text + "”", true] : [s, false];
    }
    let best = null;
    for (const m of tief > 5 ? [] : muster) {
      if (!k.includes(m.anker)) continue;
      for (const reg of m.regs) {
        const treffer = reg.exec(s.trim());
        if (!treffer) break;
        const loch = treffer.slice(1).map((x) => stueck(x, tief + 1));
        const text = m.en.replace(/\{\w+\}/g, (p) => loch[m.namen.indexOf(p)]?.[0] ?? "");
        if (loch.every((x) => x[1])) return [text, true];
        if (m.laenge > 7) best ||= text; // „{0} für {1}“ allein gäbe halb deutsche Sätze
      }
    }
    return [best ?? s, false];
  }
  function kern(s, tief) {
    if (genau.has(sauber(s)) || tief > 5) return direkt(s, tief);
    // Aufzählung zuerst: „Dungeons ab Zeitalter 3, Boss von Zeitalter 4 und Tages-Belohnungen“, „A + B = C“
    // erst nur am Komma: „Handel und Mining“ ist ein Name und darf nicht am „und“ zerfallen
    for (const r of [/(, )/, LISTE]) {
      if (!r.test(s)) continue;
      const liste = s.split(r).map((x, i) => (i % 2 ? [x === " und " ? " and " : x, true] : stueck(x, tief + 1)));
      if (liste.every((x) => x[1])) return [liste.map((x) => x[0]).join(""), true];
    }
    const [text, ganz] = direkt(s, tief);
    if (ganz) return [text, true];
    let best = text === s ? null : text;
    for (const [trenner, mit] of [[/\s*\n\s*/, "\n"], [/\s*·\s*/, " · "], [/\s+–\s+/, " – "], [/([.!?:]) +(?=\S)/g, " "]]) {
      const teile = trenner.global ? s.replace(trenner, "$1\u0001").split("\u0001") : s.split(trenner);
      if (teile.length < 2) continue;
      // Ein Eintrag kann mehrere Sätze lang sein: immer den längsten nehmen, der passt
      const neu = [];
      for (let i = 0; i < teile.length; ) {
        let n = teile.length - i, t;
        for (; n > 1; n--) if (n < teile.length && (t = direkt(teile.slice(i, i + n).join(mit), tief + 1))[1]) break;
        neu.push(n > 1 ? t : stueck(teile[i], tief + 1));
        i += n;
      }
      const zusammen = neu.map((x) => x[0]).join(mit);
      if (neu.every((x) => x[1])) return [zusammen, true];
      if (zusammen !== s) best ||= zusammen;
    }
    // Zeichen oder Anführung um einen Text, Zahl davor oder dahinter: „★ Beste …“, „+24 % Schaden“, „Strom 40 %“
    const wert = /^(\D+?)(\s[+−×-]?\d[\s\S]*)$/.exec(s);
    if (wert) {
      const [wort, zahl] = [stueck(wert[1], tief + 1), stueck(wert[2], tief + 1)];
      if (wort[1] && zahl[1]) return [wort[0] + zahl[0], true];
    }
    for (const [r, wo] of RAND) {
      const m = r.exec(s);
      if (!m) continue;
      const [innen, ganz] = stueck(m[wo], tief + 1);
const neu = m.slice(1).map((x, i) => (i + 1 === wo ? innen : x)).join("");
      if (ganz) return [neu, true];
      if (innen !== m[wo]) best ||= neu;
    }
    return [best ?? s, false];
  }
  function stueck(s, tief) {
    if (!s.trim()) return [s, true];
    const [text, ganz] = kern(s, tief);
    // Leerzeichen am Rand gehören zum Satzbau und bleiben
    return [/^\s*/.exec(s)[0] + text.trim() + /\s*$/.exec(s)[0], ganz];
  }
  const t = (s) => {
    if (typeof s !== "string" || !/[A-Za-zÄÖÜäöüß%,]/.test(s) || s.startsWith("[12:21]")) return s; // [12:21] = Fehlerbericht für uns
    let r = merk.get(s);
    if (r === undefined) {
      if (merk.size > 4000) merk.clear();
      r = zahlen(stueck(s.replaceAll("\u2060", ""), 0)[0]);
      if (s.includes("\u2060")) r = r.replace("–", "\u2060–\u2060"); // Jahreszahlen im Kopf nicht trennen
      merk.set(s, r);
    }
    return r;
  };
  t.ganz = (s) => stueck(s, 0)[1];
  return t;
}

export let sprache = globalThis.document ? wahl() : "de";
export let t = (s) => s;
if (sprache === "en") {
  try {
    t = uebersetzer((await import("./en.js?v=230")).default);
    anzeigen();
  } catch (e) {
    console.warn("Englisch nicht geladen", e);
    sprache = "de";
  }
}
if (globalThis.document) document.documentElement.lang = sprache;

function anzeigen() {
  // Zahlen und Zeiten: überall steht fest „de-DE“
  const zahlAlt = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function (l, o) { return zahlAlt.call(this, "en-US", o); };
  for (const n of ["toLocaleString", "toLocaleTimeString"]) {
    const alt = Date.prototype[n];
    Date.prototype[n] = function (l, o) { return alt.call(this, "en-GB", o?.dateStyle ? { ...o, dateStyle: "medium" } : o); };
  }

  const ATTRIBUTE = ["aria-label", "title", "alt", "placeholder", "data-name"], fertig = new WeakMap();
  const fest = (e) => !e || /^(STYLE|SCRIPT|TEXTAREA)$/i.test(e.tagName) || !!e.closest?.("[translate=no],.rang-name"); // .rang-name: Namen anderer Spieler
  const text = (n) => {
    if (fertig.get(n) === n.data || fest(n.parentElement)) return;
    const neu = t(n.data);
    fertig.set(n, neu);
    if (neu !== n.data) n.data = neu;
  };
  const attribute = (e) => {
    for (const a of ATTRIBUTE) {
      const alt = e.getAttribute(a);
      if (!alt) continue;
      const neu = t(alt);
      if (neu !== alt) e.setAttribute(a, neu);
    }
  };
  const alles = (n) => {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType === 1) attribute(n);
    n.querySelectorAll?.("[aria-label],[title],[alt],[placeholder],[data-name]").forEach(attribute);
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) text(w.currentNode);
  };
  const waechter = new MutationObserver((l) => {
    for (const m of l) {
      if (m.type === "childList") m.addedNodes.forEach(alles);
      else if (m.type === "characterData") text(m.target);
      else attribute(m.target);
    }
  });
  const beobachten = (w) => {
    waechter.observe(w, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRIBUTE });
    alles(w);
  };
  const schatten = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (o) {
    const w = schatten.call(this, o);
    beobachten(w);
    return w;
  };

  // Viele Anzeigen setzen ihren Text nur, wenn er anders ist als der alte. Der alte ist hier englisch, also gleich übersetzt vergleichen,
  // sonst würde jede Anzeige mehrmals je Sekunde neu gebaut.
  const inhalt = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
  Object.defineProperty(Node.prototype, "textContent", {
    ...inhalt,
    set(v) {
      if (this.nodeType !== 1 || typeof v !== "string" || fest(this)) return inhalt.set.call(this, v);
      const neu = t(v), n = this.firstChild;
      if (n && n.nodeType === 3 && !n.nextSibling && n.data === neu) return;
      inhalt.set.call(this, neu);
      if (this.firstChild) fertig.set(this.firstChild, neu);
    },
  });

  // Gemalte Schrift, auch in der Bühne (eigenes Fenster)
  const leinwand = (win) => {
    let p;
    try {
      p = win.CanvasRenderingContext2D.prototype;
    } catch {
      return; // Rahmen konnte nicht laden, darin liegt eine fremde Fehlerseite
    }
    for (const n of ["fillText", "strokeText", "measureText"]) {
      const alt = p[n];
      p[n] = function (s, ...rest) { return alt.call(this, t(String(s)), ...rest); };
    }
  };
  leinwand(window);
  document.addEventListener("load", (e) => e.target.tagName === "IFRAME" && leinwand(e.target.contentWindow), true);
  beobachten(document.documentElement);
}
