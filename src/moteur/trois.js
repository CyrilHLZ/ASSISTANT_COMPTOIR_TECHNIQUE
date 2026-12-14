// Bibliothèque 3D (three.js, installée par npm). Le moteur dessine avec la variable globale THREE,
// comme l'appli d'origine : on la crée ici. N'importer ce fichier que dans les pages qui ont de la 3D
// (elles sont chargées à la demande, three.js ne pèse donc rien sur le reste de l'appli).
import * as BASE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const THREE = { ...BASE, OrbitControls };
globalThis.THREE = THREE;
export default THREE;
