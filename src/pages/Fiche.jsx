import { Link, useParams, useSearchParams, Navigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Questions from '../components/Questions.jsx';
import Recommandation from '../components/Recommandation.jsx';
import Equipement from '../components/Equipement.jsx';
import Pannes from '../components/Pannes.jsx';
import CodesErreur from '../components/CodesErreur.jsx';
import { Securite, BandeauParticulier } from '../components/Securite.jsx';
import { useStore } from '../store.jsx';
import { fiche, repere, famille, familleDe, fichesDe, recommandation } from '../moteur/index.js';

/** Page d'une fiche : « Choisir un produit » ou « Résoudre un problème » */
export default function Fiche() {
  const { cat } = useParams();
  const [params, setParams] = useSearchParams();
  const { effacer } = useStore(); // useStore() fait aussi re-rendre la page quand une réponse change
  if (!fiche(cat)) return <Navigate to="/" replace />;

  const mode = params.get('mode') === 'probleme' ? 'probleme' : 'choisir';
  const C = fiche(cat), m = repere(cat), f = famille(familleDe(cat));
  const subs = fichesDe(f.id), i = subs.indexOf(cat);
  const bloc = params.get('bloc') != null ? +params.get('bloc') : null;
  const { a, r } = recommandation(cat);

  return (
    <>
      <div className="cphead">
        <nav className="crumbs"><Link to="/">Catalogue</Link> › <Link to={`/famille/${f.id}`}>{f.name}</Link> › <span>{C.name}</span></nav>
        <span className="rx-prevnext">
          {i > 0 && <Link className="ghost sm" to={`/fiche/${subs[i - 1]}`}><Icone nom="back" />{fiche(subs[i - 1]).name}</Link>}
          {i < subs.length - 1 && <Link className="ghost sm" to={`/fiche/${subs[i + 1]}`}>{fiche(subs[i + 1]).name}<Icone nom="chevr" /></Link>}
        </span>
      </div>
      <section className="famhero fiche" style={{ '--c': f.c }}>
        <span className="fic big"><Icone nom={m.i} /></span>
        <div><small className="kick">{f.name}</small><h1>{C.name}</h1><p>{m.sub}</p><span className="badge"><Icone nom="check" />{m.norm || 'NF C 15-100 (2024)'}</span></div>
        {['pac', 'pacaa', 'clim'].includes(cat) && <Link className="ghost sm" style={{ marginLeft: 'auto' }} to="/choix-pac" title="Assistant de choix"><Icone nom="spark" />Quelle PAC ?</Link>}
        <button type="button" className="ghost sm" style={{ marginLeft: ['pac', 'pacaa', 'clim'].includes(cat) ? 0 : 'auto' }} onClick={() => effacer(cat)} title="Effacer les réponses"><Icone nom="back" />Effacer</button>
      </section>
      <div className="specstrip">{m.specs.map(([x, y]) => <div key={x}><span>{x}</span><b>{y}</b></div>)}</div>
      <div className="tabs" role="group" aria-label="Mode">
        <button type="button" aria-pressed={mode === 'choisir'} onClick={() => setParams({})}><Icone nom="list" />Choisir un produit</button>
        <button type="button" aria-pressed={mode === 'probleme'} onClick={() => setParams({ mode: 'probleme' })}><Icone nom="wrench" />Résoudre un problème</button>
      </div>
      <BandeauParticulier />
      {mode === 'choisir' ? (
        <>
          <Questions cat={cat} />
          <Recommandation cat={cat} a={a} r={r} />
          <Equipement key={cat + ':' + bloc} cat={cat} a={a} r={r} editIndex={bloc} />
        </>
      ) : (
        <>
          <Securite cat={cat} />
          <CodesErreur key={cat} cat={cat} marque={params.get('marque')} code={params.get('code')} />
          <Pannes key={cat + params.get('panne')} cat={cat} pidInit={params.get('panne') != null ? +params.get('panne') : 0} />
        </>
      )}
    </>
  );
}
