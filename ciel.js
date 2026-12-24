/* La lumière de l'appli suit le vrai soleil : heure, date, latitude de la France. Chargé dans l'en-tête pour éviter un éclair au démarrage.
   Essais : ?heure=21.5  ?jour=04-01  ?lumiere=nuit */
const CIEL = (() => {
  const R = Math.PI / 180, q = new URLSearchParams(location.search), COULEUR = { jour: '#8FD3FF', matin: '#FFD3A1', soir: '#F7A07A', nuit: '#1B2459' };
  function maintenant() {
    const d = typeof maint === 'function' ? maint() : new Date(), j = q.get('jour'), h = q.get('heure');
    if (/^\d\d-\d\d$/.test(j || '')) d.setMonth(+j.slice(0, 2) - 1, +j.slice(3));
    if (h && +h >= 0 && +h < 24) d.setHours(Math.floor(+h), Math.round(+h % 1 * 60));
    return d;
  }
  /* lever et coucher en heures locales (formule classique, à quelques minutes près) */
  function soleil(d = maintenant()) {
    let zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch (e) { }
    const tz = -d.getTimezoneOffset() / 60, lat = 46.6, lon = /Paris|Brussels|Luxembourg|Zurich|Monaco|Madrid/.test(zone) ? 2.4 : tz * 15;
    const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), B = R * 360 / 365 * (n - 81), eq = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const dec = 23.44 * Math.sin(R * 360 / 365 * (n + 284)), c = (Math.sin(-.833 * R) - Math.sin(lat * R) * Math.sin(dec * R)) / (Math.cos(lat * R) * Math.cos(dec * R));
    const H = Math.acos(Math.max(-1, Math.min(1, c))) / R / 15, midi = 12 - lon / 15 - eq / 60 + tz; return { lever: midi - H, coucher: midi + H, midi };
  }
  function moment(d = maintenant()) {
    let choix = q.get('lumiere'); if (!choix) try { choix = localStorage.getItem('pandodo.lumiere') } catch (e) { }
    if (COULEUR[choix]) return choix;
    const h = d.getHours() + d.getMinutes() / 60, s = soleil(d);
    return h < s.lever - .6 || h > s.coucher + .7 ? 'nuit' : h < s.lever + 1 ? 'matin' : h > s.coucher - 1 ? 'soir' : 'jour';
  }
  function saison(d = maintenant()) {
    const m = (d.getMonth() + 1) * 100 + d.getDate();
    return { fete: m >= 1201 || m <= 106, tombe: m >= 1221 || m <= 105 ? 'neige' : m >= 925 && m <= 1130 ? 'feuille' : m >= 325 && m <= 430 ? 'petale' : '', poisson: m === 401 };
  }
  function applique() {
    const d = maintenant(), h = d.getHours() + d.getMinutes() / 60, s = soleil(d), m = moment(d), e = document.documentElement; e.dataset.ciel = m;
    /* les ombres tournent dans la journée : à gauche le matin, à droite le soir */
    e.style.setProperty('--ox', (m === 'nuit' ? 0 : Math.max(-4, Math.min(4, (h - s.midi) / (s.coucher - s.midi) * 4))).toFixed(1) + 'px');
    const t = document.querySelector('meta[name=theme-color]'); if (t) t.content = COULEUR[m]; return m;
  }
  applique(); return { maintenant, soleil, moment, saison, applique };
})();
