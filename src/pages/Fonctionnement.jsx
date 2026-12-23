import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { lienTereva } from '../moteur/index.js';
import { DOMAINES, PRODUITS } from '../fonctionnement/produits.js';
import Vue3D from '../fonctionnement/Vue3D.jsx';
import Cablage from '../fonctionnement/Cablage.jsx';
import { SOURCES, RELU_MAX_MOIS, ageMois, moisLisible } from '../fonctionnement/sources.js';
import { SYMBOLES } from '../quiz/symboles.js';
import Symbole from '../quiz/Symbole.jsx';

// « Fonctionnement » : comment marchent les produits, pour les expliquer au client et bien les vendre.
const DOM = Object.fromEntries(DOMAINES.map(([id, nom, ic, c]) => [id, { id, nom, ic, c }]));
const sansAccent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const texte = p => sansAccent([p.nom, p.resume, ...p.etapes, ...p.elements.flat(), ...p.avec, ...p.pannes.flat(), ...(p.modeles || []).flat(), ...(p.compatible || [])].join(' '));

export default function Fonctionnement() {
  const { id } = useParams();
  const p = PRODUITS.find(x => x.id === id);
  return p ? <Produit p={p} /> : <Liste />;
}

function Liste() {
  const [q, setQ] = useState('');
  const [dom, setDom] = useState('');
  const index = useMemo(() => PRODUITS.map(p => [p, texte(p)]), []);
  const mots = sansAccent(q).split(/\s+/).filter(Boolean);
  const liste = index.filter(([p, t]) => (!dom || p.dom === dom) && mots.every(m => t.includes(m))).map(([p]) => p);
  return (
    <>
      <div className="cphead"><div><h1>Fonctionnement</h1>
        <p className="qhint" style={{ margin: 0 }}>Comment marchent les produits, pour les expliquer simplement : les étapes, une vue 3D, le schéma de câblage ou de raccordement, comment choisir, ce qu'on vend avec, les pannes et les questions à poser.</p></div></div>
      <section className="card fctfiltre">
        <div className="chips" role="group" aria-label="Domaines">
          <button type="button" className="chip" aria-pressed={!dom} onClick={() => setDom('')}><Icone nom="list" />Tous ({PRODUITS.length})</button>
          {DOMAINES.map(([d, nom, ic, c]) => (
            <button key={d} type="button" className="chip" aria-pressed={dom === d} style={{ '--c': c }} onClick={() => setDom(dom === d ? '' : d)}>
              <Icone nom={ic} />{nom} ({PRODUITS.filter(x => x.dom === d).length})
            </button>
          ))}
        </div>
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Chercher un produit, un élément, une panne (ex. vase, photocellule, givre)" aria-label="Chercher" />
      </section>
      {liste.length === 0 ? <p className="qhint">Aucun produit ne correspond.</p> : (
        <div className="fctgrid">
          {liste.map(x => {
            const d = DOM[x.dom];
            return (
              <Link key={x.id} to={`/fonctionnement/${x.id}`} className="card fctcard" style={{ '--c': d.c }}>
                <span className="fctic"><Icone nom={d.ic} /></span>
                <span><b>{x.nom}</b><small>{x.resume}</small></span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

function Produit({ p }) {
  const d = DOM[p.dom];
  const aller = useNavigate();
  const memes = PRODUITS.filter(x => x.dom === p.dom), i = memes.indexOf(p);
  const prec = memes[i - 1], suiv = memes[i + 1];
  // Schémas chargés à part : la liste reste légère
  const [schemas, setSchemas] = useState(null);
  useEffect(() => { import('../fonctionnement/schemas/index.js').then(m => setSchemas(m.default)); }, []);
  const sc = schemas?.[p.id];
  // Fiches « notions » : mêmes rubriques, intitulés adaptés
  const nt = p.dom === 'savoir';
  return (
    <div className="fct" style={{ '--c': d.c }}>
      <div className="cphead">
        <button type="button" className="ghost sm" onClick={() => aller('/fonctionnement')}><Icone nom="back" /><span>Tous les produits</span></button>
        <div><p className="fctdom"><Icone nom={d.ic} />{d.nom}</p><h1>{p.nom}</h1><p className="qhint" style={{ margin: 0 }}>{p.resume}</p></div>
      </div>

      <section className="card fctbref">
        <h2>En bref</h2>
        <div className="fctbref3">
          <div><b>{nt ? 'À quoi ça sert au comptoir' : 'À quoi ça sert'}</b><p>{p.resume}</p></div>
          <div><b>{nt ? 'Ce qu\'il faut retenir' : 'Comment le choisir'}</b><p>{p.choisir.slice(0, 2).join(' ; ')}</p></div>
          <div><b>{nt ? 'Concerne' : 'Compatible avec'}</b><p>{(p.compatible || p.avec).slice(0, 3).join(' ; ')}</p></div>
        </div>
      </section>

      <section className="card">
        <h2>{nt ? 'L\'essentiel' : 'Fonctionnement'}</h2>
        <ol className="fctchaine">
          {p.etapes.map((e, k) => <li key={k}><span className="n">{k + 1}</span><span>{e}</span></li>)}
        </ol>
      </section>

      {sc && (
        <div className="fctschemas">
          {sc.v3d && <section className="card"><h2>Vue en 3D</h2><Vue3D key={p.id} scene={sc.v3d} titre={p.nom} /></section>}
          {sc.cab && <section className="card"><h2>{sc.cab.titre || 'Schéma de raccordement'}</h2><Cablage key={p.id} schema={sc.cab} /></section>}
        </div>
      )}

      {p.id === 'schemaselec' && (
        <section className="card">
          <h2>Les symboles à reconnaître</h2>
          <ul className="fctsym">{SYMBOLES.map(s => <li key={s.id}><Symbole id={s.id} titre={s.nom} /><span>{s.nom}</span></li>)}</ul>
        </section>
      )}

      {p.modeles && (
        <section className="card">
          <h2>{nt ? 'Les cas à connaître' : 'Les différents modèles'}</h2>
          <dl className="fctel">{p.modeles.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>
        </section>
      )}

      <div className="fctdeux">
        <section className="card">
          <h2>{p.carac ? (nt ? 'Valeurs et repères' : 'Caractéristiques techniques') : 'Les éléments'}</h2>
          {p.carac && <dl className="fctel">{p.carac.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>}
          {p.carac && <h3 className="fcth3">{nt ? 'Vocabulaire' : 'Les éléments'}</h3>}
          <dl className="fctel">{p.elements.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>
        </section>
        <section className="card">
          <h2>{nt ? 'Au comptoir' : 'Bien choisir'}</h2>
          <ul className="fctliste">{p.choisir.map(c => <li key={c}>{c}</li>)}</ul>
          {p.compatible && <><h3 className="fcth3">{nt ? 'Concerne' : 'Compatibilité'}</h3><ul className="fctliste">{p.compatible.map(c => <li key={c}>{c}</li>)}</ul></>}
        </section>
      </div>

      {p.installation && (
        <section className="card">
          <h2>{nt ? 'En pratique' : 'Installation'}</h2>
          <ul className="fctliste">{p.installation.map(c => <li key={c}>{c}</li>)}</ul>
        </section>
      )}

      <section className="card">
        <h2>{nt ? 'Erreurs fréquentes' : 'Pannes fréquentes'}</h2>
        <div className="fcttab">
          <table className="rtable"><thead><tr>{nt ? <><th>Erreur</th><th>Conséquence</th><th>La bonne pratique</th></> : <><th>Symptôme</th><th>Cause probable</th><th>Ce qu'on propose</th></>}</tr></thead>
            <tbody>{p.pannes.map(([s, c, r]) => <tr key={s}><td>{s}</td><td>{c}</td><td>{r}</td></tr>)}</tbody></table>
        </div>
      </section>

      <div className="fctdeux">
        <section className="card">
          <h2>Questions à poser au client</h2>
          <ul className="fctliste">{p.questions.map(c => <li key={c}>{c}</li>)}</ul>
        </section>
        <section className="card fctarg">
          <h2>{nt ? 'À retenir en une phrase' : "L'argument en une phrase"}</h2>
          <p>« {p.argument} »</p>
        </section>
      </div>

      {p.avec.length > 0 && <section className="card">
        <h2>{nt ? 'Produits liés' : 'Produits complémentaires'}</h2>
        <div className="tvchips">{p.avec.map(a => <a key={a} className="tvchip" href={lienTereva(a)} target="_blank" rel="noopener" title="Chercher sur Téréva">{a}<span aria-hidden="true"> ↗</span></a>)}</div>
      </section>}

      {SOURCES[p.id] && (
        <section className="card fctsrc">
          <h2>Normes et textes de référence</h2>
          <ul className="fctliste">
            {SOURCES[p.id].map(([ref, point, relu, aConfirmer]) => (
              <li key={ref + point}>
                <b>{ref}</b> : {point}.{' '}
                <small className="fctrelu">Relu en {moisLisible(relu)}</small>
                {ageMois(relu) > RELU_MAX_MOIS && <span className="fctbadge">à relire</span>}
                {aConfirmer && <span className="fctbadge" title="Repris de l'usage courant : à valider sur le texte officiel">à confirmer</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="qhint">Repères de comptoir : la notice du fabricant et les normes font foi{SOURCES[p.id] ? ' ; vérifier l\'édition en vigueur des textes cités' : ''}.</p>
      <div className="fctnav">
        {prec ? <Link className="btn sec" to={`/fonctionnement/${prec.id}`}>← {prec.nom}</Link> : <span />}
        <Link className="btn" to={`/quiz/${p.id}`}><Icone nom="quiz" />Quiz sur cette fiche</Link>
        {suiv ? <Link className="btn sec" to={`/fonctionnement/${suiv.id}`}>{suiv.nom} →</Link> : <span />}
      </div>
    </div>
  );
}
