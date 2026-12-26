// Vérifie l'assistant « Quelle PAC pour ce client ? » et la liste de matériel de la fiche « PAC air/eau ».
// Lancer : npm run test:pac
// 1. Toutes les combinaisons de réponses de l'assistant : un conseil complet, des fiches Fonctionnement qui existent,
//    une fiche catalogue dont les réponses reprises sont valides, et la même puissance / le même titre que cette fiche.
// 2. Toutes les combinaisons de la fiche « PAC air/eau » : recommandation et liste de matériel sans erreur,
//    pas de ligne en double, quantités valides.
// 3. Calculateur « Économies PAC » : des milliers de valeurs sans NaN ni « undefined », 0 € d'économie si la PAC
//    ne chauffe pas, repères cohérents ; prévient si les prix repères (src/regles/prix.js) ont plus de 6 mois.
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

/* ---------- 3. Calculateur « Économies PAC » (cc6) ---------- */
const { PRIX_REPERE } = await imp('src/regles/prix.js');
const X6 = M.XK.find(x => x[0] === 'cc6');
let nbEco = 0;
if (!X6) err('cc6', 'calculateur absent de XK');
else {
  if (!M.XK_CATS.some(c => c[4].includes('cc6'))) err('cc6', 'rangé dans aucune catégorie d\'Outils');
  if (!X6[5] || /undefined|NaN/.test(X6[5])) err('cc6', 'note vide ou « undefined »');
  const defaut = Object.fromEntries(X6[3].map(([k, , d, v]) => [k, Array.isArray(d) ? v : d]));
  const calc = v => {
    const a = { ...defaut, ...v };
    const html = X6[4](k => parseFloat(a[k]) || 0, k => String(a[k]));
    const t = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const m = t.match(/([\d  ]+) € (d'économie|de surcoût) par an/);
    return { t, eco: m ? (m[2] === 'de surcoût' ? -1 : 1) * +m[1].replace(/\D/g, '') : NaN, ok: /xk-t ok"><b>[^<]* €<\/b><span>d'économie/.test(html) };
  };
  for (const e of ['fioul', 'gaz', 'propane', 'elec']) for (const q of [0, 1, 2000, 20000]) for (const p of [0, 0.12, 2])
    for (const r of ['70', '80', '90']) for (const scop of [0, 1, 2.5, 4, 6]) for (const pe of [0, 0.25])
      for (const part of [-10, 0, 50, 100, 150]) for (const inv of [0, 10000]) {
        nbEco++;
        const v = { e, q, p, r, scop, pe, part, inv }, ou = 'cc6 ' + JSON.stringify(v);
        let res;
        try { res = calc(v); } catch (x) { err(ou, x.message); continue; }
        if (/undefined|NaN|Infinity|null/.test(res.t)) err(ou, 'texte « undefined », NaN ou Infinity');
        if (!Number.isFinite(res.eco)) err(ou, 'économie introuvable dans le résultat');
        if (part <= 0 && res.eco !== 0) err(ou, `PAC à 0 % mais économie ${res.eco} €`);
      }
  // Repères qui doivent tenir
  const rad = calc({ e: 'elec', q: 10000, p: 0, scop: 1, pe: 0, part: 100 });
  if (rad.eco !== 0) err('cc6', `radiateurs → PAC de SCOP 1 au même prix : économie ${rad.eco} € au lieu de 0`);
  const fio = calc({});
  if (!(fio.eco > 0) || !fio.ok) err('cc6', 'valeurs par défaut (fioul) : pas d\'économie affichée');
  const plus = calc({ scop: 4 });
  if (!(plus.eco > fio.eco)) err('cc6', 'un meilleur SCOP ne donne pas plus d\'économie');
  for (const k of ['fioul', 'gaz', 'propane', 'elec']) if (!(PRIX_REPERE[k] > 0)) err('prix.js', `prix repère « ${k} » manquant`);
}
// Prix repères : prévenir quand ils ont plus de 6 mois
const [pa, pm] = String(PRIX_REPERE.mois).split('-').map(Number), now = new Date();
const age = (now.getFullYear() - pa) * 12 + now.getMonth() + 1 - pm;
if (!(age >= 0)) err('prix.js', `mois « ${PRIX_REPERE.mois} » invalide ou dans le futur`);
else if (age > 6) console.log(`Attention : prix repères de ${PRIX_REPERE.mois} (${age} mois) : les mettre à jour dans src/regles/prix.js`);

console.log(`Assistant PAC : ${combinaisons.length} combinaisons de réponses, ${titres.size} conseils différents`);
console.log(`Économies PAC : ${nbEco} combinaisons de valeurs`);
console.log(`Fiche PAC air/eau : ${nbKits} combinaisons de réponses (recommandation + liste de matériel)`);
if (process.argv.includes('--details')) [...titres].sort((x, y) => y[1] - x[1]).forEach(([t, n]) => console.log(`  ${String(n).padStart(6)}  ${t}`));
console.log(erreurs.length + ' erreur(s)'); erreurs.filter(Boolean).forEach(e => console.log(' - ' + e));
process.exit(erreurs.length ? 1 : 0);
