import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { PRODUITS } from '../fonctionnement/produits.js';

// Assistant IA local : la page parle directement au serveur Ollama installé sur le PC (aucun hébergeur).
const CLE = 'assistantIA';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
const sansAccent = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const VIDES = new Set('avec dans pour quoi quel quelle quels quelles comment est-ce cest elle elles sont mais plus moins faut peut avoir etre fait faire tout tous toute aussi donc alors sur sous chez client mon mes son ses une des les leur leurs entre comme quand pourquoi'.split(' '));

// Index des fiches Fonctionnement pour retrouver celles qui parlent de la question
const INDEX = PRODUITS.map(p => ({
  p,
  nom: sansAccent(p.nom),
  txt: sansAccent([p.resume, ...p.etapes, ...p.elements.flat(), ...p.choisir, ...p.pannes.flat(), ...(p.modeles || []).flat(), ...(p.compatible || [])].join(' '))
}));
// Score de chaque fiche : les mots rares (cuisson, groupe…) comptent plus que les mots courants (câble, eau…)
const idf = m => { const df = INDEX.filter(f => f.nom.includes(m) || f.txt.includes(m)).length; return df ? Math.log(INDEX.length / df) : 0; };
function fichesPour(question, n = 3) {
  const mots = [...new Set(sansAccent(question).split(/[^a-z0-9]+/).filter(m => m.length >= 3 && !VIDES.has(m)))]
    .map(m => (m.length > 5 && m.endsWith('s') ? m.slice(0, -1) : m)); // pluriels simples
  if (!mots.length) return [];
  const poids = mots.map(m => [m, idf(m)]);
  return INDEX.map(({ p, nom, txt }) => {
    let s = 0;
    for (const [m, w] of poids) { if (nom.includes(m)) s += 2 * w; if (txt.includes(m)) s += w; }
    return [s, p];
  }).filter(([s]) => s >= 2.5).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, p]) => p);
}
const resumeFiche = p => [
  `## ${p.nom}`,
  p.resume,
  'Fonctionnement : ' + p.etapes.join(' ; '),
  p.carac && 'Caractéristiques : ' + p.carac.map(([a, b]) => `${a} : ${b}`).join(' ; '),
  'Choisir : ' + p.choisir.join(' ; '),
  p.compatible && 'Compatible : ' + p.compatible.join(' ; '),
  'Pannes : ' + p.pannes.map(([s, c, r]) => `${s} → ${c} → ${r}`).join(' ; '),
  'Produits associés : ' + p.avec.join(', ')
].filter(Boolean).join('\n');

const CONSIGNE = `Tu es l'assistant technique d'un comptoir de matériel électrique, plomberie, chauffage, ventilation, photovoltaïque et sécurité.
Tu aides un vendeur à répondre à des clients particuliers et professionnels.
Réponds en français, simplement et brièvement, avec des listes courtes si utile.
La sécurité passe d'abord : rappelle de couper le courant ou l'eau quand c'est pertinent, et oriente vers un professionnel qualifié pour le gaz, les fluides frigorigènes ou les travaux dangereux.
Si tu n'es pas sûr d'une valeur normative (norme, calibre, section, distance), dis-le et conseille de vérifier la norme ou la notice.
N'invente pas de références de produits ni de marques.`;

export default function Assistant() {
  const init = lire();
  const [url, setUrl] = useState(init.url || 'http://localhost:11434');
  const [modele, setModele] = useState(init.modele || '');
  const [fiches, setFiches] = useState(init.fiches !== false);
  const [modeles, setModeles] = useState([]);
  const [etat, setEtat] = useState('test'); // test | ok | ko
  const [msgs, setMsgs] = useState(() => { try { return JSON.parse(sessionStorage.getItem(CLE + 'Msgs')) || []; } catch { return []; } });
  const [q, setQ] = useState('');
  const [encours, setEncours] = useState(false);
  const stop = useRef(null);
  const bas = useRef(null);

  useEffect(() => { localStorage.setItem(CLE, JSON.stringify({ url, modele, fiches })); }, [url, modele, fiches]);
  useEffect(() => { if (!encours) sessionStorage.setItem(CLE + 'Msgs', JSON.stringify(msgs)); }, [msgs, encours]);
  useEffect(() => { if (msgs.length) bas.current?.scrollIntoView({ block: 'end' }); }, [msgs]);

  const tester = async () => {
    setEtat('test');
    try {
      const r = await fetch(url.replace(/\/$/, '') + '/api/tags');
      const j = await r.json();
      const liste = j.models || [], noms = liste.map(m => m.name);
      setModeles(noms);
      // par défaut : un Mistral, sinon le plus gros modèle qui tient dans 6 Go de carte graphique
      const choix = liste.find(m => /mistral/i.test(m.name)) || liste.filter(m => m.size < 6e9 && !/coder|embed/i.test(m.name)).sort((x, y) => y.size - x.size)[0] || liste[0];
      if (choix && !noms.includes(modele)) setModele(choix.name);
      setEtat('ok');
    } catch { setEtat('ko'); }
  };
  useEffect(() => { tester(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const envoyer = async e => {
    e?.preventDefault();
    const question = q.trim();
    if (!question || encours || !modele) return;
    const utilisees = fiches ? fichesPour(question + ' ' + (msgs.filter(m => m.role === 'user').slice(-1)[0]?.content || '')) : [];
    // Les fiches vont juste avant la question : les petits modèles les suivent mieux ainsi
    const avecFiches = utilisees.length
      ? 'Fiches de référence du comptoir. Quand elles donnent une valeur (section, calibre, pression…), reprends-la telle quelle et ne l\'invente pas :\n\n' + utilisees.map(resumeFiche).join('\n\n') + '\n\nQuestion : ' + question
      : question;
    const historique = [...msgs, { role: 'user', content: question }];
    setMsgs([...historique, { role: 'assistant', content: '', fiches: utilisees.map(p => [p.id, p.nom]) }]);
    setQ(''); setEncours(true);
    const ctrl = new AbortController(); stop.current = ctrl;
    const ajoute = t => setMsgs(m => { const c = m.slice(); const d = c[c.length - 1]; c[c.length - 1] = { ...d, content: d.content + t }; return c; });
    try {
      const rep = await fetch(url.replace(/\/$/, '') + '/api/chat', {
        method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modele, stream: true, options: { temperature: 0.2, num_ctx: 8192 },
          messages: [{ role: 'system', content: CONSIGNE }, ...msgs.slice(-8).map(({ role, content }) => ({ role, content })), { role: 'user', content: avecFiches }]
        })
      });
      if (!rep.ok) throw new Error('Ollama a répondu ' + rep.status + ' : ' + (await rep.text()).slice(0, 200));
      const lecteur = rep.body.getReader(), dec = new TextDecoder();
      let reste = '';
      for (;;) {
        const { done, value } = await lecteur.read();
        if (done) break;
        reste += dec.decode(value, { stream: true });
        const lignes = reste.split('\n'); reste = lignes.pop();
        for (const l of lignes) if (l.trim()) { const j = JSON.parse(l); if (j.error) throw new Error(j.error); if (j.message?.content) ajoute(j.message.content); }
      }
    } catch (err) {
      if (err.name !== 'AbortError') { ajoute('\n\n⚠ ' + (err.message === 'Failed to fetch' ? 'Impossible de joindre Ollama (voir la mise en route plus bas).' : err.message)); setEtat(s => (err.message === 'Failed to fetch' ? 'ko' : s)); }
    } finally { setEncours(false); stop.current = null; }
  };

  const ok = etat === 'ok';
  return (
    <>
      <div className="pagehead"><div><h1>Assistant IA</h1>
        <p className="qhint" style={{ margin: 0 }}>Un modèle d'IA qui tourne sur ton PC avec Ollama : gratuit, sans hébergeur, rien ne sort de la machine. Il s'appuie sur les fiches Fonctionnement.</p></div></div>

      <section className="card iaconf">
        <div className={'iaetat ' + etat}>
          <span className="pt" />
          {etat === 'test' && 'Recherche d\'Ollama…'}
          {etat === 'ok' && `Ollama connecté (${modeles.length} modèle${modeles.length > 1 ? 's' : ''})`}
          {etat === 'ko' && 'Ollama injoignable depuis cette page'}
        </div>
        <label>Adresse<input value={url} onChange={e => setUrl(e.target.value)} onBlur={tester} spellCheck="false" /></label>
        <label>Modèle
          <select value={modele} onChange={e => setModele(e.target.value)} disabled={!modeles.length}>
            {!modeles.length && <option value="">—</option>}
            {modeles.map(m => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label className="iacase"><input type="checkbox" checked={fiches} onChange={e => setFiches(e.target.checked)} />Utiliser les fiches</label>
        <button type="button" className="ghost sm" onClick={tester}>Tester</button>
      </section>

      {(etat === 'ko' || (ok && !modeles.length)) && (
        <section className="card">
          <h2 className="cardtitle">Mise en route (une seule fois)</h2>
          <ol className="iaaide">
            <li>Installer Ollama depuis <a href="https://ollama.com/download" target="_blank" rel="noopener">ollama.com/download</a>.</li>
            <li>Télécharger un modèle, dans un terminal : <code>ollama pull mistral</code> (≈ 4 Go ; avec 6 Go de carte graphique, les modèles 7–8 B tournent bien).</li>
            <li>Autoriser cette page : variable d'environnement Windows <code>OLLAMA_ORIGINS</code> = <code>{location.origin}</code>
              <br /><span className="qhint">PowerShell : <code>setx OLLAMA_ORIGINS "{location.origin}"</code></span></li>
            <li>Quitter Ollama (icône près de l'horloge) puis le relancer, et cliquer sur « Tester ».</li>
            <li>Si Chrome demande l'accès aux appareils du réseau local, accepter.</li>
          </ol>
          <p className="qhint">Ça ne fonctionne que sur le PC où Ollama est installé. Firefox et Chrome acceptent qu'une page en https appelle <code>localhost</code> ; Safari, non.</p>
        </section>
      )}

      <section className="card iachat">
        {!msgs.length && (
          <div className="iavide">
            <p>Exemples de questions :</p>
            {['Mon différentiel saute quand il pleut, que vérifier ?', 'Quelle section de câble pour une plaque de cuisson à 15 m du tableau ?', 'Le groupe de sécurité du cumulus coule à chaque chauffe', 'PAC air/eau avec des vieux radiateurs fonte : bonne idée ?'].map(t => (
              <button key={t} type="button" className="qchip" onClick={() => setQ(t)}>{t}</button>
            ))}
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={'iamsg ' + m.role}>
            <div className="iabulle">{m.content || (encours && i === msgs.length - 1 ? <span className="iaattente">…</span> : '')}</div>
            {m.fiches?.length > 0 && <div className="iafiches">Fiches utilisées : {m.fiches.map(([id, nom]) => <Link key={id} to={'/fonctionnement/' + id}>{nom}</Link>)}</div>}
          </div>
        ))}
        <div ref={bas} />
        <form className="iasaisie" onSubmit={envoyer}>
          <textarea rows="2" value={q} onChange={e => setQ(e.target.value)} placeholder={ok ? 'Pose ta question…' : 'Ollama n\'est pas connecté'}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) envoyer(e); }} />
          {encours
            ? <button type="button" className="btn" onClick={() => stop.current?.abort()}>Arrêter</button>
            : <button type="submit" className="btn" disabled={!q.trim() || !modele}>Envoyer</button>}
          {msgs.length > 0 && !encours && <button type="button" className="ghost sm" onClick={() => setMsgs([])}>Effacer</button>}
        </form>
      </section>
      <p className="qhint">L'IA peut se tromper, surtout sur les chiffres : les fiches, la notice du fabricant et les normes font foi.</p>
    </>
  );
}
