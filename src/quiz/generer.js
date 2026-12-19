import { DOMAINES, PRODUITS } from '../fonctionnement/produits.js';
import { QCM, KITS } from './banque.js';

// Quiz : rassemble les questions écrites à la main (banque.js) et des questions fabriquées
// à partir des fiches Fonctionnement, puis tire une série équilibrée.
//
// Questions fabriquées (toujours 4 réponses, une seule bonne) :
//   - util  : « X : à quoi ça sert ? »       → le résumé de X parmi les résumés de produits du même domaine
//   - ident : « Quel produit correspond… ? » → le nom de X parmi des produits du même domaine
//   - elem  : « X : « Bilame » ? »           → la définition, parmi celles des autres éléments de X (puis du domaine)
//   - panne : « X — symptôme, cause : que faire ? » → la solution, parmi celles d'autres produits du domaine
// Les mauvaises réponses trop proches de la bonne (mots en commun, produits « frères ») sont écartées.

export const THEMES = [
  ['fonc', 'Fonctionnement', 'gear'],
  ['util', 'Utilité', 'list'],
  ['choix', 'Choix et repères', 'sliders'],
  ['panne', 'Pannes', 'alert'],
  ['kit', 'Assemblages', 'puzzle']
];
export const NOM_THEME = Object.fromEntries(THEMES.map(([id, nom]) => [id, nom]));
export const DOM = Object.fromEntries(DOMAINES.map(([id, nom, ic, c]) => [id, { id, nom, ic, c }]));
export const FICHE = new Map(PRODUITS.map(p => [p.id, p]));

export const melanger = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sansAccent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cleTexte = s => sansAccent(s).replace(/[^a-z0-9,.]+/g, '');
const VIDES = new Set(('dans le la les des du de un une et ou en au aux sur par pour avec sans pas plus est sont son sa ses qui que quoi ne se ce ces cette tout tous toute '
  + 'trop mal tres bien peu selon entre apres avant sous chez leur leurs vers fait faire elle il ils on nous vous meme aussi comme').split(' '));
// Mots significatifs d'un texte, au singulier (« piles » = « pile »)
const mots = (s, min = 4) => new Set(sansAccent(s).split(/[^a-z0-9]+/).filter(m => m.length >= min && !VIDES.has(m)).map(m => (m.length > 4 ? m.replace(/[sx]$/, '') : m)));
const partage = (a, b) => { for (const m of a) if (b.has(m)) return true; return false; };
const communs = (a, b) => { let n = 0; for (const m of a) if (b.has(m)) n++; return n; };
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
const point = s => (/[.!?…»]$/.test(s.trim()) ? s.trim() : s.trim() + '.');

/** Pioche n textes au hasard, tous différents entre eux et de la bonne réponse : d'abord dans prio, puis dans liste */
function piocher(liste, n, bonne, prio = []) {
  const vus = new Set([cleTexte(bonne)]), res = [];
  for (const t of [...melanger(prio), ...melanger(liste)]) {
    if (res.length === n) break;
    const k = cleTexte(t);
    if (vus.has(k)) continue;
    vus.add(k); res.push(t);
  }
  return res.length === n ? res : null;
}
const qcm = (base, bonne, faux) => {
  if (!faux) return null;
  const o = melanger([bonne, ...faux]);
  return { ...base, t: 'qcm', o, b: o.indexOf(bonne) };
};

/* ---------- Produits « frères » : trop proches pour servir de piège l'un à l'autre ---------- */
const INFO = new Map(PRODUITS.map(p => [p.id, { nom: mots(p.nom), res: mots(p.resume) }]));
const freres = (a, b) => {
  if (a.id === b.id) return true;
  const A = INFO.get(a.id), B = INFO.get(b.id);
  const r = communs(A.res, B.res);
  return communs(A.nom, B.nom) >= 2 || r / (A.res.size + B.res.size - r || 1) >= 0.25;
};
const PAR_DOM = Object.fromEntries(DOMAINES.map(([d]) => [d, PRODUITS.filter(p => p.dom === d)]));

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
  const nt = p.dom === 'savoir';
  const voisins = PAR_DOM[p.dom].filter(x => !freres(p, x));
  const retenir = `${nt ? 'À retenir' : "L'argument"} : « ${p.argument} »`;

  // À quoi ça sert
  const resumes = voisins.map(x => x.resume);
  if (resumes.length >= 3) {
    const cle = 'au:' + p.id;
    ajouter({ cle, fiche: p.id, theme: 'util', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'util', q: `${p.nom} : ${nt ? "de quoi s'agit-il" : 'à quoi ça sert'} ?`, ex: retenir }, p.resume, piocher(resumes, 3, p.resume)));
  }

  // Quel produit correspond à la description (seulement si le résumé ne trahit pas le nom)
  const nomMots = [...mots(p.nom, 5)], resMots = [...mots(p.resume, 5)];
  const trahit = nomMots.some(n => resMots.some(r => n.includes(r) || r.includes(n)));
  const noms = voisins.map(x => x.nom);
  if (!trahit && noms.length >= 3) {
    const cle = 'ai:' + p.id;
    ajouter({ cle, fiche: p.id, theme: 'util', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'util', q: `Quel${nt ? 'le notion' : ' produit'} correspond à cette description ?`, cit: p.resume, ex: retenir }, p.nom, piocher(noms, 3, p.nom)));
  }

  // Les éléments : pièges pris d'abord parmi les autres éléments du même produit, puis chez les produits voisins.
  // Les définitions trop courtes (« Réglable », « Internet »…) ne font pas de bonnes questions : écartées.
  p.elements.forEach(([n, d], k) => {
    const md = mots(d), mn = mots(n);
    if (d.length < 20 || partage(mn, md)) return; // trop court, ou la réponse répète le nom de l'élément
    const memes = p.elements.filter((_, j) => j !== k).map(([, x]) => x).filter(x => x.length >= 12 && !partage(mn, mots(x)));
    const autres = voisins.flatMap(x => x.elements)
      .filter(([n2, d2]) => cleTexte(n2) !== cleTexte(n) && d2.length >= 12 && !partage(md, mots(d2)) && !partage(mn, mots(d2)))
      .map(([, d2]) => d2);
    if (memes.length + autres.length < 3) return;
    const cle = `ae:${p.id}:${k}`;
    const q = nt ? `${p.nom} : que veut dire « ${n} » ?` : `${p.nom} : quelle description correspond à « ${n} » ?`;
    ajouter({ cle, fiche: p.id, theme: 'fonc', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'fonc', q, ex: `${p.nom} : ${point(p.resume)}` }, d, piocher(autres, 3, d, memes)));
  });

  // Les pannes : symptôme et cause sont donnés, on demande quoi faire (notions : erreur et conséquence → bonne pratique).
  // Donner la cause évite les questions à deux bonnes réponses (plusieurs causes possibles pour un même symptôme).
  // Les pièges sont des solutions d'autres produits du domaine, sans mot commun avec la bonne solution ni avec la cause.
  const solutionsProduit = p.pannes.map(([, , r]) => mots(r));
  p.pannes.forEach(([s, c, r], k) => {
    if (r.length < 12) return;
    const mc = mots(c);
    const autres = voisins.flatMap(x => x.pannes.map(([, , r2]) => r2))
      .filter(r2 => { const m = mots(r2); return r2.length >= 12 && !partage(m, mc) && !solutionsProduit.some(ms => partage(ms, m)); });
    if (autres.length < 3) return;
    const cle = `ap:${p.id}:${k}`;
    const q = nt ? `${p.nom} — erreur fréquente : « ${s} » (conséquence : ${c}). Quelle est la bonne pratique ?`
      : `${p.nom} — symptôme : « ${s} » ; cause : « ${c} ». Que faire ?`;
    ajouter({ cle, fiche: p.id, theme: 'panne', src: 'auto' }, () =>
      qcm({ cle, fiche: p.id, theme: 'panne', q, ex: retenir }, r, piocher(autres, 3, r)));
  });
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
