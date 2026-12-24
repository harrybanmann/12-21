// BTC-Handel mit Auto-Bot (TASK-201 Paket 9, F6, Balancing 24.12.2026). Nur ₿, erst nach Boss 12. Zahlen sind Vorschläge.
// Der Kurs hat keinen Zug in eine Richtung: im Mittel gewinnt man nichts, egal welcher Hebel.
export const KERZE_MS = 12 * 60000, HEBEL = [1, 3, 5], STOPPS = [0.05, 0.1], MAX_TRADES = 12;
export const BOTS = { aus: null, konservativ: [0.02, 0.08], ausgewogen: [-0.05, 0.21], aggressiv: [-0.2, 0.4] };
const SCHWANKUNG = 0.03;

export function handelPruefen(roh) {
  const z = (x, ersatz = 0) => (Number.isFinite(x) ? x : ersatz);
  const t = roh?.trade;
  return {
    kurs: z(roh?.kurs, 100) > 0 ? z(roh?.kurs, 100) : 100,
    verlauf: Array.isArray(roh?.verlauf) ? roh.verlauf.filter(Number.isFinite).slice(-40) : [],
    letzter: z(roh?.letzter),
    trade: t && t.einsatz > 0 && t.einstieg > 0 ? { einsatz: t.einsatz, einstieg: t.einstieg, hebel: HEBEL.includes(t.hebel) ? t.hebel : 1, stopp: STOPPS.includes(t.stopp) ? t.stopp : 0.1 } : null,
    tag: z(roh?.tag),
    trades: z(roh?.trades),
    netto: z(roh?.netto),
    bot: roh?.bot in BOTS ? roh.bot : "aus",
    botZuletzt: z(roh?.botZuletzt),
  };
}

// Gewinn oder Verlust des offenen Trades; mehr als der Einsatz ist nie weg.
export const gewinn = (s) => (s.trade ? Math.max(-s.trade.einsatz, s.trade.einsatz * (s.kurs / s.trade.einstieg - 1) * s.trade.hebel) : 0);

// Konto plus offener Einsatz: so zählt „Bitcoin insgesamt“ beim Zurückzahlen nur den Gewinn.
export const besitz = (s, guthaben) => guthaben + (s.trade?.einsatz || 0);

// Schließt den Trade und gibt die ₿ zurück, die aufs Konto gehen.
export function schliessen(s) {
  if (!s.trade) return 0;
  const g = gewinn(s), zurueck = s.trade.einsatz + g;
  s.netto += g;
  s.trade = null;
  return zurueck;
}

export function eroeffnen(s, einsatz, hebel, stopp, tagesErtrag, guthaben) {
  if (s.trade) return "Es läuft schon ein Trade.";
  if (s.trades >= MAX_TRADES) return "Für heute sind " + MAX_TRADES + " Trades genug.";
  if (!(einsatz > 0) || einsatz > guthaben) return "Zu wenig Bitcoin.";
  if (einsatz > tagesErtrag * 1.000001) return "Höchstens ein Tages-Ertrag der Rigs.";
  s.trade = { einsatz, einstieg: s.kurs, hebel, stopp };
  s.trades++;
  return null;
}

// Kurs, Stop-Loss und Tagesabschluss. Gibt die ₿ zurück, die aufs Konto gehen (kann 0 sein).
export function handelSchritt(s, { jetzt, tag, tagesErtrag, bonus = 0, botFrei = false, zufall = Math.random }) {
  let zahlung = 0;
  if (!s.letzter) s.letzter = jetzt;
  let n = Math.floor((jetzt - s.letzter) / KERZE_MS);
  if (n > 0) s.letzter += n * KERZE_MS;
  for (n = Math.min(n, 120); n > 0; n--) {
    const zug = Math.sqrt(-2 * Math.log(1 - zufall())) * Math.cos(2 * Math.PI * zufall());
    s.kurs *= Math.exp(SCHWANKUNG * zug - SCHWANKUNG ** 2 / 2);
    s.verlauf = [...s.verlauf, Math.round(s.kurs * 100) / 100].slice(-40);
    // Stop-Loss zum Kurs der Kerze (nicht zum Wunschkurs, sonst wäre er ein geschenkter Vorteil).
    if (s.trade && s.kurs <= s.trade.einstieg * (1 - s.trade.stopp)) zahlung += schliessen(s);
  }
  if (tag > s.tag) {
    // Boni (Handels-Terminal, Perma) nur auf den Netto-Gewinn eines Tages.
    zahlung += Math.max(0, s.netto) * bonus;
    s.netto = 0;
    s.trades = 0;
    s.tag = tag;
  }
  // Auto-Bot: einmal am Tag ein Anteil des Tages-Ertrags der Rigs.
  const spanne = BOTS[s.bot];
  if (botFrei && spanne && tag > s.botZuletzt) {
    zahlung += tagesErtrag * (spanne[0] + (spanne[1] - spanne[0]) * zufall());
    s.botZuletzt = tag;
  }
  return zahlung;
}
