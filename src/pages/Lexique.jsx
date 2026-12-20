import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { lexique } from '../moteur/index.js';

export default function Lexique() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  // mot choisi dans la recherche du haut (/lexique?q=…)
  useEffect(() => { const m = params.get('q'); if (m != null) setQ(m); }, [params]);
  const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const groupes = lexique().map(g => ({ ...g, it: g.it.filter(([k, v]) => !q || n(k + ' ' + v).includes(n(q))) })).filter(g => g.it.length);
  return (
    <>
      <div className="pagehead"><div><h1>Lexique</h1><p className="qhint" style={{ margin: 0 }}>Les mots du métier, expliqués simplement.</p></div></div>
      <label className="codesearch"><span>Chercher un mot</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="ex. AGCP, VAT, PER…" /></label>
      {groupes.map(g => (
        <section className="card" key={g.id}>
          <h2 className="cardtitle">{g.n}</h2>
          <dl className="rx-gloss">{g.it.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      ))}
    </>
  );
}
