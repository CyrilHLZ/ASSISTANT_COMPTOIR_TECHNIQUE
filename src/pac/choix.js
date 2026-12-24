// Assistant « Quelle PAC pour ce client ? »
// Quelques questions de comptoir → type de PAC conseillé, alternatives, points de vigilance,
// puis la fiche du catalogue à ouvrir avec les réponses reprises (liste de matériel).
// Pas de dépendance au moteur : testé par tools/test-pac.mjs, qui vérifie aussi que la puissance
// repère reste celle de la fiche catalogue « PAC air/eau » et que les réponses reprises y sont valides.
import { FGAS_PAC_AIR_EAU } from '../regles/fgas.js';

/** Chauffage par un réseau d'eau (radiateurs, plancher, ou réseau à créer) */
const hydro = a => !['clim', 'ecs'].includes(a.besoin) && a.emet !== 'aucun';
/** Chauffage ou clim par l'air (pas de réseau d'eau) */
const parAir = a => a.besoin === 'clim' || (a.besoin !== 'ecs' && a.emet === 'aucun');
const cetSeul = a => a.besoin === 'ecs' || (a.besoin === 'chaufecs' && a.emet === 'aucun');

/* Questions : opts [valeur, libellé] ou num (champ numérique) ; show(a) = visible selon les réponses complètes */
export const QUESTIONS = [
  { id: 'besoin', q: 'Que veut le client ?', defaut: 'chauf', opts: [['chauf', 'Se chauffer'], ['chaufecs', 'Se chauffer + eau chaude'], ['chaufclim', 'Se chauffer + rafraîchir l\'été'], ['clim', 'Surtout rafraîchir (clim)'], ['ecs', 'Seulement l\'eau chaude']] },
  { id: 'emet', q: 'Comment la chaleur est-elle distribuée aujourd\'hui ?', defaut: 'ht', show: a => !['clim', 'ecs'].includes(a.besoin),
    opts: [['ht', 'Radiateurs fonte ou acier (chaudière ancienne)'], ['bt', 'Radiateurs basse température'], ['plancher', 'Plancher chauffant eau'], ['aucun', 'Pas de réseau d\'eau (convecteurs, poêle…)'], ['neuf', 'Rien à garder : construction neuve ou extension']] },
  { id: 'energie', q: 'Avec quelle chaudière ?', defaut: 'fioul', show: a => hydro(a) && a.emet !== 'neuf',
    opts: [['fioul', 'Fioul'], ['gaz', 'Gaz'], ['elec', 'Électrique'], ['bois', 'Bois ou granulés']] },
  { id: 'chaudiere', q: 'Que devient la chaudière ?', hint: 'Une chaudière récente peut rester en appoint : la PAC chauffe tant qu\'elle est rentable.', defaut: 'changer',
    show: a => hydro(a) && a.emet !== 'neuf' && ['gaz', 'fioul'].includes(a.energie), opts: [['changer', 'On la remplace'], ['garder', 'Récente : on la garde en appoint']] },
  { id: 'surf', q: 'Surface à chauffer (ou à rafraîchir) ?', num: 'm²', defaut: 100, show: a => a.besoin !== 'ecs' },
  { id: 'iso', q: 'Isolation du logement ?', defaut: 'moyenne', show: a => a.besoin !== 'ecs', opts: [['bonne', 'Bonne (récent, rénové)'], ['moyenne', 'Moyenne'], ['faible', 'Faible (ancien, peu isolé)']] },
  { id: 'ext', q: 'Unité extérieure possible ?', defaut: 'ok', opts: [['ok', 'Oui, sans contrainte'], ['mitoyen', 'Oui, mais près des voisins (bruit)'], ['non', 'Non (pas de place, copropriété, façade protégée)']] },
  { id: 'terrain', q: 'Terrain pour des capteurs enterrés ?', hint: 'Géothermie : capteurs horizontaux sur environ 1,5 à 2 fois la surface chauffée, ou sondes verticales par forage.', defaut: 'non', show: hydro,
    opts: [['non', 'Non, ou petit terrain'], ['oui', 'Oui, grand terrain dégagé'], ['forage', 'Forage envisageable (budget plus élevé)']] },
  { id: 'dist', q: 'Distance entre l\'unité extérieure et le local technique ?', defaut: 'court', show: a => hydro(a) && a.ext !== 'non', opts: [['court', '10 m ou moins'], ['long', 'Plus de 10 m']] },
  { id: 'pieces', q: 'Combien de pièces à équiper ?', hint: 'Une unité intérieure par pièce fermée ; un séjour ouvert sur la cuisine compte pour une pièce.', defaut: '3', show: parAir,
    opts: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5 et plus']] },
  { id: 'combles', q: 'Combles accessibles au-dessus des pièces ?', defaut: 'non', show: a => parAir(a) && a.ext !== 'non', opts: [['non', 'Non'], ['oui', 'Oui (gainable possible)']] },
  { id: 'local', q: 'Local pour un chauffe-eau thermodynamique ?', defaut: 'grand', show: cetSeul,
    opts: [['grand', 'Local non chauffé de 20 m³ et plus'], ['petit', 'Petit local (gaines vers l\'extérieur)'], ['aucun', 'Pas de local adapté']] },
  { id: 'hiver', q: 'Hiver sur place ?', defaut: 'doux', show: a => a.besoin !== 'ecs', opts: [['doux', 'Doux à moyen'], ['froid', 'Rigoureux (gel durable, neige)']] },
  { id: 'compteur', q: 'Compteur électrique ?', defaut: 'mono', opts: [['mono', 'Monophasé'], ['tri', 'Triphasé'], ['nsp', 'Ne sait pas']] }
];

export const DEFAUTS = Object.fromEntries(QUESTIONS.map(q => [q.id, q.defaut]));
/** Réponses saisies + valeurs par défaut */
export const completer = rep => ({ ...DEFAUTS, ...rep });
/** Questions à poser pour ces réponses */
export const visibles = rep => { const a = completer(rep); return QUESTIONS.filter(q => !q.show || q.show(a)); };

/* Puissance repère : mêmes coefficients et arrondis que la fiche catalogue « PAC air/eau » (CATS.pac) */
const W_M2 = { bonne: 50, moyenne: 70, faible: 100 };
const arrondi = (n, pas) => Math.round(n / pas) * pas;
export function puissance(surf, iso) {
  const c = W_M2[iso] || 70;
  return { c, kw: surf * c / 1000, lo: Math.max(3, arrondi(surf * 0.95 * c / 1000, 0.5)), hi: arrondi(surf * c / 1000 * 1.05, 0.5) };
}
const fr = n => String(Math.round(n * 10) / 10).replace('.', ',');

/** Fiches Fonctionnement citées : [id, libellé] */
const F = {
  pacae: ['pacae', 'PAC air/eau'], hybride: ['pachybride', 'PAC hybride'], geo: ['pacgeo', 'PAC géothermique'], cop: ['cop', 'COP et SCOP'],
  fluide: ['fluide', 'Fluides frigorigènes'], plancher: ['plancher', 'Plancher chauffant'], gainable: ['pacgainable', 'PAC air/air gainable'],
  multi: ['multisplit', 'Mono-split et multi-split'], clim: ['clim', 'Climatisation réversible'], cet: ['cet', 'Chauffe-eau thermodynamique'], cetsplit: ['cetsplit', 'Chauffe-eau thermodynamique split']
};

/**
 * Conseil pour ces réponses :
 * { titre, pourquoi, kv: [[clé, valeur]], alertes, notes, alternatives: [[titre, raison]], fonc: [[id, libellé]],
 *   fiche: { cat, reponses } ou null (pas de liste de matériel dans le catalogue) }
 * Dans fiche.reponses, « surf_n » est une valeur exacte : la page la convertit en tranche avec le moteur.
 */
export function choisirPac(rep) {
  const a = completer(rep);
  const surf = +a.surf > 0 ? +a.surf : DEFAUTS.surf;
  const P = puissance(surf, a.iso), froid = a.hiver === 'froid';
  const notes = [], alertes = [], alternatives = [], fonc = [], kv = [];
  const res = (titre, pourquoi, fiche) => ({ titre, pourquoi, kv, alertes, notes, alternatives, fonc, fiche });
  const electricite = () => {
    if (P.kw > 12 && a.compteur !== 'tri') alertes.push('Puissance élevée : en monophasé, vérifier l\'intensité maximale dans la notice ; le triphasé est souvent préférable au-delà de 12 à 14 kW.');
    if (a.compteur === 'nsp') notes.push('Faire vérifier le compteur (mono ou tri) et l\'abonnement en kVA avant de chiffrer.');
  };
  const voisins = () => { if (a.ext === 'mitoyen') notes.push('Près des voisins : modèle à faible niveau sonore (comparer les dB(A) des fiches techniques), plots anti-vibratiles, ne pas souffler vers le voisin.'); };
  const cet = () => {
    if (a.local === 'grand') return ['Chauffe-eau thermodynamique sur air ambiant', 'Le ballon prend la chaleur de l\'air d\'un local non chauffé d\'au moins 20 m³ (garage, cellier, buanderie).', F.cet];
    if (a.local === 'petit') return ['Chauffe-eau thermodynamique gainé (air extérieur)', 'Petit local : deux gaines vont chercher l\'air dehors et le rejettent, le ballon reste à l\'intérieur.', F.cet];
    if (a.ext !== 'non') return ['Chauffe-eau thermodynamique split', 'Pas de local adapté : une petite unité extérieure chauffe le ballon, qui se pose où l\'on veut dans la maison.', F.cetsplit];
    return ['Chauffe-eau électrique (résistance stéatite)', 'Ni local adapté ni unité extérieure possible : pas de thermodynamique ; un chauffe-eau électrique à résistance stéatite reste la solution simple.', null];
  };

  /* 1. Eau chaude seulement */
  if (a.besoin === 'ecs') {
    const [titre, pourquoi, f] = cet();
    if (f) fonc.push(f);
    kv.push(['Local', { grand: '≥ 20 m³ non chauffé', petit: 'Petit local, gaines', aucun: 'Aucun' }[a.local]]);
    if (f) notes.push('Le chauffe-eau thermodynamique consomme environ 2 à 3 fois moins qu\'un chauffe-eau électrique classique.');
    electricite();
    return res(titre, pourquoi, { cat: 'ecs', reponses: { role: 'princ', type: f ? 'thermo' : 'elec', local: a.local } });
  }

  const n = +a.pieces || 1, gainable = a.combles === 'oui' && n >= 3 && a.ext !== 'non';
  const parPiece = `${n === 5 ? '5 et plus' : n} unité${n > 1 ? 's' : ''} intérieure${n > 1 ? 's' : ''}`, uneGainable = '1 unité gainable + bouches dans chaque pièce';
  const unites = gainable ? uneGainable : parPiece;

  /* 2. Surtout rafraîchir */
  if (a.besoin === 'clim') {
    const gainClim = a.combles === 'oui' && n >= 4; // fiche Climatisation : gainable pour toute la maison avec combles
    const clim = { projet: 'premier', pieces: n === 1 ? 'p1' : n <= 3 ? 'p3' : 'maison', usage: 'froid', ext: a.ext === 'non' ? 'non' : a.combles === 'oui' ? 'combles' : 'oui' };
    if (a.ext === 'non') {
      alertes.push('Sans unité extérieure : moins performant et plus bruyant qu\'un split, deux traversées de mur à prévoir ; à réserver à une pièce.');
      kv.push(['Unités', '1 appareil par pièce']);
      return res('Climatiseur monobloc sans unité extérieure', 'Pas d\'unité extérieure possible : l\'appareil se pose contre un mur extérieur et rejette la chaleur par deux traversées.', { cat: 'clim', reponses: clim });
    }
    fonc.push(gainClim ? F.gainable : F.multi, F.clim);
    kv.push(['Unités', gainClim ? uneGainable : parPiece]);
    notes.push('Un modèle réversible chauffe aussi en mi-saison, avec un bien meilleur rendement qu\'un radiateur électrique.');
    voisins();
    electricite();
    return res(gainClim ? 'Climatisation gainable (réseau de gaines dans les combles)' : n === 1 ? 'Climatisation réversible mono-split' : 'Climatisation réversible multi-split',
      gainClim ? 'Combles accessibles et toute la maison : une seule unité cachée, l\'air arrive par des bouches discrètes.' : n === 1 ? 'Une pièce : une unité intérieure reliée à son unité extérieure.' : 'Plusieurs pièces : une unité extérieure alimente une unité intérieure par pièce.',
      { cat: 'clim', reponses: clim });
  }

  /* 3. Se chauffer sans réseau d'eau */
  if (a.emet === 'aucun') {
    if (a.besoin === 'chaufecs') { const [t, p, f] = cet(); notes.push(`La PAC air/air ne produit pas d'eau chaude : ${t.toLowerCase()} à part. ${p}`); if (f) fonc.push(f); }
    if (a.ext === 'non') {
      alertes.push('Une PAC a besoin d\'une unité extérieure (ou de capteurs enterrés et d\'un réseau d\'eau).');
      alternatives.push(['Climatiseur monobloc sans unité extérieure', 'Pour une seule pièce, en appoint ; moins performant qu\'un split']);
      return res('Radiateurs électriques performants (inertie, pilotés)', 'Pas d\'unité extérieure possible ni de réseau d\'eau : des radiateurs à inertie pilotés (fil pilote ou connectés) restent la solution réaliste.', { cat: 'chauffage', reponses: {} });
    }
    fonc.push(gainable ? F.gainable : F.multi, F.cop);
    kv.push(['Puissance repère', `${fr(P.lo)} à ${fr(P.hi)} kW`], ['Unités', unites]);
    alternatives.push(['PAC air/eau', 'Seulement en créant un réseau d\'eau (plancher chauffant ou radiateurs basse température) : gros travaux']);
    if (n >= 5 && !gainable) alertes.push('5 pièces et plus : une seule unité extérieure ne suffit souvent plus ; deux multi-splits, ou un gainable si les combles le permettent.');
    if (froid) notes.push('Hiver rigoureux : choisir un modèle qui garde sa puissance par grand froid (puissance donnée à -7 °C ou moins) ; garder un appoint électrique dans la salle de bain.');
    notes.push(`Rafraîchit aussi l'été${a.besoin === 'chaufclim' ? ', comme demandé' : ''} : c'est une climatisation réversible.`);
    voisins();
    electricite();
    return res(gainable ? 'PAC air/air gainable' : n === 1 ? 'PAC air/air mono-split' : 'PAC air/air multi-split',
      'Pas de réseau d\'eau : la PAC air/air chauffe directement l\'air des pièces, sans travaux de plomberie' + (gainable ? ' ; dans les combles, une unité gainable dessert toutes les pièces par des bouches.' : '.'),
      { cat: 'pacaa', reponses: { usage: 'princ', pieces: String(n), surf_n: surf, iso: a.iso, pose: gainable ? 'combles' : 'mural', existant: 'conv', ...(a.compteur !== 'nsp' ? { compteur: a.compteur } : {}) } });
  }

  /* 4. Réseau d'eau : radiateurs, plancher, ou neuf */
  const neuf = a.emet === 'neuf', emet = neuf ? 'plancher' : a.emet;
  const releve = !neuf && ['gaz', 'fioul'].includes(a.energie) && a.chaudiere === 'garder';
  const geo = a.terrain !== 'non';
  const temp = { plancher: '30–35 °C', bt: '≈ 45 °C', ht: '65–70 °C' }[emet];
  const pac = { besoin: a.besoin, emet, surf_n: surf, iso: a.iso, energie: neuf ? 'neuf' : a.energie, compteur: a.compteur, ext: a.ext, dist: a.dist === 'long' ? 'd20' : 'd10', hiver: a.hiver };
  kv.push(['Puissance repère', `${fr(P.lo)} à ${fr(P.hi)} kW`], ['Température d\'eau', temp]);
  let titre, pourquoi, fiche = { cat: 'pac', reponses: pac };

  if (a.ext === 'non' && geo) {
    titre = 'PAC géothermique';
    pourquoi = 'Pas d\'unité extérieure possible, mais du terrain : la géothermie puise la chaleur du sol, sans rien en façade, avec un rendement stable toute l\'année.';
    fonc.push(F.geo);
    notes.push('Capteurs horizontaux sur environ 1,5 à 2 fois la surface chauffée, ou sondes verticales posées par un foreur qualifié (forage déclaré).');
    fiche = null;
  } else if (a.ext === 'non') {
    titre = 'PAC air/eau installée à l\'intérieur (gaines d\'air vers l\'extérieur)';
    pourquoi = 'Pas d\'unité extérieure possible : certains modèles se posent à l\'intérieur et prennent l\'air dehors par deux gaines.';
    alertes.push('À valider avec l\'installateur : place, bruit dans la maison et traversées de mur. Sinon, garder la chaudière.');
    fonc.push(F.pacae);
  } else if (releve) {
    titre = `PAC air/eau en relève de la chaudière ${a.energie}`;
    pourquoi = 'La chaudière récente reste en place : la PAC chauffe tant qu\'elle est rentable et la chaudière prend le relais par grand froid (fonctionnement hybride).';
    notes.push('Une régulation commune pilote les deux appareils : bascule selon la température extérieure ou le coût de chaque énergie.');
    alternatives.push(['PAC seule à la place de la chaudière', 'Plus d\'économies à terme, mais investissement plus élevé ; à prévoir quand la chaudière sera en fin de vie']);
    fonc.push(F.hybride, F.pacae);
  } else if (emet === 'ht' && a.energie === 'gaz') {
    titre = 'PAC hybride (PAC + chaudière gaz à condensation)';
    pourquoi = 'Les radiateurs anciens demandent une eau très chaude par grand froid : la chaudière prend le relais quand la PAC n\'est plus rentable.';
    alternatives.push(['PAC air/eau haute température', 'Sans gaz, mais consommation plus élevée par grand froid']);
    fonc.push(F.hybride, F.pacae);
  } else if (emet === 'ht') {
    titre = 'PAC air/eau haute température';
    pourquoi = 'Départ d\'eau à 65–70 °C pour garder les radiateurs existants sans les changer.';
    alternatives.push(['PAC air/eau basse température', 'Possible si les radiateurs chauffent assez la maison avec une eau à 50–55 °C par temps froid : meilleur rendement']);
    fonc.push(F.pacae);
  } else {
    titre = 'PAC air/eau basse température';
    pourquoi = neuf ? 'Construction neuve : plancher chauffant eau et PAC basse température, le meilleur rendement.'
      : emet === 'plancher' ? 'Le plancher chauffant est l\'émetteur idéal : eau à 30–35 °C, meilleur rendement (COP).' : 'Radiateurs basse température : eau à 45 °C environ, bon rendement.';
    fonc.push(F.pacae);
    if (emet === 'plancher') fonc.push(F.plancher);
  }
  if (emet === 'ht' && !releve && a.ext !== 'non') notes.push('Test simple cet hiver : régler la chaudière à 50–55 °C ; si la maison reste chaude par temps froid, une PAC moyenne ou basse température suffit.');

  // Monobloc ou bi-bloc (PAC air/eau avec unité extérieure)
  if (fiche && a.ext !== 'non') {
    const bi = a.dist === 'long' || froid;
    pac.format = bi ? 'bi' : 'mono';
    kv.push(['Type conseillé', bi ? 'Bi-bloc' : 'Monobloc']);
    if (bi && a.dist === 'long') notes.push('Bi-bloc : l\'unité extérieure est loin ; des liaisons frigorifiques (pas d\'eau dehors) relient les deux unités. Raccordement et mise en service par une entreprise titulaire de l\'attestation de capacité.');
    else if (bi) notes.push('Bi-bloc conseillé par hiver rigoureux : pas d\'eau dans les tuyaux extérieurs, donc pas de risque de gel. Un monobloc reste possible avec une protection antigel.');
    else notes.push('Monobloc : le fluide frigorigène ne sort pas de l\'unité extérieure, rien à manipuler sur le chantier ; les tuyaux d\'eau dehors sont protégés du gel (vannes antigel ou eau glycolée).');
  }
  if (geo && a.ext !== 'non') alternatives.push(['PAC géothermique', `Rendement stable toute l'année (COP 4 à 5), rien en façade ; mais capteurs coûteux (terrain d'environ 1,5 à 2 fois la surface chauffée, ou forage)${emet === 'ht' ? ' ; idéale avec plancher ou radiateurs basse température' : ''}`]);
  if (a.besoin === 'chaufecs') notes.push('Eau chaude : version « duo » avec ballon intégré (180–230 L) ou ballon séparé.');
  if (a.besoin === 'chaufclim') notes.push(emet === 'plancher' ? 'Rafraîchir : modèle réversible, rafraîchissement doux par le plancher (pas une vraie clim).' : 'Rafraîchir : impossible par des radiateurs ; ajouter un split air/air dans les pièces de vie.');
  if (froid) notes.push('Hiver rigoureux : vérifier la puissance restituée à la température de base de la commune (pas à +7 °C) ; unité surélevée au-dessus de la neige.');
  if (!neuf && a.energie === 'fioul' && !releve) notes.push('Remplacement d\'une chaudière fioul : des aides existent souvent (conditions à vérifier), uniquement avec un installateur RGE QualiPAC.');
  if (neuf) alertes.push('RE2020 : la puissance et le type de PAC sont fixés par l\'étude thermique du constructeur ; la puissance repère n\'est qu\'un ordre de grandeur.');
  if (titre !== 'PAC géothermique') { notes.push(FGAS_PAC_AIR_EAU); fonc.push(F.fluide); }
  fonc.push(F.cop);
  voisins();
  electricite();
  notes.push('La puissance exacte se fixe avec une étude thermique de l\'installateur.');
  return res(titre, pourquoi, fiche);
}

/** Texte à copier (récap pour le client ou un collègue) */
export function texteConseil(r) {
  return [r.titre, r.pourquoi, ...r.kv.map(([k, v]) => `${k} : ${v}`),
    ...(r.alertes.length ? ['', 'Attention :', ...r.alertes.map(x => '- ' + x)] : []),
    ...(r.alternatives.length ? ['', 'Autres solutions :', ...r.alternatives.map(([t, p]) => `- ${t} : ${p}`)] : []),
    ...(r.notes.length ? ['', 'À dire au client :', ...r.notes.map(x => '- ' + x)] : [])].join('\n');
}
