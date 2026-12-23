// Symboles des schémas électriques (dessin normalisé CEI 60617, tel qu'on le trouve sur les schémas développés),
// pour le Quiz (« que représente ce symbole ? » et l'inverse) et la fiche « Lire un schéma électrique ».
// Le dessin est une liste de traits dans une boîte de 80 × 60, sans JSX : le générateur du Quiz tourne aussi sous Node (tests).
//   ['l', x1, y1, x2, y2]      trait          ['c', cx, cy, r]       cercle
//   ['r', x, y, l, h]          rectangle      ['p', 'M… L… Z']       chemin
//   ['t', x, y, 'texte']       texte          ['g', x1, y1, x2, y2]  trait épais (plaque courte d'une pile)
//   ['d', x1, y1, x2, y2]      pointillés (liaison mécanique)
// Fiche de rattachement : schemaselec. Les « sosies » se ressemblent : ils servent de pièges en priorité.

const entree = [['l', 0, 30, 24, 30]], sortie = [['l', 56, 30, 80, 30]];
const lame = [['l', 24, 30, 54, 16]]; // contact ouvert au repos

export const SYMBOLES = [
  { id: 'lampe', nom: 'Lampe (point lumineux) ou voyant', ex: 'Un cercle barré d\'une croix : la lampe, ou le voyant de signalisation.',
    d: [['l', 0, 30, 24, 30], ['c', 40, 30, 16], ['l', 28.7, 18.7, 51.3, 41.3], ['l', 51.3, 18.7, 28.7, 41.3], ['l', 56, 30, 80, 30]] },
  { id: 'no', nom: 'Contact à fermeture (NO)', ex: 'Une lame inclinée qui ne touche pas l\'autre borne : le contact est ouvert au repos et se ferme quand on l\'actionne (NO, bornes 13-14 ou 3-4).',
    d: [...entree, ...lame, ...sortie] },
  { id: 'nf', nom: 'Contact à ouverture (NF)', ex: 'La lame passe sous le petit crochet de la borne fixe : le contact est fermé au repos et s\'ouvre quand on l\'actionne (NF, bornes 11-12 ou 1-2).',
    d: [...entree, ['l', 24, 30, 60, 42], ['l', 56, 30, 56, 40], ...sortie] },
  { id: 'poussoir', nom: 'Bouton poussoir', ex: 'Un contact à fermeture relié en pointillés à une tête de bouton : il ne se ferme que pendant l\'appui (commande de télérupteur ou de minuterie).',
    d: [...entree, ...lame, ...sortie, ['d', 39, 23, 39, 8], ['l', 32, 8, 46, 8], ['l', 32, 8, 32, 12], ['l', 46, 8, 46, 12]] },
  { id: 'disj', nom: 'Disjoncteur', ex: 'Un contact avec une croix sur la borne fixe : l\'appareil coupe tout seul en cas de surcharge ou de court-circuit.',
    d: [...entree, ...lame, ...sortie, ['l', 51, 25, 61, 35], ['l', 61, 25, 51, 35]] },
  { id: 'sect', nom: 'Sectionneur', ex: 'Un contact avec un petit trait en travers de la borne fixe : il isole le circuit, hors charge, mais ne protège pas.',
    d: [...entree, ...lame, ...sortie, ['l', 56, 23, 56, 37]] },
  { id: 'fusible', nom: 'Fusible', ex: 'Un rectangle traversé par le fil : le fusible fond et coupe le circuit en cas de surintensité.',
    d: [['r', 24, 22, 32, 16], ['l', 0, 30, 80, 30]] },
  { id: 'resistance', nom: 'Résistance', ex: 'Un rectangle vide, raccordé par ses petits côtés : la résistance (chauffage, limitation de courant).',
    d: [...entree, ['r', 24, 22, 32, 16], ...sortie] },
  { id: 'bobine', nom: 'Bobine de contacteur ou de relais', ex: 'Un rectangle raccordé par ses grands côtés, bornes A1 et A2 : la bobine qui fait basculer les contacts du contacteur, du relais ou du télérupteur.',
    d: [['l', 40, 0, 40, 18], ['r', 24, 18, 32, 24], ['l', 40, 42, 40, 60], ['t', 50, 12, 'A1'], ['t', 50, 56, 'A2']] },
  { id: 'thermique', nom: 'Relais thermique (protection moteur)', ex: 'Un rectangle avec un créneau : l\'élément thermique, qui déclenche quand le moteur tire trop longtemps trop de courant.',
    d: [...entree, ['r', 24, 18, 32, 24], ['p', 'M24 30 H32 V24 H48 V36 H56'], ...sortie] },
  { id: 'terre', nom: 'Prise de terre', ex: 'Trois traits de plus en plus courts : la terre.',
    d: [['l', 40, 4, 40, 30], ['l', 24, 30, 56, 30], ['l', 30, 38, 50, 38], ['l', 36, 46, 44, 46]] },
  { id: 'moteur', nom: 'Moteur', ex: 'Un cercle avec un M : le moteur (pompe, ventilateur, volet roulant).',
    d: [['l', 0, 30, 24, 30], ['c', 40, 30, 16], ['t', 40, 36, 'M'], ['l', 56, 30, 80, 30]] },
  { id: 'transfo', nom: 'Transformateur', ex: 'Deux cercles qui se chevauchent : le transformateur (230 V → 12 ou 24 V, sonnette, TBTS).',
    d: [['l', 0, 30, 19, 30], ['c', 32, 30, 13], ['c', 48, 30, 13], ['l', 61, 30, 80, 30]] },
  { id: 'condo', nom: 'Condensateur', ex: 'Deux plaques parallèles de même longueur : le condensateur (démarrage de moteur, filtrage).',
    d: [['l', 0, 30, 35, 30], ['l', 35, 14, 35, 46], ['l', 45, 14, 45, 46], ['l', 45, 30, 80, 30]] },
  { id: 'pile', nom: 'Pile ou batterie', ex: 'Une plaque longue (+) et une plaque courte et épaisse (−) : la pile ou la batterie.',
    d: [['l', 0, 30, 35, 30], ['l', 35, 14, 35, 46], ['g', 45, 22, 45, 38], ['l', 45, 30, 80, 30], ['t', 27, 14, '+']] },
  { id: 'diode', nom: 'Diode', ex: 'Un triangle buté sur un trait : la diode ne laisse passer le courant que dans un sens.',
    d: [['l', 0, 30, 30, 30], ['p', 'M30 18 L30 42 L50 30 Z'], ['l', 50, 18, 50, 42], ['l', 50, 30, 80, 30]] },
  { id: 'led', nom: 'LED (diode électroluminescente)', ex: 'Une diode avec deux flèches qui sortent : la LED, qui émet de la lumière.',
    d: [['l', 0, 30, 30, 30], ['p', 'M30 18 L30 42 L50 30 Z'], ['l', 50, 18, 50, 42], ['l', 50, 30, 80, 30],
      ['l', 44, 14, 54, 4], ['p', 'M54 4 L48 5 M54 4 L53 10'], ['l', 52, 18, 62, 8], ['p', 'M62 8 L56 9 M62 8 L61 14']] }
];

/** Symboles qui se ressemblent : on les propose d'abord comme pièges */
export const SOSIES = [['no', 'nf', 'poussoir', 'disj', 'sect'], ['fusible', 'resistance', 'bobine', 'thermique'],
  ['lampe', 'moteur', 'transfo'], ['condo', 'pile', 'terre'], ['diode', 'led']];

export const SYMBOLE = Object.fromEntries(SYMBOLES.map(s => [s.id, s]));
export const SYMBOLE_PAR_NOM = Object.fromEntries(SYMBOLES.map(s => [s.nom, s]));
