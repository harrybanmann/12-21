// Rangliste (Harry 26.12.2026) über Supabase (EU), ohne Bibliothek. Leere Zugangsdaten = Rangliste aus und unsichtbar.
// Ohne Zustimmung geht KEINE Anfrage raus. Test-Stände (probe) werden nie gesendet.
// Hier nur den öffentlichen Schlüssel eintragen (sb_publishable_… oder anon), nie sb_secret_ / service_role.
// frei: von Harry abgenommen am 26.12.2026; false versteckt den Knopf wieder.
import { halten } from "./bedienung.js?v=232";
export const ZUGANG = { url: "https://ghjbatbqycnvhstvsgpe.supabase.co", key: "sb_publishable__iIExxDEKDpCzA9gIMLDyQ_pvSc8CXs", frei: true };

const MERKER = "the-game-rangliste"; // eigener Schlüssel: Name, Zustimmung und Anmeldung gehören nicht in den Spielstand
// Namenssperre DE+EN. Dieselben Muster stehen in supabase-namenssperre.sql (rangliste/), immer beide ändern.
// Jeder Buchstabe darf verdoppelt sein. LANG gilt auch über Leerzeichen und Punkte hinweg, KURZ nur im einzelnen Wort
// (sonst wäre „Lena Zimmer“ gesperrt), EXAKT nur als ganzes Wort („Barsch“, „Hancock“ bleiben frei).
const dehnen = (woerter) => woerter.split(",").map((w) => [...w].map((c) => c + "+").join("")).join("|");
export const LANG = dehnen("pimmel,sackratte,sacksau,sackgesicht,arschloch,arschgeige,arschgesicht,arschkrampe,schlampe,hurensohn,scheiss,schwuchtel,missgeburt,motherfucker,asshole,dickhead,cocksucker,siegheil,hitler,faggot,bastard,bollocks,moderator,hblabs,ritzenlurch,arschritze,schwanzlutscher,drecksau,drecksack,hackfresse,pissnelke,pissgesicht,nuttensohn,hurenbock");
export const KURZ = [dehnen("fuck,shit,fotz,wichs,wixx,wixer,nigg,porn,penis,vagina,fick,muschi,titte,nutte,kacke,pisse,möse,bitch,whore,slut,cunt,dildo,pussy,wanker,retard,spast,kanake,admin"), "(^|[^c])h+u+r+e+", "(^|[^g])n+a+z+i+($|[^fmr])"].join("|");
export const EXAKT = dehnen("arsch,sex,anal,anus,cock,rape,rapist,fag,kys,twat,mongo,ritze,pisser,spacko,nutten");
// iPhones vor iOS 16 kennen AbortSignal.timeout nicht: Rangliste und Online-Sicherung meldeten dort immer „Keine Verbindung“.
// shortcut: dort ohne eigene Zeitgrenze, der Browser bricht selbst ab; mit eigenem Zeitgeber nachrüsten, falls Anfragen dort hängen bleiben
export const frist = (ms) => AbortSignal.timeout?.(ms);
export const POWER_MAX = 1e18; // wie in supabase-rangliste-schutz.sql; höchstens möglich sind rund 1,9e17 (Balancing 28.12.2026). Mit Zeitalter 13 oder höheren Upgrade-Stufen mitwachsen lassen, beide Stellen

export const nameSauber = (roh) => String(roh || "").replace(/\s+/g, " ").trim();
export function nameGesperrt(roh) {
  const lang = new RegExp(LANG), kurz = new RegExp(KURZ), exakt = new RegExp("^(" + EXAKT + ")$");
  return ["oieastbg", "oleastbg"].some((leet) => {
    const text = String(roh || "").toLowerCase().replace(/ß/g, "ss").replace(/[01345789]/g, (z) => leet["01345789".indexOf(z)]);
    const ganz = text.replace(/[^a-zäöü]/g, "");
    if (lang.test(ganz) || new RegExp("^(" + KURZ + "|" + EXAKT + ")$").test(ganz)) return true;
    // „p i m m e l“: einzelne Buchstaben zu einem Wort zusammenziehen
    const woerter = [];
    let einzeln = "";
    for (const w of [...text.split(/[^a-zäöü]+/), ".."]) {
      if (w.length === 1) einzeln += w;
      else woerter.push(einzeln, w), (einzeln = "");
    }
    return woerter.some((w) => lang.test(w) || kurz.test(w) || exakt.test(w));
  });
}
export function nameFehler(roh) {
  const n = nameSauber(roh);
  if (n.length < 3 || n.length > 16) return "Der Name braucht 3 bis 16 Zeichen.";
  if (!/^[A-Za-z0-9ÄÖÜäöüß _.-]+$/.test(n)) return "Nur Buchstaben, Zahlen, Leerzeichen, Punkt, _ und -.";
  if (nameGesperrt(n)) return "Dieser Name geht nicht.";
  return "";
}
// 1 bis 12 = Mech der Evo, 101 bis 244 = die 144 Avatar-Bilder (Harry 01.01.2027)
export const eigenerAvatar = (a) => Number.isInteger(a) && a >= 101 && a <= 244;
export const avatarZahl = (a) => (eigenerAvatar(Math.floor(Number(a))) ? Math.floor(Number(a)) : Math.min(12, Math.max(1, Math.floor(Number(a)) || 1)));
export const avatarBild = (n) => (eigenerAvatar(avatarZahl(n)) ? "bilder/avatare/" + String(avatarZahl(n) - 100).padStart(3, "0") : "bilder/album/mech-" + avatarZahl(n)) + ".webp";

// Die Anmeldung zum alten Eintrag ist weg: Von diesem Gerät aus lässt er sich nicht mehr löschen, das wird nie als „gelöscht“ gemeldet.
export const VERLOREN = "Ein älterer Eintrag von dir steht vielleicht noch in der Rangliste und lässt sich von hier nicht mehr löschen. Schreib uns dafür deinen Spielnamen über „Feedback“ im Menü.";
const verloren = () => Object.assign(new Error(VERLOREN), { art: "verloren" });

// spieler(): { power, probe, avatar, titel, spiel }
export function ranglisteDienst({ zugang = ZUGANG, platz = globalThis.localStorage, holen = (...a) => fetch(...a), spieler }) {
  const aktiv = !!(zugang.url && zugang.key) && zugang.frei !== false;
  const lesen = () => {
    try {
      return JSON.parse(platz.getItem(MERKER)) || {};
    } catch {
      return {};
    }
  };
  const merken = (d) => platz.setItem(MERKER, JSON.stringify(d));

  async function anfrage(pfad, { token, body, kopf } = {}) {
    const antwort = await holen(zugang.url + pfad, {
      method: "POST",
      headers: { apikey: zugang.key, "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...kopf },
      body: JSON.stringify(body || {}),
      signal: frist(8000),
    });
    const text = await antwort.text();
    let daten = null;
    try {
      daten = JSON.parse(text);
    } catch {}
    if (!antwort.ok) throw Object.assign(new Error("Rangliste " + antwort.status), { status: antwort.status, daten });
    return daten;
  }

  let laeuft = null; // nur eine Anmeldung zur Zeit, sonst entstehen doppelte Spieler
  // neuErlaubt = false: nur das bisherige Konto, sonst würde beim Löschen ein neues, leeres gelöscht
  const anmelden = (neuErlaubt = true) =>
    (laeuft ||= (async () => {
      const d = lesen();
      if (d.access && Date.now() < d.bis) return d;
      let s = null;
      if (d.refresh) {
        try {
          s = await anfrage("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: d.refresh } });
        } catch (e) {
          // Nur wenn der Server die Anmeldung wirklich nicht mehr kennt, gibt es eine neue; nie bei Netzfehlern.
          const code = e.daten && (e.daten.error_code || e.daten.code);
          if (!["refresh_token_not_found", "refresh_token_already_used", "session_not_found"].includes(code)) throw e;
          const n = lesen();
          if (n.refresh && n.refresh !== d.refresh && Date.now() < n.bis) return n; // ein anderes Fenster war schneller
        }
      }
      if (!s && !neuErlaubt) throw verloren();
      const alt = d.alt || (!s && !!d.id); // neues Konto, obwohl es schon eins gab: der alte Eintrag bleibt zurück
      s ||= await anfrage("/auth/v1/signup", { body: { data: {} } });
      const neu = { ...lesen(), ...(alt && { alt }), access: s.access_token, refresh: s.refresh_token, id: s.user.id, bis: Date.now() + (s.expires_in - 60) * 1000 };
      merken(neu);
      return neu;
    })().finally(() => (laeuft = null)));

  async function senden() {
    const d = lesen(), s = spieler();
    if (!aktiv || !d.ja || s.probe || !(s.power >= 0) || !Number.isFinite(s.power)) return false;
    const a = await anmelden();
    await anfrage("/rest/v1/rangliste?on_conflict=id", {
      token: a.access,
      kopf: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: { id: a.id, name: d.name, power: Math.min(POWER_MAX, s.power), avatar: avatarZahl(s.avatar || d.avatar), ...(d.titelJa !== undefined && { titel: (d.titelJa && s.titel) || null }), ...(s.spiel && { spiel: s.spiel }) },
    });
    return true;
  }

  return {
    aktiv,
    daten: lesen,
    senden,
    async beitreten(name, avatar) {
      const fehler = nameFehler(name);
      if (fehler) throw new Error(fehler);
      if (!aktiv || spieler().probe) return false;
      merken({ ...lesen(), ja: true, name: nameSauber(name), avatar: avatarZahl(avatar), ...(!lesen().ja && { titelJa: true }) });
      return senden();
    },
    // Wer vor dem 01.01.2027 beigetreten ist, hat dem Titel nicht zugestimmt: ohne diesen Schalter wird er nie gesendet
    titelZeigen: (an) => (merken({ ...lesen(), titelJa: !!an }), senden()),
    // { top: [{name, power, avatar, ich}], platz, anzahl } oder null ohne Zustimmung
    async liste() {
      if (!aktiv || !lesen().ja) return null;
      const a = await anmelden();
      return anfrage("/rest/v1/rpc/rangliste", { token: a.access });
    },
    // Löscht Eintrag und anonymes Konto auf dem Server, dann alles auf dem Gerät.
    async loeschen() {
      if (!aktiv) return;
      const d = lesen();
      let alt = !!d.alt;
      if (d.ja) {
        if (laeuft) await laeuft.catch(() => {});
        try {
          const a = await anmelden(false);
          await anfrage("/rest/v1/rpc/rangliste_loeschen", { token: a.access });
        } catch (e) {
          if (e.art !== "verloren") throw e;
          alt = !!lesen().id || alt; // nie angemeldet = es gab nie einen Eintrag
        }
      }
      if (!alt) return platz.removeItem(MERKER);
      merken({ alt }); // bleibt gemerkt, damit auch ein zweiter Versuch nicht „gelöscht“ sagt
      throw verloren();
    },
  };
}

// Seite. el und zahl kommen aus main.js; Namen anderer Spieler werden nur als Text eingesetzt.
export function ranglisteSeite({ box, dienst, el, zahl, spieler, evo, name, avatar, titel = () => "", profil, online }) {
  // Name, darunter der gewählte Titel. titel(id) kennt nur die Titel aus dem Spiel, alles andere bleibt leer.
  const namensFeld = (text, unten) => {
    const b = el("b", "rang-name", text);
    if (unten) b.append(el("small", "rang-titel", unten));
    return b;
  };
  const bild = (n) => Object.assign(el("img", "rang-bild"), { src: avatarBild(n), alt: "" });
  const knopf = (text, klasse, tun) => {
    const k = Object.assign(el("button", "knopf " + klasse, text), { type: "button" });
    k.addEventListener("click", tun);
    return k;
  };
  const hinweis = (t) => el("p", "hinweis", t);
  // Rangliste nur mit Online-Sicherung (Harry 01.01.2027). Der Server prüft das selbst, hier wird sie nur mit eingeschaltet.
  const sichern = async () => {
    const d = online && online();
    if (!d) return;
    const r = await (d.daten().code ? d.sichern() : d.einschalten());
    if (r !== "ok") throw Object.assign(new Error(r === "frage" ? "Online liegt ein anderer Spielstand. Öffne Einstellungen → Spielstand." : "Die Online-Sicherung ging nicht. Bitte später nochmal."), { art: "sicherung" });
  };
  const PFLICHT = "Zur Rangliste gehört die Online-Sicherung: Dein Spielstand wird laufend online gesichert. Deinen Code findest du unter Einstellungen → Spielstand, schreib ihn auf.";

  // Name und Avatar kommen immer aus dem Profil, damit es sie nur einmal gibt.
  function formular() {
    const fehler = nameFehler(name());
    if (fehler) return box.replaceChildren(hinweis(nameGesperrt(name()) ? fehler : profil ? "Gib dir zuerst im Profil einen Namen." : "Gib dir oben einen Namen und tippe auf „Speichern“. Dann kannst du hier mitmachen."), ...(profil ? [knopf("Profil öffnen", "", profil)] : []));
    const zeile = el("div", "rang-ich");
    zeile.append(bild(avatar() || evo()), namensFeld(nameSauber(name()), titel()));
    const ja = Object.assign(el("input"), { type: "checkbox" });
    const schalter = el("label", "schalter");
    schalter.append(ja, " Ja, ich will in die Rangliste, mit Online-Sicherung.");
    const meldung = hinweis(dienst.daten().alt ? VERLOREN : "");
    box.replaceChildren(
      zeile,
      hinweis(PFLICHT),
      hinweis("Datenschutz: Erst wenn du mitmachst, werden Spielername, Titel, Power, Avatar-Nummer und zwei zufällige Kennungen an unseren Speicher bei Supabase (EU) gesendet. Eine Kennung steckt in deinem Spielstand, damit du nach einem Gerätewechsel nicht doppelt in der Liste stehst. Dabei wird technisch auch deine IP-Adresse verarbeitet; gegen Missbrauch zählen wir neue Einträge kurz unter einem Hash davon. Name, Titel, Power und Avatar sehen alle Mitspieler. Gegen Schummeln wird die Power auf Glaubwürdigkeit geprüft (dafür werden dein höchster Wert und die Zeit deiner letzten Meldung gespeichert); unglaubwürdige Einträge werden für andere ausgeblendet. Nimm nicht deinen echten Namen. Für die Online-Sicherung werden außerdem dein Spielstand ohne Profil-Namen, eine Geräte-Kennung und ein Hash deines Codes gesendet. Über die Kennung im Spielstand prüft der Server, dass es zu deinem Eintrag eine Sicherung gibt. Wird 12 Monate lang nichts gesichert, löschen wir sie (ganz neue, nur einmal gesicherte Stände mit Level unter 5 schon nach 30 Tagen). Du kannst deinen Eintrag hier und deinen Online-Stand unter Einstellungen jederzeit löschen. Fragen zum Datenschutz: HB Labs, 1221game.hblabs@gmail.com"),
      schalter,
      knopf("Mitmachen", "", async () => {
        if (!ja.checked) return (meldung.textContent = "Ohne dein Ja wird nichts gesendet.");
        meldung.textContent = "Sende …";
        try {
          if (!spieler().probe) await sichern();
          await dienst.beitreten(name(), avatar() || evo());
          zeigen();
        } catch (e) {
          meldung.textContent = e.art ? e.message : e.status === 429 ? "Gerade zu viele neue Einträge. Bitte später nochmal." : "Keine Verbindung. Bitte später nochmal.";
        }
      }),
      meldung,
    );
  }

  async function zeigen() {
    const loeschen = (text = "Meinen Eintrag löschen") => {
      const k = Object.assign(el("button", "knopf rot", text), { type: "button" });
      halten(k, async () => {
        try {
          await dienst.loeschen();
          zeigen();
        } catch (e) {
          if (e.art === "verloren") return box.replaceChildren(hinweis(e.message), knopf("Weiter", "still", zeigen));
          k.replaceWith(loeschen("Keine Verbindung. Nochmal löschen"));
        }
      });
      return k;
    };
    if (spieler().probe) return box.replaceChildren(hinweis("Test-Spielstände zählen nicht in der Rangliste."), ...(dienst.daten().ja ? [loeschen()] : []));
    if (!dienst.daten().ja) return formular();
    box.replaceChildren(hinweis("Lade …"));
    try {
      await dienst.senden();
      const r = await dienst.liste();
      if (!r) return formular();
      const liste = el("ol", "rang-liste");
      r.top.forEach((z, i) => {
        const zeile = el("li", z.ich ? "ich" : "");
        zeile.append(bild(z.avatar), el("span", "", i + 1 + "."), namensFeld(!z.ich && nameGesperrt(z.name) ? "Spieler" : String(z.name), z.ich ? titel() : titel(z.titel || null)), el("b", "", "⚔ " + zahl(Number(z.power) || 0)));
        liste.append(zeile);
      });
      const an = Object.assign(el("input"), { type: "checkbox", checked: !!dienst.daten().titelJa });
      const titelSchalter = el("label", "schalter");
      titelSchalter.append(an, " Alle Mitspieler dürfen meinen Titel sehen");
      an.addEventListener("change", () => dienst.titelZeigen(an.checked).catch(() => {})); // ohne Netz sendet der nächste Takt
      // gesichert === false sagt nur der Server; ohne das neue SQL fehlt das Feld und es erscheint nichts
      const fehlt = [];
      if (r.gesichert === false) {
        const bis = r.frist && Date.parse(r.frist) > Date.now() ? new Date(r.frist).toLocaleDateString("de-DE") : "";
        const m = hinweis("");
        fehlt.push(
          hinweis(bis ? "Dein Eintrag ist für andere nur noch bis " + bis + " sichtbar." : "Andere sehen deinen Eintrag gerade nicht."),
          hinweis(PFLICHT),
          knopf("Online-Sicherung einschalten", "", async () => {
            m.textContent = "Sende …";
            try {
              await sichern();
              await dienst.senden();
              zeigen();
            } catch (e) {
              m.textContent = e.art ? e.message : "Keine Verbindung. Bitte später nochmal.";
            }
          }),
          m,
        );
      }
      if (r.umbenennen || nameGesperrt(dienst.daten().name))
        fehlt.unshift(hinweis("Dein Name geht nicht mehr. Bitte gib dir einen neuen. Bis dahin sehen andere „Spieler“."), ...(profil ? [knopf("Namen ändern", "", profil)] : []));
      box.replaceChildren(
        ...fehlt,
        hinweis("Spieler in der Rangliste: " + r.anzahl + (r.platz ? " · Dein Platz: " + r.platz : "")),
        liste,
        titelSchalter,
        ...(profil ? [knopf("Name oder Avatar ändern", "still", profil)] : []),
        loeschen(),
      );
    } catch {
      box.replaceChildren(hinweis("Keine Verbindung zur Rangliste."), knopf("Nochmal", "still", zeigen), loeschen());
    }
  }
  return zeigen;
}
