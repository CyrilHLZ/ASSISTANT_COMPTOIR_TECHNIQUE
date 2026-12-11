import Icone from './Icone.jsx';
import { familleDe, fiche } from '../moteur/index.js';
import { useStore } from '../store.jsx';

const ELEC = ['elec', 'pv', 'connect'];
const ELEC_FICHES = ['irve', 'pac', 'pacaa', 'clim', 'plancher', 'ecs', 'chauffage', 'vmc'];

/** Encadré de sécurité en tête des pannes électriques et gaz */
export function Securite({ cat }) {
  const gaz = cat === 'gaz' || /chaudi|gaz/i.test(fiche(cat).name);
  const el = ELEC.includes(familleDe(cat)) || ELEC_FICHES.includes(cat);
  if (!gaz && !el) return null;
  return (
    <div className="alert warn safety" role="note"><Icone nom="alert" /><span>
      <b>Sécurité avant tout.</b>{' '}
      {el && "Couper au disjoncteur et vérifier l'absence de tension (VAT) avant d'ouvrir. Odeur de brûlé, câble ou prise qui chauffe, différentiel qui ressaute aussitôt : ne pas réarmer en boucle. "}
      {gaz && 'Odeur de gaz : ne rien allumer ni éteindre, fermer le robinet, aérer, sortir et appeler le 0 800 47 33 33 (GRDF, 24 h/24) ou le 112. '}
      <b>Appeler un pro</b> si : tableau ou compteur à ouvrir, panne qui revient, fluide frigorigène, gaz, ou doute.
    </span></div>
  );
}

/** Bandeau du mode Particulier */
export function BandeauParticulier() {
  const { prefs } = useStore();
  if (!prefs.particulier) return null;
  return (
    <div className="alert part-note" role="note"><Icone nom="alert" /><span>
      <b>Mode particulier.</b> Ces conseils aident à choisir et à préparer le bon matériel. Les travaux sur le tableau électrique, le gaz, les fluides frigorigènes et tout ce qui touche à la sécurité se confient à un professionnel qualifié.
    </span></div>
  );
}
