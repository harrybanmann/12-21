// Erfolge (Q78): 12 Reihen × 12 Stufen = 144 Meilensteine. Jede Stufe gibt für immer +1 % auf Geld, Schaden oder Bitcoin.
// Reihen und Ziele stehen in data/einstellungen.json unter „erfolge“. Gespeichert ist je Reihe die höchste Stufe, so löst nichts doppelt aus.
export const erfolgePruefen = (roh) =>
  Object.fromEntries(Object.entries(roh && typeof roh === "object" ? roh : {}).map(([id, n]) => [id, Math.min(12, Math.max(0, Math.floor(Number(n)) || 0))]));

export function erfolgeSystem(api) {
  const s = () => api.stand(), d = () => api.daten();
  const stufe = (r) => s()[r.id] || 0;
  return {
    reihen: () => d().liste.map((r) => ({ ...r, stufe: stufe(r), wert: api.wert(r.id), ziel: r.ziele[stufe(r)] })),
    anzahl: () => d().liste.reduce((a, r) => a + stufe(r), 0),
    bonus: (art) => d().jeStufe * d().liste.reduce((a, r) => a + (r.art === art ? stufe(r) : 0), 0),
    // Hebt jede Reihe auf den erreichten Stand. Gibt die neuen Meilensteine zurück.
    pruefen() {
      const neu = [];
      for (const r of d().liste) while (stufe(r) < 12 && api.wert(r.id) >= r.ziele[stufe(r)]) neu.push({ ...r, stufe: (s()[r.id] = stufe(r) + 1) });
      return neu;
    },
  };
}
