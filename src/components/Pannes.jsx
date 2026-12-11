import { useState } from 'react';
import Icone from './Icone.jsx';
import { fiche, TAGS, lienTereva } from '../moteur/index.js';

/** Dépannage : le client dit… → questions, causes probables, produits */
export default function Pannes({ cat, pidInit }) {
  const C = fiche(cat);
  const [tags, setTags] = useState(new Set());
  const [pid, setPid] = useState(pidInit ?? 0);
  const liste = C.problems.map((p, i) => ({ p, i })).filter(({ p }) => !tags.size || p.tags.some(t => tags.has(t)));
  const utilises = TAGS.filter(t => C.problems.some(p => p.tags.includes(t)));
  const p = C.problems[pid];
  const basculeTag = t => setTags(s => { const n = new Set(s); n.has(t) ? n.delete(t) : n.add(t); return n; });

  return (
    <>
      <section className="card" aria-labelledby="h-p">
        <div className="cardhead"><h2 className="cardtitle" id="h-p">Le client dit…</h2></div>
        <div className="tagrow"><span>Filtrer :</span>{utilises.map(t => <button type="button" key={t} className="tag" aria-pressed={tags.has(t)} onClick={() => basculeTag(t)}>{t}</button>)}</div>
        <div className="qchips">
          {liste.length ? liste.map(({ p, i }) => (
            <button type="button" key={i} className={'qchip' + (p.safety ? ' safety' : '')} aria-pressed={i === pid} onClick={() => setPid(i === pid ? -1 : i)}>{p.t}</button>
          )) : <p className="empty">Aucun problème avec ces filtres.</p>}
        </div>
      </section>
      {p ? (
        <section className="card reco" aria-labelledby="h-d">
          <div className="recohead"><div className="avatar"><Icone nom="wrench" /></div><div><small>Dépannage · {C.name}</small><h2 id="h-d">{p.t}</h2><p>{p.tags.join(' · ')}</p></div></div>
          {p.safety && <div className="alert danger"><Icone nom="alert" /><span><b>Sécurité :</b> conseiller au client de couper le circuit concerné et de faire intervenir un professionnel.</span></div>}
          <div><p className="sub">1 · Questions à poser</p><div className="checks">{p.ask.map((q, j) => <label key={j}><input type="checkbox" />{q}</label>)}</div></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p className="sub">2 · Causes probables, de la plus fréquente à la plus rare</p>
            {p.causes.map(([c, v, s], j) => (
              <div className="cause" key={j}><div className="n">{j + 1}</div><b>{c}</b><div className="row"><em>Vérifier</em>{v}</div><div className="row"><em>Solution</em>{s}</div></div>
            ))}
          </div>
          {p.prod.length > 0 && <div><p className="sub" style={{ marginBottom: 8 }}>3 · Produits à proposer</p><div className="prodline">{p.prod.map(x => <a key={x} className="tvchip" href={lienTereva(x)} target="_blank" rel="noopener">{x} ↗</a>)}</div></div>}
        </section>
      ) : <section className="card"><p className="empty" style={{ margin: 0 }}>Choisis ce que dit le client dans la liste ci-dessus.</p></section>}
    </>
  );
}
