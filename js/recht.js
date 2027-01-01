// Impressum und Datenschutz (Entwurf von Bau-Chat 2 vom 28.12.2026, nicht rechtlich geprüft).
// Angaben von Harry (29.12.2026), nur für diese Seite. Fehlt eine, bleibt der Knopf in den Einstellungen versteckt.
export const VERANTWORTLICH = { name: "Harry Banmann", anschrift: "Ströbling 22, 72574 Bad Urach" };

export const rechtBereit = (v = VERANTWORTLICH) => !!(v.name.trim() && v.anschrift.trim());

// Absätze in Reihenfolge; "online" = die Online-Sicherung ist eingeschaltet
export function rechtText(v, online) {
  return [
    "Impressum",
    v.name,
    v.anschrift,
    "E-Mail: 1221game.hblabs@gmail.com",
    "Datenschutz",
    "Verantwortlich ist, wer oben im Impressum steht.",
    "12:21 läuft ohne Konto, ohne Werbung und ohne Analyse-Werkzeuge. Schriften und Bilder liegen im Spiel selbst.",
    "Auf deinem Gerät: Dein Spielstand, dein Profil und deine Einstellungen liegen im Speicher deines Browsers.",
    "Beim Öffnen: Das Spiel liegt bei GitHub Pages (GitHub Inc., USA). Beim Laden sieht GitHub technisch deine IP-Adresse und kann sie zur Sicherheit speichern.",
    "Rangliste, nur wenn du mitmachst: Dann werden Spielername, Titel, Power, Avatar-Nummer und eine zufällige Kennung an unseren Speicher bei Supabase (Region: EU, Irland) gesendet. Dabei wird technisch auch deine IP-Adresse verarbeitet; gegen Missbrauch zählen wir neue Einträge kurz unter einem Hash davon. Name, Titel, Power und Avatar sehen alle Mitspieler. Deinen Titel kannst du in der Rangliste jederzeit ausblenden. Nimm nicht deinen echten Namen. Du kannst deinen Eintrag jederzeit löschen.",
    online && "Online-Sicherung, nur wenn du sie einschaltest oder einen Code lädst: Dann werden dein Spielstand ohne Profil-Namen, eine zufällige Geräte-Kennung und ein Hash deines Codes an denselben Speicher gesendet. Dabei wird technisch auch deine IP-Adresse verarbeitet, gegen Missbrauch zählen wir Anfragen kurz unter einem Hash davon. Den Code selbst bekommen wir nicht und können ihn nicht wiederherstellen. Wir behalten höchstens die letzten 5 Stände. Du kannst deinen Online-Stand jederzeit selbst löschen.",
    "Alles löschen: Das setzt das Spiel auf deinem Gerät zurück und legt vorher dort eine Sicherung an. Ranglisten-Eintrag und Online-Stand löschst du mit, wenn du sie dabei ankreuzt. Lösche zuerst, erst danach die Website-Daten im Browser, sonst kannst du deinen Eintrag nicht mehr selbst löschen. Schreib uns dann deinen Spielnamen per E-Mail.",
    "Feedback: Schreibst du uns eine E-Mail, nutzen wir deine Adresse und deinen Text nur, um dir zu antworten und den Fehler zu beheben.",
    "Deine Rechte: Du kannst Auskunft, Berichtigung und Löschung verlangen, Einwilligungen jederzeit widerrufen und dich bei einer Datenschutz-Aufsicht beschweren.",
  ].filter(Boolean);
}
