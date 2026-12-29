// Wer am Steuerpult sitzt (Harry 28.12.2026: statt des Mannes soll man auch die Frau spielen können). Nur Bilder und Texte, beide haben gleiche Werte.
// Liste: Brain, The Game/Liste-Pilotin-zum-Start-28-12.md. Der Rollentausch in der Geschichte ist von Harry noch nicht bestätigt:
// Alle Texte der Mutter stehen deshalb nur hier (und ihr Englisch in js/en.js), links der Text des Vaters, rechts ihre Fassung.
let wer = "vater";
export const pilot = () => wer;
export function pilotSetzen(p) {
  wer = p === "mutter" ? "mutter" : "vater";
  const w = globalThis.document?.documentElement;
  if (w && w.getAttribute("data-pilot") !== wer) w.setAttribute("data-pilot", wer); // für das Bild im Hinweis-Kasten (css/look.css)
}
// Im Spielstand: "" = noch nicht gefragt (nur neue Stände). Alte Stände haben das Feld nicht und bleiben beim Vater.
export const pilotPruefen = (p) => (p === "mutter" || p === "" ? p : "vater");

export const MUTTER = {
  "Tief unter der verstrahlten Oberfläche lebst du mit deiner Frau und deiner Tochter. Hinaus kann niemand mehr, nur dein Mech in der Werkstatt. Was er erkämpft, hält Luftfilter, Vorräte und Hoffnung am Leben.":
    "Tief unter der verstrahlten Oberfläche lebst du mit deinem Mann und deiner Tochter. Hinaus kann niemand mehr, nur dein Mech in der Werkstatt. Was er erkämpft, hält Luftfilter, Vorräte und Hoffnung am Leben.",
  "„Papa, ist das wirklich die Steinzeit?“, fragt deine Tochter und zeigt auf den Bildschirm. Deine Frau legt dir die Hand auf die Schulter. Die Maschinen ziehen weiter in die Zeit, in der das Geld zu wandern beginnt.":
    "„Mama, ist das wirklich die Steinzeit?“, fragt deine Tochter und zeigt auf den Bildschirm. Dein Mann legt dir die Hand auf die Schulter. Die Maschinen ziehen weiter in die Zeit, in der das Geld zu wandern beginnt.",
  "„Wenn alle Kampfmaschinen besiegt sind, backen wir Pfannkuchen“, sagt deine Tochter. Deine Frau lächelt müde, denn das Mehl ist fast leer. Vor dir liegt die Zeit, in der Papier so viel wert sein soll wie Gold.":
    "„Wenn alle Kampfmaschinen besiegt sind, backen wir Pfannkuchen“, sagt deine Tochter. Du lächelst müde, denn das Mehl ist fast leer. Vor dir liegt die Zeit, in der Papier so viel wert sein soll wie Gold.",
  "Im Bunker sprießt das erste Grün in den Wasserbeeten. „Echte Vitamine für die Kleine“, sagt deine Frau und lässt dich probieren. Bald beginnt das Zeitalter der Fabriken, und alles wird schneller, auch der Feind.":
    "Im Bunker sprießt das erste Grün in den Wasserbeeten. „Echte Vitamine für die Kleine“, sagst du und lässt deinen Mann probieren. Bald beginnt das Zeitalter der Fabriken, und alles wird schneller, auch der Feind.",
  "Der Mech bringt neue Luftfilter mit: Die Kleine schläft wieder durch, ohne zu husten. „Danke, mein Held“, flüstert deine Frau. Vor dir liegen Kriege, die mit Schulden bezahlt werden.":
    "Der Mech bringt neue Luftfilter mit: Die Kleine schläft wieder durch, ohne zu husten. „Danke, meine Heldin“, flüstert dein Mann. Vor dir liegen Kriege, die mit Schulden bezahlt werden.",
  "Deine Frau zählt die Dosen im Regal, deine Tochter zählt mit. Es reicht, aber nicht lange. Als Nächstes kommt Geld, das man einfach per Knopfdruck erschafft.":
    "Du zählst die Dosen im Regal, deine Tochter zählt mit. Es reicht, aber nicht lange. Als Nächstes kommt Geld, das man einfach per Knopfdruck erschafft.",
  "Deine Tochter flicht ein Glücks-Armband für den Mech. „Damit er immer heimfindet“, sagt sie. Deine Frau sieht weg. Danach folgt die Zeit, in der dein Geld dich überwacht.":
    "Deine Tochter flicht ein Glücks-Armband für den Mech. „Damit er immer heimfindet“, sagt sie. Dein Mann sieht weg. Danach folgt die Zeit, in der dein Geld dich überwacht.",
  "Zum ersten Mal antwortet der Mech nicht. „Papa, wo ist er?“, fragt deine Tochter. Du drehst an jedem Regler. Dann blinkt ein einziger Punkt, genau in der Minute, in der alles begann.":
    "Zum ersten Mal antwortet der Mech nicht. „Mama, wo ist er?“, fragt deine Tochter. Du drehst an jedem Regler. Dann blinkt ein einziger Punkt, genau in der Minute, in der alles begann.",
  "Die Strahlungsmesser vor der Tür stehen auf Rot. Deine Frau rückt neben dich, deine Tochter legt ihre Hand mit auf den Hebel. Fällt der Mech, seid ihr die Nächsten. Noch ein Kampf.":
    "Die Strahlungsmesser vor der Tür stehen auf Rot. Dein Mann rückt neben dich, deine Tochter legt ihre Hand mit auf den Hebel. Fällt der Mech, seid ihr die Nächsten. Noch ein Kampf.",
  "Der Wächter fällt. „Papa, die Strahlungsmesser zeigen Grün!“ Doch der Riss ist nur kleiner, nicht zu. Du schickst den Mech zurück an den Anfang, stärker als zuvor, und mit jedem Sprung heilt die Welt ein Stück.":
    "Der Wächter fällt. „Mama, die Strahlungsmesser zeigen Grün!“ Doch der Riss ist nur kleiner, nicht zu. Du schickst den Mech zurück an den Anfang, stärker als zuvor, und mit jedem Sprung heilt die Welt ein Stück.",
  "Papa! Ich habe deinen Mech mit den dicken Kanonen gemalt. Das Bild hängt jetzt direkt über meinem Bett!":
    "Mama! Ich habe deinen Mech mit den dicken Kanonen gemalt. Das Bild hängt jetzt direkt über meinem Bett!",
  "Papa, wann kommst du aus der Werkstatt? Mama hat gesagt, wenn alle Kampfmaschinen besiegt sind, backen wir Pfannkuchen!":
    "Mama, wann kommst du aus der Werkstatt? Papa hat gesagt, wenn alle Kampfmaschinen besiegt sind, backen wir Pfannkuchen!",
  "Unser Trinkwasser-Recycler ist jetzt voll isoliert. Die Kleine schläft endlich wieder durch, ohne Husten. Danke, mein Held.":
    "Unser Trinkwasser-Recycler ist jetzt voll isoliert. Die Kleine schläft endlich wieder durch, ohne Husten. Danke, meine Heldin.",
  "Papa! Schau mal, ich habe einen kleinen Roboter aus Draht gebaut! Er passt auf dein Steuerpult auf, solange du schläfst.":
    "Mama! Schau mal, ich habe einen kleinen Roboter aus Draht gebaut! Er passt auf dein Steuerpult auf, solange du schläfst.",
  "Mama sagt, du bist der mutigste Papa der ganzen Welt! Ich flechte deinem Mech ein Glücks-Armband für den nächsten Kampf!":
    "Papa sagt, du bist die mutigste Mama der ganzen Welt! Ich flechte deinem Mech ein Glücks-Armband für den nächsten Kampf!",
  "Papa! Der Bunker ist jetzt richtig fertig, und ich helfe dir am Steuerpult! Egal was da draußen kommt, wir sind bei dir. Wir lieben dich!":
    "Mama! Der Bunker ist jetzt richtig fertig, und ich helfe dir am Steuerpult! Egal was da draußen kommt, wir sind bei dir. Wir lieben dich!",
  "Ehefrau":
    "Ehemann",
  "Frau & Tochter":
    "Mann & Tochter",
};
// Nur Bilder, die es schon gibt. Alles andere zeigt weiter das vorhandene Bild, nie eine Lücke.
export const BILDER = {
  "bilder/familie/vater-stehend.webp": "bilder/familie/mutter-stehend.webp",
  "bilder/geschichte/z01-3.webp": "bilder/geschichte/z01-3-pilotin.webp",
  "bilder/geschichte/z03-3.webp": "bilder/geschichte/z03-3-pilotin.webp",
  "bilder/geschichte/z09-3.webp": "bilder/geschichte/z09-3-pilotin.webp",
  "bilder/geschichte/z10-3.webp": "bilder/geschichte/z10-3-pilotin.webp",
  "bilder/geschichte/z11-3.webp": "bilder/geschichte/z11-3-pilotin.webp",
  "bilder/geschichte/z12-1.webp": "bilder/geschichte/z12-1-pilotin.webp",
  "bilder/geschichte/z12-3.webp": "bilder/geschichte/z12-3-pilotin.webp",
  "bilder/zentrale/vater-pult.webp": "bilder/zentrale/mutter-pult.webp",
};
export const alsPilot = (text) => (wer === "mutter" && MUTTER[text]) || text;
export const pilotBild = (pfad) => (wer === "mutter" && BILDER[pfad]) || pfad;

// Die Frage ganz am Anfang: zwei große Karten, keine Vorauswahl. Erst hier werden die zwei Bilder geladen.
export function pilotFragen(dann) {
  const f = document.createElement("div");
  f.id = "pilot-frage";
  f.className = "fenster";
  f.setAttribute("role", "dialog");
  f.setAttribute("aria-labelledby", "pilot-titel");
  f.innerHTML = '<div><h2 id="pilot-titel">Wer sitzt am Steuerpult?</h2><div class="pilot-karten">' +
    [["mutter", "mutter-stehend", "Die Mutter"], ["vater", "vater-stehend", "Der Vater"]].map(([p, bild, name]) =>
      '<button type="button" class="knopf still" data-pilot="' + p + '"><img alt="" src="bilder/familie/' + bild + '.webp"><span>' + name + "</span></button>").join("") + "</div></div>";
  f.addEventListener("click", (e) => {
    const k = e.target.closest("[data-pilot]");
    if (!k) return;
    f.remove();
    dann(k.dataset.pilot);
  });
  document.body.append(f);
}
