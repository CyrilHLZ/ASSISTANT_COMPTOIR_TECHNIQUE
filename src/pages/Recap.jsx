import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useStore } from '../store.jsx';
import { famille, fiche } from '../moteur/index.js';
import { copier, telecharger } from '../outils.js';

/** Articles identiques regroupés : la liste de prélèvement (quantité + désignation) */
export function listePrelevement(blocs) {
  const m = new Map();
  blocs.forEach(b => b.lignes.forEach(l => {
    const k = l.nom.toLowerCase() + '|' + l.unite;
    const e = m.get(k) || { nom: l.nom, unite: l.unite, qte: 0, inconnu: false };
    if (l.qte === '' || l.qte == null) e.inconnu = true; else e.qte += +l.qte;
    m.set(k, e);
  }));
  return [...m.values()].map(e => ({ ...e, texte: e.qte ? String(+e.qte.toFixed(2)).replace('.', ',') + (e.inconnu ? ' +' : '') : '?' }));
}

const entete = d => [d.client && 'Client : ' + d.client, d.chantier && 'Chantier : ' + d.chantier, 'Date : ' + d.date].filter(Boolean);
const libelle = d => (d.partage ? '⇄ ' : '') + (d.client || 'Client sans nom') + (d.chantier ? ' · ' + d.chantier : '') + ` (${d.blocs.length} bloc${d.blocs.length > 1 ? 's' : ''})`;

export default function Recap() {
  const { dossiers, courant: d, dispatch, equipe } = useStore();
  const [total, setTotal] = useState(false);
  const [msg, setMsg] = useState('');
  const [confirmer, setConfirmer] = useState(false);
  const aller = useNavigate();
  const liste = listePrelevement(d.blocs);

  const texte = () => ['RÉCAPITULATIF', ...entete(d), '',
    ...d.blocs.flatMap(b => [`--- ${fiche(b.fiche)?.name || ''}${b.piece ? ' · ' + b.piece : ''} : ${b.titre}`, ...b.lignes.map(l => `  ${l.qte === '' ? '?' : l.qte} ${l.unite}  ${l.nom}`), ''])].join('\n');
  const csv = () => {
    const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    return '﻿' + entete(d).map(q).join(';') + '\n' + [['Qté', 'Unité', 'Désignation'].map(q).join(';'), ...liste.map(l => [l.texte, l.unite, l.nom].map(q).join(';'))].join('\n');
  };
  const envoyer = async () => {
    const titre = 'Récapitulatif' + (d.client ? ' — ' + d.client : '');
    if (navigator.share) { try { await navigator.share({ title: titre, text: texte() }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    location.href = 'mailto:?subject=' + encodeURIComponent(titre) + '&body=' + encodeURIComponent(texte());
  };
  const flash = t => { setMsg(t); setTimeout(() => setMsg(''), 2500); };

  return (
    <>
      <div className="cphead"><div><h1>Récapitulatif</h1><p className="qhint" style={{ margin: 0 }}>{d.blocs.length} bloc{d.blocs.length > 1 ? 's' : ''} · {liste.length} article{liste.length > 1 ? 's' : ''}</p></div></div>
      <div className="cpgrid">
        <div className="cplist">
          {d.blocs.length === 0 ? (
            <section className="card cpempty"><div className="halo"><Icone nom="box" /></div><b>Ce dossier est vide</b>
              <p className="qhint">Ouvre une fiche, règle l'équipement complémentaire, puis « Ajouter au récapitulatif ».</p>
              <Link className="btn" to="/">Commencer un conseil</Link></section>
          ) : (
            <>
              <div className="seg" role="group" aria-label="Affichage" style={{ alignSelf: 'flex-start' }}>
                <button type="button" aria-pressed={!total} onClick={() => setTotal(false)}>Par bloc</button>
                <button type="button" aria-pressed={total} onClick={() => setTotal(true)}>Liste de prélèvement</button>
              </div>
              {total ? (
                <section className="card"><table className="rtable"><thead><tr><th className="num">Qté</th><th>Unité</th><th>Désignation</th></tr></thead>
                  <tbody>{liste.map(l => <tr key={l.nom + l.unite}><td className="num">{l.texte}</td><td>{l.unite}</td><td>{l.nom}</td></tr>)}</tbody></table></section>
              ) : d.blocs.map((b, i) => {
                const f = famille(b.famille);
                return (
                  <section className="card rsec" key={i} style={{ '--c': f?.c }}>
                    <div className="rsechead">
                      <div><b>{fiche(b.fiche)?.name}{b.piece ? ' · ' + b.piece : ''}</b><small>{b.titre}</small></div>
                      {b.outil ? <span className="qhint" style={{ margin: 0 }}>Outil</span> : <button type="button" className="ghost sm" onClick={() => aller(`/fiche/${b.fiche}?bloc=${i}`)}>Modifier</button>}
                      <button type="button" className="iconbtn" aria-label="Retirer ce bloc" onClick={() => dispatch({ type: 'retirerBloc', index: i })}><Icone nom="x" /></button>
                    </div>
                    <table className="rtable"><thead><tr><th>Désignation</th><th className="num">Qté</th><th>Unité</th><th></th></tr></thead>
                      <tbody>{b.lignes.map((l, j) => (
                        <tr key={j}><td>{l.nom}</td>
                          <td className="num"><input type="number" min="0" step="1" value={l.qte} aria-label="Quantité" onChange={e => dispatch({ type: 'quantite', bloc: i, ligne: j, qte: e.target.value === '' ? '' : +e.target.value })} /></td>
                          <td>{l.unite}</td>
                          <td><button type="button" className="iconbtn sm" aria-label="Retirer la ligne" onClick={() => dispatch({ type: 'retirerLigne', bloc: i, ligne: j })}><Icone nom="x" /></button></td></tr>
                      ))}</tbody></table>
                  </section>
                );
              })}
            </>
          )}
        </div>
        <aside className="card cpsum" aria-label="Dossier">
          <div className="rcdos">
            <label>Dossier client
              <select value={d.id} onChange={e => dispatch({ type: 'choisir', id: +e.target.value })}>
                {dossiers.liste.map(x => <option key={x.id} value={x.id}>{libelle(x)}</option>)}
              </select></label>
            <button type="button" className="btn sec" onClick={() => dispatch({ type: 'nouveau' })}><Icone nom="plus" />Nouveau client</button>
          </div>
          <Equipe d={d} dossiers={dossiers} equipe={equipe} dispatch={dispatch} />
          <div className="rcmeta">
            {[['client', 'Client', 'Nom ou entreprise'], ['chantier', 'Chantier', 'Adresse ou référence'], ['date', 'Date', '']].map(([k, lab, ph]) => (
              <label key={k}>{lab}<input value={d[k]} placeholder={ph} onChange={e => dispatch({ type: 'infos', infos: { [k]: e.target.value } })} /></label>
            ))}
          </div>
          <button type="button" className="btn" disabled={!d.blocs.length} onClick={() => copier(texte()).then(() => flash('Récapitulatif copié.'))}><Icone nom="copy" />Copier le récapitulatif</button>
          <div className="rcact">
            <button type="button" className="btn sec" disabled={!d.blocs.length} onClick={() => { telecharger(`recap-${(d.client || 'comptoir').replace(/[^\w-]+/g, '_')}.csv`, csv()); flash('Fichier Excel (CSV) téléchargé.'); }}><Icone nom="list" />Excel</button>
            <button type="button" className="btn sec" disabled={!d.blocs.length} onClick={() => window.print()}><Icone nom="list" />Imprimer</button>
            <button type="button" className="btn sec" disabled={!d.blocs.length} onClick={envoyer}><Icone nom="move" />Envoyer</button>
          </div>
          <button type="button" className="btn sec" disabled={!d.blocs.length} onClick={() => copier(['Qté\tUnité\tDésignation', ...liste.map(l => `${l.texte}\t${l.unite}\t${l.nom}`)].join('\n')).then(() => flash('Liste de prélèvement copiée (collable dans l\'ERP).'))}><Icone nom="list" />Copier la liste de prélèvement</button>
          <button type="button" className="btn sec danger" onClick={async () => { if (confirmer) { setConfirmer(false); await equipe.supprimer(d); } else setConfirmer(true); }}>{confirmer ? (d.partage ? 'Confirmer : supprimer pour toute l\'équipe' : 'Confirmer : supprimer ce dossier') : 'Supprimer ce dossier'}</button>
          <span className="toast" aria-live="polite">{msg}</span>
          <p className="qhint" style={{ margin: 0 }}>{d.partage ? 'Dossier partagé : visible et modifiable par toute l\'équipe.' : 'Ce dossier reste enregistré dans ce navigateur.'}</p>
        </aside>
      </div>
    </>
  );
}

const ETATS = { connexion: 'Connexion…', ok: 'Synchronisé', envoi: 'Envoi…', horsligne: 'Hors ligne' };

/** Partage d'équipe : connexion par code, partage du dossier courant, dossiers des collègues */
function Equipe({ d, dossiers, equipe, dispatch }) {
  const [code, setCode] = useState('');
  const locaux = new Set(dossiers.liste.map(x => x.id));
  const autres = equipe.liste.filter(x => !locaux.has(+x.id));

  if (!equipe.code) return (
    <form className="rceq" onSubmit={e => { e.preventDefault(); if (code.trim()) equipe.connecter(code).then(ok => ok && setCode('')); }}>
      <b>Partage d'équipe</b>
      <label>Code d'équipe<input value={code} onChange={e => setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck="false" /></label>
      <button type="submit" className="btn sec" disabled={!code.trim() || equipe.etat === 'connexion'}>{equipe.etat === 'connexion' ? 'Connexion…' : 'Se connecter'}</button>
      {equipe.message && <span className="rceqerr" role="alert">{equipe.message}</span>}
    </form>
  );
  return (
    <div className="rceq">
      <div className="rceqtete"><b>Partage d'équipe</b>
        <span className={'rceqetat ' + equipe.etat} title={equipe.message}>{ETATS[equipe.etat] || ''}</span></div>
      {equipe.message && <span className="rceqerr" role="alert">{equipe.message}</span>}
      {d.partage
        ? <p className="qhint" style={{ margin: 0 }}>Ce dossier est partagé avec l'équipe.</p>
        : <button type="button" className="btn sec" onClick={() => dispatch({ type: 'partager' })}><Icone nom="move" />Partager ce dossier avec l'équipe</button>}
      {autres.length > 0 && (
        <details className="rceqliste">
          <summary>Dossiers de l'équipe ({autres.length})</summary>
          {autres.map(x => (
            <button type="button" key={x.id} className="ghost sm" onClick={() => equipe.ouvrir(x.id)}>
              <span>{x.client || 'Client sans nom'}{x.chantier ? ' · ' + x.chantier : ''}</span>
              <small>{x.nb} bloc{x.nb > 1 ? 's' : ''} · {new Date(x.maj).toLocaleDateString('fr-FR')}</small>
            </button>
          ))}
        </details>
      )}
      <div className="rceqbas">
        <button type="button" className="ghost sm" onClick={equipe.actualiser}>Actualiser</button>
        <button type="button" className="ghost sm" onClick={equipe.deconnecter}>Se déconnecter</button>
      </div>
    </div>
  );
}
