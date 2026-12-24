import { Link, useParams, Navigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { famille, fichesDe, fiche, repere, descriptionFamille } from '../moteur/index.js';

export default function Famille() {
  const { id } = useParams();
  const f = famille(id);
  if (!f) return <Navigate to="/" replace />;
  const subs = fichesDe(id);
  return (
    <>
      <div className="cphead"><nav className="crumbs"><Link to="/">Catalogue</Link> › <span>{f.name}</span></nav></div>
      <section className="famhero" style={{ '--c': f.c }}>
        <span className="fic big"><Icone nom={f.i} /></span>
        <div><h1>{f.name}</h1><p>{descriptionFamille(id)}</p><span className="badge">{subs.length} catégorie{subs.length > 1 ? 's' : ''}</span></div>
      </section>
      <div className="subgrid">
        {id === 'ccv' && (
          <article className="subcard" style={{ '--c': f.c }}>
            <Link className="submain" to="/choix-pac"><span className="sic"><Icone nom="spark" /></span><span><b>Quelle PAC pour ce client ?</b><small>Assistant de choix : air/eau, hybride, géothermie, air/air ou chauffe-eau thermodynamique</small></span><span className="chev"><Icone nom="chevr" /></span></Link>
          </article>
        )}
        {subs.map(k => {
          const m = repere(k), C = fiche(k);
          return (
            <article className="subcard" key={k} style={{ '--c': f.c }}>
              <Link className="submain" to={`/fiche/${k}`}><span className="sic"><Icone nom={m.i} /></span><span><b>{C.name}</b><small>{m.sub}</small></span><span className="chev"><Icone nom="chevr" /></span></Link>
              <dl><div><dt>Repère clé</dt><dd>{m.key}</dd></div><div><dt>Norme</dt><dd>{m.norm || 'NF C 15-100'}</dd></div></dl>
              <div className="subacts">
                <Link className="ghost sm" to={`/fiche/${k}`}><Icone nom="list" />Choisir · {C.questions.length} questions</Link>
                <Link className="ghost sm" to={`/fiche/${k}?mode=probleme`}><Icone nom="wrench" />Dépannage · {C.problems.length} pannes</Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
