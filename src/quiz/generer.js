import { DOMAINES, PRODUITS } from '../fonctionnement/produits.js';
import { QCM, KITS } from './banque.js';
import { SYMBOLES, SOSIES, SYMBOLE } from './symboles.js';

// Quiz : rassemble les questions écrites à la main (banque.js) et des questions fabriquées
// à partir des fiches Fonctionnement, puis tire une série équilibrée.
//
// Questions fabriquées (toujours 4 réponses, une seule bonne) :
//   - util  : « X : à quoi ça sert ? »       → le résumé de X parmi les résumés de produits du même domaine
//   - ident : « Quel produit correspond… ? » → le nom de X parmi des produits du même domaine
//   - elem  : « X : « Bilame » ? »           → la définition, parmi celles des autres éléments de X (puis du domaine)
//   - panne : « X — symptôme, cause : que faire ? » → la solution, parmi celles d'autres produits du domaine
//   - schema : un symbole de schéma électrique → son nom, et un nom → le bon symbole parmi quatre dessins (symboles.js)
// Les mauvaises réponses trop proches de la bonne (mots en commun, produits « frères ») sont écartées.

export const THEMES = [
  ['fonc', 'Fonctionnement', 'gear'],
  ['util', 'Utilité', 'list'],
  ['choix', 'Choix et repères', 'sliders'],
  ['panne', 'Pannes', 'alert'],
  ['kit', 'Assemblages', 'puzzle'],
  ['schema', 'Schémas et symboles', 'zap']
];
export const NOM_THEME = Object.fromEntries(THEMES.map(([id, nom]) => [id, nom]));
export const DOM = Object.fromEntries(DOMAINES.map(([id, nom, ic, c]) => [id, { id, nom, ic, c }]));
export const FICHE = new Map(PRODUITS.map(p => [p.id, p]));

export const melanger = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sansAccent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cleTexte = s => sansAccent(s).replace(/[^a-z0-9,.]+/g, '');
const VIDES = new Set(('dans le la les des du de un une et ou en au aux sur par pour avec sans pas plus est sont son sa ses qui que quoi ne se ce ces cette tout tous toute '
  + 'trop mal tres bien peu selon entre apres avant sous chez leur leurs vers fait faire elle il ils on nous vous meme aussi comme').split(' '));
/** Garde en mémoire le résultat d'une fonction d'un texte (mots, concepts : appelés très souvent sur les mêmes pièges) */
const memo = f => { const m = new Map(); return s => { let v = m.get(s); if (v === undefined) m.set(s, (v = f(s))); return v; }; };
// Mots significatifs d'un texte, au singulier (« piles » = « pile »)
const motsBruts = (s, min = 4) => new Set(sansAccent(s).split(/[^a-z0-9]+/).filter(m => m.length >= min && !VIDES.has(m)).map(m => (m.length > 4 ? m.replace(/[sx]$/, '') : m)));
const motsMemo = memo(s => motsBruts(s));
export const mots = (s, min = 4) => (min === 4 ? motsMemo(s) : motsBruts(s, min));
const partage = (a, b) => { for (const m of a) if (b.has(m)) return true; return false; };
const communs = (a, b) => { let n = 0; for (const m of a) if (b.has(m)) n++; return n; };
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
const point = s => (/[.!?…»]$/.test(s.trim()) ? s.trim() : s.trim() + '.');

/** Pioche n textes au hasard, tous différents entre eux et de la bonne réponse : d'abord dans prio, puis dans liste.
 *  proche(a, b) : deux pièges trop proches l'un de l'autre ne sortent pas ensemble. La recherche revient en arrière
 *  si un premier choix bloque la suite : s'il existe n pièges compatibles, elle les trouve toujours (null sinon). */
function piocher(liste, n, bonne, prio = [], proche = null) {
  const vus = new Set([cleTexte(bonne)]), cand = [];
  for (const t of [...melanger(prio), ...melanger(liste)]) {
    const k = cleTexte(t);
    if (!vus.has(k)) { vus.add(k); cand.push(t); }
  }
  if (!proche) return cand.length >= n ? cand.slice(0, n) : null;
  const res = [];
  const chercher = i => {
    if (res.length === n) return true;
    for (let j = i; j <= cand.length - (n - res.length); j++) {
      if (res.some(x => proche(x, cand[j]))) continue;
      res.push(cand[j]);
      if (chercher(j + 1)) return true;
      res.pop();
    }
    return false;
  };
  return chercher(0) ? res : null;
}
const qcm = (base, bonne, faux) => {
  if (!faux) return null;
  const o = melanger([bonne, ...faux]);
  return { ...base, t: 'qcm', o, b: o.indexOf(bonne) };
};
// Minuscule en tête, sauf sigle (« PAC », « LED »…)
const minus = s => (/^[A-ZÀ-Ý][a-zà-ÿ]*$/.test(s.split(/[\s,;:.'’]/)[0]) ? s[0].toLowerCase() + s.slice(1) : s);

/* ---------- Concepts : deux solutions qui en partagent un disent souvent la même chose ---------- */
// « Changer la pile » et « Remplacer la batterie », « Resserrer » et « Refaire la connexion »…
// Un piège qui partage un concept avec la bonne réponse, la cause ou le symptôme pourrait être juste : il est écarté.
const CONCEPTS = [
  /serr|connexion|connecteur|\bbornes?\b|cosse|sertis|sertir|sertissage|raccord\b|raccords\b/,
  /un par un|une par une|circuit par circuit|debranch/,
  /isolement/,
  /pince|intensite/,
  /seuil|regl|consigne|molette|courbe|loi d.eau|regul|bascule|programm|horloge/,
  /\btypes?\b|immunite/,
  /section|calibre|diametre|dimension|marge|reserve|plus gros|plus puissant|volume|capacite|bilan|etude|agrandir|augmenter|budget/,
  /etanch|presse.?etoupe|\bjoints?\b|silicone|teflon|filasse/,
  /cartouche/,
  /\bpiles?\b|batterie|accu|recharg|alimentation|aliment|tension|secteur|\ba1\b|\bcables?\b/,
  /align/,
  /qualif|certifi|\brge\b|agree|attestation|\bpro\b|professionnel|frigoriste|installateur|technicien|specialiste|service des eaux/,
  /repeteur|portee|signal|antenne|wi.?fi|relais radio|\bbox\b/,
  /filtr|crepine|tamis|debit/,
  /nettoy|depoussier|\blav|encrass|salissure|\bsales?\b/,
  /enregistr|appair|associer|reinitialis|reconfigur|reprogramm|\bcode\b|mot de passe/,
  /notice|fabricant/,
  /desemb|\bboues?\b|inhibit|magnetite|corrosion|rouille|debit/,
  /\bvase\b|precharge|gonfl/,
  /purg|degaz|\bair dans/,
  /fuite|fuit/,
  /mesur|ohmmetre|multimetre|testeur|\btest/,
  /appoint/,
  /granul/,
  /ramon|conduit|tirage/,
  /\btetes?\b|pointeau|\btiges?\b|debitmetre|robinet/,
  /manchon|troncon|repar/,
  /debouch|degag|bouch|obstru|\bculot|curer/,
  /belier/,
  /flotteur|chasse|clapet|soupape/,
  /caisson|\bbouches?\b/,
  /suivi|passerelle|supervis/,
  /compensateur|neutre|variateur|dimmable/,
  /\bplace|repositionn|deplac|reorient|emplacement|animaux/,
  /tartr|calcaire|adouci/,
  /sensibilit|portee/,
  /switch|\bpoe\b/,
  /givr/,
  /condensat|ecoulement|evacuation|relevage/,
  /resistance/,
  /transfo|tbts/,
  /mise en service/,
  /humid|etanche|sec\b/
];
const concepts = memo(s => { const t = sansAccent(s), r = new Set(); CONCEPTS.forEach((re, i) => { if (re.test(t)) r.add(i); }); return r; });

// Verbes et mots passe-partout : une solution qui n'a rien d'autre (« Nettoyer ou remplacer », « Vérifier la notice »)
// convient à presque toute panne, elle ne sert pas de piège.
const PASSE_PARTOUT = new Set(('remplacer changer nettoyer verifier controler controle regler reglage mesurer tester chercher recherche resserrer serrer '
  + 'refaire ajouter poser adapter adapte adaptee prendre reprendre deplacer repositionner redimensionner augmenter baisser purger detartrer debloquer '
  + 'deboucher appeler contacter installer remettre reparer revoir corriger fixer isoler proteger attendre laisser utiliser choisir mettre prevoir '
  + 'respecter cause toujours jamais souvent neuf neuve correct correctement bonne plus moins forte fort tout nouveau nouvelle modele piece produit '
  + 'appareil installation notice professionnel faire verification couper rien').split(' '));
const objets = s => [...mots(s)].filter(m => !PASSE_PARTOUT.has(m)).length;
const VAGUE = /chercher la cause|faire verifier|appeler un pro|par un pro|notice|un professionnel/;
const piegeValable = r => r.length >= 12 && objets(r) >= 1 && !VAGUE.test(sansAccent(r));

// Pièges écartés question par question, après relecture : défendables pour cette cause précise
export const JAMAIS = {
  'ap:sectionneur:2': /puissance demandee|retirer des appareils|isolement|pince/,
  'ap:transfo:0': /un par un|retirer des appareils|surcharge|attendre/,
  'ap:transfo:1': /repartir/,
  'ap:parafoudre:0': /remplacer apres/,
  'ap:relaisth:0': /relais plus fort|refroidir/,
  'ap:relaisth:2': /refroidir/,
  'ap:prisespec:2': /controleur|isolement/,
  'ap:onduleur:0': /routeur|decaler/,
  'ap:minuterie:0': /mecanisme/,
  'ap:disjoncteur:0': /revoir le calibre/,
  'ap:prise:1': /tout debrancher/,
  'ap:telerupteur:1': /a1-a2/,
  'ap:contacteurp:0': /transformateur/,
  'ap:contacteurp:2': /transformateur|section/,
  'ap:bobine:2': /section|puissance demandee|transformateur/,
  'ap:irve:0': /retirer des appareils/,
  'ap:radiateur:0': /cable|bornes/,
  'ap:radiateur:2': /cable|bornes/,
  'ap:plancher:0': /levier/,
  'ap:chaudbois:2': /rearmer/,
  'ap:pachybride:1': /debloquer ou remplacer/,
  'ap:vanne3v:2': /refixer/,
  'ap:chaudclassique:2': /desembou|vidanger et rincer/,
  'ap:multisplit:1': /bac et le flotteur|ne repart pas/,
  'ap:liaisons:1': /calorifug/,
  'ap:gainesvmc:0': /givre revient/,
  'ap:chaudbois:0': /ramon/,
  'ap:pacae:1': /un tour/,
  'ap:mitigeur:0': /joint ou le mecanisme/,
  'ap:mitigeur:1': /mecanisme/,
  'ap:debitpression:0': /diametre superieur|dtu 60/,
  'ap:reducteur:0': /detartrer, verifier/,
  'ap:reducteur:1': /detartrer, verifier/,
  'ap:detco:2': /alimentation et la batterie/,
  'ap:mitigeurthermo:1': /contacteur|resistance/,
  'ap:flotteur:2': /belier/,
  'ap:garage:0': /align|cellule/,
  'ap:serrure:1': /reconfigur|\bbox\b/,
  'ap:visiophone:0': /100 m|\bpoe\b|switch/
};

/* ---------- Fiches à part ---------- */
// Fiches comparatives : elles reprennent les pannes et descriptions d'autres fiches, on n'en tire pas de question.
const HORS_QUIZ = new Set(['protections']);
// Notions et services rangés dans un domaine de produits : on ne demande pas « quel produit ».
const NOTIONS = new Set(['cop', 'fluide', 'desembouage', 'autoconso']);
// Nom dans les questions, sans « : comparatif »
const nomQ = p => p.nom.replace(/\s*:\s*comparatif$/i, '');

/* ---------- Produits « frères » : trop proches pour servir de piège l'un à l'autre ---------- */
// Familles relevées à la relecture : leurs descriptions ou leurs pannes se recouvrent.
export const FAMILLES = [
  // Électricité
  ['disjoncteur', 'tetra', 'disjdiff', 'disjmoteur'], ['differentiel', 'disjdiff', 'divisionnaire'], ['vaetvient', 'telerupteur'],
  ['contacteur', 'contacteurp', 'relais', 'bobine', 'programmateur'], ['tableau', 'divisionnaire'], ['prise', 'prisespec'],
  ['relaisth', 'disjmoteur'], ['transfo', 'cables', 'divisionnaire'], ['differentiel', 'irve', 'prisespec'], ['delesteur', 'crepusculaire'],
  // Chauffage
  ['sondeext', 'sondes', 'aquastat'], ['pacae', 'pachybride'], ['cet', 'cetsplit'], ['poele', 'chaudgranules'], ['plancher', 'collecteur'],
  ['vasexp', 'soupape'], ['thermostat', 'robinetthermo'], ['robinetthermo', 'radiateureau'], ['chaudbois', 'ballontampon'],
  ['filtremag', 'desembouage', 'circulateur'], ['chaudiere', 'chaudclassique'],
  // Ventilation, clim, photovoltaïque
  ['mc4', 'panneau'], ['vmcdf', 'vmi', 'extracteur'], ['vmchygro', 'vmcauto', 'bouches', 'vmcgaz'], ['onduleur', 'ondhybride', 'batterie', 'optimiseur'],
  ['deshumidificateur', 'clim', 'cassette', 'multisplit'], ['batterie', 'routeur'],
  // Plomberie
  ['mitigeurthermo', 'colonnedouche', 'mitigeur'], ['clapet', 'disconnecteur', 'groupesecu'], ['chasse', 'bati', 'flotteur', 'broyeur'],
  ['vasesan', 'groupesecu', 'reducteur'], ['per', 'multicouche', 'cuivre', 'sertir', 'compression'], ['siphon', 'bonde'],
  // Sécurité, domotique, outillage
  ['daaf', 'detco'], ['controleacces', 'gache', 'serrure', 'visiophone'], ['detecteur', 'eclairageext'], ['domotique', 'priseconnect', 'protocoles'],
  ['sonnette', 'visiophone'], ['alarme', 'sirene', 'detouverture'], ['switchpoe', 'cameraip', 'camerawifi'], ['led', 'priseconnect'],
  ['etancheite', 'silicone'], ['detecteurmat', 'controleur'],
  // Notions
  ['sections', 'nfc15100', 'dtu60', 'dimchauffage', 'unites', 'monotri'], ['re2020', 'fgaz', 'garanties', 'dimchauffage'], ['volumes', 'classes', 'ip']
];
const FAMILLE = new Map();
for (const f of FAMILLES) for (const a of f) for (const b of f) if (a !== b) (FAMILLE.get(a) || FAMILLE.set(a, new Set()).get(a)).add(b);
const INFO = new Map(PRODUITS.map(p => [p.id, { nom: mots(p.nom), res: mots(p.resume) }]));
const freres = (a, b) => {
  if (a.id === b.id || FAMILLE.get(a.id)?.has(b.id)) return true;
  const A = INFO.get(a.id), B = INFO.get(b.id);
  const r = communs(A.res, B.res);
  return communs(A.nom, B.nom) >= 2 || r / (A.res.size + B.res.size - r || 1) >= 0.25;
};
const PAR_DOM = Object.fromEntries(DOMAINES.map(([d]) => [d, PRODUITS.filter(p => p.dom === d && !HORS_QUIZ.has(p.id))]));

/* ---------- Toutes les questions possibles ---------- */
const CANDIDATS = [];
const ajouter = (c, faire) => CANDIDATS.push({ ...c, dom: FICHE.get(c.fiche).dom, faire });

// 1. Banque écrite à la main
for (const [fiche, theme, q, [bonne, ...faux], ex] of QCM) {
  const cle = 'q' + hash(q + bonne);
  ajouter({ cle, fiche, theme, src: 'banque' }, () => qcm({ cle, fiche, theme, q, ex }, bonne, faux));
}
for (const k of KITS) {
  const cle = 'k' + hash(k.q);
  ajouter({ cle, fiche: k.fiche, theme: 'kit', src: 'kit' }, () => ({
    cle, t: 'kit', fiche: k.fiche, theme: 'kit', q: k.q,
    o: melanger([...k.bons.map(([l, p]) => ({ l, p, ok: true })), ...k.intrus.map(([l, p]) => ({ l, p, ok: false }))])
  }));
}

// 2. Questions fabriquées à partir des fiches
for (const p of PRODUITS) {
  if (HORS_QUIZ.has(p.id)) continue;
  const nt = p.dom === 'savoir', notion = nt || NOTIONS.has(p.id), nom = nomQ(p);
  const voisins = PAR_DOM[p.dom].filter(x => !freres(p, x));
  const retenir = `${nt ? 'À retenir' : "L'argument"} : « ${p.argument} »`;

  // À quoi ça sert
  const resumes = voisins.map(x => x.resume);
  if (resumes.length >= 3) {
    const cle = 'au:' + p.id;
    ajouter({ cle, fiche: p.id, theme: 'util', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'util', q: `${nom} : ${notion ? "de quoi s'agit-il" : 'à quoi ça sert'} ?`, ex: retenir }, p.resume, piocher(resumes, 3, p.resume)));
  }

  // Quel produit correspond à la description (seulement si le résumé ne trahit pas le nom)
  const nomMots = [...mots(p.nom, 5)], resMots = [...mots(p.resume, 5)];
  const trahit = nomMots.some(n => resMots.some(r => n.includes(r) || r.includes(n)));
  const noms = voisins.map(nomQ);
  if (!trahit && noms.length >= 3) {
    const cle = 'ai:' + p.id;
    ajouter({ cle, fiche: p.id, theme: 'util', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'util', q: notion ? 'À quoi correspond cette description ?' : 'Quel produit correspond à cette description ?', cit: p.resume, ex: retenir }, nom, piocher(noms, 3, nom)));
  }

  // Les éléments : pièges pris d'abord parmi les autres éléments du même produit, puis chez les produits voisins.
  // Les définitions trop courtes (« Réglable », « Internet »…) ne font pas de bonnes questions : écartées.
  // Les simples étiquettes (« Signalisation », « Avec batterie ») ne servent pas non plus de piège.
  const etiquette = x => x.length < 16 || mots(x).size < 2;
  p.elements.forEach(([n, d], k) => {
    const md = mots(d), mn = mots(n);
    if (d.length < 20 || partage(mn, md)) return; // trop court, ou la réponse répète le nom de l'élément
    const memes = p.elements.filter((_, j) => j !== k).map(([, x]) => x).filter(x => !etiquette(x) && !partage(mn, mots(x)));
    const autres = voisins.flatMap(x => x.elements)
      .filter(([n2, d2]) => cleTexte(n2) !== cleTexte(n) && !etiquette(d2) && !partage(md, mots(d2)) && !partage(mn, mots(d2)))
      .map(([, d2]) => d2);
    if (memes.length + autres.length < 3) return;
    const cle = `ae:${p.id}:${k}`;
    const q = nt ? `${nom} : « ${n} », c'est… ?` : `${nom} : quelle description correspond à « ${n} » ?`;
    ajouter({ cle, fiche: p.id, theme: 'fonc', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'fonc', q, ex: point(`« ${n} » : ${minus(d)}`) }, d, piocher(autres, 3, d, memes)));
  });

  // Les pannes : symptôme et cause sont donnés, on demande quoi faire (notions : erreur et conséquence → bonne pratique).
  // Donner la cause évite les questions à deux bonnes réponses (plusieurs causes possibles pour un même symptôme).
  // Les pièges sont des solutions d'autres produits du domaine (hors fiches sœurs) : précises, sans mot commun avec la bonne
  // solution, la cause ou les autres solutions du produit, et sans concept commun avec la bonne solution, la cause ou le symptôme.
  const solutionsProduit = p.pannes.map(([, , r]) => mots(r));
  const solutionsAutres = voisins.flatMap(x => x.pannes.map(([, , r2]) => r2)).filter(piegeValable);
  p.pannes.forEach(([s, c, r], k) => {
    if (r.length < 12) return;
    const cle = `ap:${p.id}:${k}`, jamais = JAMAIS[cle];
    const mc = mots(c), cs = new Set([...concepts(s), ...concepts(c), ...concepts(r)]);
    const autres = solutionsAutres.filter(r2 => {
      const m = mots(r2);
      return !partage(m, mc) && !solutionsProduit.some(ms => partage(ms, m)) && !partage(concepts(r2), cs) && !jamais?.test(sansAccent(r2));
    });
    if (autres.length < 3) return;
    const q = nt ? `${nom} — erreur fréquente : « ${s} » (conséquence : ${c}). Quelle est la bonne pratique ?`
      : `${nom} — symptôme : « ${s} » ; cause : « ${c} ». Que faire ?`;
    const ex = nt ? point(`« ${s} » → ${minus(r)}`) : point(`${s} — ${minus(c)} → ${minus(r)}`);
    const proche = (a, b) => partage(concepts(a), concepts(b)) || communs(mots(a), mots(b)) >= 1;
    if (!piocher(autres, 3, r, [], proche)) return; // pas trois pièges assez différents entre eux
    ajouter({ cle, fiche: p.id, theme: 'panne', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'panne', q, ex }, r, piocher(autres, 3, r, [], proche)));
  });
}

// 3. Symboles des schémas électriques, rattachés à la fiche « Lire un schéma électrique ».
//    sym : le dessin est affiché avec la question ; osym : les réponses sont des dessins (q.o garde les noms, pour la correction).
//    Pièges : deux « sosies » au plus (symboles qui se ressemblent), le reste au hasard.
if (FICHE.has('schemaselec')) {
  const noms = SYMBOLES.map(s => s.nom);
  for (const s of SYMBOLES) {
    const sosies = () => melanger((SOSIES.find(g => g.includes(s.id)) || []).filter(id => id !== s.id)).slice(0, 2).map(id => SYMBOLE[id].nom);
    const base = { fiche: 'schemaselec', theme: 'schema', ex: s.ex };
    ajouter({ cle: 'sy:' + s.id, fiche: 'schemaselec', theme: 'schema', src: 'auto' }, () =>
      qcm({ ...base, cle: 'sy:' + s.id, q: 'Sur un schéma électrique, que représente ce symbole ?', sym: s.id }, s.nom, piocher(noms, 3, s.nom, sosies())));
    ajouter({ cle: 'sn:' + s.id, fiche: 'schemaselec', theme: 'schema', src: 'auto' }, () =>
      qcm({ ...base, cle: 'sn:' + s.id, q: `Quel est le symbole de : ${minus(s.nom)} ?`, osym: true }, s.nom, piocher(noms, 3, s.nom, sosies())));
  }
}

const PAR_CLE = new Map(CANDIDATS.map(c => [c.cle, c]));
export const TAILLE = {
  total: CANDIDATS.length,
  banque: CANDIDATS.filter(c => c.src === 'banque').length,
  kits: CANDIDATS.filter(c => c.src === 'kit').length,
  auto: CANDIDATS.filter(c => c.src === 'auto').length
};

/** Questions possibles pour un domaine, un thème ou une fiche ('' = tous) */
export const candidats = ({ dom = '', theme = '', fiche = '' } = {}) =>
  CANDIDATS.filter(c => (!dom || c.dom === dom) && (!theme || c.theme === theme) && (!fiche || c.fiche === fiche));
export const existe = cle => PAR_CLE.has(cle);

/**
 * Tire une série de questions prêtes à afficher (réponses mélangées).
 * - Série générale : un quart d'assemblages, près de la moitié de questions écrites, le reste fabriqué ;
 *   une seule question par fiche tant que c'est possible.
 * - Quiz d'une fiche : toutes ses questions écrites d'abord, complétées par des questions fabriquées.
 * - cles : rejouer des questions précises (erreurs).
 */
export function tirer({ dom = '', theme = '', fiche = '', n = 10, cles = null } = {}) {
  const fabriquer = liste => liste.map(c => c.faire()).filter(Boolean);
  if (cles) return fabriquer(melanger(cles.map(k => PAR_CLE.get(k)).filter(Boolean)).slice(0, n));
  const pool = candidats({ dom, theme, fiche });
  if (fiche) {
    const ecrites = melanger(pool.filter(c => c.src !== 'auto')), auto = melanger(pool.filter(c => c.src === 'auto'));
    return melanger(fabriquer([...ecrites, ...auto].slice(0, n)));
  }
  const seaux = { kit: [], banque: [], auto: [] }, poids = { kit: 0.25, banque: 0.45, auto: 0.3 };
  for (const c of melanger(pool)) seaux[c.src].push(c);
  const parFiche = {}, pris = [];
  let limite = 1;
  while (pris.length < n) {
    const libres = Object.keys(seaux).filter(k => seaux[k].some(c => (parFiche[c.fiche] || 0) < limite));
    if (!libres.length) {
      if (!Object.values(seaux).some(s => s.length)) break;
      limite++; continue;
    }
    let r = Math.random() * libres.reduce((s, k) => s + poids[k], 0), k = libres[libres.length - 1];
    for (const x of libres) { r -= poids[x]; if (r <= 0) { k = x; break; } }
    const i = seaux[k].findIndex(c => (parFiche[c.fiche] || 0) < limite);
    const [c] = seaux[k].splice(i, 1);
    const q = c.faire();
    if (!q) continue;
    parFiche[c.fiche] = (parFiche[c.fiche] || 0) + 1;
    pris.push(q);
  }
  return pris;
}

/** La réponse r (index pour un QCM, liste d'index pour un assemblage) est-elle juste ? */
export function juste(q, r) {
  if (r == null) return false;
  if (q.t === 'qcm') return r === q.b;
  const choisis = new Set(r);
  return q.o.every((x, j) => x.ok === choisis.has(j));
}
