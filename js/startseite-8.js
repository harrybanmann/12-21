// Startseite 8: Gefecht. Mech 1 feuert, Hülsen fliegen, am Horizont schlägt es ein, aus dem Rauch taucht das Logo auf
// Die Zeiten der Schüsse stehen auch in s08.css (s08-stoss, s08-feuer): Takt 4 s, zwei Salven
import { LOGO, mech } from "./startseite.js?v=209";
const b = (n) => (/^(logo|rad-)/.test(n) ? "bilder/startseiten/gemeinsam/" : "bilder/startseiten/mech/") + n + ".webp";
const VORN = [0, 0.44, 0.88, 1.32, 2.3, 2.74], HINTEN = [0.22, 0.66, 1.1, 2.08, 2.52, 2.96];
const kugeln = (zeiten, x, y) => zeiten.map((t) => `<img class="s08-s" style="--x:${x}%;--y:${y}%;--v:${t}s" src="${b("kugel")}" alt="">`).join("");
const huelsen = [...VORN, ...HINTEN].map((t) => `<img class="s08-h" style="--y:57%;--v:${t}s" src="${b("huelse")}" alt="">`).join("");
const einschlag = (x, y, breite, takt, ab) => `<div class="s08-e" style="--x:${x}%;--y:${y}cqh;--b:${breite}cqh;--t:${takt}s;--v:${ab}s"><i></i><img src="${b("knall")}" alt=""></div>`;
const fern = (y, dy, r, takt, ab) => `<i class="s08-fern" style="--y:${y}cqh;--dy:${dy}cqh;--r:${r}deg;--t:${takt}s;--v:${ab}s"></i>`;
const dampf = [[82, 45, 0.5], [90, 39, 1.0], [82, 44, 1.5], [90, 39, 2.6], [82, 45, 3.1]].map(([x, y, v]) => `<img class="s08-dampf" style="--x:${x}%;--y:${y}%;--v:${v}s" src="${b("puff")}" alt="">`).join("");
const funken = Array.from({ length: 14 }, (_, i) => `<i class="s08-funke" style="left:${30 + ((i * 37) % 85)}%;top:${58 + ((i * 17) % 34)}%;--g:${2 + (i % 3)};--t:${3.2 + (i % 5) * 0.7}s;--v:${-i * 0.63}s"></i>`).join("");
export default {
  bilder: ["ebene", "stadt", "mech", "koerper", "logo", "rauch1", "rauch2", "rauch3", "knall"].map(b),
  weg: 900,
  html: `<div class="s08-welt"><div class="voll s08-himmel"></div><img class="s08-wolken" src="${b("abend")}" alt=""><div class="s08-glut"></div>
  ${einschlag(22, 60, 7, 3.7, 0.4)}${einschlag(78, 59, 9, 4.9, 1.1)}<img class="s08-umriss" src="${b("stadt")}" alt="">
  ${fern(50, 5, -4, 2.3, 0.6)}${fern(55, -3, 3, 3.1, 1.5)}${fern(47, 9, -7, 4.3, 2.2)}
  <div class="s08-schiff"><img src="${b("kreuzer")}" alt=""><i style="--x:40%;--v:.9s"></i><i style="--x:40%;--v:2s"></i><b style="--x:49%;--v:.95s"></b><b style="--x:56%;--v:2.05s"></b></div>
  <img class="s08-r s08-r4" src="${b("rauch2")}" alt="">
  ${einschlag(56, 65, 12, 4.3, 1.9)}<img class="s08-ebene" src="${b("ebene")}" alt="">${einschlag(91, 70, 15, 5.3, 2.7)}
  <img class="s08-r s08-r3" src="${b("rauch3")}" alt="">
  <div class="s08-nah"><img src="${b("knall")}" alt=""><img class="rauch" src="${b("puff")}" alt=""><img class="rauch zwei" src="${b("puff")}" alt=""></div>
  <div class="s08-m"><i class="s08-schatten"></i><i class="s08-bodenlicht"></i><div class="s08-ruck"><img class="s08-arm h" src="${b("arm-h")}" alt=""><img class="s08-f h" src="${b("muendung")}" alt="">
  ${mech("", 3, "koerper")}<img class="s08-arm v" src="${b("arm-v")}" alt=""><img class="s08-f v" src="${b("muendung")}" alt=""><img class="s08-hellt" src="${b("s08-licht")}" alt="">
  ${kugeln(VORN, 78, 56.8)}${kugeln(HINTEN, 87, 51)}${huelsen}</div>${dampf}</div>
  <img class="s08-r s08-r5" src="${b("rauch1")}" alt="">${funken}<div class="voll s08-feuerschein"></div></div>
  <div class="s08-dunkel"></div>${LOGO}
  <img class="s08-r s08-r1" src="${b("rauch1")}" alt=""><img class="s08-r s08-r2" src="${b("rauch2")}" alt="">
  <img class="s08-treffer" src="${b("knall")}" alt=""><div class="voll s08-blitz"></div>`,
};
