// Vérifie l'assistant « Quelle PAC pour ce client ? » et la liste de matériel de la fiche « PAC air/eau ».
// Lancer : npm run test:pac
// 1. Toutes les combinaisons de réponses de l'assistant : un conseil complet, des fiches Fonctionnement qui existent,
//    une fiche catalogue dont les réponses reprises sont valides, et la même puissance / le même titre que cette fiche.
// 2. Toutes les combinaisons de la fiche « PAC air/eau » : recommandation et liste de matériel sans erreur,
//    pas de ligne en double, quantités valides.
import path from 'path'; import { pathToFileURL } from 'url';
globalThis.localStorage = { getItem() { return null; }, setItem() {} };
globalThis.document = { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; }, createElement() { return { style: {}, setAttribute() {}, appendChild() {} }; }, body: { classList: { contains() { return false; }, toggle() {} } }, documentElement: {} };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const imp = p => import(pathToFileURL(path.resolve(p)).href);
const M = await imp('src/moteur/moteur.js');
const { QUESTIONS, visibles, completer, choisirPac, texteConseil, puissance } = await imp('src/pac/choix.js');
const { PRODUITS } = await imp('src/fonctionnement/produits.js');

const erreurs = [], err = (ou, msg) => { if (erreurs.length < 40) erreurs.push(`${ou} : ${msg}`); else erreurs.length++; };
const fonc = new Set(PRODUITS.map(p => p.id));
const nombre = s => parseFloat(String(s).replace(',', '.'));

/* ---------- 1. Assistant ---------- */
// Parcours des réponses : à chaque étape, seules les questions encore visibles sont posées
const SURFACES = [40, 100, 180];
const combinaisons = [];
(function parcourir(rep, reste) {
  const q = reste.find(x => visibles(rep).includes(x));
  if (!q) { combinaisons.push(rep); return; }
  const suite = reste.filter(x => x !== q);
  for (const v of q.num ? SURFACES : q.opts.map(o => o[0])) parcourir({ ...rep, [q.id]: v }, suite);
})({}, QUESTIONS);

const titres = new Map();
for (const rep of combinaisons) {
  const ou = JSON.stringify(rep);
  let r;
  try { r = choisirPac(rep); } catch (e) { err(ou, e.message); continue; }
  titres.set(r.titre, (titres.get(r.titre) || 0) + 1);
  if (!r.titre || !r.pourquoi) err(ou, 'titre ou explication vide');
  if ([...r.notes, ...r.alertes, ...r.alternatives.flat(), ...r.kv.flat()].some(x => !x || /undefined|NaN/.test(String(x)))) err(ou, 'texte vide ou « undefined »');
  if (new Set(r.notes).size !== r.notes.length) err(ou, 'note en double');
  const ids = r.fonc.map(f => f[0]);
  if (new Set(ids).size !== ids.length) err(ou, 'fiche Fonctionnement citée deux fois');
  ids.filter(id => !fonc.has(id)).forEach(id => err(ou, `fiche Fonctionnement inconnue « ${id} »`));
  if (!texteConseil(r).includes(r.titre)) err(ou, 'texte à copier incomplet');
  if (!r.fiche) continue;
  const { cat, reponses } = r.fiche, C = M.CATS[cat];
  if (!C) { err(ou, `fiche catalogue inconnue « ${cat} »`); continue; }
  // réponses reprises : questions de la fiche, valeurs proposées (les valeurs exactes passent par NUMCV, comme dans la page)
  const a = {};
  for (const [k, v] of Object.entries(reponses)) {
    if (k.endsWith('_n')) {
      const id = k.slice(0, -2), cv = M.NUMCV[cat + '.' + id];
      if (!cv) { err(ou, `${cat}.${id} : pas de valeur exacte possible`); continue; }
      a[id] = cv(v); a[k] = v;
    } else a[k] = v;
  }
  for (const [k, v] of Object.entries(a)) {
    if (k.endsWith('_n')) continue;
    const q = C.questions.find(x => x.id === k);
    if (!q) err(ou, `${cat} : question « ${k} » inconnue`);
    else if (!q.opts.some(o => o[0] === v)) err(ou, `${cat}.${k} : valeur « ${v} » inconnue`);
  }
  // la fiche donne la même puissance et le même type de PAC
  try {
    M.state.cat = cat; M.state.answers[cat] = a;
    const fa = M.fullAnswers(cat), rr = C.rec(fa);
    if (M.KITS[cat]) M.kitLines(fa, rr);
    if (cat === 'pac') {
      const p = puissance(+completer(rep).surf, completer(rep).iso), fiche = rr.kv.find(x => x[0] === 'Puissance estimée')[1].match(/([\d.]+) à ([\d.]+)/);
      if (!fiche || nombre(fiche[1]) !== p.lo || nombre(fiche[2]) !== p.hi) err(ou, `puissance ${p.lo}–${p.hi} kW, fiche : ${fiche && fiche[0]}`);
      const pv = r.kv.find(x => x[0] === 'Puissance repère')[1].match(/([\d,]+) à ([\d,]+)/);
      if (nombre(pv[1]) !== p.lo || nombre(pv[2]) !== p.hi) err(ou, 'puissance affichée différente du calcul');
      if (/^PAC (air\/eau (basse|haute) température|hybride)/.test(r.titre) && rr.title !== r.titre) err(ou, `titre « ${r.titre} », fiche : « ${rr.title} »`);
      if (r.fiche.reponses.format && !rr.kv.some(x => x[0] === 'Type' && x[1].startsWith(r.fiche.reponses.format === 'bi' ? 'Bi-bloc' : 'Monobloc'))) err(ou, 'type monobloc / bi-bloc non repris par la fiche');
    }
    if (/gainable/i.test(r.titre) && !/gainable/i.test(rr.title)) err(ou, `gainable conseillé, fiche : « ${rr.title} »`);
  } catch (e) { err(ou, `fiche ${cat} : ${e.message}`); }
}

/* ---------- 2. Fiche « PAC air/eau » : toutes les combinaisons ---------- */
const C = M.CATS.pac, Q = C.questions;
let nbKits = 0;
(function tout(i, a) {
  if (i === Q.length) {
    nbKits++;
    try {
      M.state.cat = 'pac'; M.state.answers.pac = { ...a };
      const fa = M.fullAnswers('pac'), r = C.rec(fa), k = M.kitLines(fa, r);
      const noms = k.groups.flatMap(([, it]) => it.map(x => x.name));
      if (new Set(noms).size !== noms.length) err(JSON.stringify(a), 'ligne en double dans la liste');
      for (const it of k.groups.flatMap(([, x]) => x)) {
        if (!['u', 'm', 'm²', 'lot', 'paire'].includes(it.u)) err(JSON.stringify(a), `${it.name} : unité « ${it.u} »`);
        if (!(it.v === '' || (Number.isFinite(it.v) && it.v >= 0))) err(JSON.stringify(a), `${it.name} : quantité « ${it.v} »`);
      }
      if (!r.title) err(JSON.stringify(a), 'pas de titre');
    } catch (e) { err(JSON.stringify(a), e.message); }
    return;
  }
  for (const [v] of Q[i].opts) tout(i + 1, { ...a, [Q[i].id]: v });
})(0, {});

console.log(`Assistant PAC : ${combinaisons.length} combinaisons de réponses, ${titres.size} conseils différents`);
console.log(`Fiche PAC air/eau : ${nbKits} combinaisons de réponses (recommandation + liste de matériel)`);
if (process.argv.includes('--details')) [...titres].sort((x, y) => y[1] - x[1]).forEach(([t, n]) => console.log(`  ${String(n).padStart(6)}  ${t}`));
console.log(erreurs.length + ' erreur(s)'); erreurs.filter(Boolean).forEach(e => console.log(' - ' + e));
process.exit(erreurs.length ? 1 : 0);
