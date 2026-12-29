// Startseite 10: Gesicht. Kopf von Mech 1 im Dunkeln, der Bildschirm flackert an, er blinzelt und lächelt
const b = (n) => (/^(logo|rad-)/.test(n) ? "bilder/startseiten/gemeinsam/" : "bilder/startseiten/mech/") + n + ".webp";
export default {
  bilder: ["kopf", "kopf-dunkel", "uhr10-dunkel", "uhr10-hell", "uhr10-an", "riss"].map(b),
  weg: 1150,
  html: `<img class="s10-wand" src="${b("wand")}" alt=""><div class="s10-schein"></div>
  <div class="st-logo s10-uhr"><img src="${b("uhr10-dunkel")}" alt="12:21"><img class="s10-metall" src="${b("uhr10-hell")}" alt=""><div class="voll s10-raeder"><img class="st-rad oben" src="${b("rad10-oben")}" alt=""><img class="st-rad unten" src="${b("rad10-unten")}" alt=""></div><img class="s10-licht" src="${b("uhr10-an")}" alt=""><img class="s10-punkt" src="${b("uhr10-punkt")}" alt=""></div>
  <div class="s10-kopf"><img src="${b("kopf-dunkel")}" alt=""><img class="s10-hell" src="${b("kopf")}" alt=""><img class="s10-warm" src="${b("kopf-warm")}" alt="">
  <div class="s10-glas"><i class="s10-an"></i><div class="s10-spiegel"><img src="${b("riss")}" alt=""></div><i class="s10-zeilen"></i>
  <div class="s10-gesicht"><i class="s10-auge l"></i><i class="s10-auge r"></i><svg class="s10-mund" viewBox="0 0 100 50"><path d="M10 10Q50 52 90 10" fill="none" stroke="#17b9e6" stroke-width="13" stroke-linecap="round" opacity=".45"/><path d="M10 10Q50 52 90 10" fill="none" stroke="#d9fbff" stroke-width="7" stroke-linecap="round"/></svg></div></div></div>
  <div class="voll s10-staub">${Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 41) % 100}%;top:${30 + ((i * 23) % 60)}%;--v:${-i * 0.9}s"></i>`).join("")}</div>
  <div class="voll s10-blitz"></div>`,
};
