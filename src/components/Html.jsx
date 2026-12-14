// Affiche un morceau de HTML écrit par le moteur ou par les formations (contenu de l'appli, jamais saisi
// par l'utilisateur) : tableaux de repères, résultats de calcul, schémas SVG…
export default function Html({ html, as: Balise = 'div', ...props }) {
  return <Balise {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}
