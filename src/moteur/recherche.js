// Recherche tolérante : mots vides ignorés, synonymes de comptoir, classement par score.
// Réutilise les outils du moteur (srWords, srScore, srCode, SR_KW).
// Cherche dans : fiches du catalogue, pannes, ruptures, codes erreur, fiches Fonctionnement,
// lexique, calculs et tableaux de repères de la page Outils.
import { M, reperesOutils } from './index.js';

const norm = s => M.norm(String(s || ''));
/** Texte d'un morceau de HTML du moteur (titre de calcul, tableau de repères) */
const sansHtml = html => String(html || '').replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
/** Définition raccourcie pour la liste des résultats */
const court = (s, n = 90) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.(]+$/, '') + '…' : s);
/** Entrée d'index : titre et texte normalisés une fois pour toutes */
const entree = (titre, corps, item) => ({ t: norm(titre), b: norm(titre + ' ' + corps), item });
/** Au plus tant de résultats de ces sortes, pour que les fiches et les pannes restent visibles */
const MAXI = { fonc: 6, lex: 4, outil: 4 };

/* Fiches Fonctionnement : gros fichier, chargé seulement la première fois qu'on utilise la recherche */
let FONC = null, chargement = null;
export function chargerFonctionnement() {
  if (FONC) return Promise.resolve(true);
  if (!chargement) {
    chargement = import('../fonctionnement/produits.js').then(({ DOMAINES, PRODUITS }) => {
      const doms = new Map(DOMAINES.map(([id, nom, icone]) => [id, { nom, icone }]));
      FONC = PRODUITS.map(p => {
        const d = doms.get(p.dom) || { nom: '', icone: 'gear' };
        return entree(p.nom, [p.resume, (p.elements || []).map(e => e[0]).join(' '), d.nom].join(' '),
          { type: 'fonc', id: p.id, titre: p.nom, sous: 'Fonctionnement · ' + d.nom, icone: d.icone });
      });
      return true;
    }).catch(() => { chargement = null; return false; });
  }
  return chargement;
}

/* Lexique, calculs et tableaux de repères : déjà dans le moteur, indexés à la première recherche */
let AUTRES = null;
function autres() {
  if (AUTRES) return AUTRES;
  const lex = M.GLX.flatMap(g => g.it.map(([mot, def]) => entree(mot, def + ' ' + g.n,
    { type: 'lex', titre: mot, sous: 'Lexique · ' + court(def), icone: 'book', q: mot })));
  const calculs = [], vus = new Set();
  for (const [, nom, , base, xk] of M.XK_CATS) {
    for (const id of base) { // calculs de l'assistant : [id, titre, icône, champs [type, clé, libellé…]]
      const c = M.CALC_UI.find(x => x[0] === id);
      if (!c || vus.has(id)) continue;
      vus.add(id);
      calculs.push(entree(sansHtml(c[1]), nom + ' ' + c[3].map(ch => ch[2]).join(' '),
        { type: 'outil', calc: id, titre: sansHtml(c[1]), sous: 'Calcul · ' + nom, icone: c[2] }));
    }
    for (const id of xk) { // calculs des formations : [id, titre, icône, champs [clé, libellé…], calcul, note]
      const x = M.XK.find(z => z[0] === id);
      if (!x || vus.has(id)) continue;
      vus.add(id);
      calculs.push(entree(x[1], [nom, x[3].map(ch => ch[1]).join(' '), x[5] || ''].join(' '),
        { type: 'outil', calc: id, titre: x[1], sous: 'Calcul · ' + nom, icone: x[2] }));
    }
  }
  const icones = Object.fromEntries(M.OT_SECTIONS.map(([id, , ic]) => [id, ic]));
  const reperes = reperesOutils().flatMap(([groupe, cartes]) => cartes.map(([id, html]) => {
    const titre = sansHtml((html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1]) || id;
    return entree(titre, groupe + ' ' + sansHtml(html),
      { type: 'outil', rep: id, titre, sous: 'Tableau de repères · ' + groupe, icone: icones[id] || 'list' });
  }));
  // pages outils hors moteur
  const pages = [entree('Quelle PAC pour ce client ? Assistant de choix', 'pompe à chaleur pac air eau air air hybride géothermie relève chaudière monobloc bi-bloc choisir conseiller type de pac clim chauffe-eau thermodynamique',
    { type: 'page', to: '/choix-pac', titre: 'Quelle PAC pour ce client ?', sous: 'Assistant de choix · Chauffage', icone: 'fan' })];
  AUTRES = [...lex, ...calculs, ...reperes, ...pages];
  return AUTRES;
}

export function rechercher(texte) {
  const brut = String(texte || '').trim();
  if (brut.length < 2) return [];
  let res = chercher(brut, false);
  if (!res.length) res = chercher(brut, true);
  // Un mot de produit (« disj 16 », « per 16 ») : les fiches passent avant les codes erreur
  // … sauf si un vrai code erreur est tapé (« pac E1 », « mitsubishi E6 ») : les codes restent devant
  const toks = norm(brut).split(/\s+/);
  const mot = !toks.some(t => /^[a-z]{1,3}\.?-?\d+$/.test(t)) && toks.some(t => /^[a-z]{3,}$/.test(t) && !/^(code|err|erreur|defaut)$/.test(t));
  let fiches = res.filter(x => x.type === 'fiche');
  if (mot && !fiches.length) fiches = chercher(brut, true).filter(x => x.type === 'fiche');
  return (mot && fiches.length ? [...fiches.slice(0, 3), ...codes(brut), ...res.filter(x => !fiches.slice(0, 3).some(f => f.cat === x.cat && f.type === x.type))] : [...codes(brut), ...res]).slice(0, 30);
}

function chercher(brut, souple) {
  const ws = M.srWords(brut, souple);
  if (!ws.length) return [];
  const besoin = souple ? 1 : Math.max(1, Math.ceil(ws.length * 0.6));
  const hits = [];
  const ajoute = (titre, corps, item, bonus = 0) => {
    const r = M.srScore(ws, norm(titre), norm(titre + ' ' + corps));
    if (r.n >= besoin) hits.push({ ...item, score: r.sc + r.n * 2 + bonus });
  };
  for (const f of M.CATALOG) {
    for (const k of f.subs) {
      const C = M.CATS[k], m = M.META[k];
      if (!C) continue;
      const gammes = (M.BRANDS[k] || []).map(r => r[0] + ' ' + r[1]).join(' ');
      ajoute(C.name + ' ' + m.sub + ' ' + (M.SR_KW[k] || ''), gammes,
        { type: 'fiche', cat: k, titre: C.name, sous: 'Fiche · ' + m.sub, icone: m.i }, 1);
      C.problems.forEach((p, i) => ajoute(p.t,
        [p.tags.join(' '), p.causes.map(c => c.join(' ')).join(' '), p.prod.join(' '), C.name].join(' '),
        { type: 'panne', cat: k, pid: i, titre: p.t, sous: 'Panne · ' + C.name, icone: p.safety ? 'alert' : 'wrench' }));
    }
  }
  M.SUBST.forEach(r => ajoute(r.k, r.alt.map(a => a[0]).join(' '),
    { type: 'subst', titre: 'Substitut : ' + r.k, sous: r.alt.length + ' solution(s) en cas de rupture', icone: 'move', q: r.k }));
  // fiches Fonctionnement (une fois chargées), lexique, calculs et repères : à égalité, la fiche passe devant le lexique
  for (const e of [...(FONC || []), ...autres()]) {
    const r = M.srScore(ws, e.t, e.b);
    if (r.n >= besoin) hits.push({ ...e.item, score: r.sc + r.n * 2 - (e.item.type === 'lex' ? 1 : 0) + (e.item.type === 'page' ? 3 : 0) }); // un outil de choix passe devant les fiches Fonctionnement
  }
  const nb = {};
  return hits.sort((a, b) => b.score - a.score)
    .filter(h => !MAXI[h.type] || (nb[h.type] = (nb[h.type] || 0) + 1) <= MAXI[h.type]);
}

/** Codes erreur : toutes marques, sans tenir compte des tirets, points ni espaces */
function codes(brut) {
  const q = M.srCode(brut);
  const toks = norm(brut).split(/\s+/).map(M.srCode).filter(t => t.length >= 2 && /\d/.test(t));
  if (!toks.length && !/^[a-z]{1,3}\d/.test(q)) return [];
  const out = [], vus = new Set();
  for (const [cat, SET] of Object.entries(M.CODESETS)) {
    if (vus.has(SET)) continue;
    vus.add(SET);
    for (const [marque, B] of Object.entries(SET)) {
      for (const [code, sens] of B.list) {
        const cs = String(code).split(/\s*\/\s*|\s+ou\s+/).map(M.srCode);
        if (cs.some(x => x && (x === q || toks.includes(x))))
          out.push({ type: 'code', cat, marque, code, titre: `Code ${code} · ${marque}`, sous: sens, icone: 'alert' });
      }
    }
  }
  // la marque tapée passe devant (« mitsubishi E6 »)
  const mots = norm(brut).split(/\s+/).filter(t => /^[a-z]{3,}$/.test(t));
  const aMarque = r => mots.some(w => norm(r.marque).includes(w)) ? 0 : 1;
  return out.sort((x, y) => aMarque(x) - aMarque(y)).slice(0, 8);
}
