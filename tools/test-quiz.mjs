// Vérifie la banque du Quiz (src/quiz/banque.js) et les questions fabriquées à partir des fiches.
// Lancer : npm run test:quiz            (ajouter --exemples pour afficher des questions tirées au hasard,
//                                        --details pour la liste complète des avertissements)
// Une erreur bloque la mise en ligne (le workflow GitHub lance ce test avant le build) ; un avertissement non.
import path from 'path'; import { pathToFileURL } from 'url';
const charger = f => import(pathToFileURL(path.resolve(f)).href);
const { QCM, KITS } = await charger('src/quiz/banque.js');
const { PRODUITS } = await charger('src/fonctionnement/produits.js');
const { SOURCES, RELU_MAX_MOIS, ageMois } = await charger('src/fonctionnement/sources.js');
const { SYMBOLES, SOSIES, SYMBOLE, SYMBOLE_PAR_NOM } = await charger('src/quiz/symboles.js');
const { THEMES, TAILLE, candidats, tirer, juste, DOM, existe, JAMAIS, FAMILLES, mots } = await charger('src/quiz/generer.js');

const erreurs = [], avertissements = [];
const ids = new Set(PRODUITS.map(p => p.id)), themes = new Set(THEMES.map(([t]) => t));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9,.]+/g, '');
const vues = new Set();

QCM.forEach(([fiche, theme, q, opts, ex], i) => {
  const ou = `QCM ${i + 1} (« ${String(q).slice(0, 50)} »)`;
  if (!ids.has(fiche)) erreurs.push(`${ou} : fiche inconnue « ${fiche} »`);
  if (!themes.has(theme) || theme === 'kit') erreurs.push(`${ou} : thème inconnu « ${theme} »`);
  if (!Array.isArray(opts) || opts.length !== 4) erreurs.push(`${ou} : il faut exactement 4 réponses`);
  else if (new Set(opts.map(norm)).size !== 4) erreurs.push(`${ou} : deux réponses identiques`);
  if (!ex || ex.length < 10) erreurs.push(`${ou} : explication manquante`);
  if (vues.has(norm(q))) erreurs.push(`${ou} : question en double`);
  vues.add(norm(q));
});
KITS.forEach((k, i) => {
  const ou = `Assemblage ${i + 1} (« ${String(k.q).slice(0, 50)} »)`;
  if (!ids.has(k.fiche)) erreurs.push(`${ou} : fiche inconnue « ${k.fiche} »`);
  if (!(k.bons?.length >= 3)) erreurs.push(`${ou} : au moins 3 bons éléments`);
  if (!(k.intrus?.length >= 2)) erreurs.push(`${ou} : au moins 2 intrus`);
  const tous = [...(k.bons || []), ...(k.intrus || [])];
  if (new Set(tous.map(([l]) => norm(l))).size !== tous.length) erreurs.push(`${ou} : deux éléments identiques`);
  tous.forEach(([l, p]) => { if (!l || !p) erreurs.push(`${ou} : élément ou explication vide (« ${l} »)`); });
  if (vues.has(norm(k.q))) erreurs.push(`${ou} : question en double`);
  vues.add(norm(k.q));
});

// Qualité des fiches : ce sont elles qui fabriquent la plupart des questions.
// Une solution de panne trop courte (« Vérifier », « Remplacer ») fait une bonne réponse floue et un piège qui ne trompe personne.
const SOLUTION_MIN = 20, MOTS_MIN = 3;
for (const p of PRODUITS) {
  const ou = `Fiche ${p.id}`, symptomes = new Set(), noms = new Set();
  (p.pannes || []).forEach((x, k) => {
    const [s, c, r] = x, o = `${ou}, panne ${k}`;
    if (x.length !== 3 || ![s, c, r].every(t => typeof t === 'string' && t.trim())) { erreurs.push(`${o} : il faut [symptôme, cause, solution] non vides`); return; }
    if (new Set([s, c, r].map(norm)).size !== 3) erreurs.push(`${o} : symptôme, cause et solution doivent être différents`);
    if (r.length < SOLUTION_MIN || mots(r).size < MOTS_MIN) erreurs.push(`${o} : solution trop courte (« ${r} ») : au moins ${SOLUTION_MIN} caractères et ${MOTS_MIN} mots qui comptent, avec une action concrète`);
    if (symptomes.has(norm(s))) erreurs.push(`${o} : symptôme en double (« ${s} »)`);
    symptomes.add(norm(s));
  });
  (p.elements || []).forEach(([n, d], k) => {
    const o = `${ou}, élément ${k}`;
    if (!n?.trim() || !d?.trim()) { erreurs.push(`${o} : nom ou description vide`); return; }
    if (norm(n) === norm(d)) erreurs.push(`${o} : la description répète le nom`);
    if (noms.has(norm(n))) erreurs.push(`${o} : élément en double (« ${n} »)`);
    noms.add(norm(n));
  });
}
// Normes et textes cités par les fiches : fiche connue, date « AAAA-MM » pas dans le futur ; trop ancienne = à relire
const aConfirmer = [], aRelire = [];
for (const [id, lignes] of Object.entries(SOURCES)) {
  if (!ids.has(id)) erreurs.push(`SOURCES : fiche inconnue « ${id} »`);
  if (!Array.isArray(lignes) || !lignes.length) { erreurs.push(`SOURCES ${id} : liste vide`); continue; }
  lignes.forEach(([ref, point, relu, conf, ...reste], k) => {
    const o = `SOURCES ${id}, ligne ${k + 1}`;
    if (!ref?.trim() || !point?.trim()) erreurs.push(`${o} : référence ou point vide`);
    if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(relu || '')) { erreurs.push(`${o} : date de relecture « ${relu} » (attendu AAAA-MM)`); return; }
    if (ageMois(relu) < 0) erreurs.push(`${o} : date de relecture dans le futur (${relu})`);
    if (conf !== undefined && conf !== true) erreurs.push(`${o} : 4e valeur = true (à confirmer) ou rien`);
    if (reste.length) erreurs.push(`${o} : trop de valeurs`);
    if (conf) aConfirmer.push(`${id} : ${point}`);
    if (ageMois(relu) > RELU_MAX_MOIS) aRelire.push(`${id} (${relu})`);
  });
}
if (aRelire.length) avertissements.push(`${aRelire.length} point(s) de norme relu(s) il y a plus de ${RELU_MAX_MOIS} mois : ${aRelire.join(', ')}`);
if (aConfirmer.length) avertissements.push(`${aConfirmer.length} point(s) de norme « à confirmer » sur le texte officiel`
  + (process.argv.includes('--details') ? aConfirmer.map(x => `\n     ${x}`).join('') : ' : --details pour la liste'));

// Symboles de schéma : dessin valide, noms uniques, sosies connus
const FORMES = { l: 4, g: 4, d: 4, c: 3, r: 4, p: 1, t: 3 };
if (new Set(SYMBOLES.map(x => x.id)).size !== SYMBOLES.length || new Set(SYMBOLES.map(x => norm(x.nom))).size !== SYMBOLES.length) erreurs.push('SYMBOLES : identifiant ou nom en double');
for (const x of SYMBOLES) {
  if (!x.nom || !x.ex || !x.d?.length) erreurs.push(`Symbole ${x.id} : nom, explication ou dessin manquant`);
  (x.d || []).forEach(([f, ...a], k) => { if (FORMES[f] !== a.length) erreurs.push(`Symbole ${x.id}, trait ${k} : forme « ${f} » mal décrite`); });
}
for (const g of SOSIES) for (const id of g) if (!SYMBOLE[id]) erreurs.push(`SOSIES : symbole inconnu « ${id} »`);

// Avertissement (ne bloque pas) : une bonne réponse nettement plus longue que les fausses se devine sans rien savoir.
const devinables = QCM.filter(([, , , [b, ...faux]]) => { const m = Math.max(...faux.map(x => x.length)); return b.length > 1.6 * m && b.length - m > 15; });
if (devinables.length) avertissements.push(`${devinables.length} QCM écrits ont une bonne réponse nettement plus longue que les fausses (se devine à la longueur)`
  + (process.argv.includes('--details') ? devinables.map(([, , q, [b]]) => `\n     « ${q.slice(0, 70)} » → ${b.slice(0, 60)}`).join('') : ' : --details pour la liste'));

// Chaque question possible se fabrique sans erreur, plusieurs fois (les réponses sont tirées au hasard)
for (const c of candidats()) {
  for (let n = 0; n < 5; n++) {
    let q;
    try { q = c.faire(); } catch (e) { erreurs.push(`${c.cle} : ${e.message}`); break; }
    if (!q) { erreurs.push(`${c.cle} : impossible de fabriquer la question`); break; }
    if (q.sym && !SYMBOLE[q.sym]) { erreurs.push(`${c.cle} : symbole inconnu`); break; }
    if (q.osym && !q.o.every(o => SYMBOLE_PAR_NOM[o])) { erreurs.push(`${c.cle} : une réponse n'a pas de dessin`); break; }
    if (q.t === 'qcm') {
      if (q.o.length !== 4 || new Set(q.o.map(norm)).size !== 4 || q.o[q.b] == null) { erreurs.push(`${c.cle} : réponses incorrectes`); break; }
      if (!juste(q, q.b) || juste(q, (q.b + 1) % 4)) { erreurs.push(`${c.cle} : correction incorrecte`); break; }
    } else if (!juste(q, q.o.map((x, j) => (x.ok ? j : -1)).filter(j => j >= 0))) { erreurs.push(`${c.cle} : correction incorrecte`); break; }
  }
}
// Tirages par domaine et par thème
for (const d of ['', ...Object.keys(DOM)]) for (const t of ['', ...themes]) {
  const n = candidats({ dom: d, theme: t }).length, s = tirer({ dom: d, theme: t, n: 20 });
  if (s.length !== Math.min(20, n)) erreurs.push(`Tirage ${d || 'tous'} / ${t || 'tout'} : ${s.length} questions au lieu de ${Math.min(20, n)}`);
  if (new Set(s.map(q => q.cle)).size !== s.length) erreurs.push(`Tirage ${d || 'tous'} / ${t || 'tout'} : question en double`);
}
for (const p of PRODUITS) if (!tirer({ fiche: p.id, n: 10 }).length) erreurs.push(`Fiche ${p.id} : aucune question`);
// Les réglages faits à la main visent des fiches et des questions qui existent
for (const k of Object.keys(JAMAIS)) if (!existe(k)) erreurs.push(`JAMAIS : question ${k} introuvable`);
for (const f of FAMILLES) for (const id of f) if (!ids.has(id)) erreurs.push(`FAMILLES : fiche inconnue « ${id} »`);

console.log(`${QCM.length} QCM écrits, ${KITS.length} assemblages, ${TAILLE.auto} questions fabriquées à partir des fiches (${TAILLE.total} en tout)`);
console.log(Object.values(DOM).map(d => `  ${d.nom} : ${candidats({ dom: d.id }).length}`).join('\n'));
if (process.argv.includes('--exemples')) {
  for (const q of tirer({ n: 12 })) {
    console.log(`\n[${q.theme}] ${q.q}${q.cit ? `\n    « ${q.cit} »` : ''}`);
    if (q.t === 'qcm') q.o.forEach((o, j) => console.log(`  ${j === q.b ? '✔' : ' '} ${o}`));
    else q.o.forEach(o => console.log(`  ${o.ok ? '✔' : '✘'} ${o.l}`));
  }
}
avertissements.forEach(a => console.log('Attention : ' + a));
console.log(erreurs.length + ' erreur(s)'); erreurs.slice(0, 40).forEach(e => console.log(' - ' + e));
process.exit(erreurs.length ? 1 : 0);
