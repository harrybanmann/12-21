// Bedienung (Harry 27.12.2026): Halten zum Bestätigen, gleitende Reiter-Markierung, Schalter, Fenster aus dem Knopf.
// „Effekte aus“ und „weniger Bewegung“: nichts bewegt sich, Halten zeigt den Stand in drei Schritten.
import { ruhig } from "./tipp.js?v=180";

// Knopf für alles, was löscht oder ersetzt: 0,9 s halten. Früher loslassen lässt den Balken zurücklaufen.
// Leertaste und Enter gehen genauso. Hilfsmittel, die nur einen Klick auslösen, bestätigen mit dem zweiten Klick.
const HALTEN = 900;
export function halten(b, tun) {
  const balken = document.createElement("i"), hilfe = document.createElement("small");
  hilfe.textContent = "Gedrückt halten";
  b.classList.add("halten");
  b.append(balken, hilfe);
  let lauf = null, frage = false, zuletzt = -1e9, fertig = false;
  const los = () => {
    if (b.disabled || fertig || lauf) return;
    zuletzt = performance.now();
    lauf = balken.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: HALTEN, easing: ruhig() ? "steps(3)" : "linear", fill: "forwards" });
    lauf.onfinish = () => {
      if (!b.isConnected) return;
      fertig = true;
      tun();
    };
  };
  const ab = () => {
    if (!lauf || fertig) return;
    zuletzt = performance.now();
    const alt = lauf;
    lauf = null;
    if (ruhig()) return alt.cancel();
    alt.onfinish = () => alt.cancel();
    alt.updatePlaybackRate(-3);
  };
  b.addEventListener("pointerdown", (e) => e.button === 0 && los());
  for (const art of ["pointerup", "pointercancel", "pointerleave", "blur"]) b.addEventListener(art, ab);
  b.addEventListener("contextmenu", (e) => e.preventDefault()); // langes Drücken auf dem Handy
  b.addEventListener("keydown", (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) los();
  });
  b.addEventListener("keyup", ab);
  b.addEventListener("click", () => {
    if (fertig || performance.now() - zuletzt < 500) return; // gehört zum Halten
    if (frage) return (fertig = true), tun();
    frage = true;
    hilfe.textContent = "Zum Bestätigen nochmal auslösen";
  });
}

// Markierung gleitet vom alten zum neuen Reiter: die vordere Kante zuerst, die hintere zieht nach
export function gleiten(leiste, von, ziel) {
  if (ruhig() || !von || !ziel) return;
  const l = leiste.getBoundingClientRect(), z = ziel.getBoundingClientRect();
  if (!von.width || !z.width || Math.abs(von.left - z.left) < 2) return;
  leiste.querySelector(".gleiter")?.remove();
  const m = document.createElement("i");
  m.className = "gleiter";
  m.style.cssText = `top:${z.top - l.top - leiste.clientTop}px;height:${z.height}px`;
  leiste.append(m);
  const kante = (links, rechts) => ({ left: links - l.left - leiste.clientLeft + "px", right: l.right - rechts - leiste.clientLeft + "px" });
  const mitte = z.left > von.left ? kante(von.left + (z.left - von.left) * 0.25, z.right) : kante(z.left, von.right + (z.right - von.right) * 0.25);
  m.animate([{ ...kante(von.left, von.right), easing: "ease-out" }, { ...mitte, offset: 0.5, easing: "ease-out" }, { ...kante(z.left, z.right), opacity: 1, offset: 0.85 }, { ...kante(z.left, z.right), opacity: 0 }], { duration: 300 }).onfinish = () => m.remove();
}

if (typeof document !== "undefined") {
  // Schalter: der Punkt wird beim Umlegen kurz breit
  document.addEventListener("change", (e) => {
    if (!ruhig() && e.target.matches(".schalter input[type=checkbox]")) e.target.animate([{ width: "20px" }, { width: "28px", offset: 0.4 }, { width: "20px" }], { duration: 260, easing: "ease-out", pseudoElement: "::before" });
  });

  // Fenster wachsen aus dem Knopf, der sie geöffnet hat. Ganze Seiten und Vollbild-Fenster nicht.
  let knopf = null;
  addEventListener("click", (e) => {
    const b = e.composedPath().find((n) => n.tagName === "BUTTON"), r = b?.getBoundingClientRect();
    knopf = r && { x: r.left + r.width / 2, y: r.top + r.height / 2, zeit: performance.now() };
  }, true);
  const waechter = new MutationObserver((liste) => {
    for (const f of new Set(liste.map((m) => m.target))) {
      const karte = !f.hidden && !f.classList.contains("seite") && f.querySelector(":scope > .karte");
      if (!karte || !knopf || performance.now() - knopf.zeit > 400 || ruhig()) continue;
      const r = karte.getBoundingClientRect();
      karte.animate([{ transform: `translate(${knopf.x - r.left - r.width / 2}px, ${knopf.y - r.top - r.height / 2}px) scale(.15)`, opacity: 0 }, { opacity: 1, offset: 0.45 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.85,.3,1)" });
    }
  });
  for (const f of document.querySelectorAll(".fenster")) waechter.observe(f, { attributes: true, attributeFilter: ["hidden"] });
}
