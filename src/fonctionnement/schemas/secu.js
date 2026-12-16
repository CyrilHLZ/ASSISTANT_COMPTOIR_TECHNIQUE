import { B, C, T, P, E, F, K, din } from './outils.js';

// Sécurité, vidéo, accès, portails
const facade = P([[-2, 4, -1], [24, 4, -1], [24, 4, 14], [-2, 4, 14]], K.mur);
const sol = P([[-4, -14, 0], [26, -14, 0], [26, 4, 0], [-4, 4, 0]], K.sol);
// Champ de vision en pyramide transparente
const champ = (o, d, l) => [
  P([o, [o[0] - d * 0.45, o[1] - d, 0.1], [o[0] + d * 0.45, o[1] - d, 0.1]], '#74c0fc', { av: true, o: 0.35, l, la: [o[0], o[1] - d * 0.7, 0.2] })
];

export default {
  cameraip: {
    v3d: { pieces: [
      facade, sol,
      B(1, 3, 9, 1.4, 1, 1, K.blanc), C(1.7, 2.6, 9.4, 0.6, 2, K.blanc, { ax: 'y', o: 1, l: 'Caméra IP (tube)', la: [1.7, 2, 10.5] }),
      ...champ([1.7, 2.6, 9.4], 12, 'Champ de vision'),
      T([[1.7, 3.6, 9], [1.7, 3.6, 6], [14, 3.6, 6]], K.bleu, 3, { f: true, l: 'Un câble RJ45 : données + alimentation (PoE)', la: [8, 3.6, 6] }),
      B(14, 2, 4, 5, 2, 1.2, K.noir, 'Switch PoE ou enregistreur'),
      B(14, 2, 1.5, 5, 2, 1.5, '#343a40', { l: 'Enregistreur (NVR) + disque', la: [16.5, 2, 1.3] }),
      B(20, 2, 3, 3, 1, 2, '#212529', { l: 'Box internet', la: [21.5, 2, 5.2] }),
      T([[19, 3, 2.2], [20, 3, 3]], K.bleu, 2.5)
    ] },
    cab: { titre: 'Installation vidéo en PoE', el: [
      ...[0, 1, 2].map(i => E('C' + i, 20 + i * 130, 20, 100, 46, 'Caméra ' + (i + 1), { _a: [50, 46] })),
      E('NV', 100, 140, 170, 60, 'Enregistreur NVR\n(ports PoE)', { _a: [85, 0], _b: [170, 30], _c: [85, 60] }),
      E('BX', 340, 145, 100, 50, 'Box', { _a: [0, 25] }),
      E('EC', 120, 250, 130, 40, 'Écran (HDMI)', { _a: [65, 0] }),
      E('ON', 330, 250, 120, 40, 'Onduleur 230 V', { _a: [0, 20] })
    ], f: [
      ...[0, 1, 2].map(i => F('C' + i + '._a', 'NV._a', 'bus', { m: 105, l: i === 2 ? 'RJ45 PoE (100 m max)' : undefined })),
      F('NV._b', 'BX._a', 'bus'), F('NV._c', 'EC._a', 'cmd'), F('ON._a', [270, 270], 'ph', { v: [[290, 270], [290, 185], [270, 185]] })
    ], note: 'Chaque caméra reçoit un câble RJ45 qui transporte l\'image et l\'alimentation. 100 m maximum par câble. Vérifier le budget PoE total de l\'enregistreur ou du switch.' }
  },

  camerawifi: {
    v3d: { pieces: [
      facade, sol,
      B(2, 2.8, 8, 2, 1.2, 2.2, K.blanc, 'Caméra Wi-Fi'),
      C(3, 2.7, 9, 0.6, 0.2, '#212529', { ax: 'y', l: 'Objectif + projecteur', la: [3, 2.6, 7.4] }),
      ...champ([3, 2.7, 9], 10, 'Détection de mouvement'),
      T([[3, 3.5, 8], [3, 3.5, 4], [5, 3.5, 4]], K.ph, 2, { l: 'Alimentation (ou batterie)', la: [3, 3.5, 5] }),
      T([[4, 2, 10], [10, 0, 12], [16, 1, 10]], '#0ea5e9', 2, { d: true, f: true, l: 'Wi-Fi', la: [10, 0, 12] }),
      B(15, 2, 8, 3, 1, 2, '#212529', { l: 'Box ou routeur Wi-Fi', la: [16.5, 2, 10.2] }),
      B(15, -4, 2, 1.4, 0.4, 2.6, '#343a40', { l: 'Téléphone (alerte)', la: [15.7, -4, 4.8] })
    ] },
    cab: { titre: 'Caméra Wi-Fi : chemin de l\'image', el: [
      E('CA', 20, 40, 110, 50, 'Caméra\n(carte SD)', { _a: [110, 25], _b: [55, 50] }),
      E('BX', 200, 40, 110, 50, 'Box Wi-Fi', { _a: [0, 25], _b: [110, 25] }),
      E('CL', 380, 40, 110, 50, 'Cloud\n(abonnement)', { _a: [0, 25], _b: [55, 50] }),
      E('TE', 380, 150, 110, 50, 'Téléphone', { _a: [55, 0] }),
      E('AL', 20, 150, 110, 40, 'Prise ou batterie', { _a: [55, 0] })
    ], f: [
      F('CA._a', 'BX._a', 'bus', 'Wi-Fi'), F('BX._b', 'CL._a', 'bus', 'internet'), F('CL._b', 'TE._a', 'bus', 'alerte et direct'), F('AL._a', 'CA._b', 'ph')
    ], note: 'Un bon signal Wi-Fi à l\'endroit de la caméra est indispensable (tester avec le téléphone avant). Enregistrement sur carte SD, sur cloud ou les deux.' }
  },

  alarme: {
    v3d: { pieces: [
      P([[0, 0, 0], [20, 0, 0], [20, 12, 0], [0, 12, 0]], K.sol),
      P([[0, 12, 0], [20, 12, 0], [20, 12, 8], [0, 12, 8]], K.mur),
      B(1, 10, 3, 3, 1, 4, K.blanc, 'Centrale'),
      B(9, 11, 6.5, 1.4, 1, 1.4, K.blanc, { l: 'Détecteur de mouvement', la: [9.7, 11, 8] }),
      P([[9.7, 11, 6.8], [5, 3, 0.1], [15, 3, 0.1]], '#ffa8a8', { av: true, o: 0.3, l: 'Zone protégée', la: [10, 5, 0.2] }),
      B(18.6, 6, 3, 0.4, 3, 4.5, K.bois, { l: 'Porte d\'entrée', la: [18.8, 7.5, 7.6] }),
      B(18.2, 6.2, 5.4, 0.4, 0.5, 0.8, K.blanc, { l: 'Détecteur d\'ouverture', la: [18.4, 6.4, 6.4] }),
      B(4, 11.4, 6, 2, 0.6, 1.4, K.rouge, 'Sirène'),
      B(17, 1, 2, 1, 0.4, 1.4, '#495057', { l: 'Clavier ou badge', la: [17.5, 1, 3.6] }),
      T([[2.5, 10, 7], [8, 6, 10], [14, 4, 8]], '#0ea5e9', 2, { d: true, f: true, l: 'Radio', la: [8, 6, 10] })
    ] },
    cab: { titre: 'Les éléments d\'une alarme radio', el: [
      E('CE', 190, 110, 140, 80, 'Centrale\n(batterie de secours)', { _a: [0, 20], _b: [0, 60], _c: [140, 20], _d: [140, 60], _e: [70, 0], _f: [70, 80] }),
      E('DM', 10, 60, 120, 40, 'Détecteurs\nde mouvement', { _a: [120, 20] }),
      E('DO', 10, 160, 120, 40, 'Détecteurs\nd\'ouverture', { _a: [120, 20] }),
      E('SI', 400, 60, 110, 40, 'Sirènes', { _a: [0, 20] }),
      E('CL', 400, 160, 110, 40, 'Clavier, badges', { _a: [0, 20] }),
      E('TR', 190, 20, 140, 40, 'Transmetteur\n(GSM, internet)', { _a: [70, 40] }),
      E('TE', 190, 250, 140, 40, 'Téléphone\nou télésurveillance', { _a: [70, 0] })
    ], f: [
      F('DM._a', 'CE._a', 'bus', { h: true, l: 'radio' }), F('DO._a', 'CE._b', 'bus', { h: true }),
      F('CE._c', 'SI._a', 'bus', { h: true }), F('CE._d', 'CL._a', 'bus', { h: true }),
      F('CE._e', 'TR._a', 'bus'), F('CE._f', 'TE._a', 'bus', 'alerte')
    ], note: 'Détecteurs d\'ouverture sur les accès, détecteurs de mouvement dans les pièces de passage, sirène intérieure et extérieure. Certification NF&A2P si l\'assurance la demande.' }
  },

  visiophone: {
    v3d: { pieces: [
      facade, sol,
      B(1, -10, 0, 0.6, 0.6, 7, '#868e96', { l: 'Pilier', la: [1.3, -10, 7] }),
      B(1.6, -10.1, 4, 1.4, 0.4, 2.2, '#212529', 'Platine de rue'),
      C(2.3, -10.2, 5.4, 0.25, 0.2, K.verre, { ax: 'y', l: 'Caméra', la: [3.6, -10.2, 5.6] }),
      T([[1.3, -9.4, 4], [1.3, -9.4, 0.2], [10, -9.4, 0.2], [10, 3.6, 0.2], [10, 3.6, 5]], K.bleu, 3, { f: true, l: 'Câble 2 fils (bus)', la: [10, -3, 0.2] }),
      B(9, 3.2, 5, 2.2, 0.6, 3, K.blanc, 'Moniteur intérieur'),
      B(9.3, 3.1, 5.5, 1.6, 0.2, 2, '#1c7ed6', { o: 0.9 }),
      B(4, -10, 0, 8, 0.4, 5, '#495057', { o: 0.7, l: 'Portillon', la: [8, -10, 5] }),
      B(3.5, -10.2, 2.8, 0.6, 0.6, 1, K.noir, { l: 'Gâche électrique', la: [3.8, -10.4, 2.4] })
    ] },
    cab: { titre: 'Visiophone 2 fils avec gâche', el: [
      E('PL', 20, 40, 120, 70, 'Platine\nde rue', { B1: [30, 70], B2: [60, 70], G1: [90, 70], G2: [110, 70] }),
      E('MO', 260, 40, 130, 70, 'Moniteur', { B1: [30, 70], B2: [60, 70], A: [100, 70] }),
      E('AL', 260, 200, 130, 46, 'Alimentation', { A: [100, 0], L: [30, 46], N: [60, 46] }),
      E('GA', 60, 200, 100, 46, 'Gâche 12 V', { _a: [30, 0], _b: [70, 0] })
    ], f: [
      F('PL.B1', 'MO.B1', 'bus', { m: 150, l: 'bus 2 fils' }), F('PL.B2', 'MO.B2', 'bus', { m: 160 }),
      F('MO.A', 'AL.A', 'cmd'), F('PL.G1', 'GA._a', 'cmd', { m: 175 }), F('PL.G2', 'GA._b', 'cmd', { m: 185 }),
      F([290, 290], 'AL.L', 'ph'), F([320, 290], 'AL.N', 'n')
    ], note: 'Un câble 2 fils suffit sur la plupart des kits : il porte la voix, l\'image et l\'alimentation de la platine. La gâche se câble sur le contact de la platine (12 V selon le kit).' }
  },

  controleacces: {
    v3d: { pieces: [
      facade,
      B(4, 3, 0, 6, 0.8, 11, K.bois, { o: 0.9, l: 'Porte', la: [7, 3, 11] }),
      B(10.2, 2.8, 5, 0.6, 1, 2, '#495057', { l: 'Gâche ou ventouse', la: [10.5, 2.8, 7.4] }),
      B(13, 3.5, 5, 1.6, 0.4, 2.4, '#212529', 'Lecteur de badge'),
      B(13.4, 3.4, 5.6, 0.8, 0.1, 0.8, '#4dabf7', {}),
      C(13.8, -2, 6, 0.4, 0.1, '#1c7ed6', { ax: 'y', l: 'Badge', la: [13.8, -2, 6.8] }),
      B(18, 3.5, 4, 4, 0.4, 4, K.blanc, 'Centrale d\'accès'),
      T([[14.6, 3.6, 6], [18, 3.6, 6]], K.bleu, 2.5, { f: true }),
      T([[18, 3.6, 5], [11, 3.6, 5], [11, 3.6, 6]], K.noir, 2.5, { l: 'Commande de la gâche', la: [16, 3.6, 4.4] }),
      B(1, 3.5, 5, 1.2, 0.4, 1.6, K.vert, { l: 'Bouton de sortie', la: [1.6, 3.5, 6.8] })
    ] },
    cab: { titre: 'Contrôle d\'accès par badge', el: [
      E('LE', 20, 40, 110, 50, 'Lecteur\nde badge', { _a: [110, 25] }),
      E('CE', 200, 30, 150, 110, 'Centrale\nd\'accès', { _a: [0, 35], _b: [0, 85], R1: [150, 30], R2: [150, 60], A: [75, 110] }),
      E('BS', 20, 110, 110, 40, 'Bouton\nde sortie', { _a: [110, 20] }),
      E('GA', 420, 30, 110, 70, 'Gâche à émission\nou ventouse', { _a: [0, 30], _b: [0, 60] }),
      E('AL', 200, 190, 150, 46, 'Alimentation 12 V\nsecourue', { _a: [75, 0] })
    ], f: [
      F('LE._a', 'CE._a', 'bus', { h: true, l: 'données' }), F('BS._a', 'CE._b', 'cmd', { h: true, m: 165 }),
      F('CE.R1', 'GA._a', 'cmd', { h: true }), F('CE.R2', 'GA._b', 'cmd', { h: true }), F('AL._a', 'CE.A', 'dcp')
    ], note: 'Ventouse : porte fermée tant qu\'elle est alimentée (sortie de secours possible en coupant). Gâche à émission : s\'ouvre quand on l\'alimente. Choisir selon la sécurité incendie du bâtiment.' }
  },

  portailbattant: {
    v3d: { pieces: [
      P([[-4, -12, 0], [26, -12, 0], [26, 6, 0], [-4, 6, 0]], K.sol),
      B(-1, 0, 0, 1, 1, 7, '#868e96', { l: 'Pilier', la: [-0.5, 0.5, 7] }), B(21, 0, 0, 1, 1, 7, '#868e96'),
      P([[0, 0.5, 0.5], [9.5, -4, 0.5], [9.5, -4, 5.5], [0, 0.5, 5.5]], K.vert, { av: true, o: 0.9, l: 'Vantail', la: [5, -2, 5.5] }),
      P([[21, 0.5, 0.5], [11.5, -4, 0.5], [11.5, -4, 5.5], [21, 0.5, 5.5]], K.vert, { av: true, o: 0.9 }),
      T([[0.4, 1.2, 3], [4, -1.2, 3]], '#495057', 6, { l: 'Bras ou vérin motorisé', la: [2.5, 0, 3.5] }),
      T([[20.6, 1.2, 3], [17, -1.2, 3]], '#495057', 6),
      B(-1.3, 1.5, 0, 1.8, 1.8, 2.2, '#343a40', { l: 'Armoire de commande', la: [-0.4, 2.4, 2.4] }),
      B(-1.2, -1, 1, 0.6, 0.4, 0.8, K.noir, { l: 'Photocellule', la: [-0.9, -1, 2] }), B(21.6, -1, 1, 0.6, 0.4, 0.8, K.noir),
      T([[-0.6, -1, 1.4], [21.6, -1, 1.4]], K.rouge, 1.5, { d: true, f: true, l: 'Faisceau de sécurité', la: [10.5, -1, 1.4] }),
      C(21.5, 0.5, 7, 0.5, 0.8, K.orange, { l: 'Feu clignotant', la: [21.5, 0.5, 7.8] })
    ] },
    cab: { titre: 'Câblage d\'une motorisation de portail battant', el: [
      E('AR', 170, 100, 200, 110, 'Armoire de commande\n(récepteur radio)', { M1: [20, 0], M2: [60, 0], CL: [110, 0], AN: [170, 0], PH: [200, 40], ST: [200, 80], L: [70, 110], N: [100, 110], PE: [130, 110] }),
      E('M1', 20, 10, 80, 46, 'Moteur 1', { _a: [40, 46] }, 'm'),
      E('M2', 110, 10, 80, 46, 'Moteur 2', { _a: [40, 46] }, 'm'),
      E('CL', 240, 20, 80, 36, 'Feu', { _a: [40, 36] }),
      E('AN', 340, 20, 80, 36, 'Antenne', { _a: [0, 36] }),
      E('PH', 440, 110, 110, 46, 'Photocellules\n(émetteur, récepteur)', { _a: [0, 23] }),
      E('ST', 440, 180, 110, 36, 'Clavier, bouton', { _a: [0, 18] }),
      E('DJ', 170, 260, 200, 40, 'Disjoncteur 30 mA dédié', { L: [70, 0], N: [100, 0], PE: [130, 0] })
    ], f: [
      F('M1._a', 'AR.M1', 'cmd', { m: 80 }), F('M2._a', 'AR.M2', 'cmd', { m: 85 }), F('CL._a', 'AR.CL', 'cmd'),
      F('AN._a', 'AR.AN', 'bus'),
      F('PH._a', 'AR.PH', 'cmd', { h: true }), F('ST._a', 'AR.ST', 'cmd', { h: true, m: 400 }),
      F('DJ.L', 'AR.L', 'ph'), F('DJ.N', 'AR.N', 'n'), F('DJ.PE', 'AR.PE', 'pe')
    ], note: 'Les photocellules sont obligatoires : elles arrêtent ou inversent le mouvement si quelqu\'un passe. Feu clignotant pendant la manœuvre. Mise en service selon la norme (forces mesurées).' }
  },

  portailcoulissant: {
    v3d: { pieces: [
      P([[-4, -10, 0], [30, -10, 0], [30, 6, 0], [-4, 6, 0]], K.sol),
      B(-1, 0, 0, 1, 1, 6, '#868e96'), B(12, 0, 0, 1, 1, 6, '#868e96', { l: 'Pilier', la: [12.5, 0.5, 6] }),
      B(4, -0.2, 0.6, 14, 0.4, 4.6, K.vert, { o: 0.9, l: 'Portail', la: [11, 0, 5.2] }),
      B(4, -0.35, 0.4, 14, 0.3, 0.3, K.alu, { l: 'Crémaillère', la: [7, -0.4, -0.2] }),
      T([[-2, 0, 0.1], [26, 0, 0.1]], '#868e96', 3, { l: 'Rail au sol', la: [22, 0, 0.1] }),
      B(13.5, -2, 0, 2, 1.4, 2.4, '#343a40', { l: 'Moteur + pignon', la: [14.5, -2, 2.6] }),
      B(13.6, 0.8, 0.8, 1, 0.6, 1, K.orange, { l: 'Fin de course', la: [14, 1, 2] }),
      B(-1.2, -1, 1, 0.6, 0.4, 0.8, K.noir, { l: 'Photocellules', la: [-0.9, -1, 2] }), B(12.6, -1, 1, 0.6, 0.4, 0.8, K.noir),
      T([[-0.6, -1, 1.4], [12.6, -1, 1.4]], K.rouge, 1.5, { d: true, f: true }),
      T([[18, 0, 3], [24, 0, 3]], '#f08c00', 2, { d: true, f: true, l: 'Ouverture', la: [22, 0, 3.6] })
    ] },
    cab: { titre: 'Câblage d\'un portail coulissant', el: [
      E('MO', 170, 90, 200, 110, 'Moteur avec armoire\nintégrée', { CL: [40, 0], AN: [120, 0], PH: [200, 40], ST: [200, 80], FC: [0, 55], L: [70, 110], N: [100, 110], PE: [130, 110] }),
      E('FC', 10, 120, 100, 50, 'Fins de course\n(intégrés)', { _a: [100, 25] }),
      E('CL', 170, 10, 80, 36, 'Feu', { _a: [40, 36] }),
      E('AN', 270, 10, 80, 36, 'Antenne', { _a: [20, 36] }),
      E('PH', 440, 100, 110, 46, 'Photocellules', { _a: [0, 30] }),
      E('ST', 440, 170, 110, 36, 'Clavier, bouton', { _a: [0, 0] }),
      E('DJ', 170, 250, 200, 40, 'Disjoncteur 30 mA dédié', { L: [70, 0], N: [100, 0], PE: [130, 0] })
    ], f: [
      F('CL._a', 'MO.CL', 'cmd'), F('AN._a', 'MO.AN', 'bus'), F('FC._a', 'MO.FC', 'cmd', { h: true }),
      F('PH._a', 'MO.PH', 'cmd', { h: true }), F('ST._a', 'MO.ST', 'cmd', { h: true, m: 405 }),
      F('DJ.L', 'MO.L', 'ph'), F('DJ.N', 'MO.N', 'n'), F('DJ.PE', 'MO.PE', 'pe')
    ], note: 'Le moteur entraîne la crémaillère fixée sur le portail. Garder 1 à 2 mm de jeu entre pignon et crémaillère. Butées mécaniques en plus des fins de course.' }
  },

  garage: {
    v3d: { pieces: [
      P([[-2, 12, 0], [16, 12, 0], [16, 12, 9], [-2, 12, 9]], K.mur),
      P([[-2, 0, 0], [16, 0, 0], [16, 12, 0], [-2, 12, 0]], K.sol),
      B(0, 3, 7.4, 14, 9, 0.2, '#dee2e6', { o: 0.85, l: 'Porte sectionnelle (ouverte)', la: [7, 5, 7.6] }),
      T([[7, 0, 8.4], [7, 12, 8.4]], K.alu, 3, { l: 'Rail', la: [7, 2, 8.4] }),
      B(6, 0.5, 7.8, 2, 2, 1, '#343a40', { l: 'Moteur plafond', la: [7, 1.5, 8.8] }),
      B(-0.6, 11.6, 0.5, 0.6, 0.4, 0.8, K.noir, { l: 'Photocellule', la: [-0.3, 11.6, 1.6] }), B(14, 11.6, 0.5, 0.6, 0.4, 0.8, K.noir),
      B(16, 11.5, 3, 1, 0.5, 1.4, K.blanc, { l: 'Bouton mural', la: [16.5, 11.5, 4.6] }),
      T([[7, 1.5, 7.8], [7, 1.5, 3]], '#868e96', 1.5, { l: 'Débrayage manuel', la: [7, 1.5, 3] })
    ] },
    cab: { titre: 'Motorisation de porte de garage', el: [
      E('MO', 170, 80, 180, 100, 'Moteur plafond\n(récepteur intégré)', { PH: [0, 30], BP: [0, 70], L: [70, 100], N: [110, 100], PE: [150, 100], EC: [180, 50] }),
      E('PH', 10, 70, 110, 40, 'Photocellules', { _a: [110, 40] }),
      E('BP', 10, 150, 110, 36, 'Bouton mural', { _a: [110, 18] }),
      E('EC', 420, 110, 110, 40, 'Éclairage\nde courtoisie', { _a: [0, 20] }),
      E('PR', 170, 240, 180, 40, 'Prise ou disj. 30 mA', { L: [70, 0], N: [110, 0], PE: [150, 0] })
    ], f: [
      F('PH._a', 'MO.PH', 'cmd', { h: true }), F('BP._a', 'MO.BP', 'cmd', { h: true }), F('MO.EC', 'EC._a', 'rl', { h: true }),
      F('PR.L', 'MO.L', 'ph'), F('PR.N', 'MO.N', 'n'), F('PR.PE', 'MO.PE', 'pe')
    ], note: 'Le débrayage permet d\'ouvrir à la main en cas de coupure. Régler la détection d\'obstacle à la mise en service.' }
  },

  daaf: {
    v3d: { pieces: [
      P([[0, 0, 8], [16, 0, 8], [16, 12, 8], [0, 12, 8]], '#f1f3f5'),
      P([[0, 12, 0], [16, 12, 0], [16, 12, 8], [0, 12, 8]], K.mur),
      C(8, 6, 7.2, 1.6, 0.8, K.blanc, { l: 'Détecteur au plafond', la: [8, 6, 8.4] }),
      C(8, 6, 7.1, 0.8, 0.1, '#868e96', { l: 'Chambre optique', la: [6, 6, 6.5] }),
      ...[0, 1, 2, 3, 4].map(i => C(8 + Math.sin(i) * 2, 6 + Math.cos(i * 2) * 2, 1 + i * 1.1, 0.7 + i * 0.15, 0.6, '#868e96', { o: 0.4 })),
      B(7, 5, 0, 2, 2, 0.6, K.orange, { l: 'Départ de feu', la: [8, 6, 0.6] }),
      B(9.5, 5.5, 7.3, 0.8, 0.4, 0.4, K.rouge, { l: 'Bouton test', la: [10, 5.7, 6.9] })
    ], note: 'la fumée monte au plafond' },
    cab: { titre: 'Où poser les détecteurs de fumée', el: [
      E('CH', 20, 20, 140, 80, 'Chambres', { _a: [140, 40] }),
      E('CO', 200, 20, 140, 80, 'Couloir des chambres\n(DAAF obligatoire)', { _a: [0, 40], _b: [140, 40], _c: [70, 80] }),
      E('SE', 380, 20, 140, 80, 'Séjour', { _a: [0, 40] }),
      E('ES', 200, 160, 140, 60, 'Palier ou escalier\n(1 par niveau conseillé)', { _a: [70, 0] })
    ], f: [
      F('CH._a', 'CO._a', 'bus', { l: 'interconnexion radio (option)' }), F('CO._b', 'SE._a', 'bus'), F('CO._c', 'ES._a', 'bus')
    ], note: 'Au moins un détecteur par logement, au plafond, au centre, loin de la cuisine et de la salle de bain. Avec l\'interconnexion, tous sonnent ensemble.' }
  },

  serrure: {
    v3d: { pieces: [
      B(0, 0, 0, 0.8, 9, 20, K.bois, { o: 0.4, l: 'Porte', la: [0.4, 4.5, 20] }),
      C(-0.2, 7.5, 10, 0.6, 3.6, K.laiton, { ax: 'x', l: 'Cylindre débrayable', la: [1.5, 7.5, 9] }),
      B(0.8, 6, 8, 2.2, 3, 4, '#343a40', { l: 'Moteur connecté (intérieur)', la: [1.9, 7.5, 12.2] }),
      C(3, 7.5, 10, 0.7, 0.6, K.alu, { ax: 'x', l: 'Bouton manuel', la: [3.5, 7.5, 11] }),
      B(0.1, 8.8, 9.6, 0.6, 1.6, 0.8, K.alu, { l: 'Pêne', la: [0.4, 10.4, 10] }),
      B(-1.4, 4, 11, 0.4, 1.8, 3, '#212529', { l: 'Clavier extérieur', la: [-1.2, 4.9, 14.2] }),
      B(4, 3, 14, 2, 2, 1.4, K.blanc, { l: 'Pont Wi-Fi', la: [5, 4, 15.6] }),
      T([[5, 3, 14.6], [3, 5, 12]], '#0ea5e9', 2, { d: true, f: true, l: 'Bluetooth', la: [4, 4, 13] })
    ] },
    cab: { titre: 'Les liaisons d\'une serrure connectée', el: [
      E('SE', 190, 80, 140, 70, 'Serrure\nconnectée (piles)', { _a: [0, 35], _b: [140, 35], _c: [70, 70] }),
      E('CL', 10, 80, 110, 70, 'Clavier ou\nlecteur d\'empreinte', { _a: [110, 35] }),
      E('PO', 400, 80, 110, 70, 'Pont Wi-Fi\n(prise)', { _a: [0, 35], _b: [55, 0] }),
      E('IN', 400, 0, 110, 46, 'Internet', { _a: [55, 46] }),
      E('TE', 190, 200, 140, 46, 'Téléphone\n(sur place)', { _a: [70, 0] })
    ], f: [
      F('CL._a', 'SE._a', 'bus', 'radio'), F('SE._b', 'PO._a', 'bus', 'Bluetooth'), F('PO._b', 'IN._a', 'bus'), F('TE._a', 'SE._c', 'bus', 'Bluetooth')
    ], note: 'Sur place, le téléphone parle directement à la serrure. À distance, il passe par le pont Wi-Fi. Toujours garder la clé mécanique en secours.' }
  },

  detco: {
    v3d: { pieces: [
      P([[-2, 6, -1], [18, 6, -1], [18, 6, 14], [-2, 6, 14]], K.mur),
      B(0, 3, 4, 6, 3, 9, K.blanc, 'Chaudière ou poêle'),
      C(3, 4.5, 13, 0.7, 2, K.alu, { l: 'Conduit', la: [3, 4.5, 15] }),
      B(11, 5.4, 7, 2, 0.6, 2.4, K.blanc, 'Détecteur de CO'),
      B(11.4, 5.3, 8.6, 1.2, 0.1, 0.5, '#212529', { l: 'Affichage ppm', la: [12, 5.3, 8.2] }),
      ...[0, 1, 2, 3].map(i => C(5 + i * 1.6, 3 + (i % 2), 8 + i * 0.3, 0.5 + i * 0.12, 0.5, '#adb5bd', { o: 0.35 })),
      T([[6, 4, 10], [10.8, 5, 8]], '#868e96', 1.5, { d: true, f: true, l: 'CO invisible', la: [8.5, 4.5, 10] })
    ] },
    cab: { titre: 'Où poser un détecteur de monoxyde de carbone', el: [
      E('AP', 20, 40, 150, 60, 'Appareil à combustion\n(chaudière, poêle)', { _a: [150, 30] }),
      E('DE', 260, 40, 140, 60, 'Détecteur de CO\n(1 à 3 m de l\'appareil)', { _a: [0, 30], _b: [70, 60] }),
      E('CH', 260, 160, 140, 50, 'Près des chambres', { _a: [70, 0] })
    ], f: [
      F('AP._a', 'DE._a', 'av', 'CO possible'), F('DE._b', 'CH._a', 'bus', 'second détecteur conseillé')
    ], note: 'À hauteur de respiration ou selon la notice, pas juste au-dessus de l\'appareil ni près d\'une fenêtre. Norme EN 50291.' }
  }
};
