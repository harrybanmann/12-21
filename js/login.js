// Tägliche Login-Serie (Harry 23.12.2026, FRAGE Q77): 12 Tage im Kreis, nach Tag 12 kommt wieder Tag 1.
// Ein verpasster Kalendertag beginnt die Serie neu. Eine zurückgestellte Uhr bringt nichts.
const ganz = (x) => Math.max(0, Math.floor(Number(x)) || 0);
export const loginPruefen = (roh) => ({ tag: ganz(roh && roh.tag), serie: Math.min(12, ganz(roh && roh.serie)) });

// Welcher Tag der Serie (1–12) heute abgeholt werden kann, 0 = heute nichts mehr. „heute“ = tagNummer aus forschung.js.
export function loginTag(stand, heute) {
  if (heute <= stand.tag) return 0;
  return stand.tag && heute - stand.tag === 1 ? (stand.serie % 12) + 1 : 1;
}
