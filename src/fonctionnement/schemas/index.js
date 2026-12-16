import elec from './elec.js';
import chauffage from './chauffage.js';
import ventil from './ventil.js';
import plomb from './plomb.js';
import pv from './pv.js';
import secu from './secu.js';
import domo from './domo.js';
import plus from './plus.js';

// Vues 3D (v3d) et schémas de câblage ou de raccordement (cab), par identifiant de produit
export default { ...elec, ...chauffage, ...ventil, ...plomb, ...pv, ...secu, ...domo, ...plus };
