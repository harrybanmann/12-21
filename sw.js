// Ohne Netz weiterspielen. Mit Netz ändert sich nichts: Es zählt immer das Netz, der Speicher springt nur ein, wenn es fehlt.
// Je Version ein eigenes Fach. Das alte wird erst gelöscht, wenn das neue gefüllt ist.
const ANFANG = "12-21-v", FACH = ANFANG + new URL(self.location).searchParams.get("v"), GRENZE = 150e6, EGAL = { ignoreVary: true };
const seite = self.registration.scope; // Startadresse der installierten App
let voll = false;

const passt = (u) => u.startsWith(seite) && !/\.mp4(\?|$)/.test(u);
const altesWeg = async () => {
  for (const n of await caches.keys()) if (n.startsWith(ANFANG) && n !== FACH) await caches.delete(n);
};
// Höchstens 150 MB, und das Handy behält selbst mindestens so viel frei
async function platzDa() {
  const { usage = 0, quota = Infinity } = (await self.navigator.storage?.estimate?.()) || {};
  return usage < GRENZE && quota - usage > GRENZE;
}
async function merken(adresse, antwort) {
  if (voll || antwort.status !== 200 || !(await platzDa())) return;
  try {
    await (await caches.open(FACH)).put(adresse, antwort);
  } catch (f) {
    if (f.name !== "QuotaExceededError") return; // nur abgebrochen: beim nächsten Mal
    voll = true; // Handy voll: alles freigeben, der Spielstand braucht den Platz dringender
    await caches.delete(FACH);
  }
}
// Die Seite nennt nach dem Start alles, was sie geladen hat. Der Browser hat es noch, es kommt also nicht zweimal übers Netz.
async function fuellen(dateien) {
  if (!(await platzDa())) await altesWeg();
  const c = await caches.open(FACH);
  for (const u of dateien) if (passt(u) && u !== seite && !(await c.match(u, EGAL))) await fetch(u).then((a) => merken(u, a)).catch(() => {});
  await merken(seite, await fetch(seite)); // zuletzt und immer neu; fehlt inzwischen das Netz, bleibt das alte Fach stehen
  if (voll || (await c.match(seite, EGAL))) await altesWeg();
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("message", (e) => e.waitUntil(fuellen(e.data).catch(() => {})));
self.addEventListener("fetch", (e) => {
  const r = e.request, start = r.url.split("?")[0].replace(/index\.html$/, "") === seite;
  if (r.method !== "GET" || !passt(r.url) || r.headers.has("range")) return;
  const netz = fetch(r);
  e.respondWith(netz.catch(async (fehler) => (await caches.match(start ? seite : r, EGAL)) || Promise.reject(fehler)));
  // Die Startseite kommt nur beim Füllen ins Fach, sonst passt sie nach einem Update nicht zum Rest
  if (!start) e.waitUntil(netz.then(async (a) => {
    const kopie = a.clone();
    if (await (await caches.open(FACH)).match(r, EGAL)) await kopie.body?.cancel();
    else await merken(r, kopie);
  }).catch(() => {}));
});
