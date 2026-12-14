import { useState } from 'react';
import Icone from './Icone.jsx';
import { fiche, fonctionnement, lienTereva, rayonsTereva } from '../moteur/index.js';
import { nbManquantes } from './Questions.jsx';
import { copier } from '../outils.js';

/** Carte « Recommandation » : produit conseillé, valeurs clés, alertes, ce qu'il faut dire au client. */
export default function Recommandation({ cat, a, r }) {
  const [voirFonc, setVoirFonc] = useState(false);
  const [msg, setMsg] = useState('');
  const manq = nbManquantes(cat);
  const fonc = fonctionnement(cat, a);

  const texte = () => [r.title, r.why, ...r.kv.map(([k, v]) => `${k} : ${v}`), '', 'Produits :', ...r.prod.map(p => '- ' + p), ...(r.notes.length ? ['', 'À dire au client :', ...r.notes.map(n => '- ' + n)] : [])].join('\n');

  return (
    <section className="card reco" aria-labelledby="h-r">
      <div className="recohead">
        <div className="avatar"><Icone nom="spark" /></div>
        <div><small>Recommandation · {fiche(cat).name}</small><h2 id="h-r">{r.title}</h2><p>{r.why}</p></div>
        {fonc && <div className="recobtns"><button type="button" className="ghost sm" aria-pressed={voirFonc} onClick={() => setVoirFonc(v => !v)}><Icone nom="gear" />Fonctionnement</button></div>}
      </div>
      {voirFonc && fonc && (
        <div className="foncbox"><p className="sub">Comment ça marche</p><ol className="list">{fonc.s.map((x, i) => <li key={i}>{x}</li>)}</ol>
          {fonc.k?.length > 0 && <><p className="sub" style={{ marginTop: 10 }}>À retenir</p><ul className="list">{fonc.k.map((x, i) => <li key={i}>{x}</li>)}</ul></>}</div>
      )}
      {manq.length > 0 && <div className="alert"><Icone nom="alert" /><span><b>{manq.length} question{manq.length > 1 ? 's' : ''} sans réponse</b> ({manq.map(({ i }) => 'Q' + (i + 1)).join(', ')}) : calcul fait avec les valeurs par défaut.</span></div>}
      <dl className="kv">{r.kv.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {r.warns.map((w, i) => <div className="alert" key={i}><Icone nom="alert" /><span>{w}</span></div>)}
      <div className="two">
        <div>
          {r.prod.length > 0 && <><p className="sub">Produits à proposer</p><ul className="list">{r.prod.map(p => <li key={p}><a className="tvl" href={lienTereva(p)} target="_blank" rel="noopener">{p} ↗</a></li>)}</ul></>}
          {r.notes.length > 0 && <><p className="sub" style={{ marginTop: 12 }}>À dire au client</p><ul className="list">{r.notes.map((p, i) => <li key={i}>{p}</li>)}</ul></>}
        </div>
        <div><p className="sub">{r.normTitle || 'Partie électrique (NF C 15-100)'}</p><ul className="list">{r.elec.map((p, i) => <li key={i}>{p}</li>)}</ul></div>
      </div>
      {rayonsTereva(cat).length > 0 && (
        <p className="rayons"><span className="sub">Rayon Téréva</span>{rayonsTereva(cat).map(([n, u]) => <a key={u} className="tvchip" href={u} target="_blank" rel="noopener">{n} ↗</a>)}</p>
      )}
      <div className="actions">
        <button type="button" className="btn" onClick={() => copier(texte()).then(() => setMsg('Copié.'))}><Icone nom="copy" />Copier la recommandation</button>
        <span className="toast" aria-live="polite">{msg}</span>
      </div>
    </section>
  );
}
