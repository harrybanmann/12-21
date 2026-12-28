// Prüft im Browser, dass kein Knopf auf Englisch größer ist als auf Deutsch (Harry 28.12.).
// Spiel auf Deutsch öffnen, Fensterbreite 360, 375 oder 430, dann in der Konsole:
//   const B = await import("/tests/knopf-breiten.js"); await B.runde(); B.funde
// Jede Seite wird im selben Augenblick auf Deutsch und auf Englisch gemessen, das Spiel läuft dazwischen nicht weiter.
const pfad = document.querySelector('link[href*="js/sprache.js"]').href;
const { uebersetzer } = await import(pfad);
const t = uebersetzer((await import(pfad.replace("sprache.js", "en.js"))).default);
export const funde = new Map(), gesehen = new Set();
export const S = (ms) => new Promise((r) => setTimeout(r, ms));
const alle = (r, f) => { for (const e of r.querySelectorAll("*")) { f(e); if (e.shadowRoot) alle(e.shadowRoot, f); } };
export const knoepfe = () => { const l = []; alle(document, (e) => e.tagName === "BUTTON" && e.getClientRects().length && l.push(e)); return l; };

export function vergleichen(ort) {
  const k = knoepfe(), masse = () => k.map((e) => [e.offsetWidth, e.offsetHeight, e.scrollWidth - e.clientWidth]);
  const texte = [];
  alle(document, (e) => {
    if (/^(STYLE|SCRIPT|TEXTAREA)$/i.test(e.tagName) || e.closest("[translate=no],.rang-name")) return;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) texte.push([n, n.data]);
  });
  const de = masse(), namen = k.map((e) => e.textContent.trim().slice(0, 40));
  for (const [n, s] of texte) n.data = t(s);
  document.documentElement.lang = "en";
  const en = masse(), englisch = k.map((e) => e.textContent.trim().slice(0, 40));
  document.documentElement.lang = "de";
  for (const [n, s] of texte) n.data = s;
  k.forEach((e, i) => {
    gesehen.add(namen[i]);
    const [b, h, r] = en[i], [db, dh, dr] = de[i];
    if (b > db + 1 || h > dh + 1 || (r > 2 && r > dr + 1))
      funde.set(`${innerWidth} ${e.id || e.className} | ${namen[i].replace(/[\d.,]+/g, "0")}`, `${ort} | ${englisch[i]}: ${db}x${dh} -> ${b}x${h}` + (r > 2 && r > dr + 1 ? `, Text ${r} zu breit` : ""));
  });
}

// Nichts antippen, was Spielstand, Netz oder andere Fenster anfasst
const NEIN = /neu anfangen|lösch|e-mail|teilen|laden|datei|kopier|zeitraffer|online|adresse|ton|sicher|test|herausfordern|kämpfen|freischalt|mitmachen|zeitreise starten|ausschalt|einschalt/i;
const zu = () => document.querySelectorAll(".fenster:not([hidden])").forEach((n) => (n.hidden = true));
export async function runde(max = 40) {
  for (let i = 0; i < 5; i++) {
    zu();
    document.querySelectorAll("#leiste button")[i].click();
    await S(900);
    const reiter = () => knoepfe().filter((b) => b.closest("#reiter")), n = Math.max(1, reiter().length);
    for (let j = 0; j < n; j++) {
      reiter()[j]?.click();
      await S(700);
      const ort = i + "/" + (reiter()[j]?.textContent.trim() || "");
      vergleichen(ort);
      for (let a = 0; a < Math.min(max, knoepfe().length); a++) {
        const b = knoepfe()[a];
        if (!b || b.disabled || b.closest("#leiste,#reiter,header,#info") || NEIN.test(b.textContent + b.id + (b.getAttribute("aria-label") || ""))) continue;
        b.click();
        await S(40);
        vergleichen(ort + " > " + b.textContent.trim().slice(0, 20));
        document.querySelector("#info:not([hidden])") && document.querySelector("#info-zu").click();
      }
    }
  }
  zu();
  for (const [name, wahl] of [["Profil", "header button"], ["Menü", "#menue-knopf"]]) {
    document.querySelector(wahl).click();
    document.querySelectorAll(".fenster:not([hidden]) details").forEach((d) => (d.open = true));
    await S(900);
    vergleichen(name);
    zu();
  }
  return [gesehen.size, funde.size];
}
