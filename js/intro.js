// Start-Bildschirm "Tippen zum Starten" und HB-Labs-Intro (Harry 24.12.2026).
import { nachStart } from "./buehne.js?v=197";

// Eigene Speicher-Schlüssel, damit der Spielstand unberührt bleibt.
const PAUSE = 30 * 60 * 1000; // bei kurzem Neuöffnen kein Intro
const lies = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const merke = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

const faellig = lies("intro-aus") !== "1" && Date.now() - (+lies("intro-zuletzt") || 0) > PAUSE;
merke("intro-zuletzt", Date.now());
document.addEventListener("visibilitychange", () => merke("intro-zuletzt", Date.now()));

const neben = document.getElementById("zahlen-schalter")?.closest("label");
if (neben) {
  const l = document.createElement("label");
  l.className = "schalter";
  l.innerHTML = '<input id="intro-schalter" type="checkbox"> Intro beim Start';
  const haken = l.firstChild;
  haken.checked = lies("intro-aus") !== "1";
  haken.addEventListener("change", () => merke("intro-aus", haken.checked ? "0" : "1"));
  neben.after(l);
}

if (faellig) {
  // Der Spielstand wird erst nach diesem Bild gelesen: ohne diese Zeile blitzt kurz das Bild mit dem Vater auf
  if (/"pilot":"mutter"/.test(lies("the-game-spielstand"))) document.documentElement.setAttribute("data-pilot", "mutter");
  const s = document.createElement("div");
  s.id = "intro";
  s.className = "titelbild"; // Bild in css/style.css, je nachdem, wer am Steuerpult sitzt
  s.setAttribute("role", "button");
  s.tabIndex = 0;
  s.style.cssText = "position:fixed;inset:0;z-index:100000;background-color:#0b1220;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 2.5vh) 0 calc(env(safe-area-inset-bottom,0px) + 4vh);box-sizing:border-box;text-shadow:0 2px 8px #000,0 0 3px #000;cursor:pointer;color:#7ff3ff;font:600 18px system-ui;letter-spacing:.08em";
  s.innerHTML = '<b style="font-size:44px;line-height:1">12:21</b><span>Tippen zum Starten</span>';
  document.body.append(s);
  let laeuft = false, film = "";
  const bild = new Image();
  bild.src = "bilder/ui/hb-labs.webp";
  // Erst das Spiel, dann das Video, ganz im Speicher: So wartet nach dem Tippen niemand aufs Netz. Schon getippt: 1,2 MB sparen
  nachStart.then(() => !laeuft && fetch("bilder/video/intro-hb-labs.mp4")).then((a) => a && a.ok && a.blob()).then((b) => b && (film = URL.createObjectURL(b))).catch(() => {});
  // weich ins Spiel, kein harter Schnitt
  const ende = () => {
    s.style.pointerEvents = "none";
    s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
    setTimeout(() => s.remove(), 400);
  };
  // ohne Video (oder wenn es nicht spielt): Logo fliegt ins Bild
  const logo = () => {
    if (!bild.naturalWidth) return ende(); // auch das Logo fehlt noch: gleich ins Spiel
    const i = bild;
    i.alt = "HB Labs";
    i.style.cssText = "width:min(78vw,360px);border-radius:18px";
    s.replaceChildren(i);
    i.animate([{ transform: "scale(3.5) rotate(-6deg)", opacity: 0, filter: "blur(14px)" }, { transform: "scale(1)", opacity: 1, filter: "none", offset: 0.35 }, { transform: "scale(1.06)", opacity: 1 }], { duration: 2600, fill: "forwards", easing: "ease-out" });
    setTimeout(ende, 2800);
  };
  const tipp = () => {
    if (laeuft) return ende(); // zweites Antippen überspringt
    laeuft = true;
    s.className = ""; // Titelbild weg, Film oder Logo in die Mitte
    Object.assign(s.style, { justifyContent: "center", padding: 0 });
    if (!film) return logo();
    const v = document.createElement("video");
    v.playsInline = true;
    v.muted = !!document.getElementById("ton-aus")?.checked;
    v.style.cssText = "width:100%;height:100%;object-fit:contain";
    v.onended = ende;
    let weg = false;
    const ersatz = () => { if (!weg && s.isConnected) { weg = true; logo(); } };
    v.onerror = ersatz;
    v.src = film;
    s.replaceChildren(v);
    v.play().catch(ersatz);
  };
  s.addEventListener("click", tipp);
  s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") tipp(); });
}
