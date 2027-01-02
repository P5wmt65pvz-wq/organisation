/* Plusieurs personnes sur le même appareil : chacune a son état (pandodo.etat, pandodo.etat.<étiquette>) et ses fichiers.
   Le premier profil n'a pas d'étiquette : pour qui est seul, rien ne change. L'étiquette est tirée au hasard, le prénom ne sort pas d'ici. */
const PROFILS = (() => {
  const CLE = 'pandodo.profils', bon = p => p && typeof p.id === 'string' && /^[a-z0-9]{0,8}$/.test(p.id) && typeof p.nom === 'string'; let v = { a: '', l: [{ id: '', nom: '' }] };
  try { const x = JSON.parse(localStorage.getItem(CLE)), l = x.l.filter(bon).slice(0, 6).map(p => ({ id: p.id, nom: p.nom.slice(0, 20) })); if (l.length) v = { a: l.some(p => p.id === x.a) ? x.a : l[0].id, l } } catch (e) { }
  const cle = id => 'pandodo.etat' + (id ? '.' + id : ''), range = () => localStorage.setItem(CLE, JSON.stringify(v));
  return {
    CLE, MAX: 6, cle, ici: v.a, tous: () => v.l, moi: () => v.l.find(p => p.id === v.a), autres: () => v.l.filter(p => p.id !== v.a), etat: id => { try { return JSON.parse(localStorage.getItem(cle(id))) } catch (e) { return null } },
    nomme(id, nom) { const p = v.l.find(p => p.id === id); if (p) { p.nom = nom; range() } }, choisis(id) { if (v.l.some(p => p.id === id)) { v.a = id; range() } },
    ajoute(nom) { let id; do id = [...crypto.getRandomValues(new Uint8Array(6))].map(x => (x % 36).toString(36)).join(''); while (v.l.some(p => p.id === id)); v.l.push({ id, nom }); range(); return id },
    /* en enlever un : son état part avec ; on revient sur le premier qui reste */
    enleve(id) { v.l = v.l.filter(p => p.id !== id); if (!v.l.length) v.l = [{ id: '', nom: '' }]; localStorage.removeItem(cle(id)); if (v.a === id) v.a = v.l[0].id; range(); return v.a },
  };
})();

/* Le coffre : les fichiers trop gros pour l'état (photo de fond, menu de la cantine, objet du réveil). Tout reste dans ce navigateur.
   Une clé qui commence par « * » est commune à tout l'appareil ; les autres appartiennent au profil ouvert. */
const COFFRE = (() => {
  let base; const mem = new Map(); // sans IndexedDB (navigation privée), on garde en mémoire le temps de la visite
  const ouvre = () => base = base || new Promise((oui, non) => { const r = indexedDB.open('pandodo', 1); r.onupgradeneeded = () => r.result.createObjectStore('fichiers'); r.onsuccess = () => oui(r.result); r.onerror = () => non(r.error); r.onblocked = () => non(new Error('bloqué')) });
  const fais = async (mode, f) => { const b = await ouvre(); return new Promise((oui, non) => { const t = b.transaction('fichiers', mode), q = f(t.objectStore('fichiers')); t.oncomplete = () => oui(q && q.result); t.onerror = t.onabort = () => non(t.error) }) };
  const sur = async (f, repli) => { try { return await f() } catch (e) { base = null; return repli() } }, K = (k, id = PROFILS.ici) => k[0] === '*' || !id ? k : id + '/' + k;
  const toutes = () => sur(() => fais('readonly', s => s.getAllKeys()), () => [...mem.keys()]), oteC = k => { mem.delete(k); return sur(() => fais('readwrite', s => s.delete(k)), () => { }) };
  return {
    lis: k => sur(() => fais('readonly', s => s.get(K(k))), () => mem.get(K(k))), mets: (k, v) => { mem.set(K(k), v); return sur(() => fais('readwrite', s => s.put(v, K(k))), () => { }) }, ote: k => oteC(K(k)),
    /* les fichiers d'un seul profil, ou tout le coffre */
    async vide(id = PROFILS.ici) { for (const k of await toutes()) if (id ? k.startsWith(id + '/') : k[0] !== '*' && !k.includes('/')) await oteC(k) }, videTout: () => { mem.clear(); return sur(() => fais('readwrite', s => s.clear()), () => { }) },
  };
})();
