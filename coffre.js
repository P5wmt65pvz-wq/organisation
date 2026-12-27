/* Le coffre : les fichiers trop gros pour l'état (photo de fond, photos du matin, menu de la cantine). Tout reste dans ce navigateur. */
const COFFRE = (() => {
  let base; const mem = new Map(); // sans IndexedDB (navigation privée), on garde en mémoire le temps de la visite
  const ouvre = () => base = base || new Promise((oui, non) => { const r = indexedDB.open('pandodo', 1); r.onupgradeneeded = () => r.result.createObjectStore('fichiers'); r.onsuccess = () => oui(r.result); r.onerror = () => non(r.error); r.onblocked = () => non(new Error('bloqué')) });
  const fais = async (mode, f) => { const b = await ouvre(); return new Promise((oui, non) => { const t = b.transaction('fichiers', mode), q = f(t.objectStore('fichiers')); t.oncomplete = () => oui(q && q.result); t.onerror = t.onabort = () => non(t.error) }) };
  const sur = async (f, repli) => { try { return await f() } catch (e) { base = null; return repli() } };
  return {
    lis: k => sur(() => fais('readonly', s => s.get(k)), () => mem.get(k)), mets: (k, v) => { mem.set(k, v); return sur(() => fais('readwrite', s => s.put(v, k)), () => { }) },
    ote: k => { mem.delete(k); return sur(() => fais('readwrite', s => s.delete(k)), () => { }) }, cles: () => sur(() => fais('readonly', s => s.getAllKeys()), () => [...mem.keys()]), vide: () => { mem.clear(); return sur(() => fais('readwrite', s => s.clear()), () => { }) },
  };
})();
