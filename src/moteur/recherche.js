// Recherche tolérante : mots vides ignorés, synonymes de comptoir, classement par score.
// Réutilise les outils du moteur (srWords, srScore, srCode, SR_KW).
import { M } from './index.js';

const norm = s => M.norm(String(s || ''));

export function rechercher(texte) {
  const brut = String(texte || '').trim();
  if (brut.length < 2) return [];
  let res = chercher(brut, false);
  if (!res.length) res = chercher(brut, true);
  return [...codes(brut), ...res].slice(0, 30);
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
  return hits.sort((a, b) => b.score - a.score);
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
  return out.slice(0, 8);
}
