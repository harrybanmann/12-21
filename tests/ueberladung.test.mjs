import assert from "node:assert";
import { UEBER, ueberStand, ueberTempo, ueberZuenden } from "../js/neu.js";

const t = Date.now();
assert.equal(ueberTempo(0.5), 0.5, "ohne laufende Überladung unverändert");
assert.equal(ueberZuenden(t), false, "am Anfang leer");
const voll = t + UEBER.laden + 10;
assert.equal(ueberZuenden(voll), true);
assert.equal(ueberStand(voll + 1000).heiss, true);
assert.equal(ueberZuenden(voll + 1000), false, "nicht doppelt");
assert.equal(ueberStand(voll + UEBER.heiss + 1).heiss, false);
assert.equal(ueberZuenden(voll + UEBER.heiss + UEBER.laden - 1), false, "lädt erst neu");
assert.equal(ueberZuenden(voll + UEBER.heiss + UEBER.laden), true);
const { TOENE } = await import("../js/ton.js");
const waffen = Array.from({ length: 11 }, (_, i) => JSON.stringify(TOENE["waffe" + (i + 2)]));
assert.equal(new Set(waffen).size, 11, "jede Waffe ihr eigener Ton");
console.log("ok");
