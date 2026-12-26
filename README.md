# Assistant technique comptoir — version React

Outil de conseil pour le comptoir d'un distributeur pro (type Téréva) : on pose les bonnes questions au client,
l'appli recommande le produit, liste l'équipement complémentaire avec les quantités, aide au dépannage
(pannes, codes erreur) et prépare un récapitulatif **quantité + désignation** à saisir dans l'ERP.

## Démarrer dans VS Code

Il faut **Node.js 20 ou plus** (https://nodejs.org).

```bash
npm install        # une seule fois : installe React, Vite…
npm run dev        # lance l'appli → ouvrir http://localhost:5173
```

Autres commandes :

| Commande | Rôle |
|---|---|
| `npm run build` | Fabrique la version à mettre en ligne dans `dist/` |
| `npm run preview` | Teste la version `dist/` en local |
| `npm run test:moteur` | Vérifie que les 67 fiches calculent sans erreur |
| `npm run test:quiz` | Vérifie la banque du quiz et fabrique toutes les questions |
| `npm run test:pac` | Vérifie l'assistant « Quelle PAC ? », la liste de matériel PAC (toutes les combinaisons de réponses) et le calculateur « Économies PAC » |

## Comment c'est rangé

```
src/
  main.jsx              démarrage : routeur, état global, styles, service worker
  App.jsx               les routes (une URL = une page) ; seuls catalogue, famille et fiche sont dans le premier
                        chargement, les autres pages sont chargées à leur ouverture
  store.jsx             état global : réponses, quantités, tableau, logement du schéma, dossiers clients, préférences
  outils.js             copier dans le presse-papier, télécharger un fichier
  moteur/
    moteur.js           LE MOTEUR (cœur) : fiches, recommandations, kits, codes erreur, calculs, recherche…
    moteur-pages.js     la partie du moteur qui ne sert qu'aux pages chargées à la demande : tableau électrique,
                        schéma 3D, pannes, formations (et l'ancien code qui ne sert plus) ; importe le cœur
    index.js            les fonctions qu'utilisent les composants (ne jamais importer moteur.js ailleurs ; les pages
                        Tableau, Schéma 3D, Pannes, Outils et Formations importent aussi moteur-pages.js en MP)
    recherche.js        recherche du haut, tolérante (synonymes, codes erreur toutes marques) : fiches, pannes, ruptures,
                        fiches Fonctionnement, lexique, calculs et tableaux de repères des Outils
    trois.js            three.js (npm) pour les vues 3D
  components/
    Entete.jsx          en-tête, recherche, navigation (en bas sur téléphone)
    Questions.jsx  Recommandation.jsx  Equipement.jsx  Pannes.jsx  CodesErreur.jsx  Securite.jsx
    Secours.jsx         si une page plante : message « Recharger » au lieu d'un écran blanc
    MiseAJour.jsx       bandeau « Nouvelle version disponible » après une mise en ligne
    Calcul.jsx          calculateurs (champs + résultat)
    Saisie.jsx          champ de saisie validé à la frappe, montage des vues 3D
    Html.jsx            affiche un morceau de HTML écrit par le moteur (tableaux de repères, schémas SVG)
  pages/
    Catalogue  Famille  Fiche  Recap  Lexique  Substitutions
    Pannes.jsx          pannes et mesures
    Outils.jsx          calculs par métier et tableaux de repères
    Tableau.jsx         créateur de tableau électrique (pièces, coffret, 3D, unifilaire, nomenclature)
    Schema3D.jsx        schéma 3D du logement (maquette, plan 2D, circuits, vidéo)
    Formations.jsx      les 6 formations (modules, quiz, calculateurs, examen, progression)
    Quiz.jsx            quiz produits : QCM et assemblages, erreurs à revoir, records
    ChoixPac.jsx        assistant « Quelle PAC pour ce client ? » (/choix-pac)
  schema3d/scene.js     scène three.js du schéma 3D (maquette, plan, bulles, vidéo)
  formations/           contenu des formations (un fichier par formation)
  quiz/
    banque.js           questions écrites à la main (QCM) et assemblages (KITS)
    generer.js          questions fabriquées à partir des fiches Fonctionnement, tirage au sort, correction
    symboles.js         symboles de schéma électrique (dessins) pour le quiz et la fiche « Lire un schéma »
    Symbole.jsx         dessine un symbole en SVG
  pac/choix.js          logique de l'assistant PAC (sans dépendance, testée par test-pac.mjs)
  regles/fgas.js        règle F-gas des PAC écrite une seule fois (fiche PAC air/eau du catalogue + assistant)
  regles/prix.js        prix repères des énergies (calculateur « Économies PAC »), avec le mois de relevé
  fonctionnement/
    sources.js          normes et textes cités par les fiches, avec leur date de relecture
  styles/
    base.css            styles communs (cartes, puces, tableaux…)
    app.css             mise en page React, téléphone, impression
    formations.css      styles des formations
public/
  manifest.webmanifest  sw.js  icon-*.png   → appli installable et utilisable hors ligne
tools/
  test-moteur.mjs       teste toutes les fiches
  test-quiz.mjs         vérifie la banque du quiz
  test-pac.mjs          vérifie l'assistant PAC et la liste de matériel de la fiche PAC air/eau
```

### Le principe

1. **Le moteur** (`src/moteur/moteur.js`) contient tout le savoir métier : fiches et questions (`CATS`),
   `rec(a)` qui calcule la recommandation, kits (`KITS`), repères (`META`), codes erreur (`CODESETS`),
   calculs (`CALC`, `XK`)… Les pannes (`DIAG`), le tableau électrique (`tbBuild`) et le schéma du logement
   (`p3Model`) sont dans `moteur-pages.js`, chargé seulement avec ces pages.
   C'est dans ces deux fichiers qu'on change une donnée ou un calcul. Règle : `moteur.js` n'importe jamais
   `moteur-pages.js` (sinon tout repart dans le premier chargement) ; l'inverse est normal.
2. **Les composants React** ne calculent rien : ils appellent le moteur et affichent le résultat.
   Les vues 3D (tableau, maquette) sont dessinées par le moteur avec three.js dans une boîte vide que React lui donne.
3. **L'état** (`store.jsx`) : on range la modification dans le moteur puis on « rafraîchit » pour que React redessine.
   Tout est enregistré dans le navigateur (`localStorage`), y compris la progression des formations.

Exemple pour ajouter une info à la recommandation : ouvre `components/Recommandation.jsx`,
la variable `r` contient `title`, `why`, `kv` (tableau [libellé, valeur]), `prod`, `elec`, `notes`, `warns`.

## Mettre en ligne et installer sur un téléphone

```bash
npm run build
```

Envoie **le contenu du dossier `dist/`** sur ton hébergement (OVH par FTP, GitHub Pages, Netlify…).
Le site doit être en **https**. Sur le téléphone : ouvrir le site → menu du navigateur →
« Ajouter à l'écran d'accueil ». Le service worker (`public/sw.js`) garde l'appli en mémoire
pour l'ouvrir sans réseau. Le build met à jour `VERSION` dans `sw.js` tout seul ; un téléphone qui a l'appli
ouverte affiche « Nouvelle version disponible » dès qu'il la voit (au retour sur l'appli, et toutes les heures).

Sur GitHub, chaque push sur `main` lance `test:moteur`, `test:quiz` et `test:pac`, puis met le site en ligne
(`.github/workflows/pages.yml`) : si un test échoue, rien n'est publié.

## Partage des dossiers clients (serveur)

Les dossiers du récapitulatif peuvent être partagés avec l'équipe. Le serveur est dans [`server/`](server/) :
un petit programme Cloudflare Worker et une base de données Cloudflare D1 (`comptoir-dossiers`).

- Dans l'appli, page **Récap** → « Partage d'équipe » : saisir le code d'équipe, puis « Partager ce dossier ».
  Un dossier partagé est envoyé 1 s après chaque modification, et les modifications des collègues
  arrivent toutes les 30 s (ou avec « Actualiser »). Si deux personnes modifient le même dossier en même temps,
  la dernière modification l'emporte.
- Sans le code d'équipe, le serveur refuse tout. Le code est un secret Cloudflare : il n'est jamais écrit dans le dépôt.

| Commande | Rôle |
|---|---|
| `npm run serveur:deployer` | met en ligne une nouvelle version du serveur |
| `npm run serveur:code` | change le code d'équipe (tous les appareils devront saisir le nouveau) |

Il faut être connecté à Cloudflare une fois sur le PC : `npx wrangler login`.
Pour tester en local : créer `server/.dev.vars` contenant `CODE_EQUIPE=UN-CODE`, lancer `npx wrangler dev` dans `server/`,
puis `VITE_SERVEUR=http://localhost:8787 npm run dev`.

## Formations : examen, suivi d'équipe et mise à jour

- **Examen final** : 30 questions tirées au hasard dans la banque de la formation (quiz des modules + cas pratiques `EXAM`
  de chaque fichier `src/formations/*.js`), réponses mélangées, correction à la fin, badge à partir de 80 %.
- **Suivi d'équipe** : une fois connecté au partage d'équipe (page Récap), chaque vendeur saisit son prénom dans Formations.
  Sa progression est enregistrée sur le serveur (table `progression`) : il la retrouve sur tous ses appareils,
  et la page **Formations → Suivi de l'équipe** montre qui a suivi quoi, les scores et les badges.
- **Mise à jour annuelle** : les modules qui citent des tarifs, aides, prix ou versions de normes ont un champ `maj`
  et une liste `verif`, affichés en bandeau dans l'appli. La liste complète est dans
  [docs/mise-a-jour-formations.md](docs/mise-a-jour-formations.md).

## Fonctionnement des produits

Bouton **Fonctionnement** de la barre : 185 fiches en 9 domaines (électricité, chauffage et PAC, ventilation et clim,
plomberie, photovoltaïque, sécurité / vidéo / portails, éclairage et domotique, outillage et consommables, notions /
normes / calculs). Chaque fiche répond à trois questions (à quoi ça sert, comment le choisir, avec quoi c'est
compatible) puis suit la même structure : fonctionnement étape par étape, différents modèles, caractéristiques
techniques, installation, pannes fréquentes, questions au client, produits complémentaires (liens Téréva).
77 fiches ont une **vue 3D** qu'on fait tourner et un **schéma de câblage ou de raccordement** (légende, animation).
Pour les fiches « notions », les intitulés s'adaptent (L'essentiel, Erreurs fréquentes, Au comptoir…).

- Fiches : `src/fonctionnement/produits.js`, `produits-plus.js` et `fiches/<domaine>.js` (ajouter un produit = ajouter
  un objet). Champs : `id, dom, nom, resume, etapes, elements, choisir, avec, pannes, questions, argument`, et en
  option `modeles, carac, installation, compatible`.
- Schémas (facultatifs) : `src/fonctionnement/schemas/<domaine>.js` et `plus.js`, une entrée par identifiant de produit :
  - `v3d.pieces` : pavés `B`, cylindres `C`, tuyaux ou câbles `T` (avec `f: true` pour un flux animé), plaques de fond `P` ;
  - `cab` : éléments `E` avec leurs bornes, fils `F` d'une borne à l'autre (types : `ph`, `n`, `pe`, `ec`, `ef`, `dep`, `ret`, `bus`… voir `Cablage.jsx`).
- Les deux moteurs de dessin sont `Vue3D.jsx` et `Cablage.jsx` (SVG, sans bibliothèque).
- Normes et textes (`src/fonctionnement/sources.js`) : pour les fiches qui dépendent d'une norme ou d'un texte
  (NF C 15-100, DTU, F-Gaz, CNIL…), une ligne par point : `[référence, ce que la fiche en retient, 'AAAA-MM', true?]`.
  La fiche affiche un bloc « Normes et textes de référence » avec la date de relecture ; `true` affiche
  « à confirmer » (point repris de l'usage courant, à valider sur le texte officiel). Après vérification sur le texte :
  enlever `true` et mettre la date du jour. Au-delà de 24 mois (`RELU_MAX_MOIS`), la fiche affiche « à relire ».

## Assistant « Quelle PAC pour ce client ? »

Carte en tête de la famille **Chauffage, Climatisation, Ventilation**, bouton « Quelle PAC ? » sur les fiches PAC air/eau,
PAC air/air et Climatisation, et dans la recherche. Une quinzaine de questions au plus (seules les utiles s'affichent) :
besoin, émetteurs, chaudière gardée ou non, surface, isolation, unité extérieure, terrain, distance, hiver, compteur.
Le conseil donne le type (air/eau basse ou haute température, hybride ou relève de chaudière, géothermie, air/air
mono, multi-split ou gainable, climatisation, chauffe-eau thermodynamique), monobloc ou bi-bloc, la puissance repère,
les autres solutions et les liens vers les fiches Fonctionnement. Le bouton « Liste de matériel » ouvre la fiche du
catalogue avec les réponses reprises.

La fiche **PAC air/eau** du catalogue pose 4 questions de plus pour la liste de matériel (monobloc ou bi-bloc, distance
entre unités, circuits de chauffage, hiver) : tubes extérieurs et vannes antigel (monobloc), liaisons frigorifiques
(bi-bloc) calculées sur la distance, kit 2 circuits, thermostat de sécurité plancher, groupe de sécurité si eau chaude,
rehausse et cordon chauffant par hiver rigoureux. La puissance repère de l'assistant est celle de cette fiche :
`test:pac` vérifie qu'elles restent identiques (même puissance, même type de PAC) et que les réponses reprises existent.

### Calculateur « Économies PAC »

Dans **Outils › Chauffage, PAC, clim, eau chaude, VMC** (lien « Estimer les économies » sous un conseil PAC de
l'assistant). On saisit l'énergie actuelle (fioul, gaz, propane, radiateurs électriques), la consommation de chauffage
par an, l'appareil actuel (rendement 70, 80 ou 90 %), le SCOP de la PAC et la part du chauffage faite par la PAC
(moins de 100 % en hybride ou relève). Calcul : chaleur utile = consommation × kWh par unité (fioul 10 kWh/L, propane
12,8 kWh/kg) × rendement ; la PAC consomme chaleur ÷ SCOP en électricité. Il affiche la facture actuelle, celle avec la
PAC, l'économie (ou le surcoût) et, si l'on donne le coût de la PAC aides déduites, le retour sur investissement.
Abonnements et entretien ne sont pas comptés.

Un prix laissé à 0 prend le **prix repère** de `src/regles/prix.js` (TTC, hors abonnement). Pour les mettre à jour :
changer les 4 prix et `mois` (`AAAA-MM`). `test:pac` affiche un avertissement quand ils ont plus de 6 mois.

## Quiz produits

Bouton **Quiz** de la barre (aussi dans **Former** et en bas de chaque fiche Fonctionnement : « Quiz sur cette fiche »).
On choisit un domaine, un thème (fonctionnement, utilité, choix et repères, pannes, assemblages, schémas et symboles)
et 10, 20 ou 30 questions.
Correction immédiate avec l'explication et un lien vers la fiche. Les questions ratées vont dans **Mes erreurs à revoir**
(une bonne réponse les en sort) ; les records et la série en cours sont gardés dans le navigateur.

Deux sortes de questions :

- **QCM à 4 choix** : écrits à la main dans `src/quiz/banque.js` (`QCM`), plus des questions fabriquées automatiquement
  à partir des fiches (`src/quiz/generer.js` : à quoi ça sert, quel produit correspond à la description, rôle d'un élément,
  que faire devant une panne). Les mauvaises réponses sont prises dans le même domaine, en écartant :
  - les fiches sœurs (`FAMILLES` : disjoncteur et disjoncteur différentiel, poêle et chaudière à granulés…) ;
  - pour les pannes, les solutions qui disent la même chose que la bonne réponse, la cause ou le symptôme
    (`CONCEPTS` : « changer la pile » et « remplacer la batterie », « resserrer » et « refaire la connexion »…),
    les solutions passe-partout (« Vérifier la notice », « Nettoyer ou remplacer ») ;
  - au cas par cas, les pièges qu'un pro pourrait défendre (`JAMAIS`, clé de la question → expression).
  La fiche comparative « Protections » ne sert pas à fabriquer des questions (`HORS_QUIZ`).
- **Symboles de schéma** (`src/quiz/symboles.js`) : un symbole dessiné → son nom, et un nom → le bon dessin parmi
  quatre. Les pièges sont d'abord des « sosies » (`SOSIES` : contact NO / NF / poussoir, fusible / résistance /
  bobine…). Un dessin = une liste de traits dans une boîte de 80 × 60 (`l` trait, `c` cercle, `r` rectangle,
  `p` chemin SVG, `t` texte, `g` trait épais, `d` pointillés). Ils sont aussi affichés sur la fiche
  « Lire un schéma électrique ».
- **Assemblages** (`KITS` dans `banque.js`) : « Il faut quoi pour une installation complète ? », on coche tous les
  éléments nécessaires parmi une liste qui contient des intrus.

Ajouter une question :

```js
// QCM : [fiche, thème ('fonc' | 'util' | 'choix' | 'panne'), question, [bonne réponse, faux, faux, faux], explication]
['pacae', 'fonc', 'Dans le circuit frigorifique, le rôle du détendeur est de...',
  ['Faire chuter la pression et la température du fluide', 'Évacuer les condensats', 'Comprimer le gaz', 'Filtrer l\'air'],
  'Après le détendeur, le fluide très froid peut capter la chaleur de l\'air, même à 0 °C.'],

// Assemblage : bons éléments et intrus, chacun avec son explication
{ fiche: 'clim', q: 'Clim mono-split : il faut quoi pour une installation complète ?',
  bons: [['Groupe extérieur', 'pourquoi'], ...], intrus: [['Vase d\'expansion', 'pourquoi pas'], ...] },
```

La bonne réponse est toujours écrite en premier : les choix sont mélangés à l'affichage.
`npm run test:quiz` vérifie toute la banque (fiche existante, 4 choix différents, explications), fabrique chaque question
et contrôle que les fiches de `FAMILLES` et les questions de `JAMAIS` existent. Il vérifie aussi la qualité des fiches,
qui fabriquent la plupart des questions : chaque panne a un symptôme, une cause et une solution différents, la solution
fait au moins 20 caractères et 3 mots qui comptent (pas de « Vérifier » ou « Remplacer » tout seul), pas de symptôme ni
d'élément en double ; et les symboles, et les normes de `sources.js` (fiche connue, date valide).
Une **erreur bloque la mise en ligne** (le workflow GitHub lance le test avant le build). Un **avertissement** ne bloque
pas : points de norme « à confirmer » ou relus il y a plus de 24 mois, QCM dont la bonne réponse est nettement plus
longue que les fausses (elle se devine). `npm run test:quiz -- --details` en donne la liste.

## Assistant IA (local, gratuit)

Bouton **IA** de la barre : discussion avec un modèle d'IA qui tourne sur le PC grâce à [Ollama](https://ollama.com)
(aucun hébergeur, rien ne sort de la machine). La page (`src/pages/Assistant.jsx`) appelle directement
`http://localhost:11434/api/chat` en JavaScript et joint à chaque question les 3 fiches Fonctionnement les plus proches.

Mise en route : installer Ollama, `ollama pull mistral` (ou un autre modèle 7–8 B), puis autoriser le site :
`setx OLLAMA_ORIGINS "https://cyrilhlz.github.io"` et relancer Ollama. Fonctionne uniquement sur le PC où Ollama tourne.

Formation ajoutée : **Sécurité, vidéo et portails** (vidéosurveillance, règles CNIL, PoE et stockage, alarme,
contrôle d'accès, portails et garages).
