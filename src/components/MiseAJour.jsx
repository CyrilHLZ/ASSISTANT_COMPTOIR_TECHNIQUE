import { useEffect, useState } from 'react';

/** Bandeau « Nouvelle version disponible » : le service worker d'une version mise en ligne vient de prendre la main.
 *  L'appli vérifie s'il y a une nouvelle version quand on la rouvre et toutes les heures. */
export default function MiseAJour() {
  const [dispo, setDispo] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return undefined;
    const sw = navigator.serviceWorker;
    // Ancien service worker remplacé par un nouveau = nouvelle version. Pas de bandeau à la toute première
    // installation (aucun avant), ni si le service worker disparaît (données du site effacées : aucun après).
    let actuel = sw.controller;
    const change = () => { if (actuel && sw.controller) setDispo(true); actuel = sw.controller; };
    const verifier = () => sw.getRegistration().then(r => r && r.update()).catch(() => {});
    const auRetour = () => { if (document.visibilityState === 'visible') verifier(); };
    sw.addEventListener('controllerchange', change);
    document.addEventListener('visibilitychange', auRetour);
    const t = setInterval(verifier, 60 * 60 * 1000);
    return () => {
      sw.removeEventListener('controllerchange', change);
      document.removeEventListener('visibilitychange', auRetour);
      clearInterval(t);
    };
  }, []);

  if (!dispo) return null;
  return (
    <div className="majbar" role="status">
      <span>Nouvelle version de l'appli disponible</span>
      <button type="button" className="btn" onClick={() => location.reload()}>Recharger</button>
      <button type="button" className="majx" aria-label="Masquer" onClick={() => setDispo(false)}>×</button>
    </div>
  );
}
