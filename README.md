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

## Comment c'est rangé

```
src/
  main.jsx              démarrage : routeur, état global, styles, service worker
  App.jsx               les routes (une URL = une page) ; tableau, schéma et formations chargés à la demande
  store.jsx             état global : réponses, quantités, tableau, logement du schéma, dossiers clients, préférences
  outils.js             copier dans le presse-papier, télécharger un fichier
  moteur/
    moteur.js           LE MOTEUR : fiches, recommandations, kits, codes erreur, pannes, calculs, tableau, schéma 3D…
    index.js            les fonctions qu'utilisent les composants (ne jamais importer moteur.js ailleurs)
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
  schema3d/scene.js     scène three.js du schéma 3D (maquette, plan, bulles, vidéo)
  formations/           contenu des formations (un fichier par formation)
  quiz/
    banque.js           questions écrites à la main (QCM) et assemblages (KITS)
    generer.js          questions fabriquées à partir des fiches Fonctionnement, tirage au sort, correction
  styles/
    base.css            styles communs (cartes, puces, tableaux…)
    app.css             mise en page React, téléphone, impression
    formations.css      styles des formations
public/
  manifest.webmanifest  sw.js  icon-*.png   → appli installable et utilisable hors ligne
tools/
  test-moteur.mjs       teste toutes les fiches
  test-quiz.mjs         vérifie la banque du quiz
```

### Le principe

1. **Le moteur** (`src/moteur/moteur.js`) contient tout le savoir métier : fiches et questions (`CATS`),
   `rec(a)` qui calcule la recommandation, kits (`KITS`), repères (`META`), codes erreur (`CODESETS`),
   pannes (`DIAG`), calculs (`CALC`, `XK`), tableau électrique (`tbBuild`), schéma du logement (`p3Model`)…
   C'est ce fichier qu'on modifie pour changer une donnée ou un calcul.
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

Sur GitHub, chaque push sur `main` lance `test:moteur` et `test:quiz`, puis met le site en ligne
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

## Quiz produits

Bouton **Quiz** de la barre (aussi dans **Former** et en bas de chaque fiche Fonctionnement : « Quiz sur cette fiche »).
On choisit un domaine, un thème (fonctionnement, utilité, choix et repères, pannes, assemblages) et 10, 20 ou 30 questions.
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
et contrôle que les fiches de `FAMILLES` et les questions de `JAMAIS` existent.

## Assistant IA (local, gratuit)

Bouton **IA** de la barre : discussion avec un modèle d'IA qui tourne sur le PC grâce à [Ollama](https://ollama.com)
(aucun hébergeur, rien ne sort de la machine). La page (`src/pages/Assistant.jsx`) appelle directement
`http://localhost:11434/api/chat` en JavaScript et joint à chaque question les 3 fiches Fonctionnement les plus proches.

Mise en route : installer Ollama, `ollama pull mistral` (ou un autre modèle 7–8 B), puis autoriser le site :
`setx OLLAMA_ORIGINS "https://cyrilhlz.github.io"` et relancer Ollama. Fonctionne uniquement sur le PC où Ollama tourne.

Formation ajoutée : **Sécurité, vidéo et portails** (vidéosurveillance, règles CNIL, PoE et stockage, alarme,
contrôle d'accès, portails et garages).
