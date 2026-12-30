// Bunker-Roboter: in jedem Raum laeuft jeder seinen Plan im Kreis, Lampe zuckt selten
import assert from "node:assert/strict";
import { RAEUME, STUFEN, raumVon, neueRoboter, probeBild, weiter, zuckt, bandPunkt } from "../js/roboter.js";

assert.equal(RAEUME.length, 12);
// Stufenbilder (auch das Grundbild): Name passt zu einem Raum, eigene Stellen ersetzen nur, was genannt ist
const stufen = Object.keys(STUFEN).map((datei) => [raumVon(+datei.slice(5, 7) - 1, datei), datei]);
for (const [raum, datei] of stufen) assert.ok(/^raum-(0[1-9]|1[0-2])(-(0[2-9]|1[0-2]))?$/.test(datei) && raum.lampe && raum.leute.length, datei);
assert.equal(raumVon(1, "raum-02-12").beben, null);
assert.equal(raumVon(1, "raum-02-06").beben, RAEUME[1].beben, "ohne Eintrag gilt der Grundraum");
assert.deepEqual(raumVon(2, "raum-03-06").lampe, RAEUME[2].lampe);
[...RAEUME.map((raum, nr) => [raum, nr + 1]), ...stufen].forEach(([raum, nr]) => {
  const leute = neueRoboter(raum), orte = leute.map(() => new Set());
  for (let i = 0; i < 4000; i++) leute.forEach((r, n) => {
    weiter(r, 0.05);
    orte[n].add(r.ort);
    assert.ok(r.x >= 0 && r.x <= 100 && r.y >= 80 && r.y <= 94.5, "auf dem Boden, Raum " + nr);
  });
  leute.forEach((r, n) => assert.equal(orte[n].size, r.plan.length, "Raum " + nr));
  // Kiste: erst nehmen, dann stellen
  for (const plan of raum.leute) assert.equal(plan.filter((s) => s.nimmt).length, plan.filter((s) => s.legt).length);
});
const h = (zustand, mehr) => ({ zustand, ort: 0, uhr: 6, plan: [{ werk: "hammer", dauer: 6 }], ...mehr });
assert.deepEqual([0, 13 / 6 + 0.01, 13].map((weg) => probeBild(h("gehen", { weg }))), ["gehen-1", "gehen-2", "gehen-1"]);
assert.deepEqual([0, 0.3, 0.4, 0.6, 0.71].map((s) => probeBild(h("arbeit", { uhr: 6 - s }))), ["haemmern-1", "haemmern-2", "haemmern-3", "haemmern-4", "haemmern-1"]);
assert.equal(probeBild(h("fertig", { traegt: "kiste" })), "tragen-2");
let dunkel = 0;
for (let t = 0; t < 100; t += 0.01) dunkel += zuckt(t) ? 0.01 : 0;
assert.ok(dunkel > 0.1 && dunkel < 0.4, "in 100 Sekunden zusammen unter 0,4 s dunkel: " + dunkel);
const eck = RAEUME[4].band.eck;
assert.deepEqual(bandPunkt(eck, 0, 0).slice(0, 2), eck[0]);
assert.ok(bandPunkt(eck, 1, 0)[2] > bandPunkt(eck, 0, 0)[2], "unten breiter");
console.log("ok");

// Quartier (Harry 30.12.2026: „bewegungne sehen noch sehr schlecht animiert aus“): Gelenk-Bot aus acht Teilen statt Standbildern.
// Er trägt und hämmert nicht, jedes Teil liegt vor, die Hand erreicht ihr Ziel, und kein Gelenk springt von einem Bild zum nächsten
{
  const { gliederPose, greif } = await import("../js/roboter.js"), { existsSync } = await import("node:fs");
  for (const datei of ["raum-01", "raum-01-03", "raum-01-06", "raum-01-09", "raum-01-12"]) {
    const raum = raumVon(0, datei);
    assert.ok(raum.glieder && raum.leute.length === 1, datei + ": ein Gelenk-Bot");
    for (const s of raum.leute[0]) assert.ok(!s.nimmt && !s.legt && (["bett", "wischen", "stauben"].includes(s.werk) || s.dauer === 0), datei + ": nur Stubenarbeit und Wegpunkte");
  }
  for (const n of ["kopf", "rumpf", "oberarm", "unterarm-hand", "unterarm-lappen", "unterarm-wedel", "oberschenkel", "unterschenkel-fuss"])
    assert.ok(existsSync(new URL("../bilder/bunker/roboter-teil-" + n + ".webp", import.meta.url)), n + " fehlt");
  for (const [vor, hoch] of [[162, 28], [160, -25], [135, -55], [60, -80]]) { // Hand = Schulter + Oberarm + Unterarm
    const [a, b] = greif(vor, hoch), x = -83 * Math.sin(a) - 103 * Math.sin(a + b), y = 83 * Math.cos(a) + 103 * Math.cos(a + b);
    assert.ok(Math.hypot(x - vor, y + hoch) < 0.01, "Hand verfehlt " + vor + "," + hoch);
  }
  const r = neueRoboter(RAEUME[0])[0], werke = new Set();
  let vor = null, sprung = 0;
  for (let i = 0; i < 60 * 70; i++) { // 70 Sekunden mit 60 Bildern je Sekunde: mehr als zwei Runden
    weiter(r, 1 / 60);
    const p = gliederPose(r, 1 / 60), jetzt = [p.lean, p.kopf, ...p.arm1, ...p.arm2, ...p.bein1, ...p.bein2];
    assert.ok(jetzt.every(Number.isFinite), "Gelenkwinkel ist keine Zahl");
    if (vor) sprung = Math.max(sprung, ...jetzt.map((w, n) => Math.abs(w - vor[n])));
    vor = jetzt;
    if (r.zustand === "arbeit") werke.add(r.plan[r.ort].werk);
  }
  assert.ok(sprung < 0.3, "ein Gelenk springt um " + sprung.toFixed(2) + " in einem Bild");
  assert.deepEqual([...werke].sort(), ["bett", "stauben", "wischen"]);
}

// Bewegung, die man sieht (Harry 29.12.2026): Quartier, Energie und Kommandostand haben in jeder Stufe mindestens zwei davon, alles liegt im Bild
{
  const ARTEN = ["kurve", "zeilen", "fluss", "funken", "holo", "ring", "dunst", "blinken", "licht"];
  for (const nr of [1, 2, 12])
    for (const stufe of ["", ...Array.from({ length: 11 }, (_, i) => "-" + String(i + 2).padStart(2, "0"))]) {
      const datei = "raum-" + String(nr).padStart(2, "0") + stufe, raum = raumVon(nr - 1, datei);
      const da = ARTEN.filter((a) => (raum[a] || []).length);
      assert.ok(da.length >= 2, datei + " hat nur " + da.join(","));
      for (const a of da)
        for (const e of raum[a]) {
          const zahlen = e.flat().filter((z) => typeof z === "number");
          assert.ok(zahlen.every((z) => z >= 0 && z <= 100), datei + " " + a + " liegt außerhalb");
          if (a === "fluss") assert.ok(e.length >= 4, "Weg braucht zwei Punkte");
        }
    }
}

// Lüfter und Räder (Harry 29.12.2026: „Der Ventilator sitzt nicht richtig“): jede Dreh-Stelle ist am Bild vermessen und rund,
// kein Stufenbild erbt mehr blind die Stelle eines anderen Bildes mit anderem Lüfter
{
  for (let nr = 1; nr <= 12; nr++)
    for (const stufe of ["", ...Array.from({ length: 11 }, (_, i) => "-" + String(i + 2).padStart(2, "0"))]) {
      const datei = "raum-" + String(nr).padStart(2, "0") + stufe;
      for (const [x, y, rx, ry] of raumVon(nr - 1, datei).rad || []) assert.ok((Math.abs(rx - ry) < 0.3 || /^raum-11-(09|10|11)$/.test(datei)) && rx <= 5.7 && x > rx && y > ry, datei + " Rad " + x + "," + y);
    }
  assert.equal(raumVon(8, "raum-09-03").rad.length, 5, "zwei Stellen ohne freien Lüfter sind gestrichen");
  assert.deepEqual(raumVon(11, "raum-12").rad[0].slice(0, 2), [76.8, 37.2]);
  assert.equal(raumVon(4, "raum-05-06").rad.length, 0);
  assert.ok(raumVon(9, "raum-10-12").wirbel.length && !raumVon(9, "raum-10-12").rad);
}

// Ein Kommentar mitten in der Zeile hatte die Lichter von Raum 10 verschluckt (29.12.2026)
for (const datei of ["raum-10", "raum-10-03"]) assert.ok(raumVon(9, datei).licht?.length === 5, datei + " ohne Lichter");

// Harry 29.12.2026: keine Ruhe am Anfang. In jedem Raum und jeder Stufe hämmert oder läuft jeder Roboter sofort
for (let nr = 1; nr <= 12; nr++)
  for (const stufe of ["", ...Array.from({ length: 11 }, (_, i) => "-" + String(i + 2).padStart(2, "0"))]) {
    const datei = "raum-" + String(nr).padStart(2, "0") + stufe;
    for (const r of neueRoboter(raumVon(nr - 1, datei))) {
      const vorher = probeBild(r) + r.x + "," + r.y;
      for (let i = 0; i < 6; i++) weiter(r, 0.05);
      assert.notEqual(probeBild(r) + r.x + "," + r.y, vorher, datei + " steht am Anfang still");
    }
  }

// Abgenommene Räume (29.12.2026): jede Stufe hat mindestens zwei sichtbare Bewegungen, alle Zahlen im Bild
for (const nr of [3, 4, 6, 7, 8, 9, 11])
  for (const stufe of ["", ...Array.from({ length: 11 }, (_, i) => "-" + String(i + 2).padStart(2, "0"))]) {
    const datei = "raum-" + String(nr).padStart(2, "0") + stufe, r = raumVon(nr - 1, datei);
    const arten = ["teile", "teile_rotor", "sog", "kurve", "zeilen", "fluss", "funken", "holo", "ring", "dunst", "blinken", "glanz", "radar", "rad", "wirbel", "band", "kerze", "schirm"];
    assert.ok(arten.filter((a) => r[a]?.length || r[a]?.eck).length >= 2, datei + " bewegt sich zu wenig");
    for (const f of r.fluss || []) assert.ok(f.slice(2).every(([x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 100), datei + " Leitung außerhalb");
  }

// Ein Bild kommt beim ersten Mal nicht an (Fund 29.12.2026: der ganze Raum blieb still): es wird erneut geholt, aber nicht endlos
{
  const { bild } = await import("../js/roboter.js"), warten = globalThis.setTimeout, pausen = [];
  let geholt = 0;
  globalThis.Image = class { set src(s) { geholt++; this.adresse = s; } };
  globalThis.setTimeout = (f, ms) => { pausen.push(ms); f(); };
  const i = bild("roboter-probe");
  assert.equal(bild("roboter-probe"), i, "kein zweites Bild daneben");
  for (let k = 0; k < 9; k++) i.onerror();
  assert.deepEqual(pausen, [1000, 2000, 4000, 8000, 16000]);
  assert.equal(geholt, 6);
  assert.equal(i.adresse, "bilder/bunker/roboter-probe.webp");
  globalThis.setTimeout = warten;
  delete globalThis.Image;
}

// Zwischenstufen (30.12.2026) erben von der Stufe davor
assert.equal(raumVon(1, "raum-02-07").beben, RAEUME[1].beben);
assert.deepEqual(raumVon(0, "raum-01-10").schirm, STUFEN["raum-01-09"].schirm);
assert.deepEqual(raumVon(2, "raum-03-08").leute, STUFEN["raum-03-06"].leute);
assert.deepEqual(raumVon(2, "raum-03-02").leute, RAEUME[2].leute);
