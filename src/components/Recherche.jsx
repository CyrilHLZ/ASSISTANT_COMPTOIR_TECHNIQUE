import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icone from './Icone.jsx';
import { rechercher } from '../moteur/recherche.js';

/** Barre de recherche : fiches, pannes, codes erreur, substitutions. Entrée = premier résultat. */
export default function Recherche() {
  const [q, setQ] = useState('');
  const [ouvert, setOuvert] = useState(false);
  const aller = useNavigate();
  const res = useMemo(() => rechercher(q), [q]);

  const ouvrir = r => {
    setQ(''); setOuvert(false);
    if (r.type === 'fiche') aller(`/fiche/${r.cat}`);
    else if (r.type === 'panne') aller(`/fiche/${r.cat}?mode=probleme&panne=${r.pid}`);
    else if (r.type === 'code') aller(`/fiche/${r.cat}?mode=probleme&marque=${encodeURIComponent(r.marque)}&code=${encodeURIComponent(r.code)}`);
    else if (r.type === 'subst') aller(`/substitutions?q=${encodeURIComponent(r.q)}`);
  };

  return (
    <div className="rx-search searchbar" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOuvert(false); }}>
      <label htmlFor="q"><Icone nom="search" /><span className="rx-sr">Recherche</span></label>
      <input id="q" type="search" value={q} autoComplete="off"
        placeholder="Symptôme, produit ou code (disjoncte, cumulus, F22…)"
        onChange={e => { setQ(e.target.value); setOuvert(true); }}
        onFocus={() => setOuvert(true)}
        onKeyDown={e => { if (e.key === 'Enter' && res[0]) ouvrir(res[0]); if (e.key === 'Escape') setOuvert(false); }} />
      {ouvert && q.trim().length >= 2 && (
        <div className="results open">
          {res.length ? res.map((r, i) => (
            <button type="button" key={i} onClick={() => ouvrir(r)}>
              <Icone nom={r.icone} /><span>{r.titre}<small>{r.sous}</small></span>
            </button>
          )) : <button type="button" disabled><Icone nom="dot" /><span>Aucun résultat<small>Essaie : disjoncteur saute, cumulus fuit, F22, prise dehors…</small></span></button>}
        </div>
      )}
    </div>
  );
}
