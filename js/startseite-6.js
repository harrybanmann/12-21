// Startseite 6: Invasion. Nacht, rote Portale, Schlachtkreuzer mit Suchscheinwerfern, davor klein Mech 1
import { LOGO, mech } from "./startseite.js?v=205";
const b = (n) => (/^(logo|rad-)/.test(n) ? "bilder/startseiten/gemeinsam/" : "bilder/startseiten/mech/") + n + ".webp";
const funken = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(-i * 0.73).toFixed(2)}s;--t:${5 + (i % 5)}s;--w:${(i % 3) - 1}"></i>`).join("");
export default {
  bilder: ["nacht", "stadt", "ebene", "kreuzer", "portal", "logo", "mech"].map(b),
  weg: 1300,
  html: `<div class="voll s06-welt">
  <img class="s06-nacht" src="${b("nacht")}" alt=""><div class="s06-glut"></div>
  <div class="s06-p s06-p1"><img class="add" src="${b("portal")}" alt=""></div><div class="s06-p s06-p2"><img class="add" src="${b("portal")}" alt=""></div><div class="s06-p s06-p3"><img class="add" src="${b("portal")}" alt=""></div>
  <div class="s06-k s06-k3"><img src="${b("kreuzer")}" alt=""></div>
  <div class="s06-k s06-k2"><img src="${b("kreuzer")}" alt=""></div>
  <img class="s06-stadt" src="${b("stadt")}" alt="">
  <img class="s06-ebene" src="${b("ebene")}" alt=""><div class="s06-k s06-k2"><img class="s06-strahl" src="${b("strahl")}" alt=""></div>
  <div class="s06-k s06-k1"><img class="s06-strahl" src="${b("strahl")}" alt=""><img src="${b("kreuzer")}" alt=""></div><div class="s06-fleck"></div>
  ${mech("s06-mech", 2)}
  <div class="voll s06-funken">${funken}</div></div>
  <div class="s06-dunkel"></div>${LOGO}
  <div class="s06-tor"><img src="${b("portal")}" alt=""></div><div class="voll s06-blitz"></div>`,
};
