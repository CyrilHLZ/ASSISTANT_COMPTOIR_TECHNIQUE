import { useEffect, useState } from 'react';

/** Champ texte ou nombre : on peut le vider pendant la frappe, la valeur est validée dès qu'elle est lisible
 *  (nombre) ou en quittant le champ (texte). */
export default function Saisie({ valeur, valider, type = 'number', min = 0, ...props }) {
  const [v, setV] = useState(String(valeur ?? ''));
  useEffect(() => { setV(String(valeur ?? '')); }, [valeur]);
  const nombre = type === 'number';
  const changer = e => {
    const x = e.target.value;
    setV(x);
    if (nombre && x !== '' && !isNaN(+x)) valider(Math.max(min, +x));
  };
  const quitter = () => {
    if (nombre) { if (v === '' || isNaN(+v)) setV(String(valeur ?? '')); }
    else if (v.trim() && v !== valeur) valider(v.trim());
    else setV(String(valeur ?? ''));
  };
  return <input {...props} type={type} min={nombre ? min : undefined} value={v} onChange={changer} onBlur={quitter}
    onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />;
}

/** Vue 3D du moteur montée dans une boîte vide : monter(boîte) dessine, démonter() libère la carte graphique.
 *  La vue est redessinée quand « cle » change (avec un court délai pendant la frappe). */
export function useVue3D(ref, cle, monter, demonter, delai = 250) {
  useEffect(() => {
    const t = setTimeout(() => { if (ref.current) monter(ref.current); }, delai);
    return () => { clearTimeout(t); demonter(); };
  }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps
}
