/* Les couleurs du panda, gagnées avec les matins à l'heure (« n »). « c » : la couleur donnée au pelage foncé par mascotte/peint.js ; le reste du dessin ne bouge pas. */
const PELAGES = [{ nom: 'Bambou', n: 0 }, { nom: 'Nuit', n: 1, c: [34, 58, 122] }, { nom: 'Framboise', n: 3, c: [150, 34, 78] }, { nom: 'Forêt', n: 7, c: [22, 92, 62] }, { nom: 'Violette', n: 12, c: [96, 48, 146] }, { nom: 'Caramel', n: 20, c: [146, 84, 34] }, { nom: 'Lagon', n: 35, c: [0, 108, 124] }];
const tenue = () => 0, teintDe = (id, t) => [0, 1, 1, (PELAGES[t] || {}).c], persoFiltre = () => '';
/* les images fixes du panda ; quand il est habillé ou d'une autre couleur, garderobe.js en fabrique de nouvelles */
const PORTRAITS = {}, persoImg = (id, h) => PORTRAITS[h || ''] || 'persos/panda' + (h ? '-' + h : '') + '.webp';
