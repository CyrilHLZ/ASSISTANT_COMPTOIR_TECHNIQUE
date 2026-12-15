/* eslint-disable */
// Contenu de la formation (modules, quiz, calculateurs). Le déroulé (navigation, quiz, progression, examen)
// est géré par src/pages/Formations.jsx ; les calculateurs gardent leurs id et sont relancés à chaque saisie.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });

/* ======================= CONTENU ======================= */
const M=[
{id:"bases",t:"Les bases : protéger un lieu",sec:"Comprendre",html:`
<p class="kicker">Module 1</p><h2>Quatre familles, un même objectif</h2><p class="lead">Un client ne veut pas « une caméra » : il veut dormir tranquille, protéger son commerce, savoir qui sonne. On part toujours du risque, pas du produit.</p>
<div class="grid2">
 <div class="box"><b>Détecter et dissuader</b><small>Alarme intrusion : détecteurs, centrale, sirène, transmetteur.</small></div>
 <div class="box"><b>Voir et prouver</b><small>Vidéosurveillance : caméras, enregistreur, accès à distance.</small></div>
 <div class="box"><b>Filtrer l'accès</b><small>Interphone, visiophone, clavier, badge, gâche, ventouse.</small></div>
 <div class="box"><b>Automatiser l'entrée</b><small>Portail, porte de garage, barrière : motorisation et sécurités.</small></div>
</div>
<h3>Les 4 questions de départ</h3>
<table><thead><tr><th>Question</th><th>Pourquoi</th></tr></thead><tbody>
<tr><td>Que veut-on protéger, et contre quoi ?</td><td>Cambriolage, vandalisme, intrusion de nuit, vol à l'étalage…</td></tr>
<tr><td>Particulier ou professionnel ?</td><td>Les règles d'information et de conservation des images changent</td></tr>
<tr><td>Neuf ou existant ?</td><td>Filaire en neuf, radio ou Wi-Fi en rénovation</td></tr>
<tr><td>Qui doit être prévenu ?</td><td>Propriétaire sur smartphone, voisin, télésurveillance</td></tr></tbody></table>
<div class="key"><b>Le bon système combine :</b> une alarme qui détecte et fait fuir, des caméras qui permettent la levée de doute et la preuve, et un contrôle d'accès qui évite les clés perdues.</div>`,
quiz:[["Par quoi commence un bon conseil en sécurité ?",["Le prix des caméras","Le risque à couvrir et le lieu","La marque préférée du client"],1,"On part du risque, pas du produit."],
["Quel système fait fuir un cambrioleur pendant l'intrusion ?",["La caméra seule","L'alarme avec sirène","Le visiophone"],1,"La caméra enregistre ; l'alarme détecte et dissuade."],
["En rénovation sans travaux, on privilégie…",["Le filaire","La radio ou le Wi-Fi"],1,"Pas de saignées, pose rapide."]]},
{id:"regles",t:"Règles : images et vie privée",sec:"Comprendre",maj:"décembre 2026",verif:["Recommandations de la CNIL sur la vidéoprotection (durée de conservation, information)","Formalités pour filmer un lieu ouvert au public"],html:`
<p class="kicker">Module 2</p><h2>Ce qu'on a le droit de filmer</h2><p class="lead">Au comptoir, on ne fait pas de juridique, mais on doit éviter qu'un client se mette en faute.</p>
<table><thead><tr><th>Cas</th><th>Règle à rappeler</th></tr></thead><tbody>
<tr><td>Particulier chez lui</td><td>Filmer uniquement sa propriété : pas la voie publique, pas le jardin ni les fenêtres des voisins (masquage de zones)</td></tr>
<tr><td>Entreprise, locaux non ouverts au public</td><td>Informer par un panneau visible ; informer les salariés et les représentants du personnel ; ne pas filmer en permanence un poste de travail ni les zones de pause et toilettes</td></tr>
<tr><td>Commerce, lieu ouvert au public</td><td>Autorisation préalable de la préfecture pour les zones ouvertes au public, panneau d'information</td></tr>
<tr><td>Durée de conservation</td><td>Limitée : en pratique quelques jours, et pas plus d'un mois sauf procédure</td></tr></tbody></table>
<div class="tip"><b>À vendre avec :</b> le panneau « site sous vidéoprotection », et une caméra avec masquage de zone pour ne pas filmer le voisin.</div>
<div class="warn">Accès aux images : réservé aux personnes habilitées. Mots de passe forts et changés à l'installation : une caméra laissée avec le mot de passe d'usine est une porte ouverte.</div>`,
quiz:[["Un particulier peut-il filmer le trottoir devant chez lui ?",["Oui","Non, uniquement sa propriété"],1,"Masquer la voie publique et les voisins."],
["Que faut-il afficher dans des locaux professionnels filmés ?",["Rien","Un panneau d'information visible"],1,"Et informer les salariés."],
["Durée de conservation des images en entreprise ?",["Illimitée","Limitée, pas plus d'un mois en pratique","Exactement un an"],1,"Quelques jours suffisent le plus souvent."],
["Premier réflexe sécurité à l'installation d'une caméra ?",["Garder le mot de passe d'usine","Changer le mot de passe"],1,"Et faire les mises à jour."]]},
{id:"video",t:"Vidéosurveillance : choisir les caméras",sec:"Choisir",html:`
<p class="kicker">Module 3</p><h2>La bonne caméra au bon endroit</h2>
<div class="grid2">
 <div class="box"><b>IP PoE</b><small>Caméra réseau : un câble RJ45 pour l'image et l'alimentation. Le standard actuel, avec enregistreur NVR.</small></div>
 <div class="box"><b>Analogique HD</b><small>Câble coaxial et enregistreur DVR : utile pour réutiliser un ancien câblage.</small></div>
 <div class="box"><b>Wi-Fi / batterie</b><small>Sans câble réseau, carte SD ou cloud : 1 à 3 caméras, pose rapide.</small></div>
 <div class="box"><b>Dôme ou tube</b><small>Dôme : discret, anti-vandale (IK10). Tube : visible, dissuasif.</small></div>
</div>
<h3>Ce que l'on veut voir : la règle DORI</h3>
<table><thead><tr><th>Objectif</th><th>Densité d'image visée</th><th>Exemple</th></tr></thead><tbody>
<tr><td>Détecter</td><td class="num">≈ 25 pixels par mètre</td><td>Quelqu'un est entré dans le jardin</td></tr>
<tr><td>Observer</td><td class="num">≈ 62 px/m</td><td>Suivre ses gestes</td></tr>
<tr><td>Reconnaître</td><td class="num">≈ 125 px/m</td><td>Reconnaître une personne connue</td></tr>
<tr><td>Identifier</td><td class="num">≈ 250 px/m</td><td>Identifier un inconnu sans doute possible</td></tr></tbody></table>
<p>Une caméra 4 Mpx fait 2 560 pixels de large : pour identifier, la scène ne doit pas dépasser ≈ 10 m de large (2 560 ÷ 250). Grand angle = vue large mais peu de détails ; objectif plus long = vue serrée mais détaillée.</p>
<table><thead><tr><th>Objectif</th><th>Angle</th><th>Usage</th></tr></thead><tbody>
<tr><td>2,8 mm</td><td>≈ 100°</td><td>Vue générale d'une cour, d'un magasin</td></tr>
<tr><td>4 mm</td><td>≈ 80°</td><td>Entrée, allée</td></tr>
<tr><td>6 mm et plus / varifocal</td><td>≈ 50° et moins</td><td>Portail lointain, caisse, plaque d'immatriculation</td></tr></tbody></table>
<div class="key"><b>Nuit :</b> infrarouge (portée 20 à 50 m, image noir et blanc) ou caméras couleur de nuit avec éclairage blanc. <b>Contre-jour :</b> fonction WDR. <b>Extérieur :</b> IP66 minimum.</div>`,
quiz:[["Pour identifier un inconnu, quelle densité d'image vise-t-on ?",["25 px/m","125 px/m","250 px/m"],2,"Identifier = environ 250 pixels par mètre."],
["Objectif de 2,8 mm : quelle image ?",["Vue large, peu de détails","Vue serrée, très détaillée"],0,"Environ 100° : vue générale."],
["Une caméra face au soleil couchant : quelle fonction ?",["IR","WDR","PoE"],1,"Le WDR équilibre les zones très claires et très sombres."],
["Indice minimum d'une caméra extérieure ?",["IP20","IP44","IP66"],2,"IP66 : poussière et jets d'eau puissants."]]},
{id:"reseau",t:"Réseau, PoE et stockage",sec:"Concevoir",html:`
<p class="kicker">Module 4</p><h2>Câbler et dimensionner un système IP</h2>
<table><thead><tr><th>Norme PoE</th><th>Puissance par port</th><th>Pour</th></tr></thead><tbody>
<tr><td>802.3af (PoE)</td><td class="num">15,4 W</td><td>Caméras courantes</td></tr>
<tr><td>802.3at (PoE+)</td><td class="num">30 W</td><td>Caméras avec IR puissant, chauffage, motorisées (PTZ légères)</td></tr>
<tr><td>802.3bt (PoE++)</td><td class="num">60 à 90 W</td><td>Caméras PTZ, équipements gourmands</td></tr></tbody></table>
<div class="grid2">
 <div class="box"><b>100 m maximum</b><small>Par câble cat. 6 entre le switch et la caméra. Au-delà : switch intermédiaire, extendeur PoE ou fibre.</small></div>
 <div class="box"><b>Budget PoE</b><small>La somme des puissances des caméras doit rester sous le budget total du switch ou du NVR (avec 20 % de marge).</small></div>
 <div class="box"><b>Câble extérieur</b><small>Cat. 6 gainé PE (résistant aux UV et à l'humidité), en fourreau s'il est enterré.</small></div>
 <div class="box"><b>Onduleur</b><small>Pour que l'enregistreur et les caméras tiennent pendant une coupure (souvent provoquée par l'intrus).</small></div>
</div>
<h3>Combien de disque dur ?</h3>
<div class="key">Go par jour ≈ débit (Mbit/s) × 10,8. Exemple : 4 caméras à 4 Mbit/s en continu pendant 15 jours = 4 × 4 × 10,8 × 15 ≈ 2 600 Go, soit un disque de 3 To. Enregistrer seulement sur détection divise souvent ce volume par 3 à 5.</div>
<p>Débits repères en H.265 : 2 Mpx ≈ 2 Mbit/s, 4 Mpx ≈ 3 à 4 Mbit/s, 8 Mpx (4K) ≈ 6 à 8 Mbit/s. Utiliser des disques « surveillance », conçus pour écrire en continu.</p>
<div class="warn">Accès à distance : par l'appli du fabricant (P2P) plutôt qu'en ouvrant des ports sur la box ; mises à jour du NVR ; un compte par utilisateur.</div>`,
quiz:[["Longueur maximale d'un câble PoE entre switch et caméra ?",["50 m","100 m","300 m"],1,"Au-delà : extendeur, switch intermédiaire ou fibre."],
["8 caméras de 6 W sur un switch PoE de 60 W de budget : ça passe ?",["Oui, 48 W","Non"],0,"48 W pour 60 W de budget : ça passe, avec une marge correcte."],
["Une caméra à 4 Mbit/s en continu produit environ…",["4 Go par jour","43 Go par jour","430 Go par jour"],1,"4 × 10,8 ≈ 43 Go par jour."],
["Pourquoi un onduleur sur l'enregistreur ?",["Pour la qualité d'image","Pour continuer d'enregistrer pendant une coupure"],1,"Un intrus coupe parfois le courant."]]},
{id:"alarme",t:"Alarme intrusion",sec:"Concevoir",html:`
<p class="kicker">Module 5</p><h2>Détecter, dissuader, prévenir</h2>
<table><thead><tr><th>Élément</th><th>Rôle</th><th>Conseil</th></tr></thead><tbody>
<tr><td>Centrale</td><td>Cerveau, avec batterie de secours</td><td>Cachée, hors de portée depuis l'entrée</td></tr>
<tr><td>Détecteur de mouvement (IR)</td><td>Repère la chaleur d'un corps en mouvement</td><td>Dans un angle, pas face à une fenêtre ni un radiateur ; version animaux si besoin</td></tr>
<tr><td>Détecteur d'ouverture</td><td>Aimant + contact sur porte ou fenêtre</td><td>Accès principaux et baies du rez-de-chaussée</td></tr>
<tr><td>Détecteur de choc / bris de vitre</td><td>Détecte l'effraction avant l'entrée</td><td>Vitrines, baies</td></tr>
<tr><td>Sirène intérieure et extérieure</td><td>Dissuasion</td><td>Extérieure en hauteur, durée limitée à 3 minutes</td></tr>
<tr><td>Transmetteur</td><td>Prévient (appel, notification, télésurveillance)</td><td>GSM + IP pour la redondance</td></tr></tbody></table>
<div class="grid2">
 <div class="box"><b>Modes</b><small>Total (personne), partiel (la nuit, périmètre seul), temporisation d'entrée et de sortie.</small></div>
 <div class="box"><b>Certification</b><small>NF&amp;A2P (1 à 3 boucliers) : souvent exigée par l'assureur pour les commerces.</small></div>
 <div class="box"><b>Levée de doute</b><small>Détecteur avec caméra ou caméras liées : on voit ce qui a déclenché.</small></div>
 <div class="box"><b>Sécurité incendie</b><small>Détecteurs de fumée compatibles intégrables à la centrale.</small></div>
</div>`,
quiz:[["Où placer un détecteur de mouvement ?",["Face à une fenêtre ensoleillée","Dans un angle, loin des sources de chaleur"],1,"Sinon : déclenchements intempestifs."],
["Durée maximale de la sirène extérieure ?",["30 secondes","3 minutes","15 minutes"],1,"3 minutes, pour ne pas gêner le voisinage."],
["Que signifie le mode partiel ?",["Seulement le périmètre est surveillé","La sirène est coupée"],0,"Utile la nuit quand on est à l'intérieur."],
["Quelle certification est souvent exigée par les assureurs ?",["NF EN 14604","NF&A2P","IP66"],1,"1 à 3 boucliers selon le niveau."]]},
{id:"acces",t:"Interphonie et contrôle d'accès",sec:"Concevoir",html:`
<p class="kicker">Module 6</p><h2>Qui entre, et comment</h2>
<div class="grid2">
 <div class="box"><b>Visiophone 2 fils</b><small>Alimentation, son et image sur une seule paire : réutilise l'ancien câble d'une sonnette ou d'un interphone.</small></div>
 <div class="box"><b>Visiophone Wi-Fi / IP</b><small>Réponse sur smartphone, même absent.</small></div>
 <div class="box"><b>Clavier codé</b><small>Code par utilisateur, à changer régulièrement.</small></div>
 <div class="box"><b>Badge RFID</b><small>125 kHz : simple mais facile à copier. 13,56 MHz (Mifare DESFire) : chiffré, plus sûr.</small></div>
</div>
<h3>Verrouiller la porte</h3>
<table><thead><tr><th>Organe</th><th>Fonctionnement</th><th>Pour</th></tr></thead><tbody>
<tr><td>Gâche à émission de courant</td><td>Reste fermée au repos, s'ouvre quand on l'alimente</td><td>Portillon, porte de logement : reste fermée en cas de coupure</td></tr>
<tr><td>Gâche à rupture de courant</td><td>Fermée tant qu'elle est alimentée</td><td>Issues de secours : s'ouvre en cas de coupure</td></tr>
<tr><td>Ventouse électromagnétique</td><td>Retient la porte tant qu'elle est alimentée (300 à 500 kg)</td><td>Portes de locaux, issues de secours avec déverrouillage</td></tr></tbody></table>
<div class="key"><b>Toujours :</b> alimentation secourue par batterie, bouton de sortie intérieur, et sur une issue de secours un boîtier de déverrouillage d'urgence (bris de glace).</div>`,
quiz:[["Badge le plus difficile à copier ?",["125 kHz","13,56 MHz chiffré (Mifare DESFire)"],1,"Le 125 kHz se copie facilement."],
["Issue de secours : quel verrouillage ?",["Gâche à émission","Ventouse ou gâche à rupture, avec déverrouillage d'urgence"],1,"Elle doit s'ouvrir en cas de coupure."],
["Que transporte un visiophone 2 fils ?",["Seulement le son","Alimentation, son et image"],1,"D'où la réutilisation des anciens câbles."]]},
{id:"portail",t:"Portails motorisés",sec:"Installer",maj:"décembre 2026",verif:["Exigences des normes NF EN 12453 et NF EN 13241 pour les portails motorisés"],html:`
<p class="kicker">Module 7</p><h2>Choisir et sécuriser une motorisation</h2>
<table><thead><tr><th>Portail</th><th>Motorisation</th><th>À vérifier</th></tr></thead><tbody>
<tr><td>Battant, piliers fins</td><td>Vérins</td><td>Largeur et poids du vantail, cote de pose sur le pilier</td></tr>
<tr><td>Battant, piliers épais</td><td>Bras articulés</td><td>Place derrière le pilier</td></tr>
<tr><td>Battant, esthétique</td><td>Moteurs enterrés</td><td>Drainage du caisson</td></tr>
<tr><td>Coulissant</td><td>Moteur au sol + crémaillère</td><td>Poids, rail droit et propre, refoulement</td></tr></tbody></table>
<div class="grid2">
 <div class="box"><b>24 V ou 230 V</b><small>24 V : démarrage et arrêt progressifs, batterie de secours possible, détection d'obstacle fine. 230 V : robuste pour portails lourds.</small></div>
 <div class="box"><b>Sécurités</b><small>Photocellules, feu clignotant, détection d'obstacle (limiteur d'effort), déverrouillage manuel. Normes NF EN 12453 et NF EN 13241.</small></div>
 <div class="box"><b>Alimentation</b><small>Circuit protégé par différentiel 30 mA ; câble U-1000 R2V en fourreau TPC rouge à 50 cm, grillage avertisseur.</small></div>
 <div class="box"><b>Commandes</b><small>Télécommandes à code tournant, clavier, contact sec depuis le visiophone, ouverture piétonne d'un seul vantail.</small></div>
</div>
<div class="key"><b>Porte de garage :</b> sectionnelle ou basculante → moteur au plafond (chaîne robuste ou courroie silencieuse), force en newtons selon la porte ; enroulable → moteur tubulaire. Débrayage extérieur s'il n'y a pas d'autre accès au garage.</div>
<div class="warn">Une motorisation se règle : force, vitesse, ralentissement. Un portail qui serre trop fort est dangereux, surtout pour les enfants.</div>`,
quiz:[["Portail battant avec piliers très épais : quel moteur ?",["Vérins","Bras articulés","Moteur tubulaire"],1,"Les vérins demandent une cote de pose réduite."],
["Avantage d'un moteur 24 V ?",["Ralentissements et batterie de secours possible","Aucun"],0,"Et détection d'obstacle plus fine."],
["Le portail ne se ferme plus, il s'arrête et repart. Première vérification ?",["Le moteur","Les photocellules (propreté, alignement)"],1,"Panne n° 1 au comptoir."],
["Garage sans autre accès que la porte motorisée : que vendre en plus ?",["Un débrayage extérieur","Une deuxième télécommande seulement"],0,"Pour ouvrir en cas de panne de courant."]]},
{id:"comptoir",t:"Au comptoir : pannes et vente",sec:"Conseiller",html:`
<p class="kicker">Module 8</p><h2>Les situations du quotidien</h2>
<table><thead><tr><th>Symptôme</th><th>Cause probable</th><th>Ce que tu proposes</th></tr></thead><tbody>
<tr><td>Caméra noire la nuit</td><td>IR coupé, toile d'araignée, reflet sur une vitre</td><td>Nettoyer, ne jamais filmer derrière une vitre</td></tr>
<tr><td>Caméras qui redémarrent</td><td>Budget PoE dépassé, câble trop long</td><td>Switch plus puissant, PoE+</td></tr>
<tr><td>NVR « pas de disque »</td><td>Disque HS ou non formaté</td><td>Disque surveillance neuf</td></tr>
<tr><td>Alarme qui se déclenche seule</td><td>Animal, courant d'air, pile faible</td><td>Détecteur animaux, repositionner, piles</td></tr>
<tr><td>Télécommande de portail sans effet</td><td>Pile, perte de programmation, interférence</td><td>Pile neuve, reprogrammer</td></tr>
<tr><td>Portail qui force ou s'arrête</td><td>Gonds durs, réglage de force</td><td>Graisser, régler</td></tr></tbody></table>
<h3>Ventes complémentaires</h3>
<table><thead><tr><th>Produit vendu</th><th>À proposer avec</th></tr></thead><tbody>
<tr><td>Kit de caméras IP</td><td>Câble cat. 6 extérieur, connecteurs RJ45, disque surveillance, onduleur, boîtes étanches, panneau d'information</td></tr>
<tr><td>Alarme</td><td>Détecteurs supplémentaires, sirène extérieure, badges, détecteurs de fumée compatibles</td></tr>
<tr><td>Visiophone</td><td>Gâche 12 V, moniteur supplémentaire, fourreau</td></tr>
<tr><td>Motorisation de portail</td><td>Photocellules supplémentaires, feu, télécommandes, batterie, butées, câble et fourreau</td></tr></tbody></table>`,
quiz:[["Une caméra posée derrière une vitre filme mal la nuit. Pourquoi ?",["Résolution trop faible","Les infrarouges se reflètent sur la vitre"],1,"Toujours dehors, ou caméra sans IR."],
["L'enregistreur affiche « pas de disque ». Que vendre ?",["Une caméra","Un disque surveillance"],1,"Disque prévu pour l'écriture continue."],
["Kit de 4 caméras IP : quelle vente complémentaire est la plus utile ?",["Un onduleur et du câble cat. 6 extérieur","Une rallonge"],0,"Fiabilité en cas de coupure et câble adapté."]]}
];
const GLO=[["DORI","Détecter, Observer, Reconnaître, Identifier : densité d'image selon l'objectif"],["DVR","Enregistreur pour caméras analogiques HD"],["NVR","Enregistreur pour caméras IP"],["PoE","Alimentation par le câble Ethernet"],["H.265","Compression vidéo efficace : moins de débit et de stockage"],["WDR","Plage dynamique étendue : gère le contre-jour"],["IR","Éclairage infrarouge pour la vision de nuit"],["IK10","Résistance aux chocs la plus élevée"],["NF&A2P","Certification des matériels d'alarme (1 à 3 boucliers)"],["Levée de doute","Vérification visuelle ou sonore d'une alarme"],["Gâche à émission","S'ouvre quand on l'alimente"],["Ventouse","Verrou électromagnétique, ouvert sans courant"],["RFID","Identification par radiofréquence (badges)"],["Photocellule","Faisceau qui détecte un passage et stoppe le portail"],["Code tournant","Code de télécommande qui change à chaque appui (anti-copie)"]];
const SOURCES=[["CNIL — vidéoprotection","https://www.cnil.fr/fr/videoprotection-quelles-sont-les-dispositions-applicables"],["Service-public — vidéosurveillance d'un logement","https://www.service-public.fr/particuliers/vosdroits/F2517"],["Téréva — rayon Sécurité","https://www.tereva.fr/"]];

/* Banque de l'examen final : questions de cas pratiques, en plus des quiz des modules (tirage au hasard) */
const EXAM=[
["Un client veut lire les plaques des voitures à son portail à 15 m. Quel objectif ?",["2,8 mm grand angle","Varifocal ou 6 mm et plus"],1,"Vue serrée pour avoir assez de pixels sur la plaque."],
["Caméra 4 Mpx (2 560 px de large) : largeur maximale de scène pour reconnaître une personne (125 px/m) ?",["≈ 5 m","≈ 20 m","≈ 50 m"],1,"2 560 ÷ 125 ≈ 20 m."],
["6 caméras à 3 Mbit/s en continu, 10 jours : stockage ?",["≈ 200 Go","≈ 2 To","≈ 20 To"],1,"6 × 3 × 10,8 × 10 ≈ 1 950 Go."],
["Caméra PTZ de 45 W : quelle norme PoE ?",["802.3af","802.3at","802.3bt"],2,"Au-delà de 30 W : PoE++."],
["Une caméra à 130 m du switch ne fonctionne pas. Solution ?",["Un câble plus épais","Un extendeur PoE ou un switch intermédiaire"],1,"100 m maximum par segment."],
["Le client veut filmer aussi la rue pour surveiller sa voiture garée devant. Ta réponse ?",["Pas de problème","Non : masquer la voie publique, filmer seulement sa propriété"],1,"La voie publique ne se filme pas par un particulier."],
["Chat dans la maison et alarme : que vendre ?",["Des détecteurs immunité animaux","Aucune alarme possible"],0,"Ils ignorent les animaux sous un certain poids."],
["Commerce dont l'assureur exige une alarme certifiée : quelle marque de qualité vérifier ?",["NF&A2P","CE seulement"],0,"Le nombre de boucliers fixe le niveau."],
["Porte d'issue de secours avec contrôle d'accès : en cas de coupure de courant, la porte doit…",["Rester verrouillée","S'ouvrir"],1,"Ventouse ou gâche à rupture + déverrouillage d'urgence."],
["Portillon de jardin avec visiophone : quelle gâche ?",["À émission de courant","À rupture de courant"],0,"Le portillon reste fermé en cas de coupure."],
["Portail coulissant de 500 kg : moteur prévu pour…",["300 kg","400 kg","600 kg ou plus"],2,"Toujours une marge au-dessus du poids réel."],
["Portail qui s'ouvre tout seul la nuit. Piste ?",["Télécommande d'un voisin sur la même fréquence ou contact parasite","Photocellules sales"],0,"Reprogrammer avec des télécommandes à code tournant, vérifier les contacts."],
["Câble d'alimentation d'un portail traversant l'allée en voiture : profondeur minimale ?",["20 cm","50 cm","85 cm sous une voie carrossable"],2,"85 cm sous passage de véhicules, en fourreau TPC rouge."],
["Le client a installé 5 caméras Wi-Fi qui se déconnectent sans arrêt. Que conseiller ?",["Un système PoE filaire","Plus de caméras Wi-Fi"],0,"Au-delà de 3 ou 4 caméras, le Wi-Fi sature."]
];

const EXTRA=[{id:"calc",t:"Calculateurs",sec:"Pratiquer"},{id:"exam",t:"Examen final",sec:"Valider"},{id:"glossaire",t:"Glossaire et sources",sec:"Valider"}];
const ALL=[...M,...EXTRA];

/* ======================= OUTILS ======================= */
function calcHTML(){return `
<section class="card"><p class="kicker">Outil 1</p><h2>Stockage de l'enregistreur</h2>
<div class="calc">
 <label>Nombre de caméras<input type="number" id="s_n" value="4" min="1"></label>
 <label>Résolution<select id="s_r"><option value="2">2 Mpx (≈ 2 Mbit/s)</option><option value="3.5" selected>4 Mpx (≈ 3,5 Mbit/s)</option><option value="5">5 Mpx (≈ 5 Mbit/s)</option><option value="7">8 Mpx / 4K (≈ 7 Mbit/s)</option></select></label>
 <label>Enregistrement<select id="s_m"><option value="1">En continu</option><option value="0.3" selected>Sur détection (≈ 30 %)</option></select></label>
 <label>Jours à conserver<input type="number" id="s_j" value="15" min="1"></label>
</div><div class="res" id="r1"></div></section>
<section class="card"><p class="kicker">Outil 2</p><h2>Budget PoE du switch ou du NVR</h2>
<div class="calc">
 <label>Nombre de caméras<input type="number" id="p_n" value="8" min="1"></label>
 <label>Puissance par caméra (W, fiche technique)<input type="number" id="p_w" value="6" min="1" step="0.5"></label>
 <label>Budget PoE total (W)<input type="number" id="p_b" value="60" min="1"></label>
</div><div class="res" id="r2"></div></section>
<section class="card"><p class="kicker">Outil 3</p><h2>Ce que voit une caméra (DORI)</h2>
<div class="calc">
 <label>Résolution<select id="d_r"><option value="1920">2 Mpx (1 920 px)</option><option value="2560" selected>4 Mpx (2 560 px)</option><option value="2880">5 Mpx (2 880 px)</option><option value="3840">8 Mpx / 4K (3 840 px)</option></select></label>
</div><div class="res" id="r3"></div><p class="lead" style="margin-top:10px;font-size:13px">Largeur de scène maximale à la distance de la cible pour chaque objectif (repère simplifié).</p></section>`;}
const v=id=>parseFloat(String($(id).value).replace(",","."))||0;
const R=(b,l,c="")=>`<div class="${c}"><b>${b}</b><span>${l}</span></div>`;
function calcRun(){
 if(!$("r1"))return;
 const go=v("s_n")*parseFloat($("s_r").value)*10.8*parseFloat($("s_m").value)*v("s_j");
 const to=go/1000, disques=[1,2,3,4,6,8,10,12,16,20], d=disques.find(x=>x>=to*1.1);
 $("r1").innerHTML=R(fr(go)+" Go","stockage nécessaire")+R(fr(to,1)+" To","soit")+R(d?d+" To":"Plusieurs disques","disque conseillé (+10 %)","ok");
 const tot=v("p_n")*v("p_w"),b=v("p_b"),ok=tot<=b*0.8;
 $("r2").innerHTML=R(fr(tot,1)+" W","puissance des caméras")+R(fr(b)+" W","budget")+R(ok?"OK":tot<=b?"Juste":"Insuffisant",ok?"marge de 20 % respectée":tot<=b?"pas de marge : risque l'hiver (IR, chauffage)":"switch plus puissant",ok?"ok":"ko");
 const px=parseFloat($("d_r").value);
 $("r3").innerHTML=R(fr(px/25)+" m","détecter (25 px/m)")+R(fr(px/62)+" m","observer (62 px/m)")+R(fr(px/125,1)+" m","reconnaître (125 px/m)")+R(fr(px/250,1)+" m","identifier (250 px/m)","ok");
}

function gloHTML(){return `<section class="card"><p class="kicker">Référence</p><h2>Glossaire</h2><div class="glo">${GLO.map(([a,b])=>`<div><b>${esc(a)}</b> — ${esc(b)}</div>`).join("")}</div></section>
<section class="card"><h2>Normes et sources</h2><p class="src">Références : recommandations de la CNIL, NF EN 62676-4 (DORI), NF&amp;A2P, NF EN 12453 et NF EN 13241 (portes et portails motorisés). Les notices fabricants font foi.</p><ul class="src">${SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>`;}

const badge = pct => ({ titre: "Expert sécurité et accès comptoir", texte: `Score de ${pct} % : tu sais conseiller vidéosurveillance, alarme, contrôle d'accès et motorisations de portail, en respectant les règles.` });
const entete = { titre: "Formation sécurité, vidéo et portails", sous: "Vidéosurveillance · alarme · interphonie · contrôle d'accès · portails et garages", logo: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 7h10a2 2 0 0 1 2 2v1l5-3v10l-5-3v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z\"/></svg>" };

export { M, EXAM, EXTRA, ALL, calcHTML, calcRun, gloHTML, badge, entete };
