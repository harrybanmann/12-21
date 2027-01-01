// Online-Spielstand (Harry 27.12.2026) über das Supabase der Rangliste, ohne Bibliothek. Freiwillig.
// Der Stand auf dem Gerät führt immer: ohne Netz oder Server geht das Spiel normal weiter, hier wird nie etwas still ersetzt.
// Der Code verlässt das Gerät nie, der Server bekommt nur einen Hash davon. Der Stand enthält die Ranglisten-Kennung (gemeinsam.spiel).
import { ZUGANG, frist } from "./rangliste.js?v=232";
import { halten } from "./bedienung.js?v=232";
import { kopieren, speichernZeigen, wackeln } from "./antwort.js?v=232";
import { ausText, kappen, VERSION } from "./speicher.js?v=232";

// Erst auf true, wenn supabase-onlinestand.sql im Supabase ausgeführt ist und Harry Ja gesagt hat.
export const FREI = true;

const MERKER = "the-game-online"; // eigener Schlüssel: der Code gehört nicht in den Spielstand und nicht in den Export
export const MAX_BYTES = 60000; // wie in der SQL-Datei; echte Stände haben rund 4 bis 10 KB
const ZEICHEN = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // ohne I, L, O, U: beim Abtippen nicht zu verwechseln

const pruefzeichen = (s) => ZEICHEN[[...s].reduce((a, z, i) => a + (i + 1) * ZEICHEN.indexOf(z), 0) % 31];
export const codeZeigen = (code) => code.match(/.{4}/g).join("-");
// 19 Zufalls-Zeichen (95 Bit) und ein Prüfzeichen gegen Tippfehler
export function codeNeu(krypto = globalThis.crypto) {
  const s = [...krypto.getRandomValues(new Uint8Array(19))].map((b) => ZEICHEN[b & 31]).join("");
  return s + pruefzeichen(s);
}
// Eingetippter Code in Reinform, oder "" wenn er nicht stimmt
export function codeLesen(roh) {
  const s = String(roh || "").toUpperCase().replace(/[IL]/g, "1").replace(/O/g, "0").replace(/[\s-]/g, "");
  return /^[0-9A-HJKMNP-TV-Z]{20}$/.test(s) && pruefzeichen(s.slice(0, 19)) === s[19] ? s : "";
}
const hex = (puffer) => [...new Uint8Array(puffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

const seiteVon = (stand) => stand.seiten[stand.aktiveSeite];
// Diese Werte sinken beim Spielen nie, auch nicht bei einer Zeitreise. Ist einer kleiner als zuletzt online, ist es ein älterer Stand.
const weitVon = ({ gemeinsam: g, ...stand }) => {
  const s = seiteVon(stand);
  return [s.level, s.gesamtVerdient, g.forschung?.za, g.perma?.neustarts].map((n) => Number(n) || 0);
};

// Name, Geschlecht und Titel bleiben auf dem Gerät (so steht es im Profil).
export function fuerOnline(stand) {
  const s = JSON.parse(JSON.stringify(stand, kappen));
  s.zuletztGespeichert = Date.now();
  if (s.gemeinsam.figur) Object.assign(s.gemeinsam.figur, { name: "", geschlecht: "", titel: "" });
  return JSON.stringify(s);
}

// Geladenes ist fremder Text, auch mit richtigem Code. { stand } oder { fehler }
export function geladenPruefen(text, jetzt) {
  if (typeof text !== "string" || groesse(text) > MAX_BYTES) return { fehler: "Der Online-Stand ist beschädigt." };
  let roh;
  try {
    roh = JSON.parse(text, (k, v) => {
      if (k === "__proto__" || k === "constructor" || k === "prototype") throw new Error("Schlüssel");
      if (typeof v === "number" && !Number.isFinite(v)) throw new Error("Zahl");
      if (/[<>]/.test(k) || (typeof v === "string" && (v.length > 200 || /[<>]/.test(v)))) throw new Error("Text");
      return v;
    });
  } catch {
    return { fehler: "Der Online-Stand ist beschädigt." };
  }
  if (roh && Number(roh.version) > VERSION) return { fehler: "Der Online-Stand ist von einer neueren Version. Bitte lade das Spiel neu." };
  if (roh && Number(roh.version) < 21) return { fehler: "Der Online-Stand ist zu alt für diese Version." }; // wie speicher.laden()
  const e = ausText(JSON.stringify(roh));
  if (e.fehler) return e;
  const hier = (jetzt && jetzt.gemeinsam.figur) || {};
  e.stand.gemeinsam.figur = Object.assign(e.stand.gemeinsam.figur || {}, { name: hier.name || "", geschlecht: hier.geschlecht || "", titel: hier.titel || "" });
  return e;
}

const groesse = (text) => new TextEncoder().encode(text).length;
const FEHLER = {
  bremse: "Gerade zu viele Anfragen. Bitte später nochmal.",
  zu_gross: "Der Spielstand ist zu groß für die Online-Sicherung.",
  voll: "Der Online-Speicher ist gerade voll. Bitte später nochmal.",
  unbekannt: "Zu diesem Code gibt es keinen Online-Stand.",
  weg: "Dein Online-Stand wurde gelöscht. Auf diesem Gerät ist alles noch da.",
  ungueltig: "Dieser Spielstand lässt sich nicht online sichern. Auf diesem Gerät ist er sicher.",
};

// stand(): der laufende Stand. zu(): true = jetzt nichts senden und nichts laden (Test-Stand, Speichern gesperrt).
// uebernehmen(stand): sichert den jetzigen Stand auf dem Gerät und ersetzt ihn; true nur, wenn beides ging.
export function onlineDienst({ zugang = ZUGANG, frei = FREI, platz = globalThis.localStorage, holen = (...a) => fetch(...a), krypto = globalThis.crypto, stand, zu, uebernehmen }) {
  const aktiv = !!(frei && zugang.url && zugang.key && krypto && krypto.subtle);
  const lesen = () => {
    try {
      const d = JSON.parse(platz.getItem(MERKER));
      return d && codeLesen(d.code) ? d : {};
    } catch {
      return {};
    }
  };
  const merken = (d) => platz.setItem(MERKER, JSON.stringify(d));
  const schluessel = async (code) => hex(await krypto.subtle.digest("SHA-256", new TextEncoder().encode("12:21-online:" + code)));
  const neuesGeraet = () => hex(krypto.getRandomValues(new Uint8Array(8)));

  async function anfrage(name, body) {
    const text = JSON.stringify(body);
    const antwort = await holen(zugang.url + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { apikey: zugang.key, "Content-Type": "application/json" },
      body: text,
      keepalive: groesse(text) < 60000, // beim Verlassen der Seite zu Ende senden; der Browser erlaubt dafür höchstens 64 KB
      signal: frist(10000),
    });
    if (!antwort.ok) throw new Error("Online " + antwort.status);
    const daten = await antwort.json();
    if (!daten || typeof daten !== "object") throw new Error("Online leer");
    if (daten.fehler) throw Object.assign(new Error(FEHLER[daten.fehler] || "Das ging nicht."), { art: String(daten.fehler) });
    return daten;
  }

  let laeuft = null; // nie zwei Sicherungen gleichzeitig
  // ja: Der Spieler hat „Dieses Gerät behalten“ gewählt. Ergebnis: "ok", "frage" oder "aus"
  const sichern = (ja = false) =>
    (laeuft ||= (async () => {
      const d = lesen();
      if (!aktiv || !d.code || zu()) return "aus";
      if (d.frage && !ja) return "frage";
      if (d.frage && Number(d.frage.version) > VERSION) return "frage"; // nie mit altem Spiel über einen neueren Stand
      const jetzt = stand(), weit = weitVon(jetzt);
      // Weniger weit als beim letzten Mal (neu angefangen, alte Datei geladen): auch auf demselben Gerät erst fragen.
      if (!ja && d.info && d.weit?.some((n, i) => weit[i] < n)) {
        merken({ ...d, frage: d.info });
        return "frage";
      }
      // Dieselbe Prüfung wie beim Laden, sonst läge online ein Stand, der sich nie mehr laden lässt
      const text = fuerOnline(jetzt), art = groesse(text) > MAX_BYTES ? "zu_gross" : geladenPruefen(text).fehler && "ungueltig";
      if (art) throw Object.assign(new Error(FEHLER[art]), { art });
      const r = await anfrage("online_speichern", {
        p_schluessel: await schluessel(d.code),
        p_geraet: d.geraet,
        p_basis: d.frage ? d.frage.nr : d.nr || 0,
        p_stand: text,
        p_neu: ja || !!d.neu,
      }).catch((e) => {
        if (e.art === "weg" && lesen().code === d.code) platz.removeItem(MERKER);
        throw e;
      });
      const nun = lesen();
      if (nun.code !== d.code) return "aus"; // inzwischen ausgeschaltet oder gelöscht
      if (r.konflikt) {
        merken({ ...nun, frage: r.konflikt });
        return "frage";
      }
      merken({ code: d.code, geraet: d.geraet, nr: r.nr, info: r, weit, ...(nun.neu && !d.neu && { neu: true }) }); // neu: während der Sicherung wurde ein Stand geladen
      return "ok";
    })().finally(() => (laeuft = null)));

  async function laden(code, nr = null) {
    const d = await anfrage("online_laden", { p_schluessel: await schluessel(code), p_nr: nr });
    const e = geladenPruefen(d.stand, stand());
    if (e.fehler) throw new Error(e.fehler);
    return { code, stand: e.stand, info: d.info, versionen: Array.isArray(d.versionen) ? d.versionen.slice(0, 5) : [d.info] };
  }

  return {
    aktiv,
    daten: lesen,
    sichern,
    // Neuer Code. Er wird zuerst auf dem Gerät gemerkt; klappt das nicht, geht nichts raus.
    async einschalten() {
      if (!aktiv || zu() || lesen().code) return "aus";
      merken({ code: codeNeu(krypto), geraet: neuesGeraet(), nr: 0 });
      return sichern();
    },
    // Holt nur und prüft, ersetzt noch nichts. Danach fragt die Seite.
    async holen(roh, nr) {
      const code = codeLesen(roh || lesen().code);
      if (!code) throw new Error("Der Code stimmt nicht. Bitte prüfe die 20 Zeichen.");
      if (zu()) throw new Error("Das geht mit diesem Spielstand nicht.");
      return laden(code, nr);
    },
    annehmen(geholt) {
      if (zu() || !uebernehmen(geholt.stand)) return false;
      const d = lesen();
      // neu: Die nächste Sicherung bekommt einen eigenen Platz, damit der geladene Stand online erhalten bleibt.
      merken({ code: geholt.code, geraet: d.code === geholt.code ? d.geraet : neuesGeraet(), nr: geholt.versionen[0].nr, info: geholt.versionen[0], weit: weitVon(stand()), neu: true });
      return true;
    },
    // Auf dem Gerät wurde ein anderer Spielstand geladen: Der Stand online bleibt als eigene Fassung erhalten.
    ersetzt() {
      const d = lesen();
      try {
        if (d.code) merken({ ...d, neu: true });
      } catch {} // Speicher voll: Das Laden geht weiter, sichern() vergleicht trotzdem
    },
    async loeschen() {
      const d = lesen();
      if (!aktiv || !d.code) return;
      if (laeuft) await laeuft.catch(() => {}); // sonst käme eine laufende Sicherung nach dem Löschen an
      await anfrage("online_loeschen", { p_schluessel: await schluessel(d.code) });
      platz.removeItem(MERKER);
    },
    ausschalten: () => platz.removeItem(MERKER),
  };
}

// Bereich im Menü. el kommt aus main.js; alles vom Server wird nur als Text eingesetzt.
export function onlineSeite({ box, dienst, el, stand, zu, nummer, melden, zahl }) {
  const knopf = (text, klasse, tun) => {
    const k = Object.assign(el("button", "knopf " + klasse, text), { type: "button" });
    k.addEventListener("click", () => tun(k));
    return k;
  };
  const hinweis = (t) => el("p", "hinweis", t);
  const wann = (t) => {
    const d = new Date(t);
    return isNaN(d) ? "unbekannt" : d.toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });
  };
  const ganz = (x) => Math.max(1, Math.floor(Number(x)) || 1);
  const satz = (i) => "Zeitalter " + (nummer(i.zeitalter) || "?") + " · Level " + ganz(i.stufe) + " · Spieler-Level " + ganz(i.level) + (i.verdient != null && Number(i.verdient) >= 0 ? " · " + zahl(Number(i.verdient)) + " verdient" : "") + " · " + wann(i.gespeichert);
  const satzStand = (s, zeit) => {
    const x = seiteVon(s);
    return satz({ zeitalter: x.zeitalter, stufe: x.kampf && x.kampf.stufe, level: x.level, verdient: x.gesamtVerdient, gespeichert: zeit });
  };
  const hierSatz = () => "Dieses Gerät: " + satzStand(stand(), Date.now());
  // Fehler vom Server sind schon ganze Sätze; alles andere ist fehlendes Netz.
  const grund = (e) => (e && (e.art || /^(Das|Der|Im) /.test(e.message)) ? e.message : "Keine Verbindung. Dein Spielstand auf dem Gerät ist sicher.");
  const halteKnopf = (text, tun) => {
    const k = Object.assign(el("button", "knopf rot", text), { type: "button" });
    halten(k, tun);
    return k;
  };
  const machen = async (tun, meldung = "") => {
    box.replaceChildren(titel(), hinweis("Einen Moment …"));
    let text = meldung;
    try {
      const r = await tun();
      if (r === false) return; // hat selbst etwas angezeigt
      text = r || meldung;
    } catch (e) {
      text = grund(e);
    }
    zeigen(text);
  };
  const titel = () => el("h3", "", "Online-Sicherung");

  // Vor jedem Laden: beide Stände zeigen, erst der Knopf ersetzt.
  const vorLaden = (g) => {
    box.replaceChildren(
      titel(),
      hinweis(hierSatz()),
      hinweis("Online: " + satzStand(g.stand, g.info.gespeichert)),
      hinweis("Laden ersetzt den Stand auf diesem Gerät. Vorher entsteht hier eine Sicherung („Sicherung holen“)."),
      halteKnopf("Online-Stand laden", () => {
        const ok = dienst.annehmen(g);
        zeigen(ok ? "Online-Stand geladen." : "Nichts geändert: Auf dem Gerät war kein Platz für die Sicherung.");
      }),
      knopf("Abbrechen", "still", () => zeigen()),
      ...g.versionen.filter((v) => v.nr !== g.info.nr).map((v) => knopf("Anderen Stand ansehen: " + satz(v), "still klein", () => holen(g.code, v.nr))),
    );
    return false;
  };
  const holen = (code, nr) => machen(async () => vorLaden(await dienst.holen(code, nr)));

  function einrichten(meldung) {
    const ja = Object.assign(el("input"), { type: "checkbox" });
    const schalter = el("label", "schalter");
    schalter.append(ja, " Ja, ich will meinen Spielstand online sichern.");
    const code = Object.assign(el("input", "feld"), { type: "text", maxLength: 40, placeholder: "Code vom anderen Gerät", autocomplete: "off", spellcheck: false });
    code.setAttribute("aria-label", "Code vom anderen Gerät");
    const m = hinweis(meldung || "");
    m.setAttribute("role", "status");
    box.replaceChildren(
      titel(),
      hinweis("Damit holst du dein Spiel auf ein anderes Gerät oder nach einem Verlust zurück. Für die Rangliste ist sie Pflicht, sonst ist sie freiwillig."),
      hinweis("Datenschutz: Erst wenn du es einschaltest oder einen Code lädst, werden dein Spielstand, eine zufällige Geräte-Kennung und ein Hash deines Codes an unseren Speicher bei Supabase (EU) gesendet. Dabei wird technisch auch deine IP-Adresse verarbeitet; gegen Missbrauch zählen wir Anfragen kurz unter einem Hash davon. Dein Profil-Name bleibt auf dem Gerät. Im Spielstand steckt auch die Zufalls-Kennung der Rangliste, damit du nach einem Gerätewechsel nicht doppelt stehst. Wir behalten die letzten 5 Stände. Wird 12 Monate lang nichts gesichert, löschen wir sie (ganz neue, nur einmal gesicherte Stände mit Level unter 5 schon nach 30 Tagen). Du kannst alles hier jederzeit löschen. Fragen zum Datenschutz: HB Labs, 1221game.hblabs@gmail.com"),
      schalter,
      knopf("Einschalten", "", () => {
        if (!ja.checked) return (m.textContent = "Ohne dein Ja wird nichts gesendet.");
        machen(async () => {
          await dienst.einschalten();
        });
      }),
      code,
      knopf("Mit Code laden", "still", () => (codeLesen(code.value) ? holen(code.value) : (wackeln(code), (m.textContent = "Der Code stimmt nicht. Bitte prüfe die 20 Zeichen.")))),
      m,
    );
  }

  function frage(d, meldung) {
    const neuer = Number(d.frage.version) > VERSION;
    box.replaceChildren(
      titel(),
      hinweis("Online liegt ein anderer Spielstand. Welchen willst du behalten? Bis dahin wird nichts online gesichert."),
      hinweis(hierSatz()),
      hinweis("Online: " + satz(d.frage)),
      ...(neuer
        ? [hinweis("Der Online-Stand ist von einer neueren Version. Bitte lade das Spiel neu.")]
        : [knopf("Online-Stand ansehen und laden", "", () => holen()), knopf("Dieses Gerät behalten", "still", () => machen(async () => ((await dienst.sichern(true)) === "ok" ? "Online gesichert. Der andere Stand bleibt online als ältere Fassung." : "")))]),
      hinweis(meldung || ""),
      ende(),
    );
  }

  const ende = () => {
    const reihe = el("div", "knopf-paar");
    reihe.append(
      hinweis("Ohne Online-Sicherung sehen andere deinen Ranglisten-Eintrag nicht."),
      halteKnopf("Code ist notiert: auf diesem Gerät ausschalten", () => (dienst.ausschalten(), zeigen("Ausgeschaltet. Dein Online-Stand bleibt mit dem Code abrufbar."))),
      halteKnopf("Online-Stand löschen", () => machen(() => dienst.loeschen(), "Dein Online-Stand ist gelöscht. Auf dem Gerät ist alles noch da.")),
    );
    return reihe;
  };

  function zeigen(meldung = "") {
    const d = dienst.daten();
    if (zu()) return box.replaceChildren(titel(), hinweis("Mit Test-Spielständen gibt es keine Online-Sicherung."));
    if (!d.code) return einrichten(meldung);
    if (d.frage) return frage(d, meldung);
    const code = el("p", "feld", "•••• •••• •••• •••• ••••");
    const m = hinweis(meldung);
    m.setAttribute("role", "status");
    box.replaceChildren(
      titel(),
      hinweis(d.info ? "Zuletzt online: " + satz(d.info) : "Noch nicht online gesichert. Das Spiel versucht es weiter."),
      hinweis("Dein Code. Halte ihn geheim: Wer ihn hat, kann deinen Spielstand laden und löschen. Ohne Code gibt es kein Zurückholen, auch nicht durch uns. Schreib ihn auf."),
      code,
      knopf("Code kopieren", "", async (b) => {
        if ((await kopieren(b, codeZeigen(d.code), "Bitte schreib den Code ab")) === false) code.textContent = codeZeigen(d.code);
      }),
      knopf("Code anzeigen", "still", () => (code.textContent = codeZeigen(d.code))),
      knopf("Jetzt online sichern", "still", async (b) => {
        let erg;
        await speichernZeigen(b, async () => {
          erg = await dienst.sichern().catch(grund);
          return erg === "ok" || (erg === "frage" ? "Online liegt ein anderer Spielstand" : erg);
        }, "Online gesichert");
        if (b.isConnected && (erg === "ok" || erg === "frage")) zeigen();
      }),
      knopf("Online-Stände ansehen", "still", () => holen()),
      m,
      ende(),
    );
  }

  let zuletzt = 0, gemeldet = false;
  // Von selbst: kurz nach dem Start, alle 10 Minuten und beim Verlassen (höchstens einmal je Minute). Fehler bleiben still.
  async function vonSelbst() {
    const d = dienst.daten();
    if (!d.code || Date.now() - zuletzt < 60000) return;
    zuletzt = Date.now();
    try {
      if ((await dienst.sichern()) === "frage" && !gemeldet) {
        gemeldet = true;
        melden("Online liegt ein anderer Spielstand. Bitte im Menü entscheiden.");
      }
    } catch (e) {
      if (e.art === "weg") melden(e.message);
    }
  }
  return { zeigen, vonSelbst };
}
