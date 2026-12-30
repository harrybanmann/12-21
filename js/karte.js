// Gemalte Metall-Karte (Abnahme 30.12. „Menü passt“): Symbol, Name, Satz, 12er-Balken, Knopf-Bild. Zeichnet nur, wenn sich etwas ändert.
const ZUSTAENDE = ["frei", "teuer", "zu", "max"];
export const zustand = (el, z) => ZUSTAENDE.forEach((n) => el.classList.toggle(n, n === z));
export function karteSetzen(el, { art, bild, name, satz, n, knopf }) {
  const neu = [art, bild, name, satz, n, knopf].join("|");
  if (el.dataset.k === neu) return;
  el.dataset.k = neu;
  if (!el.firstChild) el.innerHTML = '<i class="sym"></i><span class="txt"><b></b><small></small><span class="balken">' + "<i></i>".repeat(12) + "</span><small></small></span><em></em>";
  const [sym, txt, em] = el.children, [titel, unten, balken, stufe] = txt.children;
  zustand(el, art);
  sym.style.backgroundImage = bild;
  titel.textContent = name;
  unten.textContent = satz;
  [...balken.children].forEach((i, x) => i.classList.toggle("an", x < n));
  stufe.textContent = n + "/12";
  em.textContent = knopf;
}
