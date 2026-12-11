import { useState } from 'react';
import { codesErreur, QUI } from '../moteur/index.js';

const compact = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[\s\-_.\/]/g, '');

/** Codes erreur par marque, avec filtre insensible aux tirets, points et espaces */
export default function CodesErreur({ cat, marque: marqueInit, code: codeInit }) {
  const SET = codesErreur(cat);
  const marques = SET ? Object.keys(SET) : [];
  const [marque, setMarque] = useState(marques.includes(marqueInit) ? marqueInit : marques[0]);
  const [q, setQ] = useState(codeInit || '');
  if (!SET) return null;
  const B = SET[marque] || SET[marques[0]];
  const led = /Vert|Rouge/.test(B.list[0][0]);
  const cq = compact(q);
  const liste = B.list.filter(([c, m, , a]) => {
    if (!cq) return true;
    const codes = String(c).split(/\s*\/\s*|\s+ou\s+/).map(compact);
    return codes.some(x => x.startsWith(cq)) || (q.length > 2 && compact(c + m + a).includes(cq));
  });
  return (
    <section className="card" aria-labelledby="h-codes">
      <div className="cardhead"><h2 className="cardtitle" id="h-codes">{led ? 'Voyants et codes par marque' : 'Codes erreur par marque'}</h2></div>
      <div className="seg brandseg" role="group" aria-label="Marque">
        {marques.map(x => <button type="button" key={x} aria-pressed={x === marque} onClick={() => { setMarque(x); setQ(''); }}>{x}</button>)}
      </div>
      <label className="codesearch"><span>{led ? 'Voyant ou code' : 'Code affiché'}</span>
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={'ex. ' + B.list[Math.min(2, B.list.length - 1)][0]} autoComplete="off" />
      </label>
      <p className="qhint" style={{ margin: 0 }}><b>Lire le code :</b> {B.read}</p>
      <div className="codelist">
        {liste.map(([c, m, w, a]) => (
          <div className="coderow" key={c}>
            <span className={'codebadge' + (c.length > 6 ? ' long' : '')}>{c}</span>
            <div><b>{m}</b><p>{a}</p></div>
            <span className={'who ' + QUI[w][1]}>{QUI[w][0]}</span>
          </div>
        ))}
        {!liste.length && <p className="qhint">Code absent de cette liste : vérifier la marque, ou la notice du modèle.</p>}
      </div>
      <p className="qhint" style={{ margin: 0 }}>Avant tout : couper 5 à 10 min et relancer une seule fois. La notice du modèle fait foi. Source : <a href={B.src[1]} target="_blank" rel="noopener">{B.src[0]} ↗</a></p>
    </section>
  );
}
