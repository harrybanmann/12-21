// Installierte App ohne Netz: sw.js merkt sich, was schon geladen wurde. Erst nach dem Start, damit nichts den ersten Kampf bremst.
import { nachGegnern } from "./buehne.js?v=215";

export async function ohneNetz({ nav = navigator, fenster = [window, document.getElementById("buehne")?.contentWindow], sicher = location.protocol === "https:", installiert = nav.standalone || matchMedia("(display-mode: standalone)").matches } = {}) {
  try {
    if (!nav.serviceWorker || !sicher) return; // lokale Testserver bleiben ohne
    const an = await nav.serviceWorker.register("sw.js?v=215"), dienst = an.installing || an.waiting || an.active;
    // Nach einem Update läuft der alte Dienst noch: auf den neuen warten, sonst füllt der alte das falsche Fach
    while (dienst.state !== "activated") {
      if (dienst.state === "redundant") return;
      await new Promise((ok) => dienst.addEventListener("statechange", ok, { once: true }));
    }
    dienst.postMessage([...new Set(fenster.filter(Boolean).flatMap((w) => [w.location.href, ...w.performance.getEntriesByType("resource").map((e) => e.name)]))]);
    // Bei Platzmangel räumt das Handy sonst ganze Webseiten ab, samt Spielstand
    if (installiert) await nav.storage?.persist?.();
  } catch {} // ältere oder gesperrte Browser: Spiel läuft wie bisher
}
if (typeof document !== "undefined") {
  performance.setResourceTimingBufferSize?.(2000); // sonst merkt sich der Browser nur 250 Dateien
  nachGegnern.then(() => setTimeout(ohneNetz, 15000)); // dann sind auch Symbole und Effekte da
}
