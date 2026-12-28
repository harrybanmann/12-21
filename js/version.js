// GitHub hält index.html bis zu 10 Minuten im Browser-Cache. Nach einem Update liefe so der alte Code mit neuen Bildern:
// beim Start die echte Seite holen und einmal neu laden, wenn dort eine andere Nummer steht.
export const nummer = (text) => /js\/main\.js\?v=(\w+)/.exec(text)?.[1];

// Eine offene oder installierte App startet oft tagelang nicht neu: beim Zurückkommen wieder nachsehen, höchstens alle 10 Minuten.
let zuletzt = Date.now();
export const versionBeiRueckkehr = (jetzt = Date.now(), pruefen = versionPruefen) => jetzt - zuletzt >= 600000 && ((zuletzt = jetzt), pruefen());

export async function versionPruefen({ holen = fetch, merk, neuLaden = () => location.reload(), seite = location.pathname + location.search, meine = new URL(import.meta.url).searchParams.get("v") } = {}) {
  try {
    merk ??= sessionStorage; // hier drin, weil gesperrte Website-Daten schon beim Zugriff werfen
    const neu = nummer(await (await holen(seite, { cache: "reload" })).text());
    if (!neu || neu === meine || merk.getItem("neu-geladen") === neu) return false; // höchstens einmal je Version, sonst Schleife
    merk.setItem("neu-geladen", neu);
    neuLaden();
    return true;
  } catch {
    return false; // ohne Netz einfach weiterspielen
  }
}
