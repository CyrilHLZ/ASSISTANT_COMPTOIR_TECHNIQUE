import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { familles, fichesDe, fiche, descriptionFamille } from '../moteur/index.js';
import { useStore } from '../store.jsx';

export default function Catalogue() {
  const { courant } = useStore();
  const fams = familles();
  const nf = fams.reduce((s, f) => s + fichesDe(f.id).length, 0);
  return (
    <>
      <div className="pagehead"><div><h1>Catalogue</h1><p className="qhint" style={{ margin: 0 }}>{fams.filter(f => fichesDe(f.id).length).length} familles · {nf} fiches conseil.</p></div></div>
      <div className="famgrid">
        {fams.map(f => {
          const subs = fichesDe(f.id), n = subs.length;
          const contenu = (
            <>
              <span className="ftop"><span className="fic"><Icone nom={f.i} /></span><span className="fcount">{n ? `${n} fiche${n > 1 ? 's' : ''}` : 'À venir'}</span></span>
              <span className="ftxt"><b>{f.name}</b><small>{descriptionFamille(f.id)}</small></span>
              <span className="fcount2">{n ? `${n} fiche${n > 1 ? 's' : ''}` : 'À venir'}</span>
              {n > 0 && <span className="fchips">{subs.slice(0, 4).map(k => <i key={k}>{fiche(k).name}</i>)}{n > 4 && <i>+{n - 4}</i>}</span>}
              <span className="fgo">Ouvrir <Icone nom="chevr" /></span>
            </>
          );
          return n
            ? <Link key={f.id} to={`/famille/${f.id}`} className="famtile" style={{ '--c': f.c }}>{contenu}</Link>
            : <div key={f.id} className="famtile soon" style={{ '--c': f.c }}>{contenu}</div>;
        })}
      </div>
      <section className="card">
        <p className="cardtitle" style={{ margin: 0 }}>Outils transverses</p>
        <div className="shortgrid">
          <Link className="short" to="/atelier/tableau"><Icone nom="shield" /><span><b>Créer un tableau électrique</b><small>Circuits, rangées, nomenclature</small></span></Link>
          <Link className="short" to="/atelier/plan3d"><Icone nom="box" /><span><b>Schéma 3D</b><small>Maquette, plan 2D, circuits</small></span></Link>
          <Link className="short" to="/atelier/outils"><Icone nom="wrench" /><span><b>Outils et repères</b><small>Calculs, sections, diamètres, filetages</small></span></Link>
          <Link className="short" to="/substitutions"><Icone nom="move" /><span><b>Produits de substitution</b><small>Rupture de stock : que proposer</small></span></Link>
          <Link className="short" to="/recap"><Icone nom="list" /><span><b>Récapitulatif</b><small>{courant.blocs.length} bloc{courant.blocs.length > 1 ? 's' : ''}{courant.client ? ' · ' + courant.client : ''}</small></span></Link>
        </div>
      </section>
    </>
  );
}
