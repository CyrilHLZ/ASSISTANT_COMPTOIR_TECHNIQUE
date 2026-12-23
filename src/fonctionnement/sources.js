// Normes et textes sur lesquels s'appuient les fiches Fonctionnement (et les questions du Quiz qui en sortent).
// Une ligne par point qui dépend d'un texte : [référence, ce que la fiche en retient, relu 'AAAA-MM', à confirmer ?]
//  - « relu » : mois où le texte de la fiche a été relu en regard de la référence. Ce n'est pas une certification :
//    les normes changent (amendements, nouvelles éditions), d'où la date affichée sur la fiche.
//  - « à confirmer » (true) : point repris de l'usage courant, à faire valider par quelqu'un qui a le texte officiel.
//    Une fois validé : enlever le true et mettre la date du jour.
// npm run test:quiz vérifie les identifiants, le format des dates et signale les points relus il y a plus de RELU_MAX_MOIS mois.
export const RELU_MAX_MOIS = 24;

export const SOURCES = {
  // Électricité
  nfc15100: [
    ['NF C 15-100 (installations électriques du logement)', 'Nombre de points par circuit, calibre maximal selon la section, différentiels 30 mA sur tous les circuits, réserve de 20 % au tableau', '2026-12'],
  ],
  tableau: [
    ['NF C 15-100', 'Au moins deux interrupteurs différentiels 30 mA, répartis par groupes de circuits', '2026-12'],
    ['NF C 15-100', 'Type de différentiel : A pour plaque, lave-linge et borne de recharge ; F ou B si un appareil l\'exige', '2026-12', true],
  ],
  differentiel: [
    ['NF C 15-100', '30 mA pour les circuits du logement, 8 circuits au plus par interrupteur différentiel', '2026-12'],
  ],
  terre: [
    ['NF C 15-100', 'Résistance de terre de 100 Ω au plus avec un disjoncteur de branchement 500 mA (50 V ÷ 0,5 A)', '2026-12'],
    ['NF C 15-100', 'Piquet de terre de 2 m au moins, conducteur de terre 25 mm² nu ou 16 mm² isolé', '2026-12', true],
  ],
  volumes: [
    ['NF C 15-100, partie 7-701 (salles d\'eau)', 'IPX7 en volume 0, IPX4 au moins en volumes 1 et 2, différentiel 30 mA pour tous les circuits de la pièce', '2026-12'],
  ],
  ip: [
    ['NF EN 60529 (codes IP) et NF EN 62262 (codes IK)', 'Signification des deux chiffres IP (poussière, eau) et de l\'indice IK (chocs)', '2026-12'],
  ],
  classes: [
    ['NF EN 61140 (classes de protection)', 'Classes 0, I, II et III ; classe I raccordée à la terre ; classe 0 interdite dans le logement', '2026-12'],
    ['NF EN 61558-2-6', 'La TBTS (classe III) est alimentée par un transformateur de sécurité', '2026-12'],
  ],
  prise: [
    ['NF C 15-100 et NF C 61-314 (prises domestiques)', 'Prises à obturateurs dans le logement ; IP44 au moins en extérieur', '2026-12'],
  ],
  parafoudre: [
    ['NF C 15-100', 'Parafoudre obligatoire dans certaines zones exposées à la foudre ou si le bâtiment a un paratonnerre, conseillé ailleurs', '2026-12', true],
  ],
  irve: [
    ['Décret n° 2017-26 (IRVE)', 'Au-delà de 3,7 kW, borne posée par un installateur qualifié IRVE', '2026-12'],
  ],
  vat: [
    ['NF EN 61243-3 (VAT)', 'Le VAT utilisé pour la vérification d\'absence de tension est conforme à cette norme', '2026-12'],
    ['NF C 18-510 (habilitation électrique)', 'Vérifier le VAT avant et après la mesure d\'absence de tension', '2026-12'],
  ],

  // Photovoltaïque
  coffretpv: [
    ['NF C 15-100 et guide UTE C15-712-1', 'Protections AC et DC, sectionnement et étiquetage de l\'installation photovoltaïque', '2026-12'],
  ],
  onduleur: [
    ['Consuel (attestation de conformité)', 'Visa du Consuel avant le raccordement au réseau', '2026-12'],
  ],

  // Chauffage, ventilation, fluides
  chaudclassique: [
    ['Décret n° 2009-649 et arrêté du 15 septembre 2009', 'Entretien annuel obligatoire des chaudières de 4 à 400 kW', '2026-12'],
  ],
  vmcgaz: [
    ['Réglementation VMC gaz (arrêtés de 1985 et 1989)', 'Dispositif de sécurité collective (DSC) obligatoire, qui coupe la chaudière si l\'extraction s\'arrête', '2026-12', true],
  ],
  fgaz: [
    ['Règlement (UE) 2024/573 (F-Gaz)', 'Les fluides frigorigènes les plus impactants sont progressivement interdits', '2026-12'],
    ['Code de l\'environnement, art. R543-75 et suivants', 'Attestation de capacité de l\'entreprise et fiche d\'intervention à chaque manipulation de fluide', '2026-12'],
  ],
  re2020: [
    ['Décret n° 2021-1004 (RE2020)', 'Exigences énergie et carbone des logements neufs depuis 2022', '2026-12'],
  ],
  dtu6514: [
    ['NF DTU 65.14 (planchers chauffants hydrauliques)', 'Longueur de boucle limitée (environ 100 à 120 m), mise en chauffe progressive après séchage de la chape', '2026-12'],
  ],

  // Plomberie et eau
  dtu60: [
    ['NF DTU 60.1 et 60.11 (plomberie sanitaire)', 'Exécution des installations et calcul des diamètres ; pente des évacuations de 1 à 3 cm par mètre', '2026-12'],
    ['NF DTU 60.11', 'Pression au robinet de 3 bar au plus : réducteur de pression au-delà', '2026-12', true],
  ],
  reducteur: [
    ['NF DTU 60.11', 'Réglage habituel autour de 3 bar', '2026-12', true],
  ],
  groupesecu: [
    ['NF EN 1487 (groupes de sécurité)', 'Soupape tarée à 7 bar, raccordée à l\'égout par un siphon', '2026-12'],
  ],
  disconnecteur: [
    ['NF EN 1717 (protection de l\'eau potable)', 'Le dispositif anti-pollution est choisi selon le risque du fluide en aval', '2026-12'],
  ],
  vasesan: [
    ['ACS (attestation de conformité sanitaire)', 'Au contact de l\'eau potable : vase sanitaire, jamais un vase de chauffage', '2026-12'],
  ],
  cuivre: [
    ['NF EN 1057', 'Tubes cuivre pour l\'eau et le gaz', '2026-12'],
  ],

  // Sécurité et vidéo
  daaf: [
    ['Loi n° 2010-238 et décret n° 2011-36', 'Au moins un détecteur de fumée dans tout logement', '2026-12'],
    ['NF EN 14604', 'Norme des détecteurs avertisseurs autonomes de fumée', '2026-12'],
  ],
  detco: [
    ['NF EN 50291', 'Norme des détecteurs de monoxyde de carbone (non obligatoires en logement)', '2026-12'],
  ],
  cameraip: [
    ['RGPD et recommandations de la CNIL', 'Un particulier filme chez lui, sans la voie publique ni chez les voisins ; en entreprise, images gardées un mois au plus', '2026-12'],
  ],
  camerawifi: [
    ['RGPD et recommandations de la CNIL', 'Ne filmer que sa propriété, ni la voie publique ni chez les voisins', '2026-12'],
  ],
  portailbattant: [
    ['NF EN 12453 (portes et portails motorisés)', 'Sécurités de fermeture : photocellules, limitation d\'effort, feu clignotant', '2026-12', true],
  ],
  portailcoulissant: [
    ['NF EN 12453 (portes et portails motorisés)', 'Sécurités de fermeture : photocellules et détection d\'obstacle', '2026-12', true],
  ],

  // Garanties
  garanties: [
    ['Code de la consommation, art. L217-3 et suivants', 'Garantie légale de conformité du produit vendu', '2026-12'],
    ['Code civil, art. 1792 et suivants', 'Garanties de l\'installateur : parfait achèvement, biennale, décennale', '2026-12'],
  ],
};

/** Âge en mois d'une date « AAAA-MM » au jour donné */
export const ageMois = (relu, auj = new Date()) => {
  const [a, m] = relu.split('-').map(Number);
  return (auj.getFullYear() - a) * 12 + (auj.getMonth() + 1 - m);
};
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
/** « 2026-12 » → « déc. 2026 » */
export const moisLisible = relu => { const [a, m] = relu.split('-').map(Number); return `${MOIS[m - 1]} ${a}`; };
