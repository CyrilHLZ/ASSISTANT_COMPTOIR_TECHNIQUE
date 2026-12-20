// Point d'entrée du moteur : on n'importe jamais moteur.js directement dans les composants,
// on passe par ces petites fonctions. Ça isole la partie « calcul » de l'affichage React.
import * as M from './moteur.js';

export { M };

/** Familles du catalogue (Sanitaire, Plomberie, Électricité…) */
export const familles = () => M.CATALOG;
export const famille = id => M.CATALOG.find(f => f.id === id);
/** Famille d'une fiche (ex. "prot" → "elec") */
export const familleDe = cat => M.catOf(cat);
export const fiche = cat => M.CATS[cat];
export const repere = cat => M.META[cat];
/** Liste des fiches d'une famille, dans l'ordre du catalogue */
export const fichesDe = id => (famille(id)?.subs || []).filter(k => M.CATS[k]);
export const descriptionFamille = id => M.FAMDESC[id] || '';

/** Dessin SVG (chemins) d'une icône du moteur */
export const svgIcone = nom => M.P[nom] || M.P.dot;

/** Réponses saisies (sans les valeurs par défaut) */
export const reponses = cat => M.answersFor(cat);
/** Réponses complètes : saisies + valeurs par défaut */
export const reponsesCompletes = cat => M.fullAnswers(cat);
/** Questions visibles (certaines n'apparaissent que selon une réponse) */
export const questionsVisibles = cat => M.visQ(cat);
/** Valeur utilisée tant que la question n'a pas de réponse */
export const valeurParDefaut = (cat, q) => M.qDef(cat, q);
/** Champ « valeur exacte » : unité (m², volets…) ou null */
export const uniteExacte = (cat, q) => M.NUMQ[cat + '.' + q.id] || null;
export const convertitExacte = (cat, q) => M.NUMCV[cat + '.' + q.id] || null;

/** Recommandation : { title, why, kv, prod, elec, notes, warns } */
export function recommandation(cat) {
  M.state.cat = cat;
  const a = M.fullAnswers(cat);
  return { a, r: M.CATS[cat].rec(a) };
}

/** Équipement complémentaire : { k: {kit:{t,inc}}, groups: [[titre, [{name,q,s,u,v}]]] } */
export function equipement(cat, a, r) {
  if (!M.KITS[cat]) return null;
  M.state.cat = cat;
  return M.kitLines(a, r);
}
/** Quantités de base du kit (N appareils, L mètres, S/D/T prises) */
export const quantites = (cat, r) => M.qOf(cat, r);
export const STATUTS = M.STAT; // N obligatoire, C conseillé, O option

/** Explication « Fonctionnement » : { s: [étapes], k: [à retenir] } ou null */
export const fonctionnement = (cat, a) => (M.FONC[cat] ? M.FONC[cat](a) : null);

/** Codes erreur par marque pour une fiche, ou null */
export const codesErreur = cat => M.CODESETS[cat] || null;
export const QUI = M.CQ; // C geste client, I installateur, T technicien

export const TAGS = M.ALLTAGS;
export const substitutions = () => M.SUBST;
export const lexique = () => M.GLX;

/** Tableaux de repères de la page Outils, regroupés par métier : [[groupe, [[id, html]…]]…] (fabriqués une fois) */
let REPERES = null;
export function reperesOutils() {
  if (!REPERES) {
    const bal = M.rpTable('rpbal', 'Chauffe-eau électrique : capacité', 'drop', ['Personnes', 'Capacité', 'Résistance (env.)'], M.RP_BAL,
      'Repère d\'environ 50 L par personne, à ajuster selon les habitudes (bain, douches longues). Raccordement : 2,5 mm² / 20 A, contacteur heures creuses, groupe de sécurité 7 bar en 20/27.')
      .replace(/<\/section>$/, () => M.OT_CE + '</section>');
    REPERES = M.OT_GROUPS(bal);
  }
  return REPERES;
}
/** Lien de recherche Téréva pour une désignation */
export const lienTereva = nom => M.TV_SEARCH(M.tvq(nom));
/** Rayons du catalogue Téréva pour une fiche : [[libellé, url], …] */
export const rayonsTereva = cat => M.TV_RAYON[cat] || [];
