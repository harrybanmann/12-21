// iPhone wird warm (30.12.): die sparsamen Stellen bleiben sparsam.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");
const buehne = lies("buehne/index.html");
assert.ok(!buehne.includes("#view .weit>*{will-change"));
assert.ok(buehne.includes("antialias:false") && !buehne.includes("pbild(t*1.6+7"));
assert.match(lies("buehne/kino.js"), /kino-d 70s steps\(840\)/);
assert.ok(!lies("buehne/kino.js").includes("class=\"strahl\"")); // Harry 01.01.: keine schrägen Himmels-Strahlen
assert.ok(!/animation:i-(da|up)/.test(lies("css/style.css") + lies("css/artefakt-ui.css")));
assert.match(lies("js/sammel-flug.js"), /jetzt - vorher < \(window\.EFFEKTE === "voll" \? 15 : 30\)/);
assert.match(lies("js/main.js"), /!kartenOffen\(\) && \$\("gross"\)\.hidden/);
console.log("ok: Wärme");
