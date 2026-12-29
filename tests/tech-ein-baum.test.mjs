import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../css/artefakt-ui.css", import.meta.url), "utf8");
test("Tech-Baum: nur ein Baum sichtbar, auch auf breiten Handys", () => {
  assert.match(css, /\.tp\{position:relative;flex:0 0 100%;/);
  assert.match(css, /\.tin\{position:absolute;left:calc\(50% - 202\.5px\)/);
});
