// Zahlen lesbar machen (deutsche Schreibweise, Kurzformen ab 1.000: 1,5K, 2M, 3B, 4T, 5aa …).

// Harry (Q69, TASK-201): K, M, B, T mit bis zu 2 Nachkommastellen, danach aa, ab, ac … (je Schritt ×1000).
// Nie „1000K“: wer auf 1000 rundet, rutscht eine Einheit hoch.
// Bitcoin bleibt bei der eigenen Schreibweise (21-Mio.-Grenze, siehe btc()).
function einheit(stufe) {
  // stufe 1 = K (10^3), 2 = M (10^6), 3 = B (10^9), 4 = T (10^12), 5 = aa (10^15), 6 = ab …
  if (stufe <= 4) return "KMBT"[stufe - 1];
  const j = stufe - 5;
  return String.fromCharCode(97 + (Math.floor(j / 26) % 26)) + String.fromCharCode(97 + (j % 26));
}

export function zahl(wert) {
  const n = Number.isFinite(wert) ? wert : 0;
  if (n < 0) return "-" + zahl(-n);
  if (n >= 1000) {
    let stufe = Math.floor(Math.log10(n) / 3);
    let v = n / Math.pow(1000, stufe);
    if (v < 1) {
      // Fließkomma-Ungenauigkeit bei log10: eine Stufe zurück.
      stufe -= 1;
      v = n / Math.pow(1000, stufe);
    }
    // Rundet die Zahl auf 1000 (z. B. 999,999K), dann die nächste Einheit: 1M statt 1000K.
    if (Math.round(v * 100) >= 100000) {
      stufe += 1;
      v = n / Math.pow(1000, stufe);
    }
    return v.toLocaleString("de-DE", { maximumFractionDigits: 2 }) + einheit(stufe);
  }
  if (n >= 100) return Math.floor(n).toLocaleString("de-DE");
  return n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
}

// Für die laufende Geld-Anzeige: immer gleich viele Nachkommastellen, sonst springt sie bei „78“ und „77,9“ (Harry 01.01.2027)
export function zahlFest(wert) {
  const t = zahl(wert), stellen = wert >= 1000 ? 2 : wert >= 100 || !wert ? 0 : 1;
  if (!stellen) return t;
  // Auf Englisch liefert zahl() schon einen Punkt als Komma
  const [, ganz, trenner = ",", rest = "", einheit] = /^(-?\d+)(?:([.,])(\d+))?(.*)$/.exec(t);
  return ganz + (einheit || wert < 99.95 ? trenner + rest.padEnd(stellen, "0") : "") + einheit;
}

export function btc(wert) {
  const n = Number.isFinite(wert) ? wert : 0;
  const stellen = n >= 1 ? 4 : n >= 0.001 ? 6 : 8;
  return n.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
}

// Zeit sekundengenau (Harry 16.11.2026), z. B. "1 Std. 27 Min. 05 Sek." oder "3 Min. 09 Sek.".
export function dauer(sekunden) {
  const s = Math.max(0, Math.floor(sekunden));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sek = String(s % 60).padStart(2, "0");
  if (h > 0) return `${h} Std. ${String(m).padStart(2, "0")} Min. ${sek} Sek.`;
  if (m > 0) return `${m} Min. ${sek} Sek.`;
  return `${s % 60} Sek.`;
}
