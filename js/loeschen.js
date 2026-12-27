// „Alles löschen“ (Schaltzentrale 27.12.2026): auf Wunsch auch Ranglisten-Eintrag und Online-Stand.
// Reihenfolge: erst die Server, dann das Gerät. Klappt ein Server nicht, bleibt der Stand auf dem Gerät, bis der Spieler entscheidet.
// fern: [{ name, da(), loeschen() }], zeigen/offen/schliessen: Info-Fenster aus main.js, neu(): löscht auf dem Gerät und beginnt neu
export function allesLoeschen({ fern, rangliste, el, zeigen, offen, schliessen, neu, melden, mail, mailen }) {
  const liste = fern.filter((f) => f.da()).map((f) => ({ ...f, an: false, fertig: false }));
  let laeuft = false, fehler = [], nochmal = false;
  const weg = () => liste.filter((f) => f.fertig).map((f) => f.name).join(" und ");

  async function los(nurHier) {
    if (laeuft) return;
    fehler = [];
    nochmal = false;
    const dran = nurHier ? [] : liste.filter((f) => f.an && !f.fertig);
    laeuft = dran.length > 0;
    for (const f of dran)
      try {
        await f.loeschen();
        f.fertig = true;
      } catch (e) {
        if (!e || e.art !== "verloren") nochmal = true; // verloren = geht von diesem Gerät aus nie mehr
        fehler.push(f.name + " (" + (e && e.art ? e.message.replace(/\.$/, "") : "keine Verbindung") + ")");
      }
    laeuft = false;
    if (!offen(bauen)) return melden((weg() ? "Gelöscht: " + weg() + ". " : "") + "Dein Spielstand auf diesem Gerät ist noch da."); // Fenster inzwischen zu = nicht weiter löschen
    if (fehler.length) return zeigen(bauen);
    schliessen();
    neu();
  }

  const haken = (f) => {
    const an = Object.assign(el("input"), { type: "checkbox", checked: f.an });
    an.addEventListener("change", () => (f.an = an.checked));
    const zeile = el("label", "schalter");
    zeile.append(an, " Auch löschen: " + f.name);
    return zeile;
  };
  const abbrechen = { text: "Abbrechen", still: true, zu: true, aktion: () => {} };

  function bauen() {
    if (laeuft) return { titel: "Alles löschen?", zeilen: ["Einen Moment …"], knoepfe: [] };
    if (fehler.length)
      return {
        titel: "Nicht alles gelöscht",
        zeilen: [
          "Nicht gelöscht: " + fehler.join(", ") + ".",
          weg() && "Schon gelöscht: " + weg() + ".",
          "Dein Spielstand auf diesem Gerät ist noch da. " + (nochmal ? "Du kannst es nochmal versuchen oder nur auf diesem Gerät löschen. Der Rest lässt sich auch später noch löschen." : "Du kannst es hier trotzdem löschen."),
        ],
        knoepfe: [nochmal && { text: "Nochmal versuchen", rot: true, halten: true, aktion: () => los() }, { text: "Nur auf diesem Gerät löschen", rot: true, halten: true, aktion: () => los(true) }, abbrechen],
      };
    return {
      titel: "Alles löschen?",
      zeilen: [
        "Dein Fortschritt wird gelöscht und das Spiel beginnt neu. Vorher entsteht eine Sicherung. Du bekommst sie mit „Sicherung holen“ zurück.",
        ...liste.map(haken),
        liste.length && "Was du ankreuzt, ist auf dem Server endgültig weg. Ohne Haken bleibt es dort.",
        rangliste && "Rangliste: Löschst du die Website-Daten im Browser, kannst du deinen Eintrag danach nicht mehr selbst löschen. Dann schreib uns deinen Spielnamen an " + mail + ".",
      ],
      knoepfe: [{ text: "Ja, alles löschen", rot: true, halten: true, aktion: () => los() }, rangliste && { text: "E-Mail zum Eintrag schreiben", still: true, aktion: mailen }, abbrechen],
    };
  }
  zeigen(bauen);
}
