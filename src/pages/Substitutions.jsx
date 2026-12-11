import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { substitutions, famille } from '../moteur/index.js';

/** En cas de rupture de stock : ce qui doit rester identique et quoi proposer */
export default function Substitutions() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const liste = substitutions().filter(r => !q || n(r.k + ' ' + r.crit + ' ' + r.alt.map(a => a.join(' ')).join(' ')).includes(n(q)));
  return (
    <>
      <div className="pagehead"><div><h1>Ruptures de stock</h1><p className="qhint" style={{ margin: 0 }}>Le produit manque : ce qui doit rester identique, et quoi proposer à la place.</p></div></div>
      <label className="codesearch"><span>Produit en rupture</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="ex. disjoncteur, groupe de sécurité…" /></label>
      {liste.map((r, i) => (
        <section className="card" key={i} style={{ '--c': famille(r.f)?.c }}>
          <h2 className="cardtitle">{r.k}</h2>
          <p className="qhint" style={{ margin: 0 }}><b>À garder identique :</b> {r.crit}</p>
          <ul className="list">{r.alt.map(([a, why], j) => <li key={j}><b>{a}</b> — {why}</li>)}</ul>
        </section>
      ))}
      {!liste.length && <p className="empty">Aucune substitution pour « {q} ».</p>}
    </>
  );
}
