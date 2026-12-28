/* Se connecter avec l'identifiant et le mot de passe d'École Directe, une seule fois (serveur/connexion.mjs). Cet écran n'existe que si le site a été
   construit avec CONNEXION=oui (README, « La connexion à École Directe ») ; dans l'aperçu, c'est un exemple aux cases bloquées. Le mot de passe n'est rangé
   nulle part : il est dans sa case, puis en mémoire le temps de répondre à une question d'École Directe, trois minutes au plus. */
{
const { $, H, ic, va, PLUS } = APP, fA = $('fArrivee'), dA = $('dArrivee');
const ouvert = !!document.querySelector('meta[name=connexion][content=oui]'), exemple = !ouvert && APP.maquette, bloque = exemple ? ' disabled' : '';
let seul = false /* il copie le lien lui-même */, su = null, question = null, fin; const oublie = () => { su = question = null; clearTimeout(fin); if ($('kMdp')) $('kMdp').value = '' };
const POURQUOI = { identifiants: 'École Directe ne reconnaît pas cet identifiant ou ce mot de passe.', reponse: 'Ce n’est pas la réponse qu’elle attendait. Recommence.', parent: 'C’est un compte de parent. Il faut le tien, celui de l’élève.', premiere: 'Ouvre d’abord École Directe une fois : elle te demande de choisir ton mot de passe.', charte: 'Ouvre d’abord École Directe une fois : elle te demande d’accepter la charte de ton établissement.',
  etablissement: 'École Directe est fermée pour ton établissement en ce moment. Réessaie plus tard.', vide: 'Je suis bien entré, mais il n’y a aucun cours dans les quatre semaines qui viennent.', injoignable: 'École Directe ne répond pas. Réessaie plus tard.', trop: 'Trop d’essais d’un coup. Attends trois minutes.', reseau: 'Pas de réponse. Tu as du réseau ?', attente: 'Ça a pris trop de temps. Recommence.' }, AUTREMENT = 'École Directe ne me laisse pas entrer. Copie le lien toi-même, comme ça :';

PLUS.compte = (guide, haut, puces, er) => { if (!ouvert && !exemple || guide !== 'École Directe') return {};
  if (question) return { page: haut('École Directe te pose une question', 'source') + `<p class="ques" id="kQ" tabindex="-1">${H(question.question)}</p><div class="puces rep" role="group" aria-labelledby="kQ">${question.choix.map((c, i) => `<button type="button" data-kc="${i}">${H(c.t)}</button>`).join('')}</div><p class="aide">Elle vérifie que c’est bien toi. Prends ton temps, et réponds juste.</p>` };
  if (seul) return { lien: '<button type="button" class="lien" data-kseul="">Me connecter avec mon identifiant</button>' };
  return { page: haut('Connecte-le', 'source') + `${puces}${exemple ? '<p class="erreur calme">Exemple : ici, les cases sont bloquées. N’écris jamais ton vrai mot de passe dans un aperçu.</p>' : ''}<label for="kQui">Ton identifiant</label><input type="text" id="kQui" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120"${bloque}>
    <label for="kMdp">Ton mot de passe</label><div class="mdp"><input type="password" id="kMdp" autocomplete="current-password" maxlength="300" aria-describedby="kSur"${bloque}><button type="button" class="rond" data-kvoir aria-pressed="false" aria-label="Montrer le mot de passe"${bloque}>${ic('oeil')}</button></div>${er}<button class="btn large" id="kVa"${bloque}>Me connecter</button>
    <p class="aide" id="kSur">Ton mot de passe sert une seule fois, à prendre le lien de ton emploi du temps. Il passe par le serveur de Pandodo, qui ne le garde pas. Pandodo n’est pas fait par École Directe.</p><div class="fin"><button type="button" class="lien" data-kseul="oui">Sans mot de passe : copier le lien moi-même</button><button type="button" class="lien" id="cPhoto">Prendre une photo à la place</button></div>` } };

/* la connexion n'a pas marché : on le dit au même endroit, l'identifiant reste, le mot de passe est à retaper */
function rate(k, i) { if (!POURQUOI[k]) seul = true; va('lien', POURQUOI[k] || AUTREMENT); if ($('kQui')) { $('kQui').value = i; (k === 'identifiants' && i ? $('kMdp') : $('kVa')).focus() } }
async function envoie(v) {
  const { i, m } = su || { i: $('kQui').value.trim(), m: $('kMdp').value }; if (!i) return $('kQui').focus(); if (!m) return $('kMdp').focus();
  const c = v ? { i, m, r: { ...question.suite, v } } : { i, m }, b = $('kVa'); oublie(); if (b) { $('kMdp').type = 'password'; b.textContent = 'Je me connecte…' } fA.querySelectorAll('input,button').forEach(x => { x.disabled = true }); let x;
  try { const r = await APP.demande('api/connexion', { method: 'POST', body: JSON.stringify(c) }); x = r.status === 429 ? { erreur: 'trop' } : await r.json() } catch (e) { x = { erreur: 'reseau' } }
  if (!dA.open || fA.dataset.q !== 'lien') return; // il est parti ailleurs
  if (x.question && x.choix && x.choix.length) { su = { i, m }; question = x; fin = setTimeout(() => { oublie(); if (dA.open && $('kQ')) rate('attente', i) }, 18e4); va('lien'); return $('kQ').focus() }
  if (x.lien) { const e = await APP.branche(x.lien); if (e) { seul = true; va('lien', e); $('lUrl').value = x.lien; $('lMoi').open = true } return }
  if (x.ics) { const n = APP.prends(x.ics); if (n) return APP.apres('edt', `Connecté : ${n} cours, pour quatre semaines.`); x.erreur = 'vide' }
  rate(x.erreur, i);
}
PLUS.entre = () => { if (ouvert) envoie() };
fA.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.va) return oublie();
  if ('kvoir' in b.dataset) { const m = $('kMdp'), v = m.type === 'password'; m.type = v ? 'text' : 'password'; b.setAttribute('aria-pressed', v); return m.focus() }
  if ('kseul' in b.dataset) { seul = !!b.dataset.kseul; va('lien'); return fA.querySelector('[data-guide][aria-pressed=true]').focus() }
  if (b.dataset.kc && question) envoie(question.choix[+b.dataset.kc].v) });
dA.addEventListener('close', oublie);
}
