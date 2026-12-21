// Vérifie la banque du Quiz (src/quiz/banque.js) et les questions fabriquées à partir des fiches.
// Lancer : npm run test:quiz            (ajouter --exemples pour afficher des questions tirées au hasard)
import path from 'path'; import { pathToFileURL } from 'url';
const charger = f => import(pathToFileURL(path.resolve(f)).href);
const { QCM, KITS } = await charger('src/quiz/banque.js');
const { PRODUITS } = await charger('src/fonctionnement/produits.js');
const { THEMES, TAILLE, candidats, tirer, juste, DOM, existe, JAMAIS, FAMILLES } = await charger('src/quiz/generer.js');

const erreurs = [];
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

// Chaque question possible se fabrique sans erreur, plusieurs fois (les réponses sont tirées au hasard)
for (const c of candidats()) {
  for (let n = 0; n < 5; n++) {
    let q;
    try { q = c.faire(); } catch (e) { erreurs.push(`${c.cle} : ${e.message}`); break; }
    if (!q) { erreurs.push(`${c.cle} : impossible de fabriquer la question`); break; }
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
console.log(erreurs.length + ' erreur(s)'); erreurs.slice(0, 40).forEach(e => console.log(' - ' + e));
process.exit(erreurs.length ? 1 : 0);
