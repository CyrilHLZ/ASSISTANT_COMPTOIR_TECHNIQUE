import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icone from './Icone.jsx';
import { useStore } from '../store.jsx';
import { equipement, quantites, familleDe, STATUTS, lienTereva } from '../moteur/index.js';

/**
 * Équipement complémentaire : lignes cochées par défaut (sauf les options),
 * quantités modifiables, puis « Ajouter au récapitulatif ».
 * editIndex : numéro du bloc à mettre à jour (venu du bouton « Modifier » du récap).
 */
export default function Equipement({ cat, a, r, editIndex }) {
  const { courant, dispatch, quantiteBase } = useStore();
  const eq = equipement(cat, a, r);
  const Q = quantites(cat, r);
  const blocEdite = editIndex != null ? courant.blocs[editIndex] : null;
  const [piece, setPiece] = useState(blocEdite?.piece || '');
  const [cochage, setCochage] = useState({}); // nom → coché ou non (si modifié à la main)
  const [qtes, setQtes] = useState({});
  const [msg, setMsg] = useState(null);

  // Nouvelle recommandation → on repart des quantités calculées
  useEffect(() => { setQtes({}); setCochage({}); }, [r.title, cat]);
  if (!eq) return null;

  const lignes = eq.groups.flatMap(([, items]) => items);
  const coche = it => (it.name in cochage ? cochage[it.name] : it.s !== 'O'); // les options sont décochées au départ
  const qte = it => (qtes[it.name] !== undefined ? qtes[it.name] : it.v);
  const prises = cat === 'appareillage' && a.besoin === 'prise';

  const ajouter = () => {
    const choisies = lignes.filter(coche).map(it => ({ nom: it.name, qte: qte(it), unite: it.u })).filter(l => l.qte !== 0);
    if (!choisies.length) { setMsg('Aucune ligne cochée.'); return; }
    dispatch({ type: 'ajouterBloc', index: editIndex, bloc: { fiche: cat, famille: familleDe(cat), titre: r.title, piece: piece.trim(), lignes: choisies } });
    setMsg(blocEdite ? 'Bloc mis à jour.' : `Ajouté (${choisies.length} lignes).`);
  };

  const champ = (k, label, min = 0) => (
    <label className="qf" key={k}><span>{label}</span>
      <input type="number" min={min} step="1" value={Q[k] ?? ''} onChange={e => quantiteBase(cat, k, e.target.value)} />
    </label>
  );

  return (
    <section className="card" id="kitcard" aria-labelledby="h-k">
      <div className="cardhead"><h2 className="cardtitle" id="h-k">Équipement complémentaire et quantités</h2></div>
      <div className="qfields">
        {prises ? [champ('S', 'Prises simples'), champ('D', 'Prises doubles'), champ('T', 'Prises triples')] : champ('N', "Nombre d'appareils / points", 1)}
        {champ('L', 'Longueur de câble / tube (m)')}
      </div>
      <p className="qhint" style={{ margin: 0 }}>Décoche ce que le client a déjà ; les quantités se modifient ligne par ligne. Kit habituel : <b>{eq.k.kit.t}</b>.</p>
      <div className="kgrid">
        {eq.groups.map(([g, items]) => (
          <div className="kgroup" key={g}>
            <p className="sub" style={{ marginBottom: 4 }}>{g}</p>
            {items.map(it => (
              <div className="itm" key={it.name}>
                <input type="checkbox" id={'k-' + it.name} checked={coche(it)}
                  onChange={e => setCochage(c => ({ ...c, [it.name]: e.target.checked }))} />
                <label htmlFor={'k-' + it.name}>{it.name} <a className="tvl sm" href={lienTereva(it.name)} target="_blank" rel="noopener" title="Voir sur Téréva">↗</a></label>
                <span className={'st ' + STATUTS[it.s][1]}>{STATUTS[it.s][0]}</span>
                <span className="iqty">
                  <input type="number" min="0" step="1" aria-label={'Quantité : ' + it.name} value={qte(it)}
                    onChange={e => setQtes(q => ({ ...q, [it.name]: e.target.value === '' ? '' : +e.target.value }))} />
                  <span>{it.u}</span>
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="addrow">
        <label className="qf grow"><span>Pièce / repère (facultatif)</span>
          <input type="text" placeholder="ex. Salon, Cuisine, Chambre 1" value={piece} onChange={e => setPiece(e.target.value)} />
        </label>
        <button type="button" className="btn" id="addcart" onClick={ajouter}><Icone nom="box" />{blocEdite ? 'Mettre à jour le bloc' : 'Ajouter au récapitulatif'}</button>
        {msg && <span className="toast" aria-live="polite">{msg} <Link to="/recap" className="linkbtn">Voir le récap</Link></span>}
      </div>
    </section>
  );
}
