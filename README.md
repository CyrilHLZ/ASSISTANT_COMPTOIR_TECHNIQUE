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
| `npm run test:moteur` | Vérifie que les 58 fiches calculent sans erreur |
| `npm run moteur` | Régénère `src/moteur/moteur.js` depuis `public/legacy/` |

## Comment c'est rangé

```
src/
  main.jsx              démarrage : routeur, état global, styles, service worker
  App.jsx               les routes (une URL = une page)
  store.jsx             état global : réponses, quantités, dossiers clients, préférences
  outils.js             copier dans le presse-papier, télécharger un fichier
  moteur/
    moteur.js           LE MOTEUR (généré) : fiches, recommandations, kits, codes erreur…
    index.js            les fonctions qu'utilisent les composants (ne jamais importer moteur.js ailleurs)
    recherche.js        recherche tolérante (synonymes, codes erreur toutes marques)
  components/
    Entete.jsx          en-tête, recherche, navigation (en bas sur téléphone)
    Questions.jsx       questions au client (valeurs par défaut en pointillés, valeur exacte)
    Recommandation.jsx  produit conseillé, valeurs clés, alertes, « Fonctionnement »
    Equipement.jsx      équipement complémentaire + « Ajouter au récapitulatif »
    Pannes.jsx          dépannage : questions, causes, solutions
    CodesErreur.jsx     codes erreur par marque
    Securite.jsx        encadré sécurité, bandeau mode Particulier
  pages/
    Catalogue.jsx  Famille.jsx  Fiche.jsx  Recap.jsx  Lexique.jsx  Substitutions.jsx
    Atelier.jsx         outils pas encore réécrits en React (voir plus bas)
  styles/
    legacy.css          styles de l'appli d'origine (mêmes classes CSS)
    app.css             mise en page React, téléphone, impression
public/
  legacy/               l'appli d'origine complète (sert à l'Atelier et à générer le moteur)
  manifest.webmanifest  sw.js  icon-*.png   → appli installable et utilisable hors ligne
tools/
  extract-moteur.mjs    extrait le moteur de l'appli d'origine (garde les calculs, retire le code de page)
  test-moteur.mjs       teste toutes les fiches
```

### Le principe

1. **Le moteur** (`src/moteur/moteur.js`) contient tout le savoir métier : 58 fiches avec leurs questions
   (`CATS`), la fonction `rec(a)` qui calcule la recommandation à partir des réponses, les kits (`KITS`),
   les repères (`META`), les codes erreur (`CODESETS`)…
2. **Les composants React** ne calculent rien : ils appellent `src/moteur/index.js`
   (`recommandation(cat)`, `equipement(cat, a, r)`…) et affichent le résultat.
3. **L'état** (`store.jsx`) : quand on clique une réponse, on la range dans le moteur puis on « rafraîchit »
   pour que React redessine. Les dossiers clients du récap sont gérés par un `useReducer`.
   Tout est enregistré dans le navigateur (`localStorage`).

Exemple pour ajouter une info à la recommandation : ouvre `components/Recommandation.jsx`,
la variable `r` contient `title`, `why`, `kv` (tableau [libellé, valeur]), `prod`, `elec`, `notes`, `warns`.

## Ce qui reste dans la version d'origine (Atelier)

Le créateur de tableau électrique, le schéma 3D, les calculs, les pannes et mesures et les formations
s'affichent depuis `public/legacy/` (page `Atelier.jsx`). Les réécrire en React est un bon exercice,
un outil à la fois : lire la fonction `…View()` correspondante dans `public/legacy/app.js`, puis créer
le composant dans `src/pages/`.

## Mettre en ligne et installer sur un téléphone

```bash
npm run build
```

Envoie **le contenu du dossier `dist/`** sur ton hébergement (OVH par FTP, GitHub Pages, Netlify…).
Le site doit être en **https**. Sur le téléphone : ouvrir le site → menu du navigateur →
« Ajouter à l'écran d'accueil ». Le service worker (`public/sw.js`) garde l'appli en mémoire
pour l'ouvrir sans réseau. À chaque mise en ligne, change `VERSION` dans `sw.js`.
