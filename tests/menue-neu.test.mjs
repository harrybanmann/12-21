// Neue Menüs (Abnahme 30.12.): Bild oben, Umschalter, Raketen-Film, Schild-Stufen aus den echten Werten.
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { schildSystem } from "../js/schild.js";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8"), d = JSON.parse(lies("data/einstellungen.json")).schild;
const s = schildSystem({ stufe: () => 0, daten: () => d });
assert.deepEqual([s.abStufe(0), s.abStufe(10)], [2, 12]);
// Der Film läuft oben im Raketen-Menü (Tester 30.12.), die Werkbank ist sein Standbild
assert.ok(lies("js/artefakt-ui.js").includes('"kiste-3") + ".mp4"') && existsSync(new URL("../bilder/video/raketen-kiste-3.mp4", import.meta.url)) && existsSync(new URL("../bilder/menue/werkbank.webp", import.meta.url)));
assert.ok(lies("js/artefakt-ui.js").includes('id="mszene"'));
// Aus der abgenommenen Probe: Kiste im Bau atmet, Münzen steigen zur Sammel-Drohne (Harry 30.12.: Animationen fehlen)
assert.ok(lies("css/style.css").includes("bau-atmet 1.2s") && lies("css/artefakt-ui.css").includes("mhoch 1.3s") && lies("js/artefakt-ui.js").includes("smuenze"));
console.log("ok");
// „karte“ heißt jedes Spiel-Fenster: die Metall-Karten dürfen den Namen nicht benutzen.
assert.ok(!/\.(karte|rahmen)(?![\w-])/.test(lies("css/karten.css")));
