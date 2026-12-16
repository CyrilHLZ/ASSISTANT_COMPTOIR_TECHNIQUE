import { B, C, T, P, E, F, K, din } from './outils.js';

// Ventilation et climatisation
const maison = [
  P([[0, 0, 0], [20, 0, 0], [20, 12, 0], [0, 12, 0]], K.sol),
  P([[0, 12, 0], [20, 12, 0], [20, 12, 8], [0, 12, 8]], K.mur)
];

export default {
  vmchygro: {
    v3d: { pieces: [
      ...maison,
      B(8, 4, 9, 4, 4, 2.4, K.blanc, 'Caisson VMC (combles)'),
      C(10, 6, 11.4, 0.8, 4, K.alu, { l: 'Rejet en toiture', la: [10, 6, 15.4] }),
      T([[9, 4, 10], [3, 4, 10], [3, 4, 8]], K.alu, 6, { f: true, l: 'Gaine cuisine', la: [5, 4, 10] }),
      T([[11, 4, 10], [17, 4, 10], [17, 4, 8]], K.alu, 6, { f: true, l: 'Gaine salle de bain', la: [15, 4, 10] }),
      B(2, 3, 7.6, 2, 2, 0.4, K.blanc, { l: 'Bouche hygro cuisine', la: [3, 4, 7.2] }),
      B(16, 3, 7.6, 2, 2, 0.4, K.blanc, { l: 'Bouche hygro SdB', la: [17, 4, 7.2] }),
      B(6, 11.6, 6.5, 3, 0.4, 0.6, K.blanc, { l: 'Entrée d\'air (séjour)', la: [7.5, 11.6, 6.8] }),
      T([[7.5, 14, 6.8], [7.5, 9, 6.8], [7.5, 6, 3]], K.air, 3, { f: true, d: true }),
      T([[7.5, 6, 3], [3, 4, 6]], K.air, 3, { f: true, d: true, l: 'Air qui traverse le logement', la: [5, 5, 4.5] })
    ] },
    cab: { titre: 'Circulation de l\'air avec une VMC simple flux hygro', el: [
      E('SE', 20, 160, 120, 50, 'Séjour, chambres\n(entrées d\'air)', { _a: [0, 25], _b: [120, 25] }),
      E('CU', 220, 90, 120, 46, 'Cuisine\n(bouche hygro)', { _a: [0, 23], _b: [60, 0] }),
      E('SB', 220, 230, 120, 46, 'SdB, WC\n(bouches)', { _a: [0, 23], _b: [60, 0] }),
      E('VM', 400, 20, 120, 60, 'Caisson\nVMC', { _a: [0, 30], _b: [60, 0], _c: [20, 60] }),
      E('DJ', 400, 140, 110, 50, 'Disjoncteur 2 A\n(sans coupure)', { _o: [80, 0] })
    ], f: [
      F([-40, 185], 'SE._a', 'an', 'air neuf'), F('SE._b', 'CU._a', 'an', { h: true, l: 'passage sous les portes' }), F('SE._b', 'SB._a', 'an', { h: true }),
      F('CU._b', 'VM._a', 'av', { v: [[280, 50], [400, 50]] }), F('SB._b', 'VM._a', 'av', { v: [[280, 210], [370, 210], [370, 50]] }),
      F('VM._b', [460, -30], 'av', 'rejet dehors'), F('DJ._o', [480, 80], 'ph')
    ], note: 'L\'air entre par les pièces sèches et sort par les pièces humides. Les bouches hygro ouvrent plus quand l\'humidité monte. La VMC ne doit jamais être arrêtée.' }
  },

  vmcdf: {
    v3d: { pieces: [
      B(0, 0, 0, 10, 6, 4, K.blanc, { o: 0.35, l: 'Caisson double flux', la: [5, 3, 4.3] }),
      B(3, 1, 0.3, 4, 4, 3.4, '#ffd43b', { o: 0.7, l: 'Échangeur', la: [5, 1, 3.4] }),
      C(1.2, 3, 2, 0.9, 1.2, K.noir, { ax: 'y', l: 'Ventilateur', la: [1.2, 3, 3.4] }),
      C(8.8, 3, 2, 0.9, 1.2, K.noir, { ax: 'y' }),
      B(0.2, 0.6, 0.5, 0.5, 4.8, 3, '#e9ecef', { l: 'Filtres', la: [0.4, 0.6, 3.6] }),
      T([[-5, 1.5, 3], [0, 1.5, 3]], K.air, 7, { f: true, l: 'Air neuf extérieur', la: [-4, 1.5, 3.8] }),
      T([[10, 1.5, 3], [15, 1.5, 3]], '#e8590c', 7, { f: true, l: 'Air neuf réchauffé', la: [14, 1.5, 3.8] }),
      T([[15, 4.5, 1], [10, 4.5, 1]], K.vic, 7, { f: true, l: 'Air vicié intérieur', la: [14, 4.5, 0.2] }),
      T([[0, 4.5, 1], [-5, 4.5, 1]], '#868e96', 7, { f: true, l: 'Rejet refroidi', la: [-4, 4.5, 0.2] })
    ] },
    cab: { titre: 'Les deux flux de la double flux', el: [
      E('EX', 20, 40, 100, 160, 'Dehors', { _a: [100, 40], _b: [100, 120] }),
      E('DF', 200, 30, 160, 180, 'Échangeur\n(les flux se croisent\nsans se mélanger)', { _a: [0, 50], _b: [0, 130], _c: [160, 50], _d: [160, 130] }),
      E('IN', 440, 40, 110, 160, 'Logement', { _a: [0, 40], _b: [0, 120] })
    ], f: [
      F('EX._a', 'DF._a', 'an', { h: true, l: 'air neuf' }), F('DF._c', 'IN._a', 'at', { h: true, l: 'soufflé tiède' }),
      F('IN._b', 'DF._d', 'av', { h: true, l: 'air vicié' }), F('DF._b', 'EX._b', 'ev', { h: true, l: 'rejet' })
    ], note: 'L\'air vicié chaud réchauffe l\'air neuf dans l\'échangeur : jusqu\'à 90 % de la chaleur récupérée. Filtres à changer 1 à 2 fois par an.' }
  },

  clim: {
    v3d: { pieces: [
      P([[10, -6, 0], [10, 8, 0], [10, 8, 14], [10, -6, 14]], K.mur),
      B(0, 0, 0, 7, 3, 5.5, K.gris, 'Unité extérieure'),
      C(3, -0.1, 2.8, 2, 0.2, K.fonce, { ax: 'y', l: 'Ventilateur', la: [3, -0.1, 5] }),
      B(5.2, 0.6, 0.4, 1.4, 1.4, 2.2, K.noir, { l: 'Compresseur', la: [5.9, 0.6, 2.6] }),
      T([[7, 1.5, 3], [12, 1.5, 3], [12, 1.5, 10]], K.fl, 4, { f: true, l: 'Gaz (gros tube)', la: [10, 1.5, 3] }),
      T([[7, 2.2, 2.2], [13, 2.2, 2.2], [13, 2.2, 10]], K.fl, 2.5, { f: true, l: 'Liquide (petit tube)', la: [13, 2.2, 5] }),
      T([[14, 1.5, 10], [14, 1.5, 1], [16, 1.5, 0]], K.ev, 2.5, { l: 'Condensats', la: [15, 1.5, 1] }),
      B(11, 0.5, 10, 8, 2, 2.6, K.blanc, 'Unité intérieure (split)'),
      B(11.4, 0.4, 10.2, 7.2, 0.2, 0.6, '#868e96', { l: 'Volet de soufflage', la: [15, 0.4, 9.6] })
    ] },
    cab: { titre: 'Raccordement d\'un climatiseur split', el: [
      E('UE', 20, 40, 120, 90, 'Unité\nextérieure', { _g: [120, 30], _l: [120, 60], L: [30, 90], N: [60, 90], PE: [90, 90] }),
      E('UI', 280, 40, 140, 90, 'Unité\nintérieure', { _g: [0, 30], _l: [0, 60], _c: [140, 70], _b: [70, 90] }),
      E('DJ', 20, 200, 120, 50, 'Disjoncteur dédié', { L: [30, 0], N: [60, 0], PE: [90, 0] }),
      E('PO', 430, 180, 80, 40, 'Pompe de\nrelevage', { _a: [40, 0], _b: [80, 20] })
    ], f: [
      F('UE._g', 'UI._g', 'fl', { l: 'gros tube' }), F('UE._l', 'UI._l', 'fl', { l: 'petit tube' }),
      F('DJ.L', 'UE.L', 'ph'), F('DJ.N', 'UE.N', 'n'), F('DJ.PE', 'UE.PE', 'pe'),
      F('UE.L', 'UI._b', 'bus', { v: [[50, 160], [350, 160]], l: 'interconnexion' }),
      F('UI._c', 'PO._a', 'ev', { h: true, m: 470 }), F('PO._b', [560, 200], 'ev', 'évacuation')
    ], note: 'Mise en service, tirage au vide et contrôle d\'étanchéité par un frigoriste titulaire de l\'attestation de capacité. Câble d\'interconnexion selon la notice.' }
  },

  extracteur: {
    v3d: { pieces: [
      P([[-2, 3, -2], [14, 3, -2], [14, 3, 12], [-2, 3, 12]], K.mur),
      C(5, 2.6, 7, 2.2, 0.4, K.blanc, { ax: 'y', l: 'Aérateur', la: [5, 2.6, 9.4] }),
      C(5, 2.4, 7, 1.6, 0.2, '#868e96', { ax: 'y', l: 'Hélice', la: [5, 2.4, 5] }),
      T([[5, 3, 7], [5, 8, 7], [10, 8, 9]], K.alu, 8, { f: true, l: 'Gaine vers l\'extérieur', la: [8, 8, 8] }),
      B(0, -4, 0, 4, 4, 0.4, K.blanc, { l: 'Douche (zone protégée)', la: [2, -2, 0.4] }),
      T([[2, -2, 3], [4, 0, 6]], K.vic, 3, { f: true, d: true, l: 'Air humide', la: [2, -2, 3] })
    ] },
    cab: { titre: 'Extracteur temporisé commandé avec la lumière', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('IN', 140, 120, 70, 50, 'Inter.', { _a: [35, 0], _b: [35, 50] }),
      E('LA', 160, 230, 50, 50, 'Lampe', { _a: [25, 0], _n: [0, 25] }, 'lampe'),
      E('EX', 300, 120, 140, 70, 'Extracteur\ntemporisé', { L: [30, 0], N: [70, 0], T: [110, 0] })
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'IN._a', 'ph', { m: 100 }), F('DJ.L~', 'EX.L', 'ph', { m: 100 }),
      F('IN._b', 'LA._a', 'rl', { m: 200 }), F('IN._b', 'EX.T', 'rl', { v: [[175, 200], [450, 200], [450, 105], [410, 105]] }),
      F('DJ.N~', 'LA._n', 'n', { v: [[40, 255]] }), F('DJ.N~', 'EX.N', 'n', { m: 90 })
    ], note: 'La borne T reçoit le retour lampe : l\'extracteur démarre avec la lumière et continue quelques minutes après. Respecter les volumes de la salle de bain (TBTS 12 V près de la douche).' }
  },

  vmi: {
    v3d: { pieces: [
      ...maison,
      B(6, 4, 9, 5, 3, 2.4, K.blanc, 'Caisson VMI (combles)'),
      B(6.2, 4.2, 9.2, 0.4, 2.6, 2, '#e9ecef', { l: 'Filtre', la: [6.4, 5.5, 11.2] }),
      T([[-2, 5.5, 10], [6, 5.5, 10]], K.air, 6, { f: true, l: 'Air extérieur ou des combles', la: [0, 5.5, 10] }),
      T([[11, 5.5, 10], [12, 5.5, 10], [12, 5.5, 8]], '#e8590c', 6, { f: true }),
      B(11, 4.5, 7.6, 2, 2, 0.4, K.blanc, { l: 'Bouche d\'insufflation', la: [12, 5.5, 7.2] }),
      T([[12, 5.5, 7], [12, 4, 3], [18, 2, 3]], '#e8590c', 3, { f: true, d: true, l: 'Légère surpression', la: [15, 3, 3] }),
      B(19.6, 2, 5, 0.4, 2, 0.6, K.blanc, { l: 'Sortie par les grilles', la: [19.8, 3, 5.8] })
    ] },
    cab: { titre: 'Principe de la VMI', el: [
      E('EX', 20, 60, 110, 60, 'Air extérieur', { _a: [110, 30] }),
      E('VM', 190, 40, 140, 100, 'VMI : filtre\n+ préchauffage', { _a: [0, 50], _b: [140, 50] }),
      E('LO', 390, 40, 140, 100, 'Logement\nen surpression', { _a: [0, 50], _b: [140, 50] })
    ], f: [
      F('EX._a', 'VM._a', 'an', { h: true }), F('VM._b', 'LO._a', 'at', { h: true, l: 'air filtré tiède' }), F('LO._b', [600, 90], 'av', 'humidité dehors')
    ], note: 'L\'air est poussé dans le logement : l\'air humide sort par les fuites et les grilles. Adapté à la rénovation humide ; en neuf, la ventilation réglementaire s\'impose.' }
  }
};
