import { FGAS_PAC_AIR_EAU } from '../regles/fgas.js';
import { PRIX_REPERE } from '../regles/prix.js';
const SUBST=[
/* ---------- ÉLECTRICITÉ : tableau ---------- */
{f:"elec",m:/coffret divisionnaire|^tableau/,k:"Coffret / tableau",crit:"Nombre de rangées et de modules (garder 20 % de réserve), en saillie ou encastré.",alt:[["Coffret d'une rangée de plus","Laisse la réserve imposée par la norme et de la place pour l'avenir."],["Tableau pré-câblé","Moins de main-d'œuvre pour l'installateur."]]},
{f:"elec",m:/disjoncteur differentiel/,k:"Disjoncteur différentiel",crit:"Sensibilité 30 mA, même calibre, même type (AC, A, F) ou un type supérieur.",alt:[["Interrupteur différentiel 30 mA + disjoncteur divisionnaire","Même protection en 2 modules au lieu d'un : vérifier la place dans le tableau."],["Disjoncteur différentiel d'une autre marque","Seulement s'il est posé hors du peigne existant (bout de rangée, coffret à part)."]]},
{f:"elec",m:/interrupteur differentiel|differentiel type|differentiel 30/,k:"Interrupteur différentiel",crit:"30 mA, calibre (40 ou 63 A) adapté au réglage du disjoncteur de branchement, type imposé par les circuits protégés (A pour plaque de cuisson, lave-linge et borne de recharge).",alt:[["Interrupteur différentiel de type supérieur","Toujours accepté : un type A remplace un AC, un type F remplace un A."],["Interrupteur différentiel 63 A à la place d'un 40 A","Accepté : un calibre plus élevé ne pose pas de problème, l'inverse si."],["Même produit dans la marque du peigne","Indispensable si on reste sur le même peigne : on ne mélange pas les marques sur une rangée."]]},
{f:"elec",m:/^(?!.*onduleur).*parafoudre/,k:"Parafoudre",crit:"Type 2 en logement, adapté au régime TT, avec sa protection de déconnexion (disjoncteur ou fusibles indiqués par le fabricant).",alt:[["Parafoudre type 2 avec déconnexion intégrée","Gain de place : un seul produit au lieu de deux."],["Parafoudre de la marque du tableau","Pour rester sur le même peigne."]]},
{f:"elec",m:/^(?!.*consignation).*disjoncteur/,k:"Disjoncteur divisionnaire",crit:"Même calibre (jamais plus fort : 16 A max en 1,5 mm², 20 A max en 2,5 mm²), même courbe (C en général, D pour moteurs), pouvoir de coupure au moins égal, marque du peigne.",alt:[["Disjoncteur à connexion automatique (sans vis) de la même marque","Plus rapide à câbler ; vérifier qu'il accepte le peigne en place."],["Même calibre dans une autre marque (Legrand, Hager, Schneider)","Seulement si toute la rangée (peigne + différentiel) change de marque."],["Disjoncteur de calibre inférieur","Possible si la charge le permet ; jamais de calibre supérieur."]]},
{f:"elec",m:/telerupteur/,k:"Télérupteur",crit:"Bobine 230 V, nombre de pôles, intensité commandée, nombre de boutons-poussoirs.",alt:[["Télérupteur silencieux","Si le tableau est près d'une chambre."],["Récepteur radio (Tyxia, Somfy, Netatmo)","Pas de fil à tirer jusqu'aux boutons : on ajoute des commandes sans fil."],["Minuterie modulaire","Si le client veut une extinction automatique (cage d'escalier, couloir)."]]},
{f:"elec",m:/contacteur/,k:"Contacteur jour / nuit",crit:"Calibre (20 ou 25 A), 2 pôles ou 4 pôles en triphasé, position Auto / Marche forcée / Arrêt, commandé par le signal heures creuses.",alt:[["Contacteur de la marque du tableau","Même calibre, même nombre de pôles."],["Routeur solaire ou gestionnaire d'énergie","Si le client a des panneaux : le chauffe-eau chauffe sur le surplus plutôt qu'en heures creuses."]]},
{f:"elec",m:/delesteur|delestage/,k:"Délesteur",crit:"Nombre de voies, réglage de l'intensité, lecture par tore ou par la téléinformation du compteur.",alt:[["Gestionnaire d'énergie connecté","Délestage + suivi des consommations par circuit sur l'appli."],["Centrale fil pilote avec délestage","Si le délestage concerne surtout les radiateurs."]]},
{f:"elec",m:/interrupteur-sectionneur dc|sectionneur dc/,k:"Interrupteur-sectionneur DC",crit:"Tension DC (1 000 V en général), courant, nombre de chaînes de panneaux.",alt:[["Coffret DC complet (sectionneur + parafoudre DC)","Évite les erreurs d'assemblage, souvent préconisé par le fabricant de l'onduleur."]]},
{f:"elec",m:/interrupteur-sectionneur/,k:"Interrupteur-sectionneur",crit:"Calibre au moins égal, nombre de pôles.",alt:[["Interrupteur-sectionneur de la marque du tableau","Pour rester sur le peigne en place."]]},
{f:"elec",m:/peigne/,k:"Peigne d'alimentation",crit:"Même marque que les disjoncteurs, même nombre de modules, phase + neutre ou tétrapolaire.",alt:[["Peigne plus long recoupé","Si la longueur exacte manque : recouper et poser les embouts isolants."]]},
/* ---------- ÉLECTRICITÉ : câbles et conduits ---------- */
{f:"elec",m:/h1z2z2|cable solaire/,k:"Câble solaire",crit:"Câble solaire H1Z2Z2-K obligatoire en courant continu, section 4 ou 6 mm².",alt:[["H1Z2Z2-K en section supérieure (6 mm²)","Moins de pertes sur une grande longueur."]],note:"Aucun câble électrique classique ne remplace un câble solaire."},
{f:"elec",m:/^(?!.*pince).*(coaxial|17 vatc)/,k:"Câble coaxial TV",crit:"75 Ω, classe A ou A+, diamètre compatible avec les connecteurs F.",alt:[["Coaxial classe A+","Meilleur blindage, conseillé avec la 4G / 5G proche."],["Brassage TV sur câble RJ45 (grade 3)","En logement neuf : la TV passe par le coffret de communication."]]},
{f:"elec",m:/rj45|cat\. ?6/,k:"Réseau RJ45",crit:"Même catégorie partout (prises, câble, cordons), cat. 6 minimum.",alt:[["Cat. 6A","Plus rapide et mieux blindé, accepté partout où on demande du cat. 6."],["Câble grade 3 TV","Exigé en logement neuf pour passer aussi la TV."]]},
{f:"elec",m:/^(?!.*(recharge|communication|moulure|goulotte|batterie|borne|sortie de cable|chauffant|coupe-cable|denudeur)).*(r2v|cable|fils de|couronne)/,k:"Câble électrique",crit:"Même section (jamais inférieure), même nombre de conducteurs, type adapté à la pose : R2V en apparent ou enterré sous fourreau, fils H07V-U sous conduit.",alt:[["Section supérieure","Toujours acceptée électriquement ; vérifier que les bornes la serrent."],["Fils H07V-U dans une gaine ICTA, ou gaine préfilée","En encastré : plus simple à tirer qu'un câble R2V."],["Câble souple H07RN-F","Pour un appareil mobile ou exposé, pas pour une installation fixe encastrée."]]},
{f:"elec",m:/gaine icta|icta/,k:"Gaine ICTA",crit:"ICTA (3422) pour l'encastré, diamètre selon le nombre et la section des fils (Ø 20 pour 3 × 2,5 mm²).",alt:[["Gaine ICTA préfilée","Gain de temps : les fils sont déjà dedans."],["Diamètre supérieur","Toujours accepté, tirage plus facile."],["Tube IRL + colliers","En pose apparente, à la place de la gaine."]]},
{f:"elec",m:/fourreau tpc/,k:"Fourreau TPC",crit:"Rouge pour l'électricité, Ø adapté au câble, grillage avertisseur au-dessus.",alt:[["TPC de diamètre supérieur","Facilite le tirage et un passage futur."]]},
{f:"elec",m:/moulure|goulotte/,k:"Moulure / goulotte",crit:"Section adaptée au nombre de câbles, finition.",alt:[["Plinthe technique","Discrète, en bas de mur."],["Tube IRL","Local technique, garage."]]},
{f:"elec",m:/boite d'encastrement|boite a sceller|boites d'encastrement|boite.*cloison/,k:"Boîte d'encastrement",crit:"Support (cloison creuse ou maçonnerie), Ø 67 mm, profondeur (40 ou 50 mm, plus profond pour un variateur ou un module connecté).",alt:[["Boîte à griffes pour cloison creuse","Placo, doublage."],["Boîte étanche à l'air (BBC)","Obligatoire en isolation par l'intérieur."],["Boîte multiposte","Pour plusieurs prises côte à côte, un seul trou."]]},
{f:"elec",m:/boite de derivation|boites de jonction|boite de connexion|kit de jonction/,k:"Boîte de dérivation / jonction",crit:"Indice IP selon le lieu, nombre et section des fils.",alt:[["Bornes à levier","Démontables, pour fils rigides et souples."],["Kit de jonction gel","Enterré ou très humide."]]},
{f:"elec",m:/^(?!.*tournevis).*bornes/,k:"Bornes de connexion",crit:"Section et nombre de fils, rigide ou souple.",alt:[["Bornes à levier (Wago 221 ou équivalent)","Acceptent rigide et souple, réutilisables."],["Bornes automatiques","Fils rigides uniquement, moins chères."]]},
/* ---------- ÉLECTRICITÉ : appareillage et éclairage ---------- */
{f:"elec",m:/prise renforcee|green'up/,k:"Prise renforcée (recharge)",crit:"Circuit dédié 2,5 mm² + disjoncteur 20 A + différentiel type A ou F.",alt:[["Borne de recharge 7,4 kW","Recharge 3 fois plus rapide, pilotable sur le solaire."]]},
{f:"elec",m:/^(?!.*tournevis).*borne/,k:"Borne de recharge",crit:"Puissance selon l'abonnement (7,4 kW mono, 11 ou 22 kW tri), prise type 2, différentiel imposé par la borne, installateur IRVE au-dessus de 3,7 kW.",alt:[["Borne avec détection courant continu intégrée","Permet un différentiel type A au lieu d'un type B, plus cher."],["Prise renforcée","Si le client roule peu : recharge plus lente mais moins chère."]]},
{f:"elec",m:/prise connectee|prise mobile connectee/,k:"Prise connectée",crit:"Même protocole que la box du client (Netatmo, X3D Delta Dore, io Somfy…), 16 A.",alt:[["Prise connectée de la marque de la box","Pas de nouvelle passerelle à acheter."],["Micromodule derrière une prise classique","Garde l'appareillage existant."]]},
{f:"elec",m:/prise tv|prises tv|r-tv/,k:"Prise TV",crit:"Simple (TV) ou double (TV + SAT), même gamme que les autres prises.",alt:[["Prise RJ45 grade 3","En neuf, la TV passe par le réseau RJ45."]]},
{f:"elec",m:/^(?!.*(teleinformation|switch)).*(\bprise|2p\+t)/,k:"Prise de courant",crit:"16 A 2P+T, à vis ou à connexion automatique, même gamme si le client garde ses plaques.",alt:[["Prise d'une autre gamme avec sa plaque","Legrand (Mosaic, Céliane, dooxie), Schneider (Odace), Hager (gallery) : les plaques ne sont pas interchangeables."],["Prise double ou triple précâblée","Plus rapide à poser."],["Prise avec chargeur USB","Vente en plus côté lit et bureau."],["Prise étanche IP44 / IP55","Extérieur, garage, buanderie."]]},
{f:"elec",m:/variateur/,k:"Variateur",crit:"Compatible LED, puissance mini / maxi, avec ou sans neutre (2 ou 3 fils).",alt:[["Variateur connecté","Variation + pilotage à l'appli."],["Récepteur variateur radio","Si la boîte est trop petite ou s'il n'y a pas de neutre."],["Compensateur LED","Si les lampes scintillent avec le variateur en place."]]},
{f:"elec",m:/compensateur/,k:"Compensateur LED",crit:"Se pose en parallèle sur la lampe ou dans la boîte.",alt:[["Variateur ou interrupteur 3 fils (avec neutre)","Supprime la cause plutôt que de la compenser."]]},
{f:"elec",m:/interrupteur connecte|commande.*connectee/,k:"Commande connectée",crit:"Protocole de la box, avec ou sans neutre, charge maximale.",alt:[["Interrupteur sans fil + micromodule","Si la boîte ne permet pas d'encastrer le connecté."]]},
{f:"elec",m:/interrupteur|va-et-vient|bouton poussoir|mecanisme d'interrupteur|inverseur/,k:"Interrupteur / commande",crit:"Fonction (simple allumage, va-et-vient, poussoir, volet), même gamme si le client garde ses plaques.",alt:[["Mécanisme d'une autre gamme avec sa plaque","Les plaques ne sont pas interchangeables entre marques."],["Commande sans fil","Ajouter un point de commande sans saignée."],["Interrupteur à voyant","Repérage dans le noir (sauf avec certaines LED)."]]},
{f:"elec",m:/detecteur de presence|detecteur de mouvement|detecteur reglable/,k:"Détecteur",crit:"Intérieur ou extérieur (IP), angle et portée, 2 ou 3 fils, compatible LED.",alt:[["Interrupteur automatique encastré","Remplace un interrupteur, sans fil supplémentaire."],["Détecteur plafond 360°","Couloir, pièce de passage."],["Minuterie","Si le client veut seulement une extinction automatique."]]},
{f:"elec",m:/minuterie/,k:"Minuterie",crit:"Tension, intensité, 3 ou 4 fils.",alt:[["Détecteur de présence","Plus de confort, pas besoin d'appuyer."]]},
{f:"elec",m:/spot/,k:"Spot encastré",crit:"Compatible isolant (BBC ou capot), IP en salle de bain selon le volume, diamètre de perçage.",alt:[["Spot LED intégré BBC","Pas de lampe à changer, plus fin."],["Capot de protection","Pour garder un spot non BBC sous isolant."],["Spot orientable","Pour éclairer un tableau ou un plan de travail."]]},
{f:"elec",m:/^(?!.*frontale).*(lampe|ampoule|gu10)/,k:"Lampe",crit:"Culot, flux (lumens), couleur (2 700 K chaud, 4 000 K neutre), dimmable si variateur.",alt:[["LED dimmable","Accepte un variateur, fonctionne aussi sans."],["LED connectée","Variation et couleur depuis l'appli."]]},
{f:"elec",m:/ruban led|connecteurs de ruban|profile aluminium|alimentation 24/,k:"Ruban LED",crit:"Tension (12 ou 24 V), puissance totale + 20 % de marge pour l'alimentation, IP.",alt:[["Ruban 24 V au lieu de 12 V","Moins de chute de tension sur les grandes longueurs."]]},
{f:"outillage",m:/vat\b|vat |verificateur/,k:"VAT",crit:"Bipolaire conforme EN 61243-3.",alt:[["VAT d'une autre marque conforme EN 61243-3","Seul critère : la norme."]],note:"Un multimètre ou un tournevis testeur ne remplace pas une VAT."},
{f:"epi",m:/gants isolants|gants classe/,k:"Gants isolants",crit:"Classe 0 minimum (1 000 V AC), taille, date de contrôle.",alt:[["Gants classe 00 (500 V)","Seulement si le travail reste sous 500 V et que le client le sait."]],note:"Pas de gant de manutention à la place d'un gant isolant."},
{f:"outillage",m:/outils isoles|tournevis isoles|pince universelle|outil isole/,k:"Outils isolés",crit:"Marquage 1 000 V et double triangle, NF EN IEC 60900.",alt:[["Coffret d'outils isolés","Souvent plus intéressant que 3 outils à l'unité."]]},
/* ---------- PHOTOVOLTAÏQUE ---------- */
{f:"pv",m:/mc4/,k:"Connecteurs MC4",crit:"Même marque et même modèle des deux côtés : les fabricants interdisent de mélanger.",alt:[["Connecteurs de la marque montée sur les panneaux","Seul substitut accepté."]],note:"Mélanger deux marques de MC4 fait perdre la garantie et crée des échauffements."},
{f:"pv",m:/micro-onduleur/,k:"Micro-onduleur",crit:"Puissance adaptée au panneau, même marque que les autres et que la passerelle de suivi.",alt:[["Micro-onduleur double (2 panneaux)","Moins de matériel sur le toit."],["Onduleur + optimiseurs","Si le client préfère un seul appareil au sol."]]},
{f:"pv",m:/^batterie(?! de (secours|prechauffage))/,k:"Batterie",crit:"Dans la liste de compatibilité du fabricant de l'onduleur, tension et capacité.",alt:[["Batterie de la marque de l'onduleur","La plus sûre pour la garantie."],["Routeur solaire sur le chauffe-eau","Moins cher : le ballon sert de stockage."]]},
{f:"pv",m:/onduleur/,k:"Onduleur",crit:"Puissance, monophasé ou triphasé, plage de tension des panneaux, conformité au raccordement réseau, compatibilité batterie.",alt:[["Onduleur hybride","Batterie possible plus tard sans tout changer."],["Micro-onduleurs","Toiture avec de l'ombre ou plusieurs orientations."]]},
{f:"pv",m:/optimiseur/,k:"Optimiseur",crit:"Même marque que l'onduleur.",alt:[["Micro-onduleurs","Si l'ombre touche beaucoup de panneaux."]]},
{f:"pv",m:/routeur solaire|gestionnaire d'energie|\bems\b/,k:"Routeur / gestionnaire d'énergie",crit:"Nombre d'usages à piloter, lecture de la production et de la consommation.",alt:[["Gestionnaire d'énergie (EMS)","Pilote plusieurs usages (ballon, borne, PAC)."],["Routeur solaire","Le plus simple pour le chauffe-eau seul."]]},
/* ---------- PLOMBERIE ---------- */
{f:"plomberie",m:/raccord a sertir|sertir neuf/,k:"Raccord à sertir",crit:"Même système (multicouche ou cuivre), même profil de mâchoire (TH, U…) que la pince de l'installateur, même diamètre.",alt:[["Raccord à compression (à visser)","Dépannage sans pince, reste accessible."],["Raccord instantané (push-fit)","Dépannage rapide, à garder accessible."]]},
{f:"plomberie",m:/raccord de reparation|raccords?$/,k:"Raccord",crit:"Matériau (cuivre, PER, multicouche, PVC), diamètre extérieur exact.",alt:[["Raccord instantané","Dépannage rapide sans outil."],["Raccord à compression","Démontable, fiable sur cuivre."]]},
{f:"plomberie",m:/\bolive/,k:"Olive",crit:"Diamètre du tube.",alt:[["Olive PTFE ou bague","Démontage plus facile, sur tube cuivre."]]},
{f:"plomberie",m:/raccord dielectrique/,k:"Raccord diélectrique",crit:"Diamètre, à poser entre acier et cuivre (chauffe-eau).",alt:[["Manchon diélectrique","Même rôle, montage différent."]]},
{f:"plomberie",m:/groupe de securite/,k:"Groupe de sécurité",crit:"Tarage 7 bar, diamètre (3/4 en général), droit ou coudé, version pour petit chauffe-eau sous évier si besoin.",alt:[["Groupe de sécurité coudé","Si la place manque sous le ballon."],["Groupe à membrane inox / anti-calcaire","Eau dure : moins de fuite au siphon."]],note:"Obligatoire : une simple soupape ne le remplace pas."},
{f:"plomberie",m:/reducteur de pression/,k:"Réducteur de pression",crit:"Diamètre, réglable, avec ou sans manomètre.",alt:[["Réducteur avec manomètre","Réglage contrôlé (repère : 3 bar)."]]},
{f:"plomberie",m:/vase d'expansion sanitaire/,k:"Vase d'expansion sanitaire",crit:"Membrane alimentaire (vase sanitaire), volume selon le ballon.",alt:[["Volume supérieur","Accepté."]],note:"Un vase de chauffage ne convient pas à l'eau potable."},
{f:"plomberie",m:/vase d'expansion/,k:"Vase d'expansion chauffage",crit:"Volume (environ 10 % de l'eau de l'installation), pression de gonflage, raccord.",alt:[["Volume supérieur","Toujours accepté."],["Regonflage du vase en place","Si la membrane est saine : à vérifier avant de vendre."]]},
{f:"plomberie",m:/soupape/,k:"Soupape de sécurité",crit:"Même tarage (3 bar en chauffage), même diamètre.",alt:[["Soupape avec manomètre","Contrôle de la pression au même endroit."]],note:"Jamais de tarage supérieur."},
{f:"plomberie",m:/disconnecteur/,k:"Disconnecteur",crit:"Type imposé par la catégorie de risque (NF EN 1717) : BA pour un risque fort.",alt:[["Même type, autre marque","Le type ne se négocie pas, la marque oui."]]},
{f:"plomberie",m:/clapet anti-retour|clapets anti-retour/,k:"Clapet anti-retour",crit:"Diamètre, type EA contrôlable sur l'eau potable.",alt:[["Clapet EA contrôlable","Exigé pour protéger le réseau d'eau potable."]]},
{f:"plomberie",m:/clapet aerateur/,k:"Clapet aérateur",crit:"Diamètre (Ø 40, 50, 100), accessible.",alt:[["Ventilation primaire","Solution de fond si le clapet ne suffit pas."]]},
{f:"plomberie",m:/nourrice|collecteur/,k:"Nourrice / collecteur",crit:"Nombre de départs, diamètre, vannes par départ.",alt:[["Nourrice avec plus de départs","Prévoir un départ en réserve."]]},
{f:"plomberie",m:/\bvanne|robinet d'arret/,k:"Vanne d'arrêt",crit:"Diamètre, type de raccordement.",alt:[["Vanne à sphère à passage intégral","Ne réduit pas le débit."],["Vanne à clé ou à papillon","Moins encombrante."]]},
{f:"plomberie",m:/robinet incongelable/,k:"Robinet incongelable",crit:"Épaisseur du mur, diamètre.",alt:[["Robinet extérieur + vanne de purge à l'intérieur","Vidanger avant l'hiver."]]},
{f:"plomberie",m:/anti-?belier/,k:"Antibélier",crit:"Diamètre, à poser au plus près de l'appareil.",alt:[["Robinet d'arrêt antibélier","Deux fonctions en un produit."]]},
{f:"plomberie",m:/siphon/,k:"Siphon",crit:"Diamètre (Ø 32 lavabo, Ø 40 évier, douche, lave-linge), hauteur disponible.",alt:[["Siphon gain de place","Libère le meuble sous vasque."],["Siphon à culot démontable","Nettoyage facile."]]},
{f:"plomberie",m:/bonde|vidage/,k:"Bonde / vidage",crit:"Diamètre (Ø 60 ou Ø 90), débit, compatible avec le receveur ou la baignoire.",alt:[["Bonde extra-plate","Receveur posé sans relevé."],["Bonde clic-clac","Lavabo, plus de chaînette."]]},
{f:"plomberie",m:/^(?!.*detartrant).*(pompe de relevage|broyeur)/,k:"Pompe de relevage / broyeur",crit:"Appareils raccordés, hauteur et longueur de refoulement, eaux grises ou eaux vannes.",alt:[["Pompe de relevage eaux grises","Si pas de WC à raccorder."],["Modèle plus puissant","Si la hauteur de refoulement est proche du maximum."]],note:"Le broyeur WC n'est autorisé que si un raccordement gravitaire est impossible."},
{f:"plomberie",m:/furet|deboucheur/,k:"Débouchage",crit:"Diamètre et longueur de la canalisation.",alt:[["Furet plus long","Bouchon loin de l'appareil."],["Déboucheur enzymatique","Entretien régulier, sans abîmer les tuyaux."]]},
{f:"plomberie",m:/filtre a tamis|filtre$|filtres$|collecteur filtrant/,k:"Filtre",crit:"Diamètre, finesse de filtration, cartouche disponible.",alt:[["Filtre autonettoyant","Pas de cartouche à racheter."]]},
{f:"plomberie",m:/adoucisseur/,k:"Adoucisseur",crit:"Volume selon le nombre de personnes et la dureté de l'eau, place, évacuation.",alt:[["Filtre anti-calcaire à polyphosphates","Moins cher, protège un appareil précis."]]},
/* ---------- SANITAIRE ---------- */
{f:"sanitaire",m:/cartouche thermostatique/,k:"Cartouche thermostatique",crit:"Marque et modèle du mitigeur, longueur, cannelures.",alt:[["Cartouche d'origine fabricant","Seul vrai substitut fiable."],["Mitigeur thermostatique neuf, même entraxe","Si la cartouche n'existe plus."]]},
{f:"sanitaire",m:/cartouche/,k:"Cartouche",crit:"Diamètre (35 ou 40 mm), hauteur, nombre de cannelures, marque du mitigeur.",alt:[["Cartouche adaptable aux mêmes cotes","Mesurer l'ancienne au pied à coulisse."],["Cartouche C3 (économie d'eau)","Même cote, consomme moins."],["Mitigeur neuf","Si la cartouche est introuvable : souvent plus rentable."]]},
{f:"sanitaire",m:/mitigeur thermostatique/,k:"Mitigeur thermostatique",crit:"Entraxe 150 mm (mural), sens de raccordement (eau chaude à gauche), débit.",alt:[["Mitigeur mécanique avec butée de température","Moins cher, moins de confort."],["Colonne de douche thermostatique","Change aussi la douche."]]},
{f:"sanitaire",m:/mitigeur|robinet electronique/,k:"Mitigeur",crit:"Pose (sur gorge, mural, encastré), hauteur du bec selon la vasque, raccords (flexibles M10 ou 3/8).",alt:[["Mitigeur bec haut","Vasque à poser."],["Mitigeur économique C3","Économie d'eau et d'énergie."],["Mitigeur thermostatique","Enfants ou personnes âgées : pas de brûlure."]]},
{f:"sanitaire",m:/flexible/,k:"Flexible",crit:"Longueur, filetages (M10, 3/8, 15×21), mâle ou femelle.",alt:[["Flexible inox tressé plus long","Une seule référence qui couvre plus de cas."],["Flexible avec robinet d'arrêt","Coupure au plus près de l'appareil."]]},
{f:"sanitaire",m:/joint ciment|joint hydrofuge|joint epoxy/,k:"Joint de carrelage",crit:"Largeur du joint, zone (sèche, humide, très exposée).",alt:[["Joint époxy","Douche à l'italienne, plan de travail : étanche et ne tache pas."],["Joint hydrofuge","Salle de bain, moins cher que l'époxy."]]},
{f:"sanitaire",m:/^(?!.*(resistance|pate a joint)).*\bjoints?\b/,k:"Joints",crit:"Diamètre, matière (fibre ou EPDM pour l'eau chaude).",alt:[["Coffret de joints assortis","Le client repart avec le bon, même sans mesure."]]},
{f:"sanitaire",m:/mecanisme de chasse|robinet flotteur/,k:"Mécanisme de chasse / flotteur",crit:"Type de réservoir (attenant, indépendant, bâti), hauteur, alimentation latérale ou par le bas.",alt:[["Mécanisme universel","Remplace la plupart des modèles."],["Robinet flotteur silencieux","Supprime le sifflement au remplissage."]]},
{f:"sanitaire",m:/bati-support|bati support/,k:"Bâti-support",crit:"Entraxe des fixations de la cuvette, épaisseur et type de cloison, plaque de commande de la même marque.",alt:[["Bâti autoportant","Cloison qui ne porte pas."],["WC au sol + réservoir attenant","Rénovation sans démolition."]]},
{f:"sanitaire",m:/plaque de commande/,k:"Plaque de commande",crit:"Marque et modèle exacts du bâti-support.",alt:[["Autre plaque de la même marque de bâti","Les plaques ne vont que sur leur marque."]]},
{f:"sanitaire",m:/cuvette|abattant|pipe wc/,k:"WC",crit:"Entraxe de fixation, sortie (horizontale ou verticale), dimensions.",alt:[["Cuvette sans bride","Plus hygiénique, se nettoie mieux."],["Abattant frein de chute","Vente en plus, silence et durée de vie."]]},
{f:"sanitaire",m:/receveur/,k:"Receveur de douche",crit:"Dimensions, hauteur, diamètre de bonde.",alt:[["Receveur résine recoupable","S'adapte à une dimension non standard."],["Receveur à carreler","Douche à l'italienne."]]},
{f:"sanitaire",m:/baignoire|pare-bain|paroi/,k:"Baignoire / paroi",crit:"Dimensions, sens, fixation.",alt:[["Paroi fixe","Moins cher qu'une porte."],["Remplacement baignoire par douche","Accessibilité, sécurité."]]},
{f:"sanitaire",m:/^(?!.*(decolleur|graisse)).*(silicone|mastic)/,k:"Mastic sanitaire",crit:"Silicone sanitaire anti-moisissure, couleur.",alt:[["Mastic hybride MS polymère","Pierre naturelle, se peint."],["Silicone neutre","Supports métalliques ou sensibles."]]},
{f:"sanitaire",m:/chauffe-eau instantane|petit chauffe-eau/,k:"Petit chauffe-eau",crit:"Débit et usage (évier, lavabo), sous ou sur évier, puissance disponible.",alt:[["Petit ballon 10 à 30 L","Plus de confort, moins de puissance."],["Chauffe-eau instantané","Pas de stockage, besoin d'une puissance élevée."]]},
/* ---------- CHAUFFAGE, CLIM, VENTILATION ---------- */
{f:"ccv",m:/tete thermostatique/,k:"Tête thermostatique",crit:"Filetage du corps (M30 × 1,5 le plus courant) ou marque du corps.",alt:[["Tête M30 universelle + adaptateur","Couvre la plupart des corps du marché."],["Tête connectée","Programmation pièce par pièce depuis l'appli."]]},
{f:"ccv",m:/robinet thermostatique/,k:"Robinet thermostatique",crit:"Équerre, droit ou inversé, diamètre, corps et tête de la même marque.",alt:[["Corps + tête connectée","Prépare la régulation pièce par pièce."]]},
{f:"ccv",m:/thermostat connecte/,k:"Thermostat connecté",crit:"Compatibilité avec la chaudière ou la PAC (contact sec, OpenTherm, marque).",alt:[["Thermostat connecté de la marque de la chaudière","Compatibilité garantie."],["Thermostat programmable non connecté","Si le client n'a pas de Wi-Fi."]]},
{f:"ccv",m:/thermostat|sonde de sol/,k:"Thermostat",crit:"Type de sortie (contact sec, fil pilote, 230 V), filaire ou radio, sonde de sol si plancher chauffant.",alt:[["Thermostat programmable","Économies sans appli."],["Thermostat connecté compatible","Pilotage à distance."],["Thermostat radio + récepteur","Pas de fil à tirer jusqu'à la chaudière."]]},
{f:"ccv",m:/sortie de cable connectee|modules? fil pilote|centrale de programmation/,k:"Pilotage fil pilote",crit:"Radiateur avec fil pilote (noir ou gris), puissance ≤ 3 000 W par sortie connectée.",alt:[["Module fil pilote connecté de la marque de la box","Pas de nouvelle passerelle."],["Centrale de programmation fil pilote","Toute la maison sans appli."],["Radiateur connecté","Si le radiateur est à changer de toute façon."]]},
{f:"ccv",m:/radiateur|convecteur|seche-serviettes/,k:"Radiateur électrique",crit:"Puissance selon la pièce, fil pilote, NF Électricité Performance, encombrement.",alt:[["Radiateur à inertie","Confort plus stable qu'un convecteur."],["Panneau rayonnant","Bon compromis prix / confort."],["Radiateur connecté","Programmation pièce par pièce, détection de fenêtre ouverte."]]},
{f:"ccv",m:/pot a boue|desemboueur|desembouage/,k:"Désemboueur",crit:"Diamètre, magnétique ou non, sur le retour avant la chaudière ou la PAC.",alt:[["Pot à boues magnétique","Capte aussi la magnétite, souvent exigé par le fabricant."],["Produit de désembouage + filtre","Sur un circuit très encrassé."]]},
{f:"ccv",m:/purgeur/,k:"Purgeur",crit:"Filetage, manuel ou automatique.",alt:[["Purgeur automatique","Point haut, plus besoin de purger."],["Clé de purge","Vente en plus avec un purgeur manuel."]]},
{f:"ccv",m:/resistance/,k:"Résistance de chauffe-eau",crit:"Marque et modèle du chauffe-eau, puissance, type (blindée ou stéatite), diamètre de bride.",alt:[["Kit d'origine fabricant (résistance + joint + anode)","Tout est garanti compatible."],["Chauffe-eau neuf","Si la cuve est ancienne ou rouillée."]]},
{f:"ccv",m:/anode/,k:"Anode",crit:"Diamètre, longueur, marque du chauffe-eau.",alt:[["Anode ACI (titane)","Sans entretien, seulement si le chauffe-eau est prévu pour."],["Anode magnésium","Standard, à contrôler tous les 2 ans."]]},
{f:"ccv",m:/groupe vmc|kit complet \(groupe/,k:"Groupe VMC",crit:"Autoréglable, hygro A ou hygro B, nombre de pièces humides, débits de l'arrêté de 1982.",alt:[["VMC hygro B","Meilleure performance et économies de chauffage."],["VMC double flux","Récupère la chaleur de l'air extrait, maison bien isolée."]]},
{f:"ccv",m:/bouche/,k:"Bouches VMC",crit:"Même technologie que le groupe (autoréglable ou hygro), débit, diamètre.",alt:[["Bouche hygroréglable","Seulement avec un groupe hygro."],["Bouche à temporisation (WC)","Débit de pointe à la demande."]]},
{f:"ccv",m:/entrees d'air/,k:"Entrées d'air",crit:"Autoréglable ou hygro selon la VMC, débit, acoustique.",alt:[["Entrée d'air acoustique","Façade sur rue bruyante."]]},
{f:"ccv",m:/gaine/,k:"Gaine de ventilation",crit:"Diamètre (80, 125, 160), isolée hors volume chauffé.",alt:[["Gaine semi-rigide","Moins de pertes de charge, plus facile à nettoyer."]]},
{f:"ccv",m:/unite murale|unite console|unite gainable|mono-split|multi-split/,k:"Unité de climatisation",crit:"Puissance, compatible avec l'unité extérieure (même marque, même gamme), fluide.",alt:[["Console au sol","Sous une fenêtre ou un mur bas."],["Gainable","Combles accessibles : invisible."]]},
{f:"ccv",m:/condensats/,k:"Condensats",crit:"Diamètre, pente, hauteur à relever.",alt:[["Pompe de relevage des condensats","Si l'écoulement naturel est impossible."]]},
{f:"ccv",m:/telecommande universelle clim/,k:"Télécommande clim",crit:"Marque de la clim et codes compatibles.",alt:[["Télécommande d'origine","Toutes les fonctions garanties."],["Module Wi-Fi de la marque","Pilotage depuis le téléphone."]]},
{f:"ccv",m:/detendeur/,k:"Détendeur gaz",crit:"Type de gaz (butane 28 mbar, propane 37 mbar), débit, normes NF.",alt:[["Inverseur automatique 2 bouteilles","Plus de coupure quand une bouteille est vide."],["Flexible gaz neuf à date","Vente en plus, à changer avant la date limite."]]},
/* ---------- MAISON CONNECTÉE ---------- */
{f:"connect",m:/^box|passerelle|pack de demarrage/,k:"Box / passerelle",crit:"Protocole des produits du client : X3D (Delta Dore), io et RTS (Somfy), Netatmo (Legrand). Les protocoles ne se mélangent pas.",alt:[["Box de la marque déjà présente chez le client","Pas de deuxième appli."],["Box multi-protocole (Tydom, TaHoma)","Si le client a déjà plusieurs marques."]]},
{f:"connect",m:/micromodule|recepteur/,k:"Récepteur / micromodule",crit:"Même protocole que la box et les commandes, avec ou sans neutre, charge maximale.",alt:[["Version sans neutre","Ancien câblage à 2 fils."],["Interrupteur connecté","Si la boîte est assez profonde."]]},
{f:"connect",m:/moteur tubulaire/,k:"Moteur de volet",crit:"Couple (Nm) selon le poids du tablier, diamètre du tube (40, 50, 60), filaire ou radio (io, RTS).",alt:[["Moteur radio io","Retour d'information : on voit si le volet est fermé."],["Moteur filaire + récepteur","Garde l'inverseur, connecté plus tard."]]},
{f:"connect",m:/automatisme|kit complet : automatisme/,k:"Motorisation de portail",crit:"Battant ou coulissant, poids et longueur, fréquence d'utilisation.",alt:[["Kit plus puissant","Portail lourd ou très utilisé."],["Kit avec batterie de secours","Coupure de courant."]]},
{f:"connect",m:/telecommande|point de commande|commande sans fil|clavier a code/,k:"Télécommande / commande",crit:"Même marque et même protocole que le récepteur (io, RTS, X3D…).",alt:[["Télécommande multi-canaux","Une seule pour plusieurs volets ou lumières."]]},
{f:"connect",m:/visiophone/,k:"Visiophone",crit:"2 fils ou 4 fils, commande de gâche ou de portail.",alt:[["Visiophone connecté","Répondre depuis le téléphone."]]},
{f:"connect",m:/pile/,k:"Piles",crit:"Format exact (CR2032, LR6…), lithium si extérieur.",alt:[["Pile lithium","Dure plus longtemps, résiste au froid."]]},
/* ---------- DROGUERIE, FIXATION, CARRELAGE ---------- */
{f:"droguerie",m:/scellement chimique/,k:"Scellement chimique",crit:"Support plein ou creux (tamis obligatoire en creux), charge.",alt:[["Cheville métallique à expansion","Béton plein, charge moyenne."]]},
{f:"droguerie",m:/cheville/,k:"Chevilles",crit:"Support (béton, brique creuse, placo), charge, diamètre de vis.",alt:[["Cheville métallique Molly","Placo, charge moyenne."],["Cheville à bascule","Placo, charge lourde."],["Scellement chimique","Brique creuse ou charge très lourde."]]},
{f:"droguerie",m:/colle c2/,k:"Colle carrelage",crit:"Classe C2 au moins pour grands formats et salle de bain, S1 (déformable) sur plancher chauffant ou ancien carrelage.",alt:[["Colle C2S1","Remplace une C2 partout, obligatoire sur support qui bouge."],["Colle C2 à prise rapide","Chantier pressé."]]},
{f:"droguerie",m:/\bspec\b|etancheite sous carrelage|natte d|protection a l'eau sous carrelage/,k:"Étanchéité sous carrelage",crit:"Zone (douche, sol de salle de bain), sous carrelage collé.",alt:[["SPEC résine liquide","Formes complexes."],["Natte d'étanchéité","Pose rapide, épaisseur régulière."]]},
{f:"droguerie",m:/primaire/,k:"Primaire",crit:"Support (ancien carrelage, plâtre, bois) et colle utilisée.",alt:[["Primaire de la même marque que la colle","Compatibilité garantie."]]},
/* ---------- AJOUTS DIVERS ---------- */
{f:"outillage",m:/controleur d'isolement/,k:"Contrôleur d'isolement",crit:"Tension d'essai (500 V en logement), conforme EN 61557.",alt:[["Multimètre avec fonction isolement","Si le client mesure rarement."]]},
{f:"elec",m:/repeteur|adaptateur cpl/,k:"Wi-Fi / CPL",crit:"Norme Wi-Fi de la box, débit, nombre de pièces à couvrir.",alt:[["Kit Wi-Fi maillé (mesh)","Grande maison, plusieurs étages."],["Prise RJ45 + point d'accès","Le plus fiable si un câble peut passer."],["Adaptateurs CPL Wi-Fi","Passe par les fils électriques, pas de travaux."]]},
{f:"elec",m:/switch gigabit/,k:"Switch réseau",crit:"Nombre de ports, Gigabit, format (bureau ou rail du coffret).",alt:[["Switch pour coffret de communication","Se clipse dans le tableau de communication."]]},
{f:"ccv",m:/natte chauffante|film chauffant|cordon chauffant|trames chauffantes/,k:"Chauffage au sol électrique",crit:"Puissance au m², surface réellement chauffée (hors meubles), sol fini compatible, thermostat avec sonde de sol.",alt:[["Natte chauffante sous carrelage","Salle de bain, rénovation : faible épaisseur."],["Film chauffant sous parquet flottant","Sol bois ou stratifié."]]},
{f:"plomberie",m:/filasse|pate a joint|ruban ptfe/,k:"Étanchéité filetage",crit:"Eau ou gaz (produit certifié pour le gaz).",alt:[["Ruban PTFE","Plus propre sur petits diamètres."],["Résine d'étanchéité filetage","Démontage difficile : pour du définitif."]]},
{f:"plomberie",m:/colle pvc/,k:"Colle PVC",crit:"Pression (évacuation ou PVC pression), décapant de la même marque.",alt:[["Colle PVC gel","Ne coule pas, pratique en vertical."]]},
{f:"plomberie",m:/manometre/,k:"Manomètre",crit:"Plage de mesure (0–4 bar chauffage, 0–10 bar eau), diamètre de raccord.",alt:[["Manomètre avec robinet","Contrôle sans couper l'installation."]]},
/* ---------- OUTILLAGE ET EPI ---------- */
{f:"outillage",m:/perforateur/,k:"Perforateur",crit:"Emmanchement (SDS-plus jusqu'à environ Ø 26, SDS-max au-delà), énergie de frappe.",alt:[["Perforateur sans fil sur la batterie du client","Le client garde sa marque de batterie."]]},
{f:"outillage",m:/foret/,k:"Forets",crit:"Support (béton, métal, bois), emmanchement, diamètre.",alt:[["Coffret de forets","Couvre plusieurs diamètres."]]},
{f:"outillage",m:/multimetre|pince amperemetrique/,k:"Appareil de mesure",crit:"Catégorie de mesure (CAT III ou IV), fonctions utiles.",alt:[["Pince multimètre","Mesure du courant sans couper le circuit."]]},
{f:"epi",m:/chaussures/,k:"Chaussures de sécurité",crit:"Niveau de protection (S1P, S3), pointure, isolantes si travail électrique.",alt:[["S3 à la place de S1P","Protection supérieure, imperméable."]]},
{f:"epi",m:/masques|ffp/,k:"Masques",crit:"Niveau de filtration.",alt:[["FFP3 à la place de FFP2","Protection supérieure, toujours acceptée."]]},
{f:"epi",m:/casque|visiere|ecran facial/,k:"Protection tête / visage",crit:"Norme (EN 397 casque, EN 166 visage, EN 50365 isolant électrique).",alt:[["Casque avec écran facial intégré","Électricien : arc électrique."]]}
];
const RP_SEC=[
 ["1,5",1.5,16,"Éclairage (8 points max), prises 16 A (8 max), volets, VMC, chauffage ≤ 3 500 W"],
 ["2,5",2.5,20,"Prises 16 A (12 max), lave-linge, lave-vaisselle, four, sèche-linge, congélateur, chauffe-eau, chauffage ≤ 4 500 W, plaque en triphasé"],
 ["4",4,25,"Chauffage ≤ 5 750 W, longues lignes (chute de tension)"],
 ["6",6,32,"Plaque de cuisson en monophasé, chauffage ≤ 7 250 W, borne 7,4 kW sur courte distance"],
 ["10",10,40,"Liaison vers un tableau divisionnaire, borne de recharge selon longueur"],
 ["16",16,63,"Liaison tableau / branchement (selon puissance souscrite)"]
];
const RP_TUBE=[
 ["≈ 10","10/12","12 × 1,1","—","8/13 (1/4\") ou 12/17 (3/8\")","Alimentation d'un seul appareil (lave-mains)"],
 ["≈ 12","12/14","16 × 1,5","16 × 2","12/17 (3/8\") ou 15/21 (1/2\")","Lavabo, WC, bidet, évier"],
 ["≈ 14","14/16","16 × 1,5 (un peu moins) ou 20 × 1,9","16 × 2 ou 20 × 2","15/21 (1/2\")","Distribution de 2 ou 3 appareils"],
 ["≈ 16","16/18","20 × 1,9","20 × 2","15/21 (1/2\") ou 20/27 (3/4\")","Douche, baignoire, nourrice"],
 ["≈ 20","20/22","25 × 2,3","26 × 3","20/27 (3/4\")","Alimentation générale, chauffe-eau, chaudière"],
 ["≈ 26","26/28","32 × 2,9","32 × 3","26/34 (1\")","Arrivée d'eau d'une maison, gros débit"]
];
const RP_FIL_G=[
 ["8/13","1/4\"","13,2","Petits raccords, purgeurs, manomètres"],
 ["12/17","3/8\"","16,7","Robinet d'arrêt WC / lavabo, flexibles"],
 ["15/21","1/2\"","21,0","Robinets, flexibles, vannes de radiateur, compteur"],
 ["20/27","3/4\"","26,4","Lave-linge, groupe de sécurité, chauffe-eau, compteur"],
 ["26/34","1\"","33,2","Arrivée générale, circulateur, nourrice"],
 ["33/42","1\" 1/4","41,9","Chaufferie, gros réseaux"],
 ["40/49","1\" 1/2","47,8","Chaufferie, collectif"],
 ["50/60","2\"","59,6","Collectif, industriel"]
];
const RP_EVAC=[
 ["Lavabo, bidet, lave-mains","32","Siphon 32 avec garde d'eau ≥ 50 mm"],
 ["Douche, baignoire","40","Bonde / siphon 40 (débit de la bonde à vérifier pour une douche à l'italienne)"],
 ["Évier, lave-linge, lave-vaisselle","40","Siphon ou manchette machine en 40"],
 ["WC","100 (80 mini)","Pipe ou manchon du WC ; broyeur : selon notice (souvent 32 à 40)"],
 ["Chute EU / EV","75 à 100","Ventilation primaire en toiture au même diamètre"],
 ["Pente des branchements","1 à 3 cm/m","Moins : bouchage ; plus : siphon qui se vide"]
];
const RP_BAL=[
 ["1 à 2","100 L","1 200 W"],["2 à 3","150 L","1 800 W"],["3 à 4","200 L","2 200 W"],["4 à 5","250 L","2 400 W"],["5 à 6","300 L","3 000 W"]
];
const rpTable=(id,title,icon,head,rows,note,cls="")=>`<section class="card rpcard" id="${id}"><h2 class="cardtitle">${I(icon)}${esc(title)}</h2><div class="rpwrap"><table class="rptab ${cls}"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr data-rp="${esc(norm(r.join(" ")))}">${r.map((c,i)=>`<td${i===0?' class="rpk"':""}>${esc(String(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${note?`<p class="qhint" style="margin:8px 0 0">${note}</p>`:""}</section>`;
const RP_SYN={icta:"gaine",irl:"tube",tpc:"fourreau",r2v:"cable",u1000:"cable",h07:"fil",ro2v:"cable",per:"per",pex:"per",mc:"multicouche",cu:"cuivre",ce:"chauffe-eau",cet:"thermodynamique",ecs:"eau chaude",ballon:"chauffe-eau",dcl:"eclairage",id:"differentiel",dd:"differentiel",disj:"disjoncteur",pac:"pompe a chaleur",vmc:"vmc",ve:"recharge",irve:"recharge",bs:"bati-support",gs:"groupe de securite",ea:"clapet",ra:"reducteur",vtc:"thermostatique",lv:"lave-vaisselle",ll:"lave-linge"};
function rpWords(raw,loose){
 let ws=norm(raw).replace(/[\/]/g," ").split(/\s+/).filter(Boolean).map(w=>RP_SYN[w]||w).join(" ").split(/\s+/);
 if(loose)ws=ws.filter(w=>w.length>=3&&!/\d/.test(w));
 return ws;
}
const OT_CE=`<h3 class="sub">Selon le logement (repères Atlantic)</h3>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Logement</th><th>T1</th><th>T2</th><th>T3</th><th>T4</th><th>T5</th></tr></thead><tbody>
     <tr><td>Besoin à 40 °C</td><td>50 L</td><td>100–150 L</td><td>150–200 L</td><td>200–250 L</td><td>+ 250 L</td></tr></tbody></table></div>
    <p class="qhint" style="margin:0">Consommations moyennes : bain 120 L, douche 40 à 80 L, vaisselle 30 L. Sources : xpair / Aldes (débits), fiches Atlantic Chauffeo / Zeneo, ADEME.</p>
   `;
const OT_SECTIONS=[["otcalc","Calculs","wrench"],["rpsec","Sections et calibres","zap"],["otpiece","Équipement par pièce","list"],["rpcab","Câbles et fils","cable"],["otrj","RJ45","cable"],["rpgaine","Gaines","cable"],["otmou","Moulures","cable"],["otpouce","Pouces ↔ mm","pipe"],["rptube","Tubes","pipe"],["rpfil","Filetages","pipe"],["rpevac","Évacuation","drop"],["rpbal","Chauffe-eau","drop"],["otvmc","VMC","drop"]];
const RP_POUCE=[["1/8\"","un huitième","3,18","—","—"],["1/4\"","un quart","6,35","8/13 (Ø filet ≈ 13,2)","6,35"],["3/8\"","trois huitièmes","9,53","12/17 (Ø filet ≈ 16,7)","9,52"],["1/2\"","un demi","12,70","15/21 (Ø filet ≈ 21,0)","12,70"],["5/8\"","cinq huitièmes","15,88","—","15,88"],["3/4\"","trois quarts","19,05","20/27 (Ø filet ≈ 26,4)","19,05"],["7/8\"","sept huitièmes","22,23","—","22,22"],["1\"","un pouce","25,40","26/34 (Ø filet ≈ 33,2)","—"],["1\" 1/8","un pouce un huitième","28,58","—","28,58"],["1\" 1/4","un pouce un quart","31,75","33/42 (Ø filet ≈ 41,9)","—"],["1\" 1/2","un pouce et demi","38,10","40/49 (Ø filet ≈ 47,8)","—"],["2\"","deux pouces","50,80","50/60 (Ø filet ≈ 59,6)","—"]];
function OT_GROUPS(bal){
 const pouce=rpTable("otpouce","Pouces ↔ millimètres (quarts, demis, huitièmes)","pipe",["Pouces","Se dit","mm exacts","Filetage gaz du même nom","Tube cuivre frigo (Ø ext. mm)"],RP_POUCE,"1 pouce = 25,4 mm. Piège : un filetage gaz « 1/2\" » ne mesure pas 12,7 mm ; son nom vient de l'ancien tube acier, on mesure ≈ 21 mm sur le filet (d'où « 15/21 »). Le tube cuivre frigorifique (clim, PAC), lui, est vraiment au Ø extérieur en pouces : liaisons 1/4 – 3/8, 1/4 – 1/2, 3/8 – 5/8.");
 const sec=rpTable("rpsec","Sections et calibres (cuivre, logement)","zap",["Section (mm²)","Disjoncteur","Usages courants"],RP_SEC.map(r=>[r[0],r[2]+" A",r[3]]),"Ligne longue (plus de 25 à 30 m) : vérifier la chute de tension avec le calcul ci-dessus. Plaque, lave-linge : différentiel 30 mA type A.");
 const tube=rpTable("rptube","Tubes : cuivre, PER, multicouche","pipe",["Ø intérieur (mm)","Cuivre","PER","Multicouche","Filetage habituel","Usage"],RP_TUBE,"Équivalence au débit (Ø intérieur proche), pas au raccord : chaque matériau garde ses propres raccords. Cuivre noté Ø intérieur / Ø extérieur, PER et multicouche Ø extérieur × épaisseur.");
 const fil=rpTable("rpfil","Filetages gaz (BSP)","pipe",["Appellation","Pouces","Ø ext. du filet (mm)","Usages courants"],RP_FIL_G,"« 20/27 » = 3/4\" : le nom vient de l'ancien tube acier (Ø int. / Ø ext.), pas du filet lui-même.");
 const evac=rpTable("rpevac","Évacuation PVC : diamètres","drop",["Appareil","Ø PVC (mm)","À savoir"],RP_EVAC,"");
 return [["Électricité",[["rpsec",sec],["otpiece",`<section class="card rpcard" id="otpiece"><h2 class="cardtitle">Équipement minimal par pièce (NF C 15-100)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Pièce</th><th>Prises 2P+T</th><th>Éclairage / RJ45</th></tr></thead><tbody>
     <tr><td><b>Séjour</b></td><td>5 sous 28 m², 7 au-delà, + 2 près des RJ45</td><td>1 point lumineux · 2 RJ45 juxtaposées</td></tr>
     <tr><td><b>Chambre</b></td><td>3, quelle que soit la surface</td><td>1 point lumineux commandé à l'entrée · 1 RJ45</td></tr>
     <tr><td><b>Cuisine</b></td><td>3 sous 4 m² ; 6 au-delà, dont 4 en plan de travail (circuit dédié 2,5 mm²)</td><td>1 point lumineux ; prise hotte à 1,80 m (option)</td></tr>
     <tr><td><b>Autres pièces > 4 m²</b> (hors WC)</td><td>1 (salle de bain : hors volumes)</td><td>1 point lumineux</td></tr>
     <tr><td><b>Extérieur</b></td><td>—</td><td>1 point lumineux au-dessus de chaque accès</td></tr></tbody></table></div>
    <h3 class="sub">Hauteurs</h3>
    <ul class="list"><li>Prises 16 / 20 A : axe entre 5 cm et 1,30 m du sol fini ; prises 32 A : 12 cm minimum.</li><li>Plan de travail : 8 cm minimum au-dessus ; jamais au-dessus de l'évier ou des plaques.</li><li>Interrupteurs et commandes : entre 0,90 et 1,30 m.</li><li>RJ45 et TV : 1,30 m maximum, à côté d'une prise de courant.</li></ul>
    <p class="qhint" style="margin:0">Sources : guides Legrand « prises de courant » et « hauteur des prises », 123elec, Saint-Gobain.</p>
   </section>`],["rpcab",`<section class="card rpcard" id="rpcab"><h2 class="cardtitle">Câbles et fils électriques</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Désignation</th><th>Ce que c'est</th><th>Usage</th></tr></thead><tbody>
     <tr><td><b>H07V-U / H07V-R</b></td><td>Fil rigide (unifilaire / câblé), un seul conducteur</td><td>Sous conduit (ICTA, IRL), tableau</td></tr>
     <tr><td><b>H07V-K</b></td><td>Fil souple</td><td>Tableau, liaisons, pontages</td></tr>
     <tr><td><b>U-1000 R2V</b> (« R2V », « RO2V »)</td><td>Câble rigide multiconducteur, gaine PVC noire</td><td>Encastré, apparent, enterré sous fourreau TPC</td></tr>
     <tr><td><b>AR2V</b></td><td>Comme le R2V, âme aluminium</td><td>Branchements, fortes sections</td></tr>
     <tr><td><b>H05VV-F</b></td><td>Câble souple léger</td><td>Cordons d'appareils, intérieur</td></tr>
     <tr><td><b>H07RN-F</b> (« RNF »)</td><td>Câble souple caoutchouc, robuste</td><td>Extérieur, chantier, rallonges, appareils mobiles</td></tr>
     <tr><td><b>H1Z2Z2-K</b></td><td>Câble solaire (anti-UV)</td><td>Côté courant continu du photovoltaïque</td></tr></tbody></table></div>
    <h3 class="sub" style="margin-top:4px">Lire « 3G2,5 » ou « 4X6 »</h3>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Nombre</th><th>Avec vert-jaune (<b>G</b>)</th><th>Sans vert-jaune (<b>X</b>)</th></tr></thead><tbody>
     <tr><td>3</td><td>Vert-jaune + bleu + brun</td><td>Bleu + brun + noir</td></tr>
     <tr><td>4</td><td>Vert-jaune + brun + noir + gris</td><td>Bleu + brun + noir + gris</td></tr>
     <tr><td>5</td><td>Vert-jaune + bleu + brun + noir + gris</td><td>Bleu + brun + noir + gris + noir</td></tr></tbody></table></div>
    <ul class="list qhint"><li><b>Premier chiffre</b> = nombre de conducteurs ; <b>G</b> = avec vert-jaune (terre), <b>X</b> = sans ; <b>dernier chiffre</b> = section en mm².</li><li>3G2,5 = phase + neutre + terre en 2,5 mm² (circuit prises). 5G6 = 3 phases + neutre + terre en 6 mm² (triphasé).</li><li>En logement, la terre est obligatoire : on vend du « G ». Le « X » sert aux commandes ou aux appareils de classe II.</li></ul>
   </section>`],["otrj",`<section class="card rpcard" id="otrj"><h2 class="cardtitle">Câbles de communication (RJ45)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Appellation</th><th>Nom courant</th><th>Blindage</th></tr></thead><tbody>
     <tr><td><b>U/UTP</b></td><td>UTP</td><td>Aucun</td></tr>
     <tr><td><b>F/UTP</b></td><td>FTP</td><td>Écran aluminium (feuillard) autour des 4 paires</td></tr>
     <tr><td><b>U/FTP</b></td><td>STP</td><td>Écran sur chaque paire</td></tr>
     <tr><td><b>F/FTP</b></td><td>—</td><td>Écran global + écran par paire</td></tr>
     <tr><td><b>S/FTP</b></td><td>SFTP, S-STP</td><td>Tresse globale + écran par paire</td></tr></tbody></table></div>
    <p class="qhint" style="margin:0">Lettre avant le « / » = blindage général (U aucun, F feuillard, S tresse) ; après = blindage des paires. Les anciens noms FTP / STP prêtent à confusion : vérifier le marquage sur la gaine.</p>
    <details class="explain" open><summary>Comprendre FTP, STP… en 1 minute</summary>
     <div class="exgrid">
      <div><b>À quoi sert le blindage ?</b><p>Un câble réseau transporte des signaux très faibles. Les câbles électriques voisins, les moteurs ou les variateurs créent des parasites qui les perturbent et font baisser le débit. Le blindage est une « peau » métallique qui protège les paires de fils de ces parasites.</p></div>
      <div><b>FTP (F/UTP) : un écran autour du tout</b><p>Une feuille d'aluminium entoure les 4 paires d'un bloc. Protection correcte contre les parasites extérieurs, câble assez souple et économique. C'est le câble courant du Grade 2TV (catégorie 6).</p></div>
      <div><b>STP (U/FTP) : un écran sur chaque paire</b><p>Chaque paire a sa propre feuille d'aluminium. Les paires ne se gênent plus entre elles : meilleur pour les hauts débits (catégorie 6a, 10 Gbit/s).</p></div>
      <div><b>F/FTP et S/FTP : double protection</b><p>Un écran sur chaque paire et un écran général : feuille (F/FTP) ou tresse métallique (S/FTP, aussi appelé SFTP). Le plus protégé, pour le Grade 3TV, les longues distances ou les environnements chargés en parasites.</p></div>
      <div><b>UTP : pas de blindage</b><p>Le moins cher et le plus souple. Suffit pour un cordon court ou un environnement calme, mais à éviter dans les murs d'un logement, où le réseau longe les câbles électriques.</p></div>
      <div><b>Ce qu'on conseille au comptoir</b><p>Logement standard : catégorie 6 F/UTP (Grade 2TV). Télétravail, NAS, TV par RJ45, préparation de l'avenir : catégorie 6a F/FTP ou S/FTP (Grade 3TV). Prises, cordons et câble de la même catégorie, sinon c'est le maillon le plus faible qui fixe le débit.</p></div>
     </div>
     <p class="qhint" style="margin:0">Bonne pratique : un câble blindé se raccorde à des prises blindées, avec la continuité de l'écran jusqu'au coffret (bornier de terre), sinon le blindage perd son intérêt.</p>
    </details>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Logement</th><th>Câble</th><th>Débit</th></tr></thead><tbody>
     <tr><td><b>Grade 2TV</b></td><td>Catégorie 6, souvent F/UTP avec une paire TV écrantée</td><td>1 Gbit/s</td></tr>
     <tr><td><b>Grade 3TV</b></td><td>Catégorie 6a, souvent F/FTP</td><td>10 Gbit/s + TV</td></tr>
     <tr><td>TV / satellite</td><td>Coaxial (17 VATC…)</td><td>—</td></tr></tbody></table></div>
    <ul class="list qhint"><li>Un lien RJ45 en cuivre : 100 m maximum.</li><li>Câble rigide (monobrin) pour les liaisons murales ; cordons souples pour le brassage et les appareils.</li><li>Courants faibles dans leur propre gaine, séparés des câbles électriques.</li></ul>
   </section>`],["rpgaine",`<section class="card rpcard" id="rpgaine"><h2 class="cardtitle">Capacité des gaines ICTA (nombre maximal de fils H07V)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Section</th><th class="num">Ø 16</th><th class="num">Ø 20</th><th class="num">Ø 25</th><th class="num">Ø 32</th><th class="num">Ø 40</th></tr></thead><tbody>
     ${[["1,5 mm²",3,6,10,"—","—"],["2,5 mm²",2,4,7,10,"—"],["4 mm²",1,3,5,10,"—"],["6 mm²",1,2,3,6,10],["10 mm²","—",1,1,4,7],["16 mm²","—",1,"—",3,5]].map(r=>`<tr><td>${r[0]}</td>${r.slice(1).map(x=>`<td class="num">${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="qhint" style="margin:0">Repères courants : Ø 16 = circuit éclairage (3 × 1,5) · Ø 20 = circuit prises (3 × 2,5) ou va-et-vient · Ø 25 = 3 × 6 mm² (plaque, borne). Tableau de remplissage fabricant ; en cas de doute, prendre le diamètre au-dessus.</p>
    <table class="rtable"><thead><tr><th>Conduit</th><th>Usage</th><th>Diamètres courants</th></tr></thead><tbody>
     <tr><td><b>ICTA</b> (gris, annelé)</td><td>Encastré, cloisons, noyé dans le béton</td><td>16 · 20 · 25 · 32</td></tr>
     <tr><td><b>IRL</b> (tube rigide)</td><td>Apparent : garage, cave</td><td>16 · 20 · 25 · 32</td></tr>
     <tr><td><b>TPC</b> (rouge)</td><td>Enterré, avec grillage avertisseur</td><td>40 · 50 · 63 · 75</td></tr>
     <tr><td><b>Gaine préfilée</b></td><td>Gain de temps (ICTA + fils)</td><td>16 · 20</td></tr></tbody></table>
   </section>`],["otmou",`<section class="card rpcard" id="otmou"><h2 class="cardtitle">Moulures (pose apparente)</h2>
    <table class="rtable"><thead><tr><th>Section (l × h)</th><th>Repère d'usage</th></tr></thead><tbody>
     <tr><td>15 × 10 · 16 × 16</td><td>Un câble fin, téléphone, petite dérivation</td></tr>
     <tr><td>20 × 12,5</td><td>Un circuit éclairage ou prises en 1,5 mm²</td></tr>
     <tr><td>24 × 14 · 32 × 12,5</td><td>Circuit prises en 2,5 mm², ou deux circuits légers</td></tr>
     <tr><td>32 × 16</td><td>Plusieurs circuits</td></tr>
     <tr><td>40 × 16 (2 compartiments)</td><td>Courants forts et faibles séparés (prises + RJ45)</td></tr>
     <tr><td>50 × 20 · 60 × 20 · 40 × 40</td><td>Gros volume, départs groupés</td></tr></tbody></table>
    <p class="qhint" style="margin:0">Repères d'usage, pas des capacités : la capacité exacte (en mm² de conducteurs) est donnée par le tableau de choix du fabricant. Courants faibles toujours dans un compartiment séparé. <a href="https://www.legrand.fr/catalogue/moulures-goulottes-plinthes-et-cables/moulure-et-plinthe" target="_blank" rel="noopener">Moulures Legrand ↗</a></p>
    <ul class="list qhint"><li>Accessoires : embouts, angles plats / intérieurs / extérieurs, dérivations, joints de couvercle, kits tour de porte.</li><li>Appareillage en saillie : cadres adaptés à la hauteur de la moulure.</li></ul>
   </section>`]]],
  ["Plomberie et filetages",[["otpouce",pouce],["rpfil",fil],["rptube",tube],["rpevac",evac]]],
  ["Eau chaude et ventilation",[["rpbal",bal],["otvmc",`<section class="card rpcard" id="otvmc"><h2 class="cardtitle">Débits de VMC (arrêté du 24 mars 1982)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Pièces principales</th><th class="num">1</th><th class="num">2</th><th class="num">3</th><th class="num">4</th><th class="num">5</th><th class="num">6</th><th class="num">7</th></tr></thead><tbody>
     <tr><td>Débit total mini (m³/h)</td>${[35,60,75,90,105,120,135].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>Cuisine mini</td>${[20,30,45,45,45,45,45].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>Cuisine pointe</td>${[75,90,105,120,135,135,135].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>Salle de bains</td>${[15,15,30,30,30,30,30].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>WC unique</td>${[15,15,15,30,30,30,30].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>WC multiples / autre salle d'eau</td>${[15,15,15,15,15,15,15].map(x=>`<td class="num">${x}</td>`).join("")}</tr></tbody></table></div>
    <ul class="list qhint"><li>Pièces principales = séjour + chambres ; un séjour ouvert sur une chambre compte pour 2.</li><li>Une hotte motorisée ne se raccorde jamais au réseau de VMC : hotte en recyclage.</li><li>Les VMC hygroréglables (sous Avis Technique) peuvent descendre sous ces débits.</li></ul>
    </section>`]]]];
}
const PN_F=(n,d=1)=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:d});
const PN_E10={"45":0.0096,"55":0.0142,"60":0.0168,"65":0.0195,"70":0.0224,"80":0.0287};
const PN_XK=[
 ["xe1","Résistance attendue d'un appareil chauffant","zap",[["p","Puissance (W)",2000,100],["u","Tension",[["230","230 V"],["400","400 V"]],"230"]],(n,s)=>{const U=+s("u"),R=U*U/n("p");
  return `<div class="xk-res">${XT(PN_F(R)+" Ω","résistance attendue","ok")+XT(PN_F(R*0.9)+" à "+PN_F(R*1.1)+" Ω","plage acceptable")+XT(PN_F(n("p")/U)+" A","intensité")}</div><p class="xk-p">Hors tension, fils débranchés. OL = élément coupé ; près de 0 Ω = court-circuit.</p>`;},"R = U² / P. Triphasé en étoile : chaque élément fait P / 3 sous 230 V."],
 ["xe2","Borne : temps de recharge","plug",[["b","Batterie du véhicule (kWh)",50],["d","Charge au départ (%)",20,5],["a","Charge à l'arrivée (%)",80,5],["k","Point de charge",[["2.3","Prise classique 2,3 kW"],["3.7","Prise renforcée 3,7 kW"],["7.4","Borne mono 7,4 kW"],["11","Borne tri 11 kW"],["22","Borne tri 22 kW"]],"7.4"],["o","Chargeur embarqué du véhicule (kW)",11,0.1]],(n,s)=>{
  const kw=Math.min(+s("k"),n("o")||+s("k")),e=n("b")*Math.max(0,n("a")-n("d"))/100,h=e/(kw*0.9),lim=n("o")&&n("o")<+s("k");
  return `<div class="xk-res">${XT(PN_F(e)+" kWh","énergie à charger")+XT(PN_F(kw)+" kW","puissance réelle")+XT(Math.floor(h)+" h "+String(Math.round((h%1)*60)).padStart(2,"0"),"durée estimée","ok")}</div>${lim?`<p class="xk-p"><b>Le véhicule limite la charge</b> à ${PN_F(n("o"))} kW : une borne plus puissante n'ira pas plus vite.</p>`:""}`;},"Rendement ≈ 90 %. Au-delà de 3,7 kW : installateur IRVE qualifié."],
 ["xv1","Vase d'expansion de chauffage","rad",[["v","Volume d'eau de l'installation (L)",150,10],["t","Température maxi de l'eau",[["45","45 °C (plancher, PAC basse temp.)"],["55","55 °C"],["70","70 °C"],["80","80 °C (ancienne chaudière)"]],"70"],["h","Hauteur au-dessus du vase (m)",5,0.5],["ps","Tarage de la soupape (bar)",3,0.5]],(n,s)=>{
  const e=PN_E10[s("t")],ve=n("v")*e,pi=n("h")/10+0.3,pf=n("ps")-0.5;if(pf<=pi)return `<p class="xk-p">Hauteur trop grande pour cette soupape : étude.</p>`;
  const vn=ve*(pf+1)/(pf-pi),std=[8,12,18,25,35,50,80,100].find(x=>x>=vn);
  return `<div class="xk-res">${XT(PN_F(ve)+" L","dilatation de l'eau")+XT(PN_F(pi)+" bar","gonflage du vase")+XT(PN_F(vn)+" L","volume minimal")+XT(std?std+" L":"> 100 L","vase conseillé","ok")}</div><p class="xk-p">Remplir à froid à ${PN_F(pi+0.2)} à ${PN_F(pi+0.4)} bar. Vérifier le vase déjà intégré à la chaudière avant d'en ajouter un.</p>`;},"V vase = V eau × e × (Pf + 1) / (Pf − Pi). À défaut de volume connu : ordre de grandeur 10 L par kW en radiateurs, 20 L par kW en plancher."],
 ["xv2","Vase d'expansion sanitaire (ballon)","drop",[["v","Volume du ballon (L)",200,10],["t","Consigne",[["55","55 °C"],["60","60 °C"],["65","65 °C"],["70","70 °C"]],"60"],["p","Pression du réseau après réducteur (bar)",3,0.5],["g","Tarage du groupe de sécurité (bar)",7,0.5]],(n,s)=>{
  const e=PN_E10[s("t")],ve=n("v")*e,pi=Math.max(0.5,n("p")-0.2),pf=n("g")-0.5;if(pf<=pi)return `<p class="xk-p">Pression du réseau trop forte : réducteur de pression d'abord.</p>`;
  const vn=ve*(pf+1)/(pf-pi),std=[5,8,12,18,25,35,50].find(x=>x>=vn);
  return `<div class="xk-res">${XT(PN_F(ve)+" L","dilatation de l'eau")+XT(PN_F(pi)+" bar","gonflage du vase")+XT(std?std+" L":"> 50 L","vase sanitaire conseillé","ok")}</div><p class="xk-p">Vase à membrane alimentaire uniquement. Il évite que le groupe de sécurité coule à chaque chauffe.</p>`;},"Gonflage = pression du réseau − 0,2 bar."],
 ["xv3","Chauffe-eau : temps de chauffe","drop",[["v","Volume (L)",200,10],["tf","Eau froide (°C)",15,1],["tc","Consigne (°C)",60,1],["p","Puissance (W)",2400,100]],(n)=>{
  const kwh=n("v")*(n("tc")-n("tf"))*1.163/1000,h=kwh*1000/Math.max(1,n("p")),p8=kwh*1000/8;
  return `<div class="xk-res">${XT(PN_F(kwh)+" kWh","énergie pour une chauffe")+XT(PN_F(h)+" h","durée de chauffe",h<=8?"ok":"ko")+XT(PN_F(p8,0)+" W","puissance pour 8 h creuses")}</div>`;},"E (kWh) = V × ΔT × 1,163 / 1 000."],
 ["xp1","Débit mesuré au seau","drop",[["l","Volume recueilli (L)",10,1],["s","Temps (s)",50,1]],(n)=>{const q=n("l")/Math.max(1,n("s"));
  return `<div class="xk-res">${XT(PN_F(q*60)+" l/min","débit","ok")+XT(PN_F(q,2)+" l/s","débit")+XT(PN_F(q/0.2*100,0)+" %","d'un débit de base 0,20 l/s")}</div>`;},"Débits de base (NF DTU 60.11) : lavabo, évier, douche 0,20 l/s ; baignoire 0,33 l/s ; WC 0,12 l/s."]
];
function pnAddCalcs(XK,XK_CATS){
 PN_XK.forEach(x=>{if(!XK.some(z=>z[0]===x[0]))XK.push(x);});
 const add=(cat,ids)=>{const c=XK_CATS.find(z=>z[0]===cat);if(c)ids.forEach(i=>{if(!c[4].includes(i))c[4].push(i);});};
 add("elec",["xe1","xe2"]);add("ccv",["xv1","xv2","xv3"]);add("plomb",["xp1","xv2"]);
}
const CONDW={f15:[8.55,3.3],f25:[11.9,3.9],f4:[15.5,4.4],f6:[22.9,5.4],f10:[36.3,6.8],f16:[50.3,8],
 c3g15:[64,9],c3g25:[78.5,10],c3g6:[133,13],c3g10:[201,16],c5g15:[95,11],c5g25:[123,12.5],c5g6:[201,16],c5g10:[284,19],rj:[38.5,7],coax:[36.3,6.8]};
const CONDT={icta:{n:"Gaine ICTA",u:"Ø",d:[[16,10.7],[20,14.1],[25,18.3],[32,24.3],[40,31.2],[50,39.6],[63,52.6]]},
 irl:{n:"Tube IRL",u:"Ø",d:[[16,13],[20,16.9],[25,21.4],[32,27.8],[40,35.4],[50,44.3],[63,56.5]]},
 tpc:{n:"Fourreau TPC",u:"Ø",d:[[40,32],[50,41],[63,52],[75,62],[90,75]]},
 mou:{n:"Moulure",u:"",m:[["15 × 10",13,7.5],["20 × 12,5",18,10],["24 × 14",22,11.5],["32 × 12,5",30,10],["32 × 16",30,13.5],["40 × 16",38,13.5],["50 × 20",48,17.5],["60 × 20",58,17.5],["40 × 40",38,37.5]]}};
function condSize(type,v){
 let tot=0,dmax=0,cf=false,cfo=false;Object.keys(CONDW).forEach(k=>{const n=+v[k]||0;if(!n)return;tot+=n*CONDW[k][0];dmax=Math.max(dmax,CONDW[k][1]);if(k==="rj"||k==="coax")cf=true;else cfo=true;});
 const T=CONDT[type]||CONDT.icta;let pick=null;
 if(type==="mou"){pick=T.m.find(([,w,h])=>w*h*0.4>=tot&&h>=dmax);return {tot,dmax,mix:cf&&cfo,label:pick?"Moulure "+pick[0]+" mm":"Plus de 60 × 20 : goulotte 40 × 40 ou 2 moulures",ok:!!pick,rule:"Repère : environ 40 % de l'intérieur de la moulure occupé au maximum."};}
 pick=T.d.find(([,di])=>Math.PI*di*di/4/3>=tot&&di>=dmax*1.25);
 return {tot,dmax,mix:cf&&cfo,label:pick?T.n+" Ø "+pick[0]+" mm":T.n+" : diamètre au-dessus de Ø "+T.d[T.d.length-1][0]+", ou 2 conduits",ok:!!pick,rule:"Règle du tiers : les fils ou câbles n'occupent pas plus d'un tiers de la section intérieure du conduit."};
}
function EP_CATS(){
/* ======================= BOÎTES ÉLECTRIQUES ======================= */
Object.assign(CATS,{boites:{
 name:"Boîtes d'encastrement, de dérivation et étanches",
 questions:[
  {id:"besoin",q:"Pour quel usage ?",opts:[["enc","Encastrer une prise ou un interrupteur"],["der","Dériver / connecter des circuits"],["dcl","Point lumineux au plafond ou au mur (DCL)"],["etanche","Boîte étanche en saillie (garage, extérieur)"],["enterre","Jonction de câble enterré"]]},
  {id:"support",q:"Dans quel support ?",show:a=>a.besoin==="enc"||a.besoin==="der"||a.besoin==="dcl",opts:[["placo","Cloison sèche / placo"],["macon","Maçonnerie (brique, parpaing, carreau de plâtre)"],["beton","Béton coulé (neuf)"],["isole","Doublage isolé (étanchéité à l'air RE 2020)"]]},
  {id:"postes",q:"Combien de postes côte à côte ?",show:a=>a.besoin==="enc",opts:[["1","1 poste"],["2","2 postes"],["3","3 postes et plus"]]},
  {id:"meca",q:"Appareillage prévu ?",show:a=>a.besoin==="enc",opts:[["std","Prise ou interrupteur classique"],["conn","Variateur, appareillage connecté, prise USB"]]},
  {id:"lieu",q:"Emplacement ?",show:a=>a.besoin==="etanche"||a.besoin==="der",opts:[["sec","Intérieur sec"],["humide","Garage, cave, buanderie"],["ext","Extérieur abrité"],["jet","Extérieur exposé (pluie, jet d'eau)"]]},
  {id:"nb",q:"Nombre de câbles à raccorder ?",show:a=>a.besoin==="der"||a.besoin==="etanche",opts:[["n3","Jusqu'à 3"],["n6","4 à 6"],["n9","Plus de 6"]]}
 ],
 example:{besoin:"enc",support:"placo",postes:"2",meca:"std",lieu:"sec",nb:"n3"},
 rec(a){
  const notes=[],warns=[],sup=a.support||"placo";let title,why,prod,kv;
  const supTxt={placo:"cloison sèche",macon:"maçonnerie",beton:"béton",isole:"doublage isolé"}[sup];
  if(a.besoin==="enc"){
   const n=+a.postes||1,prof=a.meca==="conn"?50:40,multi=n>1;
   const base=sup==="placo"?"à griffes pour cloison sèche":sup==="macon"?"à sceller / à plâtrer":sup==="beton"?"à noyer dans le béton":"étanche à l'air pour cloison sèche";
   title=`Boîte d'encastrement ${multi?n+" postes ":""}${base} — Ø 67 mm, prof. ${prof} mm`;
   why=`${sup==="placo"||sup==="isole"?"Perçage à la scie cloche Ø 67 mm (68 mm pour certaines marques), griffes serrées par vis.":sup==="macon"?"Saignée et trou à la cloche à béton, boîte scellée au plâtre ou au mortier adhésif.":"Boîte fixée sur la banche avant le coulage, gaines ICTA raccordées."}${multi?" Boîte multipostes : entraxe de 71 mm entre les postes, compatible avec les plaques multipostes.":""}`;
   kv=[["Support",supTxt],["Diamètre","Ø 67 mm (perçage)"],["Profondeur",`${prof} mm`],["Entraxe",multi?"71 mm":"—"]];
   prod=[`Boîte ${multi?n+" postes ":""}${base} Ø 67 prof. ${prof}`,sup==="beton"?"Gaine ICTA Ø 20 + manchons":"Scie cloche Ø 67 mm (ou 68 mm)",sup==="macon"?"Plâtre / mortier de scellement":"Embouts de gaine",sup==="isole"?"Gaine ICTA avec manchons étanches à l'air":"Bornes de connexion automatiques"];
   if(a.meca==="conn")notes.push("Variateur, connecté ou USB : la boîte de 50 mm laisse la place du mécanisme et des fils.");
   if(sup==="isole")notes.push("Doublage isolé : boîte étanche à l'air (membrane et passe-gaine) pour ne pas créer de fuite d'air (test d'infiltrométrie RE 2020).");
   notes.push("Boîtes multipostes horizontales ou verticales : vérifier le sens de la plaque choisie.");
  }else if(a.besoin==="der"){
   const sail=a.lieu&&a.lieu!=="sec",big=a.nb==="n9";
   title=sail?`Boîte de dérivation étanche IP55 en saillie${big?" grand format":""}`:sup==="placo"||sup==="isole"?`Boîte de dérivation encastrée pour cloison sèche avec couvercle${big?" (grand format)":""}`:`Boîte de dérivation à encastrer avec couvercle${big?" grand format":""}`;
   why="Une boîte de dérivation regroupe les connexions entre câbles ; son couvercle doit rester accessible, sans outil spécial pour l'atteindre.";
   kv=[["Pose",sail?"Saillie":"Encastrée"],["Protection",sail?"IP55 mini":"IP2X (intérieur)"],["Câbles",{n3:"≤ 3",n6:"4 à 6",n9:"> 6"}[a.nb]||"≤ 3"],["Connexion","Bornes automatiques ou à levier"]];
   prod=[title,a.nb==="n3"?"Bornes à levier 3 entrées":"Bornes à levier 5 entrées","Embouts / presse-étoupes",sail?"Chevilles + vis inox":"Couvercle de boîte (si non fourni)"];
   notes.push("Bornes : respecter le nombre de fils et la section admise (souvent 0,2 à 4 mm²) ; jamais deux fils dans un même logement.");
   if(big)notes.push("Plus de 6 câbles : boîte grand format ou plusieurs boîtes ; les connexions ne doivent pas être serrées.");
  }else if(a.besoin==="dcl"){
   title=`Boîte DCL ${sup==="beton"?"à noyer dans le béton":sup==="isole"?"étanche à l'air":"pour plafond / cloison sèche"} + douille DCL`;
   why="La boîte DCL (Dispositif de Connexion pour Luminaire) porte le luminaire avec son crochet et reçoit une douille ou une fiche DCL : le luminaire se branche sans outil.";
   kv=[["Usage","Point de centre ou applique"],["Crochet","Charge selon la notice de la boîte"],["Connexion","Douille / fiche DCL"],["Circuit","1,5 mm² · 16 A"]];
   prod=[title,"Douille DCL E27 ou fiche DCL","Piton / crochet de suspension",sup==="isole"?"Capot de protection pour isolant":"Bornes automatiques"];
   notes.push("Applique : boîte DCL murale avec sortie de câble ; point de centre : boîte DCL plafond.");
  }else if(a.besoin==="etanche"){
   const ip=a.lieu==="jet"?"IP66":"IP55";
   title=`Boîte étanche ${ip} en saillie ${a.nb==="n9"?"grand format ":""}avec embouts`;
   why=`${ip} : protégée contre la poussière et ${ip==="IP66"?"les jets d'eau puissants":"les jets d'eau"} ; les embouts ou presse-étoupes gardent l'étanchéité au passage des câbles.`;
   kv=[["Indice",ip],["Chocs","IK07 et plus en garage"],["Entrées","Embouts / presse-étoupes"],["Pose","Entrées de câble par le bas"]];
   prod=[title,"Presse-étoupes adaptés au diamètre des câbles","Bornes à levier","Vis et chevilles inox"];
   notes.push("Indice IP : le 1er chiffre protège des poussières (5 ou 6), le 2e de l'eau (4 projections, 5 jets, 6 jets puissants, 7 immersion temporaire, 8 immersion prolongée).");
   notes.push("Faire entrer les câbles par le bas, avec une boucle d'égouttement.");
  }else{
   title="Boîte de jonction à gel IP68 (ou manchon de jonction)";
   why="Pour un câble enterré, la jonction se fait dans une boîte ou un manchon rempli de gel isolant, étanche à l'immersion (IP68).";
   kv=[["Indice","IP68"],["Câble","U-1000 R2V / AR2V"],["Emplacement","Regard de visite conseillé"],["Grillage","Rouge, 20 cm au-dessus"]];
   prod=["Boîte de jonction à gel IP68","Bornes ou manchons à sertir","Regard de visite","Grillage avertisseur rouge"];
   notes.push("Mieux vaut un câble d'un seul tenant ; si une jonction est inévitable, la placer dans un regard pour pouvoir la contrôler.");
  }
  warns.push("Les connexions doivent rester accessibles : jamais de boîte noyée dans un mur ou un plafond sans couvercle accessible (NF C 15-100).");
  if(a.lieu==="ext"||a.lieu==="jet"||a.besoin==="etanche")warns.push("Extérieur : IP55 au minimum, matériel résistant aux UV ; circuit protégé par un différentiel 30 mA.");
  warns.push("Salle de bain : pas de boîte de dérivation dans les volumes 0, 1 et 2.");
  return {title,why,normTitle:"Repères",kv,prod,elec:["Connexions dans une boîte avec couvercle, accessible","Bornes automatiques ou à levier, une seule âme par logement","Boîte Ø 67 mm, entraxe 71 mm entre postes","IP55 minimum en extérieur, IP adapté en garage ou cave"],notes,warns};
 },
 problems:[
  {t:"La boîte tourne ou ne tient pas dans le placo",tags:["Pose"],ask:["Trou trop grand ?","Griffes serrées ?"],causes:[["Trou trop grand","Jeu autour de la boîte","Boîte de rénovation à griffes longues ou réparation à l'enduit"],["Griffes mal serrées","Vis desserrées","Resserrer en tenant la boîte"]],prod:["Boîte de rénovation à griffes","Scie cloche Ø 67"]},
  {t:"Le mécanisme ne rentre pas dans la boîte",tags:["Pose"],ask:["Profondeur de la boîte ?","Combien de fils ?"],causes:[["Boîte de 40 mm trop juste","Variateur, connecté ou USB","Boîte de 50 mm"],["Trop de fils ou de bornes","Boîte pleine","Faire la dérivation dans une boîte de dérivation à part"]],prod:["Boîte prof. 50 mm","Boîte de dérivation"]},
  {t:"Eau ou condensation dans une boîte étanche",tags:["Humidité"],ask:["Entrées par le haut ?","Embouts posés ?"],causes:[["Câbles entrant par le haut","L'eau suit le câble","Entrées par le bas avec une boucle"],["Embouts ou presse-étoupes absents","Trous ouverts","Presse-étoupes au bon diamètre"],["Boîte IP trop faible","IP44 sous la pluie","Boîte IP55 / IP66"]],prod:["Presse-étoupes","Boîte IP55"]},
  {t:"Connexion qui chauffe dans une boîte",tags:["Danger"],ask:["Odeur, trace noire ?"],causes:[["Fil mal enfoncé ou dénudage trop court","Borne noircie","Couper, dénuder à la longueur indiquée, nouvelle borne"],["Deux fils dans un même logement","Borne surchargée","Borne avec plus d'entrées"]],prod:["Bornes à levier"]}
 ]
}});
Object.assign(KITS,{boites:a=>({kit:{t:"Lot boîtes et connexions",inc:["Boîtes","Connexion","Pose"]},groups:[
 ["Boîtes",[[a.besoin==="etanche"?"Boîte étanche IP55":a.besoin==="dcl"?"Boîte DCL":a.besoin==="der"?"Boîte de dérivation":a.besoin==="enterre"?"Boîte de jonction à gel IP68":"Boîte d'encastrement Ø 67","1 par point","N"],["Couvercle / plaque","1 par boîte",a.besoin==="der"?"N":"C"],["Boîte de 50 mm pour appareillage connecté","selon besoin","O"]]],
 ["Connexion",[["Bornes à levier 3 / 5 entrées","1 par dérivation","N"],["Embouts / presse-étoupes","1 par câble",a.besoin==="etanche"||a.besoin==="enterre"?"N":"C"],["Douille DCL",a.besoin==="dcl"?"1":"—",a.besoin==="dcl"?"N":"O"]]],
 ["Pose",[["Scie cloche Ø 67 mm","1",a.support==="placo"||a.support==="isole"?"N":"O"],["Plâtre / mortier de scellement","1",a.support==="macon"?"N":"O"],["Gaine ICTA + manchons","longueur","C"]]]]})});
Object.assign(META,{boites:{i:"box",sub:"Encastrement · Dérivation · DCL · Étanche IP55",key:"Connexions toujours accessibles",norm:"NF C 15-100",specs:[["Perçage","Ø 67 mm"],["Entraxe multipostes","71 mm"],["Profondeur","40 mm · 50 mm"],["Extérieur","IP55 minimum"]]}});

/* ======================= AMPOULES ======================= */
Object.assign(CATS,{ampoule:{
 name:"Ampoules : culots, puissances et LED",
 questions:[
  {id:"culot",q:"Quel culot ?",hint:"Le culot est la partie qui se visse ou s'enfiche dans la douille.",opts:[["E27","E27 (gros culot à vis)"],["E14","E14 (petit culot à vis)"],["B22","B22 (baïonnette)"],["GU10","GU10 (spot 230 V à ergots)"],["GU53","GU5.3 / MR16 (spot 12 V à broches)"],["G9","G9 (capsule 230 V)"],["R7s","R7s (crayon halogène)"],["inconnu","Je ne sais pas"]]},
  {id:"equiv",q:"Puissance de l'ancienne ampoule ?",show:a=>!["GU10","GU53","R7s"].includes(a.culot),opts:[["40","40 W (incandescence)"],["60","60 W"],["75","75 W"],["100","100 W"]]},
  {id:"equivs",q:"Puissance de l'ancien spot halogène ?",show:a=>a.culot==="GU10"||a.culot==="GU53",opts:[["20","20 W"],["35","35 W"],["50","50 W"]]},
  {id:"r7l",q:"Longueur du crayon R7s ?",show:a=>a.culot==="R7s",opts:[["78","78 mm (≈ 100 à 150 W halogène)"],["118","118 mm (≈ 200 à 500 W halogène)"]]},
  {id:"piece",q:"Pour quelle pièce ?",opts:[["vie","Séjour, chambre"],["travail","Cuisine, bureau, atelier"],["sdb","Salle de bain"],["ext","Extérieur"]]},
  {id:"forme",q:"Forme ?",show:a=>["E27","E14","B22"].includes(a.culot),opts:[["std","Standard (poire A60)"],["flamme","Flamme / bougie"],["globe","Sphérique / globe"],["filament","Filament décoratif"],["reflec","Réflecteur"]]},
  {id:"varia",q:"Sur un variateur ?",opts:[["non","Non"],["oui","Oui"]]}
 ],
 example:{culot:"E27",equiv:"60",piece:"vie",forme:"std",varia:"non",equivs:"35",r7l:"78"},
 rec(a){
  const notes=[],warns=[],c=a.culot||"E27",spot=c==="GU10"||c==="GU53";
  if(c==="inconnu")return {title:"Identifier le culot : venir avec l'ancienne ampoule",why:"Le culot se lit souvent sur l'ampoule ou la douille ; sinon on le reconnaît à l'œil : vis (E27 gros, E14 petit), baïonnette à 2 ergots (B22), spot à ergots (GU10) ou à broches (GU5.3), capsule (G9), crayon (R7s).",normTitle:"Repères",
   kv:[["E27","Ø 27 mm à vis"],["E14","Ø 14 mm à vis"],["B22","Baïonnette Ø 22 mm"],["GU10 / GU5.3","Spots 230 V / 12 V"]],prod:["Ampoule à identifier (ramener l'ancienne)"],elec:["Comparer les lumens (lm), pas les watts","Blanc chaud 2700 K, neutre 4000 K, froid 6500 K"],notes:["Mesurer aussi la longueur et le diamètre si le luminaire est fermé ou petit."],warns:[]};
  const LM={40:[470,"4 à 5"],60:[806,"7 à 8"],75:[1055,"9 à 11"],100:[1521,"13 à 15"]},LS={20:[230,"2 à 3"],35:[345,"4 à 5"],50:[450,"5 à 7"]},LR={78:[1500,"8 à 10"],118:[3000,"15 à 20"]};
  const [lm,w]=spot?LS[a.equivs||35]:c==="R7s"?LR[a.r7l||78]:LM[a.equiv||60];
  const K=a.piece==="travail"?"3000 à 4000 K":a.piece==="sdb"?"3000 K":"2700 K";
  const forme=spot||c==="G9"||c==="R7s"?"":({std:"standard A60",flamme:"flamme",globe:"sphérique",filament:"filament",reflec:"réflecteur"}[a.forme||"std"]);
  const dim=a.varia==="oui";
  const title=`Ampoule LED ${c==="GU53"?"GU5.3 12 V":c==="R7s"?"R7s "+(a.r7l||78)+" mm":c} ${forme?forme+" ":""}≈ ${lm} lm (${w} W) — ${K}${dim?" — dimmable":""}`;
  const equivTxt=spot?`spot halogène ${a.equivs||35} W`:c==="R7s"?`crayon halogène ${(a.r7l||78)==78||(a.r7l||78)==="78"?"100 à 150":"200 à 500"} W`:`ampoule de ${a.equiv||60} W`;
  const why=`Même flux lumineux qu'une ${equivTxt} : ≈ ${lm} lumens pour ${w} W en LED. ${a.piece==="travail"?"Blanc neutre pour bien voir dans une pièce de travail.":"Blanc chaud pour une ambiance confortable."}`;
  const prod=[title];
  if(c==="GU53"){prod.push("Transformateur électronique 12 V compatible LED (si l'ancien est ferromagnétique)");notes.push("GU5.3 en 12 V : un transformateur ancien (ferromagnétique ou charge minimale trop haute) fait clignoter les LED ; le remplacer par un modèle compatible LED, ou passer en GU10 230 V.");}
  if(spot)notes.push("Spots : choisir l'angle du faisceau (≈ 36° pour éclairer un point, 60° à 120° pour un éclairage général).");
  if(c==="R7s")notes.push("R7s LED : plus épaisse que l'halogène ; vérifier la place dans le projecteur. Un projecteur LED complet est souvent plus simple.");
  if(c==="G9")notes.push("G9 LED : souvent plus grosse que la capsule halogène ; vérifier la place dans le luminaire.");
  if(dim){prod.push("Variateur compatible LED (charge minimale adaptée)");notes.push("Variateur : ampoule marquée « dimmable » et variateur prévu pour LED ; un ancien variateur pour halogène fait clignoter ou grésiller.");}
  if(a.piece==="travail")notes.push("Cuisine et atelier : IRC ≥ 90 pour bien voir les couleurs (≥ 80 suffit ailleurs).");
  if(a.piece==="ext")notes.push("Extérieur : ampoule adaptée au froid, dans un luminaire IP44 ou plus ; avec un détecteur, vérifier la compatibilité LED.");
  if(a.piece==="sdb")notes.push("Salle de bain : c'est le luminaire qui doit avoir l'IP adapté au volume (IPX4 en volume 2).");
  notes.push("Classe énergétique : la nouvelle étiquette (A à G) est plus sévère ; une bonne LED courante est classée D, E ou F.");
  warns.push("Fluocompactes et tubes fluorescents T5 / T8 ne sont plus mis sur le marché depuis 2023 : proposer l'équivalent LED.");
  warns.push("Les ampoules LED et fluo usagées se recyclent au point de collecte, pas à la poubelle.");
  return {title,why,normTitle:"Repères",
   kv:[["Culot",c==="GU53"?"GU5.3 (12 V)":c],["Flux",`≈ ${lm} lm`],["Puissance LED",`${w} W`],["Couleur",K]],
   prod,elec:["Comparer les lumens : 470 lm ≈ 40 W, 806 lm ≈ 60 W, 1055 lm ≈ 75 W, 1521 lm ≈ 100 W","Température : 2700 K blanc chaud, 4000 K neutre, 6500 K froid","IRC ≥ 80 (≥ 90 en cuisine, maquillage)","Dimmable seulement si c'est marqué, avec un variateur LED"],notes,warns};
 },
 problems:[
  {t:"La LED clignote ou reste faiblement allumée éteinte",tags:["Ne fonctionne pas"],ask:["Interrupteur à voyant ?","Variateur ?"],causes:[["Interrupteur à voyant lumineux","Le voyant laisse passer un faible courant","Retirer le voyant ou ajouter un compensateur LED"],["Variateur non compatible","Ancien variateur halogène","Variateur LED + ampoule dimmable"],["Câbles de commande longs en parallèle","Va-et-vient éloignés","Compensateur LED aux bornes de l'ampoule"]],prod:["Compensateur LED","Variateur LED"]},
  {t:"Spots 12 V qui clignotent ou ne s'allument pas",tags:["Ne fonctionne pas"],ask:["Transformateur ancien ?"],causes:[["Transformateur ferromagnétique ou électronique halogène","Charge minimale non atteinte en LED","Transformateur 12 V compatible LED"]],prod:["Transformateur LED 12 V"]},
  {t:"L'ampoule LED grille vite",tags:["Durée de vie"],ask:["Luminaire fermé ?","Variateur ?"],causes:[["Luminaire fermé : surchauffe","Chaleur, globe étanche","LED prévue pour luminaire fermé"],["Variateur sur LED non dimmable","Marquage absent","LED dimmable ou supprimer le variateur"]],prod:["Ampoule LED adaptée"]},
  {t:"Lumière trop blanche, « bleue »",tags:["Confort"],ask:["Température de couleur ?"],causes:[["Ampoule en 6500 K","Inscription 6500 K / lumière du jour","Ampoule 2700 K ou 3000 K"]],prod:["Ampoule LED 2700 K"]},
  {t:"L'ampoule ne rentre pas dans le luminaire",tags:["Pose"],ask:["Culot identique ?","Luminaire petit ou fermé ?"],causes:[["Culot différent (E14 / E27, B22)","Comparer avec l'ancienne","Bon culot ou adaptateur de culot"],["LED plus grande que l'halogène","G9, R7s, globe","Format compact ou luminaire LED"]],prod:["Adaptateur de culot"]}
 ]
}});
Object.assign(KITS,{ampoule:a=>({kit:{t:"Remplacement d'ampoules",inc:["Ampoules","Compatibilité"]},groups:[
 ["Ampoules",[["Ampoule LED au bon culot","1 par point","N"],["Ampoule de rechange","1","C"]]],
 ["Compatibilité",[["Variateur LED",a.varia==="oui"?"1":"—",a.varia==="oui"?"N":"O"],["Transformateur 12 V compatible LED",a.culot==="GU53"?"1":"—",a.culot==="GU53"?"C":"O"],["Compensateur LED (anti-clignotement)","1","O"],["Adaptateur de culot","1","O"]]]]})});
Object.assign(META,{ampoule:{i:"bulb",sub:"E27 · E14 · B22 · GU10 · GU5.3 · G9 · R7s · LED",key:"Comparer les lumens, pas les watts",norm:"Étiquette énergie A à G",specs:[["806 lm","≈ 60 W"],["2700 K","Blanc chaud"],["4000 K","Blanc neutre"],["IRC","≥ 80"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="elec").subs;const ins=(after,k)=>{if(s.includes(k))return;const i=s.indexOf(after);s.splice(i<0?s.length:i+1,0,k);};if(s.includes("vdi"))ins("vdi","boites");else ins("com","boites");ins("eclairage","ampoule");})();
/* ======================= GAINES, TUBES IRL ET MOULURES ======================= */
Object.assign(CATS,{conduits:{
 name:"Gaines, tubes IRL et moulures",
 questions:[
  {id:"pose",q:"Où passent les câbles ?",opts:[["encastre","Encastrés (cloison, doublage, saignée)"],["beton","Noyés dans le béton (neuf)"],["apparent","Apparents dans une pièce de vie"],["garage","Apparents en garage, cave, atelier"],["ext","Apparents à l'extérieur"],["enterre","Enterrés"]]},
  {id:"contenu",q:"Ce qui passe dedans ?",opts:[["fils","Fils H07V (circuit)"],["cable","Câble R2V"],["cf","Courants faibles (RJ45, TV)"],["mix","Courants forts + faibles"]]},
  {id:"sect",q:"Section et nombre ?",show:a=>a.contenu==="fils"||a.contenu==="cable"||a.contenu==="mix",opts:[["e15","Éclairage : 3 × 1,5 mm²"],["p25","Prises : 3 × 2,5 mm²"],["v15","Va-et-vient : 4 × 1,5 mm²"],["c6","Plaque / borne : 3 × 6 mm²"],["c10","Tableau divisionnaire : 3 × 10 mm²"]]},
  {id:"nbc",q:"Combien de circuits dans le même conduit ?",opts:[["1","1"],["2","2"],["3","3"]]}
 ],
 example:{pose:"encastre",contenu:"fils",sect:"p25",nbc:"1"},
 rec(a){
  const notes=[],warns=[],n=+a.nbc||1,p=a.pose;
  const type=p==="enterre"?"tpc":p==="apparent"?"mou":p==="garage"||p==="ext"?"irl":"icta";
  const S={e15:[3,"15","c3g15"],p25:[3,"25","c3g25"],v15:[4,"15","c3g15"],c6:[3,"6","c3g6"],c10:[3,"10","c3g10"]}[a.sect||"p25"];
  const v={};const fil=a.contenu==="fils"&&p!=="enterre";
  if(a.contenu!=="cf"){if(fil)v["f"+S[1]]=S[0]*n;else v[S[2]]=n;}
  if(a.contenu==="cf"||a.contenu==="mix")v.rj=Math.max(1,a.contenu==="cf"?n:1);
  if(a.contenu==="mix"&&type!=="mou"){warns.push("Courants forts et faibles ne passent pas dans le même conduit : un conduit pour chaque, ou une moulure à 2 compartiments.");delete v.rj;}
  const r=condSize(type,v);
  const lab={icta:"Gaine ICTA",irl:"Tube IRL",mou:"Moulure",tpc:"Fourreau TPC rouge"}[type];
  const title=`${r.label}${type==="mou"&&a.contenu==="mix"?" à 2 compartiments":""}${p==="ext"?" anti-UV":""}`;
  const why={icta:"La gaine ICTA, souple et annelée, se pose dans les cloisons, les doublages, les saignées et peut être noyée dans le béton.",irl:"Le tube IRL rigide protège les câbles en pose apparente là où ils peuvent prendre des chocs ; il se fixe par colliers.",mou:"La moulure à couvercle clipsé se pose en apparent dans les pièces de vie, sans saignée.",tpc:"Sous terre, le câble passe dans un fourreau TPC rouge, avec un grillage avertisseur rouge au-dessus."}[type]+(fil?" Les fils H07V doivent toujours être protégés par un conduit.":"");
  const prod=[title];
  if(type==="icta")prod.push(p==="beton"?"Boîtes à noyer + manchons":"Boîtes d'encastrement Ø 67","Tire-fils (aiguille)","Gaine préfilée (option, gain de temps)");
  if(type==="irl")prod.push("Colliers de fixation","Manchons, coudes et raccords","Ressort à cintrer","Boîtes étanches en saillie");
  if(type==="mou")prod.push("Angles plats, intérieurs et extérieurs","Embouts et dérivations","Cadres d'appareillage en saillie adaptés à la moulure");
  if(type==="tpc")prod.push("Câble U-1000 R2V","Grillage avertisseur rouge","Aiguille de tirage");
  if(fil&&type!=="icta"&&type!=="irl")warns.push("Fils H07V en moulure : seulement dans une moulure prévue pour (couvercle démontable avec un outil) ; sinon câble R2V.");
  notes.push(`${r.rule} Ici : ${fr(r.tot,1)} mm² à loger.`);
  if(type==="icta"||type==="irl")notes.push("Repères : Ø 16 = 3 × 1,5 mm² · Ø 20 = 3 × 2,5 mm² · Ø 25 = 3 × 6 mm². Une gaine par circuit facilite les dépannages.");
  if(type==="irl")notes.push("Cintrer le tube IRL avec un ressort adapté au diamètre, ou utiliser des coudes.");
  if(type==="tpc")warns.push("Enterré : profondeur d'environ 50 cm (85 cm sous un passage de véhicules), grillage rouge 20 cm au-dessus.");
  if(p==="ext")warns.push("Extérieur : tube et accessoires résistant aux UV ; un PVC standard se dégrade au soleil.");
  return {title,why,normTitle:"Repères",
   kv:[["Conduit",lab],["Pose",{encastre:"Encastrée",beton:"Noyée béton",apparent:"Apparente (pièce de vie)",garage:"Apparente (chocs)",ext:"Extérieur",enterre:"Enterrée"}[p]],["À loger",`${fr(r.tot,1)} mm²`],["Règle",type==="mou"?"Tableau fabricant":"1/3 de la section"]],
   prod,elec:["Fils H07V toujours sous conduit (ICTA, IRL) ou moulure adaptée","Règle du tiers : les conducteurs occupent au plus 1/3 de la section du conduit","Courants faibles séparés des courants forts","Enterré : TPC rouge + grillage avertisseur"],notes,warns};
 },
 problems:[
  {t:"Les fils ne passent plus dans la gaine",tags:["Pose"],ask:["Diamètre ?","Coudes serrés ?"],causes:[["Gaine trop remplie","Plus d'un tiers occupé","Gaine plus grosse ou seconde gaine"],["Trop de coudes ou gaine écrasée","Tire-fils bloqué","Tire-fils + lubrifiant ; reprendre le tracé"]],prod:["Tire-fils","Lubrifiant de tirage"]},
  {t:"Le couvercle de la moulure ne ferme plus",tags:["Pose"],ask:["Combien de câbles ?","Câble plus haut que la moulure ?"],causes:[["Moulure trop petite","Câbles qui débordent","Moulure plus grande"],["Câble trop épais pour la hauteur","R2V gros diamètre","Moulure plus haute ou tube IRL"]],prod:["Moulure 32 × 16 ou plus"]},
  {t:"Le tube IRL se casse ou se déforme",tags:["Durée de vie"],ask:["Au soleil ?","Chauffé pour le cintrer ?"],causes:[["PVC non résistant aux UV","Tube jauni, cassant","Tube anti-UV"],["Cintré sans ressort","Pli écrasé","Ressort à cintrer ou coude"]],prod:["Tube IRL anti-UV","Ressort à cintrer"]}
 ]
}});
Object.assign(KITS,{conduits:a=>{const p=a.pose,t=p==="enterre"?"TPC":p==="apparent"?"moulure":p==="garage"||p==="ext"?"IRL":"ICTA";return {kit:{t:"Lot conduits ("+t+")",inc:["Conduit","Accessoires","Outillage"]},groups:[
 ["Conduit",[[t==="TPC"?"Fourreau TPC rouge":t==="moulure"?"Moulure":t==="IRL"?"Tube IRL":"Gaine ICTA","longueur","N"],[t==="TPC"?"Grillage avertisseur rouge":"Gaine préfilée (option)","longueur",t==="TPC"?"N":"O"]]],
 ["Accessoires",[[t==="moulure"?"Angles, embouts, dérivations":t==="IRL"?"Colliers, manchons, coudes":"Boîtes + manchons","selon tracé","N"],["Boîtes de dérivation","selon tracé","C"]]],
 ["Outillage",[["Tire-fils (aiguille)","1","C"],[t==="IRL"?"Ressort à cintrer":"Lubrifiant de tirage","1","O"]]]]};}});
Object.assign(META,{conduits:{i:"cable",sub:"ICTA · IRL · Moulure · TPC · Règle du tiers",key:"Fils sur 1/3 de la section au maximum",norm:"NF C 15-100",specs:[["Ø 16","3 × 1,5 mm²"],["Ø 20","3 × 2,5 mm²"],["Ø 25","3 × 6 mm²"],["Enterré","TPC rouge + grillage"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="elec").subs;if(!s.includes("conduits")){const i=s.indexOf("cables");s.splice(i<0?s.length:i+1,0,"conduits");}})();
}
function EP_FONC(){
Object.assign(FONC,{boites:a=>({s:["La boîte d'encastrement reçoit le mécanisme d'une prise ou d'un interrupteur ; ses griffes (cloison sèche) ou son scellement (maçonnerie) la tiennent dans le mur.","La boîte de dérivation regroupe les connexions entre câbles, sous un couvercle accessible.","La boîte DCL porte le luminaire avec son crochet et reçoit la douille ou la fiche DCL.","La boîte étanche garde les connexions à l'abri de l'eau et des poussières ; l'indice IP donne son niveau de protection.","Sous terre, la jonction se fait dans un boîtier rempli de gel isolant (IP68)."],k:["Connexions toujours accessibles.","Ø 67 mm, entraxe 71 mm.","IP55 minimum à l'extérieur."]}),
 ampoule:a=>({s:["Le culot est la partie qui se visse (E27, E14), s'enclenche (B22, GU10) ou s'enfiche (GU5.3, G9, R7s) dans la douille.","Les lumens (lm) mesurent la quantité de lumière ; les watts mesurent la consommation. Une LED donne ≈ 100 lm par watt, contre ≈ 13 lm par watt en incandescence.","La température de couleur, en kelvins, donne la teinte : 2700 K blanc chaud, 4000 K neutre, 6500 K froid.","L'IRC indique la fidélité des couleurs (100 = lumière du jour) : 80 au minimum, 90 pour bien voir les couleurs.","Une LED a une petite électronique (driver) : elle ne se règle sur un variateur que si elle est marquée « dimmable »."],k:["Comparer les lumens, pas les watts.","806 lm ≈ ancienne 60 W.","Variateur LED + ampoule dimmable."]}),
 conduits:a=>({s:["Le conduit protège les fils contre les chocs et permet de les retirer ou de les remplacer sans casser le mur.","ICTA : souple et annelée, pour l'encastré et le béton. IRL : rigide, pour l'apparent exposé aux chocs. Moulure : apparent en pièce de vie. TPC rouge : enterré.","Règle du tiers : les fils occupent au plus un tiers de la section intérieure du conduit, pour pouvoir les tirer et éviter qu'ils chauffent.","Les courants faibles (RJ45, TV) passent dans un conduit ou un compartiment séparé, pour éviter les parasites."],k:["Ø 16 : 3 × 1,5 · Ø 20 : 3 × 2,5 · Ø 25 : 3 × 6.","Calcul dans la Boîte à outils.","Enterré : TPC + grillage rouge."]})});
}
function EP_CALC(){
CALC.gaine=v=>{const r=condSize(v.type,v);
 return `<div class="res"><span>Section occupée</span><b>${fr(r.tot,1)} mm²</b></div><div class="res"><span>Plus gros conducteur ou câble</span><b>Ø ≈ ${fr(r.dmax,1)} mm</b></div><div class="res"><span>Conseil</span><b class="${r.tot===0?"":r.ok?"okc":"badc"}">${r.tot===0?"—":r.label}</b></div>${r.mix?`<div class="alert">Courants forts et faibles (RJ45, TV) mélangés : prévoir un conduit séparé ou une moulure à 2 compartiments.</div>`:""}<p class="qhint">${r.rule} Diamètres extérieurs des câbles : valeurs moyennes, à vérifier sur la fiche du fabricant ; le tableau de remplissage du fabricant fait foi.</p>`;};
{const e=["gaine","Quelle gaine, quel tube ou quelle moulure ?","cable",[["sel","type","Conduit",[["icta","Gaine ICTA (encastré)"],["irl","Tube IRL (apparent)"],["mou","Moulure (apparent intérieur)"],["tpc","Fourreau TPC (enterré)"]]],["num","f15","Fils H07V 1,5 mm²",3],["num","f25","Fils H07V 2,5 mm²",0],["num","f4","Fils H07V 4 mm²",0],["num","f6","Fils H07V 6 mm²",0],["num","f10","Fils H07V 10 mm²",0],["num","f16","Fils H07V 16 mm²",0],["num","c3g15","Câbles R2V 3G1,5",0],["num","c3g25","Câbles R2V 3G2,5",0],["num","c3g6","Câbles R2V 3G6",0],["num","c3g10","Câbles R2V 3G10",0],["num","c5g15","Câbles R2V 5G1,5",0],["num","c5g25","Câbles R2V 5G2,5",0],["num","c5g6","Câbles R2V 5G6",0],["num","c5g10","Câbles R2V 5G10",0],["num","rj","Câbles RJ45 cat. 6",0],["num","coax","Câbles coaxiaux TV",0]]];
 const i=CALC_UI.findIndex(x=>x[0]==="gaine");if(i>=0)CALC_UI[i]=e;else CALC_UI.push(e);}
}
const R = (n, s) => Math.round(n / s) * s;
const HPIECES=[["sejour","Séjour"],["chambre","Chambre"],["sdb","Salle de bain"],["cuisine","Cuisine"],["entree","Entrée / couloir"],["bureau","Bureau"],["wc","WC / cellier"],["garage","Garage / atelier"]];
const HT={
 rayonnant:{s:"Panneau rayonnant",t:"Panneau rayonnant programmable",why:"Chauffe vite par rayonnement : le meilleur compromis prix / confort, idéal pour une pièce peu occupée."},
 fluide:{s:"Inertie fluide",t:"Radiateur à inertie fluide",why:"Chaleur douce et homogène pour une pièce occupée tous les jours."},
 seche:{s:"Inertie sèche (céramique, fonte)",t:"Radiateur à inertie sèche (céramique, fonte)",why:"Le meilleur confort : la chaleur est stockée puis restituée, sans à-coups."},
 sechesv:{s:"Sèche-serviettes",t:"Sèche-serviettes électrique",why:"Chauffe la salle de bain et sèche le linge ; la soufflerie donne une montée en température rapide le matin.",prod:["Modèle avec soufflerie si la pièce doit chauffer vite","Appareil classe II, indice IP adapté au volume"]},
 convecteur:{s:"Convecteur",t:"Convecteur électrique",why:"Le moins cher à l'achat mais le moins confortable (air chaud qui monte, air sec, consommation plus élevée) : à réserver aux locaux peu occupés.",notes:["Pour une pièce de vie, proposer plutôt un panneau rayonnant pour un petit écart de prix."]},
 plinthe:{s:"Plinthe chauffante",t:"Plinthe chauffante électrique",why:"Très basse : se pose sous une baie vitrée ou le long d'un mur quand la place manque en hauteur.",notes:["Vérifier la puissance par mètre et la longueur disponible."]},
 soufflant:{s:"Soufflant d'appoint",t:"Radiateur soufflant / céramique mural",why:"Montée en température en quelques minutes : appoint de salle de bain ou de petite pièce, pas un chauffage principal."},
 accu:{s:"À accumulation",t:"Radiateur à accumulation",why:"Stocke la chaleur la nuit en heures creuses et la restitue le jour : intéressant avec un contrat heures creuses et une pièce occupée en journée.",notes:["Appareil lourd (briques réfractaires) : vérifier la fixation ou le sol. Puissance installée plus élevée que le besoin, car la charge se fait en quelques heures : voir la notice."]},
 plafond:{s:"Plafond rayonnant / infrarouge",t:"Plafond rayonnant ou panneau infrarouge",why:"Chauffage invisible par le plafond (film sous plaque de plâtre, surtout en neuf) ou panneau infrarouge discret au mur ou au plafond.",notes:["Plafond rayonnant : pose avant les plaques de plâtre, raccordement par boîte, thermostat par pièce (voir notice)."]}
};
const HMULTI=()=>(state.rooms||[]).some(R=>+R.s>0);
function hPick(p,usage,budget){
 if(p==="sdb") return "sechesv";
 if(p==="garage"||p==="wc") return "rayonnant";
 if(usage==="occas"||p==="entree") return "rayonnant";
 return budget==="eco"?"rayonnant":budget==="prem"?"seche":"fluide";
}
function hRoom(R,a){
 const coef={bonne:25,moyenne:35,faible:45}[a.iso]||35, haut=+a.haut||2.5, vol=(+R.s||0)*haut;
 let P=vol*coef; if(R.p==="sdb") P*=1.15;
 const type=R.t&&R.t!=="auto"?R.t:(R.p!=="sdb"&&a.type&&a.type!=="auto"?a.type:hPick(R.p,a.usage,a.budget));
 const sizes=type==="sechesv"?[500,750,1000,1250,1500,1750,2000]:[500,750,1000,1250,1500,1750,2000];
 const n=Math.max(1,Math.ceil(P/2000)), each=sizes.find(s=>s>=P/n)||2000;
 return {P,n,each,type,coef,vol};
}
function chauffSection(w){
  if(w<=3500) return "1,5 mm² + disjoncteur 16 A (≤ 3 500 W)";
  if(w<=4500) return "2,5 mm² + disjoncteur 20 A (≤ 4 500 W)";
  if(w<=5750) return "4 mm² + disjoncteur 25 A (≤ 5 750 W)";
  if(w<=7250) return "6 mm² + disjoncteur 32 A (≤ 7 250 W)";
  return "répartir sur plusieurs circuits (2,5 mm² / 20 A par tranche de 4 500 W)";
}
function LIAI(kw){
 if(kw<=4.3) return {d:"1/4\" – 3/8\"",mm:"Ø 6,35 / 9,52 mm"};
 if(kw<=5.5) return {d:"1/4\" – 1/2\"",mm:"Ø 6,35 / 12,7 mm"};
 if(kw<=7.1) return {d:"1/4\" ou 3/8\" – 5/8\"",mm:"Ø 6,35 ou 9,52 / 15,88 mm"};
 return {d:"3/8\" – 5/8\" ou plus",mm:"selon notice"};
}
const LIAI_REP="Repère : jusqu'à ≈ 4 kW → 1/4\" – 3/8\" ; ≈ 4,2 à 5,3 kW → 1/4\" – 1/2\" ; ≈ 6,5 à 7 kW → 1/4\" ou 3/8\" – 5/8\" (liquide – gaz). Longueur maxi et charge complémentaire : selon notice (souvent 15 à 30 m par unité).";
/** PAC air/eau : distance unité extérieure ↔ module intérieur, en mètres (valeur exacte ou milieu de la tranche) */
function pacDist(a){return +a.dist_n||{d5:4,d10:8,d20:15,d30:25}[a.dist]||8;}
const CATS = {
 pac: {
  name: "PAC air/eau",
  questions: [
   {id:"besoin", q:"Quel est le besoin ?", opts:[["chauf","Chauffage seul"],["chaufecs","Chauffage + eau chaude"],["chaufclim","Chauffage + rafraîchir"]]},
   {id:"emet", q:"Quels émetteurs dans le logement ?", hint:"Ce qui distribue la chaleur aujourd'hui.", opts:[["ht","Radiateurs fonte / acier (chaudière ancienne)"],["bt","Radiateurs basse température"],["plancher","Plancher chauffant eau"],["aucun","Aucun réseau d'eau (convecteurs)"]]},
   {id:"surf", q:"Surface chauffée ?", opts:[["s80","< 80 m²"],["s130","80–130 m²"],["s200","130–200 m²"],["s250","> 200 m²"]]},
   {id:"iso", q:"Isolation du logement ?", opts:[["bonne","Bonne (récent, rénové)"],["moyenne","Moyenne"],["faible","Faible (ancien, peu isolé)"]]},
   {id:"energie", q:"Énergie actuelle ?", opts:[["fioul","Fioul"],["gaz","Gaz"],["elec","Électrique"],["bois","Bois / autre"],["neuf","Sans chauffage (construction neuve, extension)"]]},
   {id:"compteur", q:"Compteur électrique ?", opts:[["mono","Monophasé"],["tri","Triphasé"],["nsp","Ne sait pas"]]},
   {id:"ext", q:"Emplacement de l'unité extérieure ?", opts:[["ok","Jardin, sans contrainte"],["mitoyen","Proche des voisins (bruit)"],["non","Pas de place dehors"]]},
   // Questions de la liste de matériel (PAC air/eau seulement)
   {id:"format", q:"Monobloc ou bi-bloc ?", hint:"Monobloc : tout le fluide frigorigène reste dans l'unité extérieure, de l'eau circule jusqu'à la maison. Bi-bloc : liaisons frigorifiques jusqu'au module intérieur.", show:f=>f.emet!=="aucun", opts:[["mono","Monobloc"],["bi","Bi-bloc (split)"]]},
   {id:"dist", q:"Distance entre l'unité extérieure et le module intérieur ?", hint:"Longueur des tuyaux d'eau (monobloc) ou des liaisons frigorifiques (bi-bloc).", show:f=>f.emet!=="aucun", opts:[["d5","Moins de 5 m"],["d10","5 à 10 m"],["d20","10 à 20 m"],["d30","Plus de 20 m"]]},
   {id:"zones", q:"Circuits de chauffage ?", show:f=>f.emet!=="aucun", opts:[["z1","Un seul (tout radiateurs ou tout plancher)"],["z2","Deux (ex. plancher + radiateurs)"]]},
   {id:"hiver", q:"Hiver sur place ?", show:f=>f.emet!=="aucun", opts:[["doux","Doux à moyen"],["froid","Rigoureux (gel durable, neige)"]]}
  ],
  example:{besoin:"chaufecs",emet:"ht",surf:"s130",iso:"moyenne",energie:"fioul",compteur:"mono",ext:"mitoyen",format:"mono",dist:"d10",zones:"z1",hiver:"doux"},
  rec(a){
   const coef={bonne:50,moyenne:70,faible:100}[a.iso]||70;
   const surf=+a.surf_n||{s80:70,s130:105,s200:165,s250:230}[a.surf]||105;
   const SB=a.surf_n?[+a.surf_n*0.95,+a.surf_n]:{s80:[50,80],s130:[80,130],s200:[130,200],s250:[200,260]}[a.surf]||[80,130];
   const kw=surf*coef/1000, lo=Math.max(3,R(SB[0]*coef/1000,0.5)), hi=R(SB[1]*coef/1000*1.05,0.5);
   let title, why, notes=[], warns=[], prod=[];
   if(a.besoin==="clim"||a.emet==="aucun"){
     title="PAC air/air (climatisation réversible)";
     why="Pas de réseau d'eau chaude : la PAC air/eau n'a rien à alimenter. Ouvrir la fiche « PAC air/air » pour choisir mono-split, multi-split ou gainable.";
     prod.push(a.surf==="s80"?"Mono-split ou multi-split 2 à 3 unités intérieures":"Multi-split ou gainable (combles accessibles)");
     if(a.besoin==="chaufecs") notes.push("La PAC air/air ne produit pas d'eau chaude : prévoir un chauffe-eau thermodynamique à part.");
   } else if(a.emet==="ht"){
     if(a.energie==="gaz"){title="PAC hybride (PAC + chaudière gaz à condensation)";why="Les radiateurs anciens demandent une eau très chaude par grand froid : la chaudière prend le relais quand la PAC n'est plus rentable.";}
     else {title="PAC air/eau haute température";why="Départ d'eau à 65–70 °C pour garder les radiateurs existants sans les changer.";}
   } else {
     title="PAC air/eau basse température";
     why=a.emet==="plancher"?"Le plancher chauffant est l'émetteur idéal : eau à 30–35 °C, meilleur rendement (COP).":"Radiateurs basse température : eau à 45 °C environ, bon rendement.";
     if(a.emet==="plancher"&&a.besoin==="chaufclim") notes.push("Modèle réversible possible : rafraîchissement doux par le plancher (pas une vraie clim).");
   }
   const hyd=!(a.besoin==="clim"||a.emet==="aucun"), mono=a.format!=="bi", D=pacDist(a);
   if(hyd){
     prod.push(mono?"PAC air/eau monobloc":"PAC air/eau bi-bloc (unité extérieure + module hydraulique)");
     if(mono){
       notes.push("Monobloc : le fluide frigorigène ne sort pas de l'unité extérieure, rien à manipuler sur le chantier ; les tuyaux d'eau dehors sont à protéger du gel (vannes antigel ou eau glycolée, selon la notice).");
       if(D>10) warns.push(`Monobloc à ${D} m du module intérieur : tuyaux d'eau extérieurs longs (pertes, risque de gel). Vérifier la longueur maximale dans la notice ; un bi-bloc est souvent plus adapté.`);
     } else {
       notes.push("Bi-bloc : seule l'eau circule dans la maison ; raccordement des liaisons frigorifiques et mise en service par une entreprise titulaire de l'attestation de capacité.");
       if(D>20) warns.push(`Liaisons frigorifiques de ${D} m : vérifier la longueur maximale et la charge de fluide complémentaire dans la notice.`);
     }
     if(a.hiver==="froid") notes.push("Hiver rigoureux : unité surélevée au-dessus de la neige, cordon chauffant sur l'évacuation des condensats, puissance vérifiée à la température de base de la commune (pas à +7 °C)."+(mono?" Protection antigel indispensable.":""));
     if(a.zones==="z2") notes.push("Deux circuits : kit 2 zones (vanne mélangeuse + circulateur) ou bouteille de découplage selon la notice ; thermostat de sécurité sur le circuit plancher.");
     if(mono||kw<=12) notes.push(FGAS_PAC_AIR_EAU); // règle écrite dans regles/fgas.js
   }
   if(a.besoin==="chaufecs"&&a.emet!=="aucun") prod.push("Version « duo » avec ballon d'eau chaude intégré (180–230 L) ou ballon séparé");
   if(a.besoin==="chaufclim"&&a.emet==="ht") notes.push("Le rafraîchissement n'est pas possible par des radiateurs : ajouter un split air/air dans les pièces de vie.");
   if(kw>12&&a.compteur!=="tri") warns.push("Puissance élevée : en monophasé, vérifier l'intensité maximale dans la notice ; le triphasé est souvent préférable au-delà de 12 à 14 kW.");
   if(a.compteur==="nsp") notes.push("Faire vérifier le compteur (mono ou tri) et l'abonnement en kVA avant de chiffrer.");
   if(a.ext==="mitoyen") notes.push("Choisir un modèle à faible niveau sonore, poser des plots anti-vibratiles, ne pas souffler vers le voisin.");
   if(a.ext==="non") warns.push("Pas d'unité extérieure possible : regarder les PAC à installer à l'intérieur avec gaines d'air, ou la géothermie si terrain ; à valider avec l'installateur.");
   if(a.energie==="neuf"){
     notes.push("Construction neuve : pas de réseau existant. Choisir les émetteurs avec l'étude thermique : le plancher chauffant eau donne le meilleur rendement, sinon radiateurs basse température.");
     warns.push("RE2020 : la puissance et le type de PAC sont fixés par l'étude thermique du constructeur ; l'estimation ci-dessous n'est qu'un ordre de grandeur.");
   }
   if(a.energie==="fioul") notes.push("Remplacement d'une chaudière fioul : des aides existent souvent (conditions à vérifier), uniquement avec un installateur RGE QualiPAC.");
   notes.push("La puissance exacte se fixe avec une étude thermique de l'installateur.");
   return {title,why,
     kv:[["Puissance estimée",`${lo} à ${hi} kW`],["Base de calcul",a.surf_n?`${a.surf_n} m² × ${coef} W/m²`:`${SB[0]} à ${SB[1]} m² × ${coef} W/m² (fourchette de la tranche)`],["Alimentation",a.compteur==="tri"?"Triphasé":"Monophasé (à confirmer)"],...(hyd?[["Type",`${mono?"Monobloc":"Bi-bloc"} · ≈ ${D} m entre unités`]]:[])],
     prod,
     elec:["Section et calibre : ceux de la notice (intensité max de l'unité extérieure)","Disjoncteur courbe C (D si demandé par le fabricant)","Différentiel 30 mA type F recommandé par la norme 2024 (variateur de vitesse), type A au minimum","Interrupteur-sectionneur près de l'unité extérieure","Parafoudre supplémentaire conseillé si l'unité est à plus de 10 m du tableau",(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre) en triphasé":"Câble U1000 R2V 3G (phase + neutre + terre) en monophasé")+" — section selon le calibre de la notice : 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm², 40 A → 10 mm² (à augmenter si la longueur dépasse environ 30 m, voir l'outil chute de tension)","Câble enterré : sous fourreau TPC rouge + grillage avertisseur","Appoint électrique sur un circuit séparé"],
     notes,warns};
  },
  problems:[
   {t:"La PAC ne démarre pas / écran éteint",tags:["Ne fonctionne pas"],ask:["L'écran de la commande est-il allumé ?","Le disjoncteur de la PAC est-il enclenché ?","Y a-t-il eu une coupure de courant ou un orage ?","Est-ce en heure de pointe / délestage ?"],
    causes:[["Alimentation coupée","Disjoncteur PAC, interrupteur-sectionneur extérieur","Réenclencher ; s'il ressaute, voir « La PAC fait disjoncter »"],["Délestage ou contact heures pleines","Délesteur, gestionnaire d'énergie, option Tempo/EJP","Vérifier le câblage du contact de délestage, attendre la fin de la période"],["Fusible de la carte électronique","Fusible sur la carte de l'unité","Fusible de remplacement à la bonne valeur (référence fabricant)"],["Défaut de communication","Code erreur sur la commande","Contrôle du câble bus entre unités par l'installateur"]],prod:["Fusible carte (référence exacte)","Interrupteur-sectionneur","Parafoudre si orage récent"]},
   {t:"Code erreur affiché",tags:["Code erreur"],ask:["Quel code exact s'affiche ?","Marque et modèle (plaque signalétique) ?","Depuis quand ? Après une coupure ?"],
    causes:[["Sonde de température défaillante","Code « sonde » dans la notice","Sonde de remplacement d'origine"],["Défaut de communication entre unités","Câble bus, connexions","Resserrer, contrôler le câble (installateur)"],["Haute ou basse pression","Code pression","Installateur avec attestation fluide : fuite, débit, filtre"],["Débit d'eau insuffisant","Filtre à tamis, vanne fermée, pression du circuit","Nettoyer le filtre, remettre en pression (1–1,5 bar)"]],prod:["Sondes, filtres à tamis, désemboueur magnétique"]},
   {t:"La maison reste froide / chauffe mal",tags:["Performance"],ask:["Toutes les pièces ou certaines seulement ?","Quelle température extérieure ?","Le réglage (courbe de chauffe) a-t-il été modifié ?","L'appoint électrique est-il activé ?"],
    causes:[["Courbe de chauffe trop basse","Réglage dans le menu installateur","Remonter la pente / le décalage progressivement"],["Filtre ou circuit embouée","Filtre à tamis, radiateurs froids en bas","Nettoyage du filtre, désembouage, pot à boue"],["Appoint électrique désactivé ou HS","Menu appoint, disjoncteur de l'appoint","Réactiver ; tester la résistance d'appoint"],["Givrage de l'unité extérieure","Unité blanche de givre en permanence","Voir « L'unité extérieure gèle »"],["PAC sous-dimensionnée","Comparer puissance PAC / besoin","Étude thermique, appoint ou hybride"]],prod:["Pot à boue / désemboueur","Produit de désembouage","Thermostat d'ambiance"]},
   {t:"L'unité extérieure gèle / reste couverte de glace",tags:["Performance","Eau / fuite"],ask:["La glace part-elle au bout de quelques minutes (dégivrage normal) ?","L'eau des condensats s'évacue-t-elle ?","L'unité est-elle posée au sol, sous un toit qui goutte ?"],
    causes:[["Évacuation des condensats gelée ou bouchée","Bac et tuyau d'évacuation","Cordon chauffant de bac, rehausse de l'unité, évacuation libre"],["Dégivrage défaillant","Sonde de dégivrage, code erreur","Sonde ou carte (installateur)"],["Manque de fluide frigorigène","Performances en baisse, givre partiel","Recherche de fuite : installateur avec attestation"],["Emplacement exposé","Neige, gouttière, vent dominant","Support mural ou socle, auvent"]],prod:["Cordon chauffant","Supports muraux / socles","Plots anti-vibratiles"]},
   {t:"La PAC fait disjoncter",tags:["Disjoncte"],ask:["Disjoncteur ou différentiel ?","Au démarrage du compresseur ou au hasard ?","Quand il pleut ?","Le différentiel est-il de type AC ?"],
    causes:[["Différentiel inadapté (type AC)","Type gravé sur l'appareil","Passer en type A ou F selon la notice"],["Calibre ou courbe inadaptés","Comparer à la notice","Disjoncteur conforme (parfois courbe D)"],["Défaut d'isolement","Humidité dans le bornier, câble abîmé","Contrôle d'isolement, presse-étoupes, boîtier étanche"],["Résistance d'appoint en fuite","Test de la résistance","Remplacer la résistance d'appoint"]],prod:["Interrupteur différentiel type A / F","Disjoncteur courbe C ou D","Boîtier étanche, presse-étoupes"]},
   {t:"Bruit ou vibrations",tags:["Bruit"],ask:["Bruit de l'unité extérieure ou intérieure ?","Vibration, sifflement ou claquement ?","Depuis l'installation ou récent ?"],
    causes:[["Vibrations transmises au mur ou au sol","Fixation rigide","Plots ou silentblocs anti-vibratiles, flexibles"],["Ventilateur encrassé ou abîmé","Feuilles, pale cassée","Nettoyage, pale de remplacement"],["Air dans le circuit d'eau","Bruit d'écoulement","Purger les radiateurs et la PAC"]],prod:["Plots anti-vibratiles","Purgeurs automatiques"]},
   {t:"Facture d'électricité trop élevée",tags:["Performance"],ask:["Consigne de température réglée à combien ?","L'appoint électrique se déclenche-t-il souvent ?","Production d'eau chaude à quelle température ?"],
    causes:[["Appoint électrique trop sollicité","Compteur d'énergie de la PAC, réglage du seuil","Abaisser le point de bascule, vérifier le dimensionnement"],["Consigne ou courbe trop haute","Réglages","Abaisser par paliers de 1 °C"],["Eau chaude réglée trop chaude","Consigne ECS","55 °C suffit, cycle anti-légionelle programmé"]],prod:["Thermostat programmable","Gestionnaire d'énergie"]}
  ]
 },

 chauffage: {
  name: "Chauffage électrique",
  questions:[
   {id:"projet",q:"Projet ?",hint:"Sans chauffage : maison neuve, extension, pièce créée ou aménagée (combles, garage). Pour toute la maison, utiliser la carte « Plusieurs pièces » sous la recommandation.",opts:[["renov","Remplacement d'un radiateur existant"],["neuf","Sans chauffage (neuf, extension, création)"]]},
   {id:"piece",q:"Quelle pièce ?",opts:HPIECES.map(([k,l])=>[k,l])},
   {id:"surf",q:"Surface de la pièce ?",opts:[["8","≈ 8 m²"],["12","≈ 12 m²"],["16","≈ 16 m²"],["25","≈ 25 m²"],["35","≈ 35 m²"]]},
   {id:"haut",q:"Hauteur sous plafond ?",opts:[["2.5","2,50 m"],["2.8","2,80 m"],["3.2","3 m et plus"]]},
   {id:"iso",q:"Isolation ?",opts:[["bonne","Bonne"],["moyenne","Moyenne"],["faible","Faible"]]},
   {id:"usage",q:"Utilisation ?",opts:[["perm","Pièce occupée tous les jours"],["occas","Occasionnelle (chambre d'amis)"]]},
   {id:"budget",q:"Budget par appareil ?",opts:[["eco","Économique"],["mid","Intermédiaire"],["prem","Haut de gamme"]]},
   {id:"type",q:"Type d'appareil ?",hint:"« Conseil auto » : l'assistant choisit selon la pièce, l'usage et le budget.",opts:[["auto","Conseil auto"],...Object.entries(HT).map(([k,v])=>[k,v.s])]},
   {id:"pilot",q:"Pilotage souhaité ?",opts:[["local","Simple (sur l'appareil)"],["fp","Programmation centralisée (fil pilote)"],["connect","Connecté (smartphone)"]]}
  ],
  example:{projet:"renov",piece:"sejour",surf:"25",haut:"2.5",iso:"moyenne",usage:"perm",budget:"mid",type:"auto",pilot:"fp"},
  rec(a){
   if(HMULTI()) return hMultiRec(a);
   const R0=hRoom({p:a.piece,s:+a.surf,t:a.type||"auto"},a), H=HT[R0.type], P=R0.P, n=R0.n, each=R0.each, coef=R0.coef, vol=R0.vol;
   let title=H.t,why=H.why,prod=[...(H.prod||[])],notes=[...(H.notes||[])],warns=[...(H.warns||[])];
   if(a.piece==="sdb"){warns.push("Volumes de salle de bain : rien en volumes 0 et 1 (sauf TBTS), appareil classe II en volume 2, raccordement sur sortie de câble.");if(R0.type!=="sechesv")notes.push("Salle de bain : le sèche-serviettes reste le plus adapté (chauffe et sèche le linge).");}
   if(a.type==="auto"&&a.usage==="occas"&&a.budget==="prem"&&a.piece!=="sdb") notes.push("En haut de gamme, un radiateur à inertie reste possible mais se justifie moins pour un usage occasionnel.");
   if(n>1) notes.push(`Puissance totale élevée : répartir sur ${n} appareils, de préférence sous les fenêtres.`);
   if(a.projet==="neuf"){
     prod.push(`Circuit complet à créer : disjoncteur, câble 4 conducteurs (phase, neutre, terre, fil pilote), sortie de câble par appareil`);
     notes.push("Création : prévoir le fil pilote dans chaque circuit même si le client ne programme pas tout de suite : il pourra ajouter une centrale ou un module connecté sans tirer de câble.");
     notes.push("Raccordement par sortie de câble (pas de prise), circuits regroupés selon la puissance totale par circuit (voir partie électrique).");
     warns.push("Construction neuve soumise à la RE2020 : le système de chauffage est fixé par l'étude thermique du constructeur. Vérifier qu'elle prévoit bien des émetteurs électriques directs avant de vendre (souvent associés à une PAC ou à un poêle). Extension ou aménagement : vérifier les exigences applicables selon la surface.");
   } else {
     notes.push("Remplacement : réutiliser la sortie de câble existante. Vérifier la section du câble et le calibre du disjoncteur avant de mettre un appareil plus puissant.");
     notes.push("Ancien convecteur sans fil pilote : vérifier si un fil noir ou gris est présent dans la boîte avant de proposer la programmation centralisée.");
   }
   if(a.pilot==="fp") prod.push("Centrale de programmation fil pilote (6 ordres)");
   if(a.pilot==="connect") prod.push("Radiateur connecté ou module fil pilote connecté");
   const tot=n*each;
   return {title,why,n,
    kv:[["Volume",`${vol.toFixed(1).replace(".",",")} m³`],["Besoin estimé",`≈ ${Math.round(P)} W (${coef} W/m³)`],["Conseil",`${n} × ${each} W`],["Projet",a.projet==="neuf"?"Création (circuit complet)":"Remplacement"]],
    prod,
    elec:["Raccordement sur sortie de câble, jamais sur une prise","Circuit par puissance (NF C 15-100) : "+chauffSection(tot),"Fil pilote sur le même disjoncteur et le même différentiel","Différentiel 30 mA type AC ou A",...(R0.type==="accu"?["Accumulation : alimentation et signal heures creuses selon la notice (contacteur jour / nuit)"]:[])],
    notes,warns};
  },
  problems:[
   {t:"Le radiateur ne chauffe pas",tags:["Ne fonctionne pas"],ask:["Le voyant de l'appareil est-il allumé ?","Le disjoncteur du circuit est-il enclenché ?","Les autres radiateurs fonctionnent-ils ?","Une programmation est-elle en place ?"],
    causes:[["Disjoncteur du circuit déclenché","Tableau électrique","Réenclencher ; s'il ressaute, voir « Ça disjoncte »"],["Radiateur en mode hors-gel par le fil pilote","Centrale de programmation, mode de l'appareil","Repasser en confort, vérifier les plages horaires"],["Sécurité thermique déclenchée","Appareil couvert (linge), surchauffe","Dégager l'appareil, couper/remettre l'alimentation"],["Thermostat ou carte HS","Tension présente mais pas de chauffe","Remplacement de l'appareil (souvent plus rentable)"]],prod:["Radiateur de remplacement à puissance équivalente","Boîtier de sortie de câble"]},
   {t:"Le radiateur ne suit pas la programmation",tags:["Programmation"],ask:["Le radiateur est-il raccordé avec un fil pilote (noir ou gris) ?","Quelle centrale ou quel programmateur ?","Le problème touche-t-il tous les radiateurs ?"],
    causes:[["Fil pilote non raccordé","Fil noir/gris isolé dans la boîte","Raccorder au fil pilote de la centrale"],["Radiateur réglé en mode local","Menu de l'appareil","Passer l'appareil en mode « programmation / fil pilote »"],["Centrale de programmation HS ou mal réglée","Tester un ordre éco ou hors-gel","Remplacer la centrale"],["Fil pilote sur un autre disjoncteur ou différentiel","Tableau","Le remettre sur la même protection que l'alimentation"]],prod:["Centrale de programmation fil pilote","Module fil pilote connecté"]},
   {t:"Le radiateur chauffe en permanence",tags:["Programmation","Performance"],ask:["Même avec une consigne basse ?","Le fil pilote est-il raccordé ?"],
    causes:[["Fil pilote coupé = ordre confort","Continuité du fil pilote","Rétablir la liaison"],["Thermostat bloqué","Appareil ne régule plus","Remplacer l'appareil"],["Appareil sous-dimensionné","Tourne à fond sans atteindre la consigne","Puissance supérieure ou appareil supplémentaire"]],prod:["Radiateur adapté au volume"]},
   {t:"Ça disjoncte quand les radiateurs chauffent",tags:["Disjoncte"],ask:["Disjoncteur du circuit ou disjoncteur général ?","Combien de radiateurs et quelle puissance sur ce circuit ?","Quelle section de câble ?"],
    causes:[["Circuit surchargé","Somme des puissances > calibre","Répartir sur un circuit supplémentaire (1,5 mm² / 16 A ≤ 3 500 W)"],["Abonnement dépassé (disjoncteur général)","Puissance totale en hiver","Délesteur ou augmentation des kVA"],["Radiateur en défaut","Débrancher un par un","Remplacer l'appareil fautif"]],prod:["Délesteur","Disjoncteur divisionnaire","Câble et gaine pour circuit supplémentaire"]},
   {t:"Odeur de brûlé ou de poussière",tags:["Sécurité"],safety:true,ask:["Première mise en chauffe de l'année ?","Odeur de plastique ou traces noires au raccordement ?"],
    causes:[["Poussière accumulée (première chauffe)","Disparaît en quelques heures","Aspirer l'appareil, aérer"],["Raccordement qui chauffe","Traces noires, plastique fondu","Couper immédiatement le circuit, faire intervenir un électricien"]],prod:["Boîtier de sortie de câble","Bornes de connexion"]},
   {t:"La soufflerie du sèche-serviettes ne marche pas",tags:["Ne fonctionne pas"],ask:["La partie chauffante fonctionne-t-elle ?","Le bouton boost réagit-il ?"],
    causes:[["Sécurité thermique de la soufflerie","Filtre encrassé","Nettoyer le filtre, attendre le refroidissement"],["Moteur de soufflerie HS","Aucun bruit au boost","Pièce détachée ou remplacement"]],prod:["Filtre / soufflerie de remplacement"]}
  ]
 },

 ecs: {
  name: "Chauffe-eau",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["renov","Remplacement d'un chauffe-eau"],["neuf","Sans chauffe-eau (neuf, extension, création)"]]},
   {id:"role",q:"Rôle du chauffe-eau ?",hint:"Appoint : un point d'eau loin du ballon principal attend longtemps l'eau chaude (cuisine, lave-mains, atelier, studio).",opts:[["princ","Chauffe-eau principal"],["appoint","Ballon d'appoint (petit ballon 10 à 30 L)"],["inst","Appoint instantané (sans réserve)"]]},
   {id:"pers",q:"Nombre de personnes ?",opts:[["p12","1 à 2"],["p34","3 à 4"],["p5","5 et plus"]]},
   {id:"type",q:"Type souhaité ?",opts:[["elec","Électrique classique"],["thermo","Thermodynamique (économique)"]]},
   {id:"place",q:"Emplacement ?",opts:[["vert","Vertical mural"],["hori","Horizontal (faible hauteur)"],["sol","Au sol (local technique)"],["evier","Sous évier (point d'eau isolé)"]]},
   {id:"eau",q:"Eau calcaire ?",opts:[["oui","Oui"],["non","Non / ne sait pas"]]},
   {id:"hc",q:"Heures creuses ?",opts:[["oui","Oui"],["non","Non"]]},
   {id:"local",q:"Pour un thermodynamique : local disponible ?",hint:"Ignorer si chauffe-eau classique.",opts:[["grand","Local non chauffé de 20 m³ et plus"],["petit","Petit local (gaines vers l'extérieur)"],["aucun","Pas de local adapté"]]}
  ],
  example:{projet:"renov",role:"princ",pers:"p34",type:"elec",place:"vert",eau:"oui",hc:"oui",local:"grand"},
  rec(a){
   if(a.role==="inst") return {title:"Chauffe-eau électrique instantané (sans réserve)",why:"Chauffe l'eau au passage, seulement quand on ouvre le robinet : pas de réserve, pas de pertes, encombrement réduit sous l'évier ou le lavabo.",
    kv:[["Usage","Lave-mains, évier d'appoint, point d'eau isolé"],["Puissance","Selon débit voulu (souvent 3,5 à 6,5 kW en monophasé, voir notice)"],["Alimentation","Circuit dédié selon la puissance"]],
    prod:["Chauffe-eau instantané sous ou sur évier","Version basse pression (sortie libre) ou sous pression selon le robinet"],
    elec:["Circuit dédié : section et calibre selon la puissance de la notice (ex. 3,5 kW ≈ 16 A, 5,5 kW ≈ 25 A, 6,5 kW ≈ 32 A)","Différentiel 30 mA","Vérifier que l'abonnement (kVA) supporte cet appel de puissance"],
    notes:["Débit limité : convient à un lavabo ou un évier, pas à une douche (sauf modèles forte puissance, souvent en triphasé).","Pas de réserve d'eau chaude : pas de groupe de sécurité de ballon, raccordement selon la notice."],warns:[]};
   if(a.role==="appoint") a={...a,place:"evier",type:"elec"};
   let cap={p12:"75 à 150 L",p34:"150 à 250 L",p5:"250 L et plus"}[a.pers];
   let title,why,prod=[],notes=[],warns=[];
   if(a.place==="evier"){title="Petit chauffe-eau sous évier";cap="10 à 30 L";why="Pour un point d'eau éloigné du ballon principal (cuisine, lave-mains).";}
   else if(a.type==="thermo"){
     title="Chauffe-eau thermodynamique (CET)";why="Une petite PAC chauffe l'eau : 2 à 3 fois moins de consommation qu'un électrique classique.";
     cap={p12:"150 à 200 L",p34:"200 à 250 L",p5:"270 L et plus"}[a.pers];
     if(a.local==="grand") notes.push("Local non chauffé suffisant : modèle sur air ambiant.");
     else if(a.local==="petit") notes.push("Petit local : modèle sur air extérieur avec gaines (vérifier les longueurs maxi).");
     else warns.push("Sans local adapté, prévoir un modèle split (unité extérieure) ou rester sur un électrique classique.");
     prod.push("Gaines isolées et grilles si raccordement sur l'extérieur");
   } else {
     title="Chauffe-eau électrique "+(a.eau==="oui"?"à résistance stéatite":"à résistance blindée ou stéatite");
     why=a.eau==="oui"?"Eau calcaire : la résistance stéatite, sous fourreau, s'entartre moins et se change sans vidanger.":"La résistance blindée suffit en eau douce ; la stéatite dure plus longtemps.";
   }
   if(a.place==="hori"&&a.place!=="evier") prod.push("Modèle horizontal (vérifier le sens de raccordement)");
   if(a.place==="sol") prod.push("Modèle sur socle");
   if(a.eau==="oui"&&a.place!=="evier") prod.push("Anode ACI (sans entretien) recommandée");
   if(a.hc==="oui"&&a.place!=="evier"&&a.type!=="thermo") prod.push("Contacteur jour/nuit heures creuses");
   if(a.hc==="oui"&&a.type==="thermo"&&a.place!=="evier") notes.push("Thermodynamique : alimentation permanente (pas de contacteur jour/nuit) ; la programmation heures creuses se fait dans l'appareil ou par son entrée signal HC (voir notice).");
   if(a.role==="appoint"){title="Ballon d'eau chaude d'appoint";why="Petit ballon placé près du point d'eau éloigné (cuisine, lave-mains, atelier) : l'eau chaude arrive tout de suite sans attendre celle du ballon principal.";cap="10 à 30 L (15 L pour un évier, 10 L pour un lave-mains, 30 L pour un petit studio)";prod.push("Modèle sous évier ou sur évier selon la place","Groupe de sécurité adapté aux petits chauffe-eau (sous évier)");notes.push("Le ballon d'appoint est raccordé sur l'eau froide ; le ballon principal ne l'alimente pas.");}
   if(a.projet==="neuf"){
     notes.push("Création : tout est à prévoir — circuit électrique dédié, arrivée d'eau froide, départ d'eau chaude, évacuation du groupe de sécurité vers les eaux usées.");
     if(a.place!=="evier") warns.push("Construction neuve (RE2020) : la production d'eau chaude fait partie de l'étude thermique. Vérifier le type prévu (souvent thermodynamique) avant de vendre.");
   } else if(a.place!=="evier"){
     notes.push("Remplacement : relever le diamètre, la hauteur et l'entraxe des raccords de l'ancien ballon. Groupe de sécurité neuf à chaque remplacement. Vérifier que le circuit existant est bien en 2,5 mm² / 20 A.");
     if(a.type==="thermo") notes.push("Passage d'un électrique à un thermodynamique : le CET est plus haut et plus lourd, il lui faut un local adapté et une évacuation des condensats.");
   }
   return {title,why,
    kv:[["Capacité conseillée",cap],["Alimentation",a.place==="evier"?"Prise ou circuit selon puissance":"Circuit dédié 2,5 mm² / 20 A"],["Pilotage",a.type==="thermo"&&a.place!=="evier"?"Alimentation permanente"+(a.hc==="oui"?" (HC programmées dans l'appareil)":""):a.hc==="oui"?"Heures creuses (contacteur)":"Permanent"]],
    prod,
    elec:["Circuit dédié 2,5 mm² + disjoncteur 20 A (chauffe-eau non instantané, monophasé)",a.type==="thermo"&&a.place!=="evier"?"Thermodynamique : alimentation permanente, sans contacteur jour/nuit (signal HC éventuel sur l'entrée prévue, voir notice)":"Contacteur heures creuses ; son circuit de commande (asservissement tarifaire) : 1,5 mm² + disjoncteur 2 A","Différentiel 30 mA","Côté plomberie : groupe de sécurité obligatoire, réducteur de pression au-delà de 3 bar"],
    notes,warns};
  },
  problems:[
   {t:"Plus d'eau chaude du tout",tags:["Ne fonctionne pas"],ask:["Le contacteur heures creuses est-il sur Auto ?","Le disjoncteur du chauffe-eau est-il enclenché ?","Depuis quand ? Après une coupure ?"],
    causes:[["Contacteur sur Arrêt ou HS","Passer en marche forcée","Remettre sur Auto ; remplacer le contacteur s'il ne colle plus"],["Sécurité thermique déclenchée","Bouton de réarmement sur le thermostat","Réarmer (hors tension) ; si ça recommence, thermostat à changer"],["Résistance HS","Test de continuité au multimètre","Résistance de remplacement (même référence, même type)"],["Thermostat HS","Pas de coupure/fermeture au réglage","Thermostat de remplacement"]],prod:["Contacteur jour/nuit","Thermostat","Résistance + joint"]},
   {t:"L'eau est tiède",tags:["Performance"],ask:["Le problème arrive-t-il en fin de douche (ballon vide) ?","Le thermostat a-t-il été réglé ?","L'eau est-elle calcaire ?"],
    causes:[["Thermostat réglé trop bas","Réglage","Remonter à 55–60 °C"],["Entartrage","Eau calcaire, ballon ancien","Détartrage, résistance stéatite"],["Résistance triphasée partiellement HS","Mesure de chaque élément","Remplacer la résistance"],["Ballon trop petit","Comparer la capacité au foyer","Ballon plus grand"],["Mitigeur ou robinet qui mélange","Eau froide qui passe dans l'eau chaude","Cartouche de mitigeur, clapet anti-retour"]],prod:["Résistance stéatite","Thermostat","Produit détartrant"]},
   {t:"Le chauffe-eau fait sauter le différentiel",tags:["Disjoncte"],ask:["Au moment du passage en heures creuses ?","Différentiel ou disjoncteur ?"],
    causes:[["Résistance en fuite à la masse","Contrôle d'isolement","Remplacer la résistance (et le joint)"],["Humidité dans le capot","Traces d'eau, fuite","Réparer la fuite, sécher, joint neuf"]],prod:["Résistance + joint","Contrôleur d'isolement (prêt / vente)"]},
   {t:"Le groupe de sécurité goutte",tags:["Eau / fuite"],ask:["Quelques gouttes pendant la chauffe ou un écoulement continu ?","Pression de l'eau du réseau ?"],
    causes:[["Dilatation normale","Gouttes uniquement pendant la chauffe","Normal ; raccorder à un siphon"],["Pression du réseau trop forte","Plus de 3 bar","Réducteur de pression"],["Groupe de sécurité entartré","Écoulement continu","Manœuvrer la soupape chaque mois ; remplacer le groupe"]],prod:["Groupe de sécurité","Réducteur de pression","Siphon de groupe"]},
   {t:"Bruit, sifflement, crépitement",tags:["Bruit"],ask:["Pendant la chauffe ?","Eau calcaire ?"],
    causes:[["Calcaire sur la résistance","Crépitement pendant la chauffe","Détartrage, résistance stéatite"]],prod:["Résistance stéatite","Anode"]},
   {t:"Eau qui sent mauvais ou colorée",tags:["Eau / fuite"],ask:["Odeur d'œuf pourri ?","Eau rouille ?","Anode ACI : voyant vert ou rouge ?"],
    causes:[["Anode magnésium usée","Ballon ancien jamais entretenu","Remplacer l'anode"],["Anode ACI non alimentée","Chauffe-eau coupé longtemps, voyant rouge","Laisser l'ACI sous tension en permanence"],["Corrosion de la cuve","Eau rouille","Remplacement du chauffe-eau"]],prod:["Anode magnésium","Anode ACI"]},
   {t:"Chauffe-eau thermodynamique peu efficace ou en défaut",tags:["Performance","Code erreur"],ask:["Code erreur affiché ?","Température du local ?","Filtre à air nettoyé quand ?"],
    causes:[["Filtre à air encrassé","Filtre","Nettoyer le filtre"],["Local trop froid ou trop petit","Température < limite de la notice","Raccordement en gaines, appoint électrique"],["Évacuation des condensats bouchée","Eau autour de l'appareil","Déboucher l'évacuation"]],prod:["Filtre","Gaines isolées"]}
  ]
 },

 vmc: {
  name: "VMC",
  questions:[
   {id:"log",q:"Type de logement ?",opts:[["maison","Maison"],["appart","Appartement"]]},
   {id:"projet",q:"Projet ?",opts:[["neuf","Construction neuve"],["renov","Rénovation / remplacement"]]},
   {id:"obj",q:"Priorité du client ?",opts:[["prix","Prix"],["eco","Économies de chauffage"],["air","Qualité d'air maximale"]]},
   {id:"humides",q:"Pièces humides ?",opts:[["p3","Cuisine + 1 SdB + 1 WC"],["p4","Cuisine + 1 SdB + 2 WC"],["p5","Cuisine + 2 SdB + WC"]]},
   {id:"combles",q:"Combles accessibles ?",opts:[["oui","Oui"],["non","Non"]]},
   {id:"pp",q:"Pièces principales (séjour + chambres) ?",opts:[["1","1"],["2","2"],["3","3"],["4","4"],["5","5"],["6","6 et +"]]}
  ],
  example:{log:"maison",projet:"renov",obj:"eco",humides:"p4",combles:"oui",pp:"4"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.obj==="air"&&a.log==="maison"&&a.combles==="oui"){title="VMC double flux";why="Insuffle de l'air neuf filtré et récupère la chaleur de l'air extrait grâce à l'échangeur.";prod.push("Échangeur haut rendement, by-pass été","Gaines isolées, bouches d'insufflation dans les pièces de vie");notes.push("Demande un logement étanche à l'air ; filtres à changer 1 à 2 fois par an.");}
   else if(a.obj==="prix"){title="VMC simple flux autoréglable";why="Débit constant, la solution la plus simple et la moins chère.";}
   else {title=a.projet==="neuf"||a.obj==="eco"?"VMC simple flux hygroréglable B":"VMC simple flux hygroréglable A";why="Les débits s'adaptent à l'humidité : moins d'air chaud perdu, donc des économies de chauffage.";if(title.endsWith("B"))notes.push("Hygro B : entrées d'air hygroréglables aussi dans les pièces sèches.");}
   if(a.obj==="air"&&a.log==="appart") warns.push("Double flux en appartement : souvent difficile (place, rejets). L'hygro B est le bon compromis.");
   if(a.combles==="non") notes.push("Sans combles accessibles : groupe compact en placard ou faux plafond, vérifier l'accès pour l'entretien.");
   const b={p3:"Cuisine + 1 SdB + 1 WC",p4:"Cuisine + 1 SdB + 2 WC",p5:"Cuisine + 2 SdB + 1 WC"}[a.humides];
   prod.push("Kit complet (groupe + bouches + gaines) adapté à : "+b);
   return {title,why,
    kv:(()=>{const i=Math.min(6,Math.max(1,+a.pp||3))-1;return [["Bouches d'extraction",b],["Cuisine (pointe)",[75,90,105,120,135,135][i]+" m³/h"],["Salle de bains",[15,15,30,30,30,30][i]+" m³/h"],["WC unique",[15,15,15,30,30,30][i]+" m³/h"],["Débit total mini",[35,60,75,90,105,120][i]+" m³/h"]];})(),
    prod,
    elec:["Débits réglementaires : arrêté du 24 mars 1982 (selon le nombre de pièces principales)","Hotte motorisée jamais raccordée à la VMC","Circuit spécialisé 1,5 mm² + disjoncteur 2 A (jusqu'à 16 A si la notice le demande)","Commande grande vitesse en cuisine (interrupteur ou cordelette)","La VMC tourne en permanence : pas d'interrupteur d'arrêt","Différentiel 30 mA","Parafoudre recommandé par la norme 2024 pour les circuits alimentés en permanence"],
    notes,warns};
  },
  problems:[
   {t:"La VMC ne tourne plus",tags:["Ne fonctionne pas"],ask:["Le disjoncteur 2 A est-il enclenché ?","Bruit de bourdonnement sans rotation ?","Âge de l'appareil ?"],
    causes:[["Disjoncteur 2 A déclenché","Tableau","Réenclencher ; s'il ressaute, moteur en défaut"],["Condensateur de démarrage HS","Le moteur bourdonne sans tourner","Condensateur de même valeur (µF)"],["Moteur grillé","Aucun bruit, tension présente","Groupe VMC de remplacement"]],prod:["Groupe VMC","Condensateur"]},
   {t:"La VMC est bruyante",tags:["Bruit"],ask:["Bruit dans les combles ou aux bouches ?","Sifflement ou vibration ?"],
    causes:[["Caisson posé directement sur le plancher","Vibrations","Suspente ou plots anti-vibratiles"],["Bouches encrassées","Sifflement","Nettoyage des bouches"],["Gaines écrasées ou non isolées","Gaine pliée","Gaine isolée neuve, tracé tendu"],["Roulements du moteur usés","Bruit de frottement","Remplacement du groupe"]],prod:["Gaine isolée","Bouches","Suspentes / plots"]},
   {t:"Humidité, condensation, moisissures",tags:["Performance","Eau / fuite"],ask:["La VMC tourne-t-elle en permanence ?","Les entrées d'air des fenêtres sont-elles bouchées ?","Les portes ont-elles un espace sous elles (détalonnage) ?"],
    causes:[["VMC coupée par l'occupant","Interrupteur ajouté","Supprimer l'interrupteur d'arrêt"],["Entrées d'air bouchées","Fenêtres, mortaises","Déboucher ou poser des entrées d'air"],["Bouches encrassées","Graisse, poussière","Nettoyer ou remplacer les bouches"],["Portes non détalonnées","Pas de passage d'air","Détalonner les portes (≈ 1 cm)"]],prod:["Entrées d'air","Bouches hygroréglables","Absorbeur d'humidité (dépannage)"]},
   {t:"Mauvaises odeurs ou refoulement",tags:["Performance"],ask:["Odeur dans quelle pièce ?","Par vent fort ?"],
    causes:[["Gaine percée ou déboîtée dans les combles","Inspection des gaines","Gaine et colliers neufs"],["Sortie de toit mal placée ou sans clapet","Refoulement par vent","Chapeau de toiture, clapet anti-retour"]],prod:["Sortie de toiture","Clapet anti-retour","Colliers"]},
   {t:"Double flux : air soufflé froid",tags:["Performance"],ask:["Quand les filtres ont-ils été changés ?","Le by-pass est-il en mode été ?"],
    causes:[["Filtres encrassés","Filtres","Remplacer les filtres"],["By-pass bloqué ouvert","Menu, saison","Repasser en mode hiver / auto"],["Échangeur givré","Grand froid","Vérifier la fonction antigel (préchauffage)"]],prod:["Filtres de rechange","Batterie de préchauffage"]}
  ]
 },

 pv: {
  name: "Photovoltaïque",
  questions:[
   {id:"obj",q:"Objectif ?",opts:[["auto","Autoconsommation + vente du surplus"],["totale","Autoconsommation totale (sans vente)"],["kit","Petit kit à brancher (plug & play)"],["revente","Revente totale (> 9 kWc)"]]},
   {id:"conso",q:"Consommation annuelle ?",opts:[["c1","< 4 000 kWh"],["c2","4 000 à 8 000 kWh"],["c3","> 8 000 kWh"]]},
   {id:"toit",q:"Support de pose ?",opts:[["tuile","Tuiles"],["ardoise","Ardoises"],["bac","Bac acier / fibro-ciment"],["plat","Toit terrasse"],["sol","Au sol, abri, carport"]]},
   {id:"orient",q:"Orientation ?",opts:[["sud","Sud, sud-est, sud-ouest"],["eo","Est-ouest"],["nord","Nord"]]},
   {id:"ombre",q:"Ombrages ?",opts:[["non","Aucun"],["part","Partiels (cheminée, arbre)"],["fort","Importants"]]},
   {id:"pilot",q:"Usage à piloter en journée ?",opts:[["ecs","Chauffe-eau électrique"],["ve","Véhicule électrique"],["pac","PAC / clim"],["aucun","Aucun"]]},
   {id:"batt",q:"Batterie souhaitée ?",opts:[["non","Non"],["oui","Oui"]]},
   {id:"compteur",q:"Compteur ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]}
  ],
  example:{obj:"auto",conso:"c2",toit:"tuile",orient:"sud",ombre:"part",pilot:"ecs",batt:"non",compteur:"mono"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[]; let kwc;
   const kit=a.obj==="kit";
   if(kit){title="Kit solaire plug & play";why="1 ou 2 panneaux avec micro-onduleur, raccordés sur un circuit dédié : pour effacer la consommation de fond de la maison (box, frigo, veilles) sans gros chantier.";kwc="0,4 à 0,8 kWc";
     notes.push("Déclaration CACSI à Enedis obligatoire quelle que soit la puissance (gratuite, en ligne).");
     warns.push("La NF C 15-100 n'admet pas le branchement d'un générateur sur une prise de courant ordinaire : prévoir un circuit dédié avec un socle adapté, et un kit conforme à la NF EN 50549-1.");}
   else{
     kwc=a.obj==="revente"?"au-delà de 9 kWc, selon la toiture":{c1:"≈ 3 kWc",c2:"≈ 4,5 à 6 kWc",c3:"≈ 6 à 9 kWc"}[a.conso];
     const micro=a.ombre!=="non"||a.orient==="eo";
     title=micro?"Installation avec micro-onduleurs (ou optimiseurs)":a.batt==="oui"?"Installation avec onduleur hybride + batterie":"Installation avec onduleur central (string)";
     why=micro?"Avec des ombrages ou deux orientations, chaque panneau produit indépendamment : un panneau à l'ombre ne fait pas chuter les autres.":a.batt==="oui"?"L'onduleur hybride gère panneaux et batterie dans un seul appareil : le surplus de midi est stocké pour le soir.":"Toit dégagé et bien orienté : l'onduleur central est la solution la plus économique.";
     if(micro) prod.push("Micro-onduleurs (ou onduleur + optimiseurs)"); else prod.push(a.batt==="oui"?"Onduleur hybride + coffret DC":"Onduleur string + coffret DC (sectionneur, parafoudre DC)");
     if(a.batt==="oui") prod.push("Batterie lithium LFP compatible avec l'onduleur (capacité ≈ consommation du soir)");
     prod.push(a.pilot==="ecs"?"Routeur solaire ou gestionnaire d'énergie (EMS) pour le chauffe-eau":a.pilot==="ve"?"Borne de recharge pilotable sur la production solaire":a.pilot==="pac"?"Gestionnaire d'énergie (EMS) pilotant la PAC":"Gestionnaire d'énergie (EMS) : 2 usages pilotés exigés pour la TVA à 5,5 %");
     if(a.compteur==="mono"&&a.conso==="c3") warns.push("En monophasé, la puissance d'injection est limitée (environ 6 kVA) : au-delà, le triphasé est généralement exigé. À vérifier auprès d'Enedis.");
     if(a.obj==="revente") warns.push("Depuis le 5 juin 2026, la revente totale n'est plus ouverte aux installations de 9 kWc ou moins.");
     notes.push("Depuis le 5 juin 2026 : surplus racheté 1,1 c€/kWh HT (contrat EDF OA 20 ans, indexé 2 %/an) et plus de prime à l'autoconsommation. Le kWh consommé sur place vaut 10 à 20 fois plus que le kWh revendu : tout se joue sur l'autoconsommation.");
     notes.push("TVA 5,5 % si ≤ 9 kWc, modules bas carbone éligibles, gestionnaire d'énergie pilotant au moins 2 usages, pas de batterie facturée dans le même lot et pose par un installateur qualifié ; sinon 20 %.");
     notes.push(a.obj==="totale"?"Démarches : déclaration préalable en mairie, convention CACSI (Enedis), attestation de conformité.":"Démarches : déclaration préalable en mairie, demande de raccordement Enedis, attestation Consuel, contrat d'achat EDF OA.");
   }
   if(a.orient==="nord") warns.push("Toit orienté nord : production faible, installation déconseillée (chercher un autre pan, un abri, le sol).");
   if(a.ombre==="fort") warns.push("Ombrages importants : faire une étude d'ombrage avant tout chiffrage.");
   const nbp=kit?1:Math.ceil((a.obj==="revente"?12:{c1:3,c2:5,c3:7.5}[a.conso]||3)/0.5);
   if(a.toit==="bac") warns.push("Bac acier : vérifier l'épaisseur de la tôle et l'entraxe des pannes (fixations spécifiques, vis autoperceuses + joint EPDM).");
   if(a.toit==="plat") notes.push("Toit terrasse : supports lestés inclinés 10 à 15°, vérifier la charge admissible et l'étanchéité (pas de perçage).");
   const fix={tuile:"Crochets de toit réglables + rails",ardoise:"Crochets ardoise + plaques d'étanchéité",bac:"Brides / pontets bac acier",plat:"Supports lestés inclinés",sol:"Structure au sol ou carport"}[a.toit];
   return {title,why,
    n:nbp,
    kv:[["Puissance conseillée",kwc],...(kit?[]:[["Panneaux (repère 500 Wc)",`≈ ${nbp} panneaux`]]),["Production attendue",kit?"≈ 450 à 900 kWh/an":"≈ 1 100 à 1 250 kWh par kWc et par an (Deux-Sèvres, plein sud)"],["Fixation",fix||"Selon support"],["Orientation",{sud:"Favorable",eo:"Correcte (production étalée)",nord:"Défavorable"}[a.orient]],["Raccordement",a.compteur==="tri"?"Triphasé":"Monophasé"]],
    prod,
    elec:["Côté DC : câble solaire H1Z2Z2-K 4 ou 6 mm², connecteurs MC4 de même marque et même modèle des deux côtés","Coffret DC : interrupteur-sectionneur + parafoudre DC (sauf micro-onduleurs : câblage DC limité aux panneaux)","Coffret AC : disjoncteur + différentiel (type selon la notice de l'onduleur) + parafoudre AC si exigé","Liaison équipotentielle des structures (cuivre vert-jaune 6 mm² minimum)","Étiquetage photovoltaïque (coffrets, tableau, compteur)","Référentiels : NF C 15-100 et guide UTE C 15-712-1 (XP C 15-712-3 avec batterie)"],
    notes,warns};
  },
  problems:[
   {t:"Production nulle",tags:["Ne fonctionne pas"],ask:["L'onduleur est-il allumé, quel voyant ?","Le disjoncteur AC du coffret est-il enclenché ?","Le sectionneur DC est-il fermé ?"],
    causes:[["Disjoncteur AC déclenché","Coffret AC","Réenclencher ; s'il ressaute, contrôle par l'installateur"],["Sectionneur DC ouvert","Coffret DC","Refermer le sectionneur"],["Tension réseau hors limites","Code onduleur « grid »","Attendre ; si répété, voir « L'onduleur se coupe »"],["Onduleur HS","Écran éteint, tout est alimenté","SAV fabricant (garantie)"]],prod:["Disjoncteur AC","Interrupteur-sectionneur DC"]},
   {t:"Défaut d'isolement (souvent le matin)",tags:["Code erreur","Eau / fuite"],ask:["Le défaut disparaît-il dans la journée ?","Connecteurs ou câbles visibles abîmés ?"],
    causes:[["Humidité dans un connecteur MC4","Défaut le matin, disparaît quand ça sèche","Connecteurs neufs de même marque, sertis correctement"],["Connecteurs de marques différentes","MC4 « compatibles » mélangés","Remplacer par une paire identique (même fabricant, même modèle)"],["Câble abîmé (rongeur, frottement)","Inspection sous les panneaux","Remplacer le tronçon, protéger le câble"]],prod:["Connecteurs MC4 (même marque)","Câble solaire H1Z2Z2-K","Pince à sertir MC4"]},
   {t:"Production plus faible que prévu",tags:["Performance"],ask:["Monitoring : un panneau produit-il moins que les autres ?","Ombre nouvelle (arbre qui a poussé) ?","Panneaux sales ?"],
    causes:[["Ombrage","Comparer les heures de production","Élagage, optimiseurs ou micro-onduleurs"],["Encrassement","Poussière, mousse, fientes","Nettoyage à l'eau claire"],["Micro-onduleur ou panneau HS","Monitoring panneau par panneau","Remplacement sous garantie"],["Onduleur bridé (écrêtage)","Courbe plate à midi","Normal si onduleur sous-dimensionné volontairement ; sinon vérifier la limitation d'injection"]],prod:["Micro-onduleur de remplacement","Optimiseur"]},
   {t:"L'onduleur se coupe aux heures ensoleillées",tags:["Performance","Code erreur"],ask:["Vers midi, quand il fait beau ?","Code surtension réseau ?"],
    causes:[["Tension du réseau trop haute","Code surtension, plusieurs voisins équipés","Vérifier la section du câble AC (chute de tension), contacter Enedis"],["Câble AC sous-dimensionné","Longueur onduleur-tableau","Section supérieure"]],prod:["Câble AC de section supérieure"]},
   {t:"Le différentiel du circuit PV déclenche",tags:["Disjoncte","Code erreur"],ask:["Quel type de différentiel (AC, A, F, B) ?","Déclenche-t-il par temps humide ?"],
    causes:[["Type de différentiel inadapté","Différentiel AC sur un onduleur qui demande A ou B","Mettre le type exigé par la notice de l'onduleur"],["Courant de fuite cumulé","Plusieurs micro-onduleurs sur un 30 mA","Respecter le nombre maximal par circuit (notice), répartir"],["Défaut d'isolement côté DC","Code isolement sur l'onduleur","Voir « Défaut d'isolement »"]],prod:["Interrupteur différentiel type A ou B","Disjoncteur différentiel"]},
   {t:"La batterie ne se charge pas ou se vide la nuit",tags:["Performance","Ne fonctionne pas"],ask:["Mode de fonctionnement réglé (autoconsommation, secours) ?","Température du local ?"],
    causes:[["Mode mal réglé","Priorité injection ou charge réseau","Repasser en mode autoconsommation"],["Local trop froid ou trop chaud","Garage non isolé","Batterie LFP : charge limitée sous 0 °C, déplacer ou isoler"],["Tore de mesure mal posé","Mesure inversée, flux incohérents","Repositionner la sonde (sens de la flèche vers le réseau)"]],prod:["Tore / compteur de mesure","Câble de communication batterie"]},
   {t:"Le routeur ne chauffe pas le chauffe-eau",tags:["Ne fonctionne pas","Performance"],ask:["Le contacteur heures creuses est-il en position auto ?","Le thermostat du ballon est-il déjà satisfait ?"],
    causes:[["Sonde de courant mal placée","Mesure sur le mauvais câble ou à l'envers","Placer la pince sur la phase générale, flèche dans le bon sens"],["Ballon déjà chaud","Thermostat ouvert","Normal : le routeur ne peut rien envoyer"],["Contacteur J/N forcé en arrêt","Position 0","Mettre en auto ; vérifier le câblage routeur / contacteur"]],prod:["Routeur solaire","Pince ampèremétrique de mesure","Contacteur jour/nuit"]},
   {t:"Le monitoring ne remonte plus",tags:["Ne fonctionne pas"],ask:["La box internet a-t-elle changé ?","La passerelle est-elle allumée ?"],
    causes:[["Wi-Fi modifié","Nouvelle box ou nouveau mot de passe","Reconfigurer la passerelle"],["Passerelle débranchée","Prise, CPL","Rebrancher, câble Ethernet"]],prod:["Adaptateur CPL"]}
  ]
 },

 onduleur: {
  name: "Onduleurs",
  questions:[
   {id:"usage",q:"Type d'installation ?",opts:[["solaire","Raccordée au réseau"],["isole","Site isolé (sans réseau)"]]},
   {id:"projet",q:"Projet ?",opts:[["neuf","Nouvelle installation"],["remp","Remplacement d'un onduleur"],["ajout","Ajout d'une batterie"]]},
   {id:"kwc",q:"Puissance des panneaux ?",opts:[["k3","≤ 3 kWc"],["k6","3 à 6 kWc"],["k9","6 à 9 kWc"],["k36","> 9 kWc"]]},
   {id:"pans",q:"Nombre de pans de toit ?",opts:[["1","Un seul"],["2","Deux (est-ouest…)"],["3","Trois ou plus"]]},
   {id:"ombre",q:"Ombrages ?",opts:[["non","Aucun"],["part","Partiels (cheminée, arbre)"],["fort","Importants"]]},
   {id:"batt",q:"Batterie ?",opts:[["non","Non"],["plus","Peut-être plus tard"],["oui","Oui, maintenant"]]},
   {id:"compteur",q:"Compteur ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]},
  ],
  example:{usage:"solaire",projet:"neuf",kwc:"k6",pans:"2",ombre:"part",batt:"plus",compteur:"mono"},
  rec(a){
   let title,why,kv=[],prod=[],elec=[],notes=[],warns=[];
   const kw={k3:"≈ 3 kVA",k6:"3,6 à 6 kVA",k9:"6 à 9 kVA",k36:"> 9 kVA"}[a.kwc]||"selon panneaux";
   if(a.usage==="isole"){
    title="Onduleur-chargeur autonome (site isolé) avec régulateur MPPT et batterie";
    why="Sans réseau, c'est l'onduleur qui fabrique le 230 V à partir de la batterie : il charge la batterie avec les panneaux (régulateur MPPT) et, souvent, avec un groupe électrogène d'appoint.";
    kv=[["Puissance onduleur","selon la plus forte charge simultanée (souvent 3 à 5 kVA)"],["Tension batterie","48 V conseillé (24 V pour les petits sites)"],["Batterie","Lithium LFP : 2 à 3 jours d'autonomie visés"],["Appoint","Groupe électrogène sur l'entrée AC du chargeur"]];
    prod=["Onduleur-chargeur sinus pur avec régulateur MPPT intégré (ou régulateur séparé)","Batterie LFP 48 V + système de gestion (BMS) communicant","Coffret batterie : fusible ou disjoncteur DC à fort pouvoir de coupure","Groupe électrogène (option)"];
    elec=["Câbles batterie de grosse section (souvent 35 à 70 mm²), les plus courts possible","Coffret DC panneaux : sectionneur + parafoudre DC","Distribution AC comme un tableau classique (différentiel 30 mA, schéma de liaison à la terre à définir)","Référentiels : NF C 15-100 et guide UTE C 15-712-2 (installations non raccordées au réseau)"];
    notes=["Faire le bilan des consommations jour par jour (W × heures) : c'est lui qui fixe la batterie, puis les panneaux."];
    warns=["Pas de raccordement Enedis, donc pas de vente du surplus.","Courants batterie très élevés : protection DC dimensionnée au plus près de la batterie."];
    return {title,why,kv,prod,elec,notes,warns};
   }
   const battNow=a.batt==="oui"||a.projet==="ajout",battLater=a.batt==="plus";
   let type;
   if(a.projet==="ajout") type="ac";
   else if(a.ombre==="fort"||a.pans==="3") type=battNow||battLater?"microac":"micro";
   else if(battNow||battLater) type="hyb";
   else if(a.ombre==="part") type=a.kwc==="k3"?"micro":"opti";
   else type="string";
   const D={
    string:["Onduleur string (central)","Toit dégagé : un seul onduleur pour toute l'installation, la solution la plus économique et la plus simple à maintenir."],
    opti:["Onduleur string + optimiseurs sur les panneaux ombragés","L'ombre partielle ne pénalise plus toute la chaîne : on n'optimise que les panneaux concernés et on garde un onduleur central."],
    micro:["Micro-onduleurs","Chaque panneau a son propre onduleur : idéal avec de l'ombre ou plusieurs pans, et pas de haute tension continue dans la maison."],
    microac:["Micro-onduleurs + batterie couplée en AC","Avec beaucoup d'ombre ou de pans, les micro-onduleurs restent le meilleur choix ; la batterie s'ajoute côté alternatif avec son propre convertisseur."],
    hyb:["Onduleur hybride (prêt pour la batterie)","Il gère les panneaux et la batterie dans un seul appareil : la batterie se branche maintenant ou plus tard, sans changer d'onduleur."],
    ac:["Batterie couplée en AC (avec son propre onduleur)","Elle s'ajoute à n'importe quelle installation existante, sans toucher aux panneaux ni à l'onduleur en place."]
   }[type];
   title=D[0];why=D[1];
   kv=[["Puissance onduleur",kw+" (ratio panneaux / onduleur 1,0 à 1,2)"],["Entrées MPPT",a.pans==="1"?"1 suffit":a.pans==="2"?"2 (une par pan)":"Micro-onduleurs ou 3 MPPT"],["Raccordement",a.compteur==="tri"?"Triphasé":"Monophasé"],["Batterie",battNow?"Oui":battLater?"Prévue plus tard":"Non"]];
   const P={string:["Onduleur string mono ou triphasé","Coffret DC (sectionneur + parafoudre) et coffret AC"],opti:["Onduleur string compatible optimiseurs (même marque)","Optimiseurs (1 par panneau ombragé, ou tous les panneaux selon la marque)","Coffret DC et coffret AC"],micro:["Micro-onduleurs (1, 2 ou 4 panneaux par micro selon modèle)","Câble de bus AC + bouchons, passerelle de supervision","Coffret AC"],microac:["Micro-onduleurs + passerelle","Batterie AC couplée (convertisseur intégré) + compteur ou tore de mesure","Coffret AC"],hyb:["Onduleur hybride mono ou triphasé","Batterie LFP compatible avec l'onduleur (même marque le plus souvent)"+(battNow?"":" — plus tard"),"Compteur ou tore de mesure au tableau","Coffret DC et coffret AC"],ac:["Batterie AC couplée avec son convertisseur","Compteur ou tore de mesure sur l'arrivée générale","Coffret AC + disjoncteur dédié au tableau"]}[type];
   prod=P;
   elec=["Différentiel 30 mA du type exigé par la notice (A le plus souvent, B si demandé)","Disjoncteur dédié au tableau selon le courant de sortie maximal","Câble AC dimensionné pour ≤ 1 % de chute de tension",...(type==="micro"||type==="microac"||type==="ac"?[]:["Côté DC : câble H1Z2Z2-K, MC4 identiques, sectionneur + parafoudre DC"]),"Découplage conforme NF EN 50549-1 (vérifier sur la fiche)"];
   if(type==="string"||type==="opti"||type==="hyb") notes.push("Vérifier la tension de chaîne au froid : Voc × nombre de panneaux × correction (≈ +9 % à −10 °C) doit rester sous la tension maximale de l'onduleur, et la Vmp d'été dans la plage MPPT (calculateur dans la formation photovoltaïque).");
   if(a.projet==="remp") notes.push("Remplacement : relever la puissance, les chaînes (nombre de panneaux, Voc), mono ou tri et la supervision. Garder la même puissance de sortie évite de modifier le contrat de raccordement.");
   if(a.projet==="ajout") notes.push("Si l'onduleur en place est hybride, la batterie se branche directement côté DC (même marque) : plus efficace qu'un couplage AC.");
   if(battNow) notes.push("TVA : une batterie facturée dans le même lot que des panneaux fait passer l'ensemble à 20 %.");
   if(a.compteur==="mono"&&(a.kwc==="k9"||a.kwc==="k36")) warns.push("Au-delà d'environ 6 kVA, le triphasé est en général exigé par Enedis : à vérifier avant de choisir un onduleur monophasé.");
   if(a.kwc==="k36") notes.push("Au-delà de 9 kWc : pas de TVA à 5,5 %, et étude de raccordement Enedis plus poussée.");
   return {title,why,kv,prod,elec,notes,warns};
  },
  problems:[
   {t:"Code défaut d'isolement (Riso)",tags:["Code erreur","Eau / fuite"],ask:["Le matin seulement ?","Connecteurs MC4 de marques différentes ?"],causes:[["Humidité dans un connecteur","Disparaît quand ça sèche","Connecteurs neufs identiques, bien sertis"],["Câble DC abîmé","Inspection sous les panneaux","Remplacer le tronçon"]],prod:["Connecteurs MC4 (même marque)","Câble solaire H1Z2Z2-K"]},
   {t:"Code surtension réseau (Grid overvoltage)",tags:["Code erreur","Performance"],ask:["Aux heures ensoleillées ?","Longueur et section du câble AC ?"],causes:[["Câble AC trop fin ou trop long","Chute de tension > 1 %","Section supérieure"],["Tension du quartier haute","Plusieurs voisins équipés","Signaler à Enedis"]],prod:["Câble AC de section supérieure"]},
   {t:"Onduleur éteint, écran noir",tags:["Ne fonctionne pas"],ask:["Disjoncteur AC enclenché ?","Sectionneur DC fermé ?","Il fait jour ?"],causes:[["Pas d'alimentation AC","Disjoncteur du coffret ou du tableau","Réenclencher"],["Pas de DC","Sectionneur ouvert, nuit","Refermer, attendre le jour"],["Onduleur HS","Tout est alimenté","Garantie fabricant (souvent 10 à 12 ans)"]],prod:["Onduleur de remplacement"]},
   {t:"Ventilateur bruyant ou onduleur qui chauffe",tags:["Bruit","Performance"],ask:["Local fermé, combles, plein soleil ?"],causes:[["Local trop chaud","Combles non ventilés","Déplacer ou ventiler : l'onduleur réduit sa puissance quand il chauffe"],["Ventilateur encrassé","Poussière","Nettoyage, SAV"]],prod:[]}
   
  ]
 },

 prot: {
  name: "Protections & tableau",
  questions:[
   {id:"circ",q:"Quel circuit protéger ?",opts:[["ecl","Éclairage"],["prises","Prises"],["plaque","Plaque de cuisson"],["ll","Lave-linge"],["four","Four / lave-vaisselle"],["ce","Chauffe-eau"],["vmc","VMC"],["rad","Radiateurs"],["plancher","Plancher chauffant élec."],["volets","Volets roulants"],["congel","Congélateur"],["pac","PAC / clim"],["irve","Prise de recharge VE"],["ext","Circuit extérieur"]]},
   {id:"long",q:"Longueur du câble ?",opts:[["court","Moins de 30 m"],["long","Plus de 30 m"]]},
   {id:"neuf",q:"Le circuit existe déjà ?",opts:[["neuf","Circuit neuf"],["exist","Existant (remplacement)"]]}
  ],
  example:{circ:"plaque",long:"court",neuf:"neuf"},
  rec(a){
   const T={
    ecl:["1,5 mm²","16 A (10 A possible)","C","AC ou A","8 points lumineux maximum par circuit ; au moins 2 circuits d'éclairage dans un logement de plus de 35 m²"],
    prises:["1,5 mm² ou 2,5 mm²","16 A (1,5 mm²) / 20 A (2,5 mm²)","C","AC ou A","8 prises maximum en 1,5 mm² / 16 A ; 12 prises maximum en 2,5 mm² / 20 A. Cuisine : circuit dédié de 6 prises maximum en 2,5 mm² / 20 A"],
    plaque:["6 mm²","32 A","C","A (obligatoire)","Circuit spécialisé, sortie de câble 32 A"],
    ll:["2,5 mm²","20 A","C","A (obligatoire)","Circuit spécialisé, prise 16 A dédiée"],
    four:["2,5 mm²","20 A","C","AC ou A","Circuit spécialisé, un par appareil"],
    ce:["2,5 mm²","20 A","C","AC ou A","Circuit spécialisé + circuit de commande du contacteur 1,5 mm² / 2 A"],
    vmc:["1,5 mm²","2 A (jusqu'à 16 A selon notice)","C","AC ou A","Circuit spécialisé, jamais coupé ; parafoudre recommandé (circuit permanent)"],
    rad:["1,5 / 2,5 / 4 / 6 mm²","16 / 20 / 25 / 32 A","C","AC ou A","≤ 3 500 W : 1,5 mm² / 16 A ; ≤ 4 500 W : 2,5 mm² / 20 A ; ≤ 5 750 W : 4 mm² / 25 A ; ≤ 7 250 W : 6 mm² / 32 A"],
    plancher:["1,5 / 2,5 / 4 / 6 mm²","16 / 20 / 25 / 32 A","C","AC ou A","≤ 1 700 W : 1,5 mm² / 16 A ; ≤ 3 400 W : 2,5 mm² / 20 A ; ≤ 4 200 W : 4 mm² / 25 A ; ≤ 5 400 W : 6 mm² / 32 A"],
    volets:["1,5 mm²","16 A","C","AC ou A","Un circuit pour l'ensemble des volets (conseillé : répartir sur 2 circuits)"],
    congel:["2,5 mm²","20 A","C","F recommandé","Circuit spécialisé ; le type F évite les coupures intempestives"],
    pac:["Selon notice","Selon notice","C (D si demandé)","F recommandé (A minimum)","Interrupteur-sectionneur près de l'unité ; parafoudre supplémentaire si à plus de 10 m du tableau"],
    irve:["2,5 mm² (prise renforcée)","20 A","C","B, ou A / F si la borne détecte 6 mA DC","Circuit dédié avec son propre différentiel (partie 7-722)"],
    ext:["2,5 mm² (prises)","20 A","C","AC ou A, 30 mA","Câble U1000 R2V sous TPC rouge si enterré, matériel IP44 minimum ; un point d'éclairage au-dessus de chaque accès"]
   }[a.circ];
   const names={ecl:"Éclairage",prises:"Prises",plaque:"Plaque de cuisson",ll:"Lave-linge",four:"Four / lave-vaisselle",ce:"Chauffe-eau",vmc:"VMC",rad:"Radiateurs",plancher:"Plancher chauffant",volets:"Volets roulants",congel:"Congélateur",pac:"PAC / clim",irve:"Prise de recharge VE",ext:"Circuit extérieur"};
   const notes=[],warns=[];
   if(a.long==="long") warns.push("Plus de 30 m : vérifier la chute de tension (3 % éclairage, 5 % autres) ; monter d'une section si nécessaire, sans changer le calibre.");
   if(a.neuf==="exist") notes.push("Remplacement : le calibre dépend de la section du câble déjà en place. Ne jamais monter le calibre sur un câble existant.");
   notes.push("Un différentiel 30 mA protège les personnes ; il faut toujours des disjoncteurs en aval pour protéger les câbles.");
   return {title:`Circuit ${names[a.circ]}`,why:T[4],
    kv:[["Section",T[0]],["Disjoncteur",T[1]],["Courbe",T[2]],["Différentiel 30 mA",T[3]]],
    prod:[],
    elec:["Au moins 2 interrupteurs différentiels 30 mA par logement, dont 1 de type A","8 circuits maximum par interrupteur différentiel","1 disjoncteur par circuit, 1 circuit par disjoncteur","Courbe C : usage domestique général ; B : grandes longueurs ; D : forts courants d'appel","Parafoudre obligatoire avec un paratonnerre et dans certaines zones selon l'alimentation (aérienne / enterrée)"],
    notes,warns};
  },
  problems:[
   {t:"Le différentiel saute au hasard",tags:["Disjoncte"],ask:["À quelle occasion (machine à laver, chauffe-eau, nuit) ?","Combien de circuits sur ce différentiel ?","Type AC ou A ?"],
    causes:[["Appareil avec une fuite (chauffe-eau, lave-linge, four)","Débrancher les appareils un par un","Réparer ou remplacer l'appareil fautif"],["Trop de circuits sur un même différentiel","Plus de 8 circuits","Ajouter un différentiel, répartir"],["Type inadapté aux appareils électroniques","Type AC avec PAC, plaque, lave-linge","Type A ou F selon les appareils"],["Différentiel fatigué","Ancien, saute même sans charge","Remplacer"]],prod:["Interrupteur différentiel 30 mA type A","Différentiel type F","Peigne d'alimentation"]},
   {t:"Le différentiel saute quand il pleut",tags:["Disjoncte","Eau / fuite"],ask:["Y a-t-il des prises ou luminaires dehors ?","Une PAC ou un portail motorisé ?"],
    causes:[["Prise ou luminaire extérieur pris par l'humidité","Couper les circuits extérieurs","Matériel IP44 minimum, boîtiers étanches"],["Boîte de dérivation enterrée ou humide","Inspection","Boîte étanche, gel isolant"],["Câble extérieur abîmé","Contrôle d'isolement","Câble U1000 R2V neuf sous fourreau"]],prod:["Prise / boîtier IP44-IP55","Boîte de dérivation étanche","Gel isolant"]},
   {t:"Un disjoncteur divisionnaire saute",tags:["Disjoncte"],ask:["Immédiatement au réenclenchement (court-circuit) ou au bout d'un moment (surcharge) ?","Quels appareils branchés ?"],
    causes:[["Surcharge","Trop d'appareils puissants sur le circuit","Circuit spécialisé supplémentaire"],["Court-circuit","Saute immédiatement","Débrancher tout, chercher l'appareil ou le câble en cause"],["Disjoncteur fatigué","Saute sans raison","Remplacer à calibre identique"]],prod:["Disjoncteur divisionnaire","Câble pour circuit supplémentaire"]},
   {t:"Le disjoncteur général saute",tags:["Disjoncte"],ask:["Quand plusieurs gros appareils tournent ensemble ?","Abonnement en kVA ?"],
    causes:[["Abonnement dépassé","Puissance appelée > kVA","Délesteur, gestionnaire d'énergie ou augmenter l'abonnement"],["Défaut d'isolement important","Saute même avec peu d'appareils","Faire contrôler l'installation"]],prod:["Délesteur","Gestionnaire d'énergie"]},
   {t:"Le différentiel ne se réarme pas",tags:["Disjoncte","Ne fonctionne pas"],ask:["Tous les disjoncteurs en dessous sont-ils baissés ?"],
    causes:[["Défaut permanent sur un circuit","Baisser tous les disjoncteurs, réarmer le différentiel, remonter un par un","Le circuit qui fait sauter est en cause : débrancher ses appareils"],["Différentiel HS","Ne se réarme pas même tout baissé","Remplacer le différentiel"]],prod:["Interrupteur différentiel"]},
   {t:"Un disjoncteur ou une prise chauffe / sent le brûlé",tags:["Sécurité"],safety:true,ask:["Traces noires, plastique fondu ?","Appareil puissant branché dessus en permanence ?"],
    causes:[["Mauvais serrage","Borne qui chauffe","Couper le circuit et faire resserrer par un électricien"],["Surcharge permanente (radiateur sur prise, multiprise)","Usage","Circuit spécialisé, supprimer la multiprise"]],prod:["Disjoncteur neuf","Prise neuve"]},
   {t:"Les LED clignotent ou grésillent",tags:["Performance"],ask:["Avec un variateur ?","Interrupteur à voyant lumineux ?","Même éteintes, une faible lueur ?"],
    causes:[["Variateur incompatible","Lampe non « dimmable »","Lampe dimmable ou variateur compatible LED"],["Interrupteur à voyant","Lueur éteinte","Interrupteur sans voyant ou condensateur de compensation"],["Neutre mal serré","Plusieurs lampes touchées","Contrôle des connexions"]],prod:["Variateur LED","Lampes dimmables","Interrupteur sans voyant"]}
  ]
 },

 irve: {
  name: "Borne de recharge",
  questions:[
   {id:"km",q:"Kilomètres par jour ?",opts:[["k1","< 50 km"],["k2","50 à 100 km"],["k3","> 100 km"]]},
   {id:"compteur",q:"Compteur ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]},
   {id:"pv",q:"Panneaux solaires ?",opts:[["non","Non"],["oui","Oui"]]},
   {id:"lieu",q:"Lieu ?",opts:[["garage","Garage"],["ext","Extérieur"]]}
  ],
  example:{km:"k2",compteur:"mono",pv:"non",lieu:"garage"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[],p;
   if(a.km==="k1"){title="Prise renforcée 3,7 kW";p="3,7 kW";why="Pour moins de 50 km par jour, une nuit sur une prise renforcée suffit largement.";prod.push("Prise renforcée (type Green'up ou équivalent)");}
   else if(a.compteur==="tri"&&a.km==="k3"){title="Borne 11 kW triphasée";p="11 kW";why="Gros rouleurs en triphasé : recharge complète en quelques heures (si le véhicule accepte 11 kW).";}
   else {title="Borne 7,4 kW monophasée";p="7,4 kW";why="Le standard en maison : environ 40 km récupérés par heure de charge.";}
   if(a.compteur==="mono"&&a.km==="k3") notes.push("En monophasé, 7,4 kW est le maximum ; le 11 ou 22 kW demande le triphasé.");
   if(a.pv==="oui") prod.push("Borne avec pilotage solaire (recharge sur le surplus)");
   prod.push("Gestion de la puissance / délestage pour ne pas dépasser l'abonnement");
   if(a.lieu==="ext") prod.push("Borne et câble adaptés à l'extérieur (IP54 et plus, IK)");
   if(p!=="3,7 kW") warns.push("Au-delà de 3,7 kW, l'installation doit être faite par un installateur qualifié IRVE.");
   return {title,why,
    kv:[["Puissance",p],["Compteur",a.compteur==="tri"?"Triphasé":"Monophasé"],["Pilotage solaire",a.pv==="oui"?"Oui":"Non"]],
    prod,
    elec:[p==="3,7 kW"?"Circuit dédié 2,5 mm² + disjoncteur 20 A":(p==="11 kW"?"Circuit dédié triphasé R2V 5G selon la notice de la borne (16 A par phase : souvent 5G2,5 / 20 A, 5G4 ou 5G6 si la longueur l'impose)":"Circuit dédié selon la notice de la borne (7,4 kW mono : 32 A, souvent 6 mm² minimum)"),"Différentiel 30 mA dédié : type B, ou type A (ou F) si la borne intègre la détection de courant continu 6 mA (NF C 15-100, partie 7-722 ; voir notice)","Vérifier l'abonnement en kVA, prévoir le délestage"],
    notes,warns};
  },
  problems:[
   {t:"La recharge ne démarre pas",tags:["Ne fonctionne pas"],ask:["Voyant de la borne ?","Le véhicule a-t-il une charge programmée ?","Badge ou application nécessaire ?"],
    causes:[["Charge programmée dans le véhicule","Menu du véhicule","Désactiver la programmation"],["Défaut de terre détecté","Voyant défaut","Faire contrôler la prise de terre"],["Câble mal enclenché","Verrouillage","Rebrancher, tester un autre câble"]],prod:["Câble de recharge"]},
   {t:"La borne fait disjoncter",tags:["Disjoncte"],ask:["Disjoncteur général ou protection de la borne ?","Pendant que d'autres appareils tournent ?"],
    causes:[["Abonnement dépassé","Disjoncteur général","Délestage ou baisse de la puissance de charge"],["Différentiel inadapté","Type AC","Type A ou B selon la notice"]],prod:["Différentiel type A / B","Délesteur"]},
   {t:"Recharge plus lente que prévu",tags:["Performance"],ask:["Puissance réglée dans la borne ?","Chargeur embarqué du véhicule ?"],
    causes:[["Puissance bridée par le délestage","Réglages","Ajuster le délestage"],["Chargeur embarqué du véhicule limité","Fiche du véhicule","Normal : le véhicule fixe le maximum"],["Borne triphasée sur véhicule monophasé","Fiche du véhicule","Normal : charge limitée à une phase"]],prod:[]}
  ]
 }
,

 pacaa: {
  name: "PAC air/air",
  questions:[
   {id:"usage",q:"Rôle de la PAC air/air ?",opts:[["princ","Chauffage principal (+ rafraîchir l'été)"],["appoint","Appoint / mi-saison + clim"]]},
   {id:"pieces",q:"Combien de pièces à équiper ?",hint:"Une unité intérieure par pièce fermée ; un séjour ouvert sur la cuisine compte pour une pièce.",opts:[["1","1 pièce (ou séjour ouvert)"],["2","2 pièces"],["3","3 pièces"],["4","4 pièces"],["5","5 pièces et plus"]]},
   {id:"surf",q:"Surface totale des pièces équipées ?",hint:"Sert à dimensionner chaque unité intérieure et l'unité extérieure.",opts:[["s40","< 40 m²"],["s70","40 à 70 m²"],["s100","70 à 100 m²"],["s140","100 à 140 m²"],["s180","> 140 m²"]]},
   {id:"iso",q:"Isolation du logement ?",opts:[["bonne","Bonne (récent, rénové)"],["moyenne","Moyenne"],["faible","Faible (ancien, peu isolé)"]]},
   {id:"pose",q:"Type d'unités intérieures ?",opts:[["mural","Murales (le plus courant)"],["console","Consoles au sol (sous fenêtre)"],["combles","Combles accessibles (gainable possible)"]]},
   {id:"existant",q:"Chauffage actuel ?",opts:[["conv","Convecteurs / radiateurs électriques"],["chaud","Chaudière gaz ou fioul"],["poele","Poêle (bois, granulés)"],["neuf","Aucun (construction, extension)"]]},
   {id:"ecs",q:"Eau chaude aujourd'hui ?",hint:"La PAC air/air ne produit pas d'eau chaude.",opts:[["cumulus","Cumulus électrique"],["chaud","Produite par la chaudière"],["thermo","Chauffe-eau thermodynamique"],["aucune","Rien (neuf)"]]},
   {id:"foyer",q:"Personnes au foyer ?",opts:[["f2","1 à 2"],["f4","3 à 4"],["f5","5 et plus"]]},
   {id:"compteur",q:"Compteur électrique ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]}
  ],
  example:{usage:"princ",pieces:"3",surf:"s70",iso:"moyenne",pose:"mural",existant:"conv",ecs:"cumulus",foyer:"f4",compteur:"mono"},
  rec(a){
   const coef={bonne:50,moyenne:70,faible:100}[a.iso]||70, surf=+a.surf_n||{s40:30,s70:55,s100:85,s140:120,s180:160}[a.surf]||55, n=+a.pieces_n||+a.pieces||1;
   const kw=surf*coef/1000, per=kw/n, sizes=[2,2.5,3.5,5,7], each=sizes.find(s=>s>=per)||7, f=x=>String(R(x,0.5)).replace(".",",");
   let title,why,prod=[],notes=[],warns=[];
   if(a.pose==="combles"&&n>=3){title="PAC air/air gainable";why="Une seule unité cachée dans les combles chauffe et rafraîchit toutes les pièces par des gaines et des grilles : invisible, homogène, une seule unité extérieure.";prod.push("Unité gainable + unité extérieure","Gaines isolées, plénum, grilles de soufflage et de reprise","Zonage par pièce (registres motorisés) en option");}
   else if(n===1){title="Mono-split réversible";why="Une unité intérieure et une unité extérieure : la solution la plus simple et la plus efficace pour une pièce ou un séjour ouvert.";prod.push(a.pose==="console"?"Unité console au sol":"Unité murale");}
   else if(n<=4){title=`Multi-split réversible ${n} sorties`;why=`Une seule unité extérieure pour ${n} unités intérieures, une par pièce : chaque pièce a sa propre consigne.`;prod.push(`Unité extérieure multi-split ${n} sorties (≈ ${f(Math.max(kw,4))} kW)`,`${n} unités intérieures ${a.pose==="console"?"consoles":"murales"} de ≈ ${String(each).replace(".",",")} kW`);}
   if(n>=5&&!(a.pose==="combles")){title="Deux multi-splits ou gainable";why="Au-delà de 5 pièces, une seule unité extérieure ne suffit plus : on répartit sur deux multi-splits, ou on passe au gainable si les combles le permettent.";prod.push("2 unités extérieures multi-split","Unités intérieures, une par pièce");}
   notes.push("Mono ou multi-split : c'est le nombre de pièces fermées qui décide. La surface sert à choisir la puissance de chaque unité intérieure (pièce par pièce) et celle de l'unité extérieure.");
   // Ancien chauffage
   if(a.existant==="conv"){notes.push("Garder les convecteurs : utile en appoint par grand froid et dans les pièces sans unité intérieure (chambres, couloir). Dans la salle de bain, un sèche-serviettes reste nécessaire : on n'y pose pas de split.");}
   else if(a.existant==="chaud"){warns.push("Chaudière : si elle fait aussi l'eau chaude, on ne peut pas la déposer sans prévoir une autre production d'eau chaude.");notes.push("Garder la chaudière et les radiateurs en relève par grand froid, ou la déposer. Dans ce cas, il faut un chauffe-eau et un sèche-serviettes dans la salle de bain. Avec des radiateurs à eau, regarder aussi la PAC air/eau, qui les réutilise.");}
   else if(a.existant==="poele"){notes.push("Le poêle peut rester en complément dans le séjour : la PAC couvre surtout les autres pièces et la mi-saison.");}
   else {notes.push("En construction neuve (RE2020), le système de chauffage se décide avec l'étude thermique.");}
   if(a.usage==="princ"&&a.existant!=="neuf") notes.push("En chauffage principal, la chaleur ne passe pas d'une pièce fermée à l'autre : chaque pièce de vie occupée doit avoir son unité, sinon garder l'ancien chauffage dans les pièces non couvertes.");
   // Eau chaude
   const vol={f2:"150 à 200 L",f4:"200 à 250 L",f5:"250 à 300 L"}[a.foyer]||"200 L";
   if(a.ecs==="chaud") warns.push(`Eau chaude à prévoir si la chaudière est déposée : un chauffe-eau thermodynamique de ${vol} est la solution la plus économe ; un cumulus électrique est moins cher à l'achat.`);
   else if(a.ecs==="cumulus") notes.push(`Eau chaude : garder le cumulus s'il est récent. S'il est ancien, un chauffe-eau thermodynamique de ${vol} consomme environ 3 fois moins (vente complémentaire).`);
   else if(a.ecs==="aucune") notes.push(`Eau chaude à prévoir à part : un chauffe-eau thermodynamique de ${vol} est la solution la plus économe.`);
   notes.push("Les aides publiques sont plus limitées pour l'air/air que pour l'air/eau : à vérifier au cas par cas.");
   warns.push("La mise en service et toute intervention sur le fluide frigorigène demandent un professionnel avec attestation de capacité, y compris pour les kits à raccords rapides pré-chargés (règlement UE 2024/573).");
   const gainL=a.pose==="combles"&&n>=3, L=gainL?LIAI(kw):LIAI(each), liai=`${L.d} (${L.mm})${gainL||n===1?"":" par unité intérieure"}`;
   prod.push(`Liaisons frigorifiques isolées : ${liai}. ${LIAI_REP}`);
   notes.push("Mise en service (frigoriste avec attestation de capacité) : essai d'étanchéité à l'azote sec à la pression de la notice, tirage au vide jusqu'à moins de 500 microns (≈ 0,7 mbar) puis tenue du vide, dudgeons serrés à la clé dynamométrique (couples de la notice), condensats en pente d'au moins 1 % ou pompe de relevage.");
   return {title,why,n:a.pose==="combles"&&n>=3?1:n,liai,
    kv:[["Puissance totale estimée",`≈ ${f(kw)} kW`],["Liaisons frigorifiques",liai],["Par unité intérieure",a.pose==="combles"&&n>=3?"1 gainable":`≈ ${String(each).replace(".",",")} kW × ${n}`],["Base de calcul",`${surf} m² × ${coef} W/m²`]],
    prod,
    elec:[(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre)":"Câble U1000 R2V 3G (phase + neutre + terre)")+" vers l'unité extérieure — section selon le calibre de la notice : 16 A → 1,5 mm², 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm²","Disjoncteur dédié courbe C (calibre selon notice)","Différentiel 30 mA type F recommandé (variateur de vitesse), type A au minimum","Interrupteur-sectionneur près de l'unité extérieure","Câble de liaison entre unités : souvent 4G1,5 (selon notice), un par unité intérieure"],
    notes,warns};
  },
  problems:[
   {t:"Code erreur affiché ou voyant qui clignote",tags:["Code erreur","Ne fonctionne pas"],ask:["Quelle marque et quel modèle (étiquette de l'unité intérieure) ?","Quel code exactement (photo ou vidéo des clignotements) ?","Le code revient-il après une coupure au disjoncteur ?","Monosplit ou multi-split ? Installation récente ?"],
    causes:[
     ["Lire le code avant tout","Choisir la marque dans « Codes erreur par marque » au-dessus. Atlantic / Fujitsu sans afficheur : OPERATION = 1er chiffre, TIMER = 2e chiffre (ex. 1 + 1 = code 11). Filmer pour recompter","Couper au disjoncteur 5 à 10 min, relancer une seule fois. Si le code revient : chercher le code dans la notice du modèle (les codes changent selon les gammes)"],
     ["Communication unité intérieure ↔ extérieure — Daikin U4, Mitsubishi E6 / E7, Atlantic-Fujitsu 11","Câble 4G1,5 : bornes 1-2-3 bien serrées, même repère aux deux bouts, en multi-split sortie A vers l'unité A ; domino ou boîte humide, câble abîmé ; tension d'alimentation","Refaire ou resserrer la liaison, remplacer un tronçon douteux par un câble neuf d'un seul tenant. Si tout est bon : carte électronique (technicien)"],
     ["Protection antigel / surchauffe de l'échangeur intérieur — Daikin A5, Mitsubishi P6","Filtres encrassés, grille obstruée, ventilateur intérieur lent","Nettoyer les filtres, dégager l'aspiration et le soufflage, laisser dégeler. Si le code revient : débit d'air ou fluide (frigoriste)"],
     ["Condensats / pompe de relevage — Mitsubishi P4 / P5, Atlantic-Fujitsu 53","Bac plein, flotteur coincé, tuyau bouché ou en contre-pente","Déboucher, nettoyer le bac et le flotteur ; pompe bruyante ou bloquée : remplacer la pompe"],
     ["Ventilateur — Daikin A6 (intérieur) / E7 (extérieur), Atlantic-Fujitsu 51 (intérieur) / 97 (extérieur)","Hélice ou turbine bloquée, feuilles ou neige dans l'unité extérieure, bruit de frottement","Dégager et nettoyer ; si le moteur ne tourne pas : moteur ou carte (technicien)"],
     ["Pression ou température du circuit frigorifique — Daikin E3, Mitsubishi U1 (haute pression) / U2 (refoulement, manque de fluide), Atlantic-Fujitsu A4 (haute pression) / A1 (refoulement)","Unité extérieure en plein soleil, encrassée ou encerclée (mur, haie, bâche), batterie bouchée","Dégager au moins 50 cm autour, nettoyer la batterie. Ne pas relancer en boucle : si le code revient, frigoriste (attestation de capacité)"],
     ["Compresseur bloqué ou surintensité — Daikin E5 / E6, Mitsubishi UF, Atlantic-Fujitsu 94 / 95","Disjoncteur qui saute au démarrage du compresseur, tension faible","Ne pas insister ; frigoriste (compresseur, condensateur ou module inverter)"],
     ["Vanne 4 voies — Daikin EA, Atlantic-Fujitsu 99 : ne passe plus du froid au chaud","Souffle froid en mode chaud alors que l'unité extérieure tourne","Technicien (bobine ou vanne 4 voies)"],
     ["Sonde de température — Daikin C4 / C9 / H9 / J3 / J6, Mitsubishi P1 / P2 / P9, Atlantic-Fujitsu 41 / 71 à 76","Code qui apparaît puis disparaît, températures incohérentes","Reset ; si le code revient : sonde ou connecteur à remplacer (technicien)"],
     ["Manque de fluide — Daikin U0, Atlantic-Fujitsu A5 (basse pression)","Performance en baisse, givre sur les raccords","Frigoriste : recherche de fuite et recharge"]],
    prod:["Câble 4G1,5 de liaison","Bornes de connexion","Boîte de dérivation étanche","Pompe de relevage","Spray nettoyant batterie"]},
   {t:"Ne démarre pas / rien ne s'allume",tags:["Ne fonctionne pas"],ask:["Le voyant de l'unité intérieure est-il allumé ?","Disjoncteur et sectionneur de l'unité extérieure enclenchés ?","La télécommande affiche-t-elle quelque chose ?","Coupure de courant ou orage récent ?"],
    causes:[["Alimentation coupée","Disjoncteur au tableau, sectionneur près de l'unité extérieure, différentiel","Réenclencher ; s'il ressaute, voir « Fait disjoncter »"],["Télécommande","Piles, écran, bouton de marche forcée sur l'unité intérieure","Piles neuves ; tester avec le bouton de l'unité ; télécommande d'origine ou universelle"],["Temporisation de démarrage","Après un arrêt, le compresseur attend quelques minutes avant de redémarrer (protection)","Normal : attendre 3 à 5 minutes avant de conclure à une panne"],["Programmation ou mode absence","Minuterie, mode hors-gel, verrouillage enfant, appli","Désactiver la minuterie ou le mode, vérifier l'appli"],["Carte électronique après un orage","Plus aucun voyant malgré l'alimentation","Technicien ; proposer un parafoudre au tableau"]],prod:["Télécommande universelle clim","Parafoudre","Interrupteur-sectionneur"]},
   {t:"Souffle froid ou ne souffle pas au démarrage en mode chaud",tags:["Performance"],ask:["Depuis combien de minutes est-elle allumée ?","L'unité extérieure fume-t-elle ou ruisselle-t-elle ?","Quel mode est affiché (auto, chaud, déshumidification) ?"],
    causes:[["Préchauffage (anti-air froid)","Le ventilateur intérieur attend que l'échangeur soit chaud","Normal : 2 à 5 minutes après la mise en marche"],["Dégivrage en cours","Unité extérieure qui fume (vapeur) et ruisselle, voyant de dégivrage","Normal : 5 à 10 minutes, le chauffage reprend seul"],["Mauvais mode","Mode auto, froid ou déshumidification","Mode chaud (soleil), consigne au-dessus de la température de la pièce"],["Conflit de mode en multi-split","Une autre unité de la maison est en mode froid ou déshumidification","Toutes les unités d'un multi-split doivent être dans le même mode (chaud OU froid)"]],prod:[]},
   {t:"Chauffe mal / pièce qui n'atteint pas la consigne",tags:["Performance"],ask:["Température extérieure ?","Filtres nettoyés quand ?","La pièce a-t-elle sa propre unité, porte fermée ?","Le problème est-il récent ou depuis l'installation ?"],
    causes:[["Filtres ou grilles encrassés","Filtres de l'unité intérieure, meuble ou rideau devant","Nettoyer les filtres (tous les mois en saison)"],["Unité extérieure obstruée","Feuilles, neige, bâche, mur trop proche","Dégager l'unité, la surélever sur un socle si elle se prend dans la neige"],["Grand froid","La puissance baisse quand il gèle fort ; dégivrages fréquents","Normal en dessous d'environ −5 °C sur un modèle standard : garder un appoint ou choisir un modèle grand froid"],["Pas d'unité dans la pièce","L'air chaud ne passe pas d'une pièce fermée à l'autre","Ajouter une unité (sortie libre du multi-split) ou garder un radiateur"],["Sous-dimensionnement","Puissance de l'unité face à la surface et à l'isolation","Unité plus puissante, appoint"],["Manque de fluide (fuite)","Performance qui baisse d'année en année, givre anormal sur les raccords","Recherche de fuite par un frigoriste"]],prod:["Socle ou supports surélevés","Convecteur d'appoint"]},
   {t:"Ne refroidit pas assez",tags:["Performance"],ask:["Mode froid bien sélectionné ?","Filtres nettoyés ?","L'unité extérieure tourne-t-elle ?"],
    causes:[["Mauvais mode ou consigne","Télécommande : mode froid (flocon), consigne 24–26 °C","Corriger le mode et la consigne"],["Filtres encrassés","Filtres de l'unité intérieure","Nettoyer"],["Unité extérieure en plein soleil ou encrassée","Batterie sale, recoin sans circulation d'air","Nettoyer la batterie, dégager, pare-soleil ventilé à distance"],["Pièce trop exposée","Baies au sud, sous toiture","Protections solaires, unité plus puissante"],["Manque de fluide","Givre sur les tuyaux, performance en baisse","Frigoriste"]],prod:["Spray nettoyant batterie","Filtres"]},
   {t:"Givre ou glace sur l'unité extérieure",tags:["Performance","Eau / fuite"],ask:["Fine couche blanche ou bloc de glace ?","Disparaît-elle après quelques minutes ?","L'eau s'écoule-t-elle sous l'unité ?"],
    causes:[["Givre léger","Fine couche qui disparaît au dégivrage","Normal par temps froid et humide"],["Bac à condensats gelé","Glace qui monte depuis le bas, pas de résistance de bac","Cordon ou résistance chauffante de bac, évacuation hors gel ; ne jamais casser la glace"],["Unité posée au sol ou dans la neige","Eau de dégivrage qui regèle sous l'unité","Socle surélevé, gravier drainant sous l'unité"],["Dégivrage défaillant ou manque de fluide","Bloc de glace qui grossit, chauffage qui baisse","Couper et appeler un frigoriste"]],prod:["Cordon chauffant","Socle anti-vibratile surélevé"]},
   {t:"Eau qui coule de l'unité intérieure",tags:["Eau / fuite"],ask:["Goutte à goutte ou écoulement ?","En froid ou en chaud ?","Pompe de relevage installée ?"],
    causes:[["Évacuation des condensats bouchée","Tuyau, bac, poussières ou algues","Déboucher, nettoyer le bac"],["Pente insuffisante","Tuyau qui remonte ou fait un ventre","Reprendre la pente ou poser une pompe de relevage"],["Pompe de relevage HS","Pas de bruit de pompe, flotteur bloqué","Nettoyer le flotteur ou remplacer la pompe"],["Filtres encrassés","L'échangeur gèle puis fond d'un coup","Nettoyer les filtres"],["Unité pas de niveau","Bac qui déborde d'un côté","Remettre l'unité de niveau"]],prod:["Pompe de relevage","Tuyau de condensats","Pastilles anti-algues"]},
   {t:"Vapeur ou fumée blanche",tags:["Performance"],ask:["Elle sort de l'unité extérieure ou intérieure ?","En mode chaud ou froid ?"],
    causes:[["Unité extérieure en dégivrage","Vapeur pendant quelques minutes en hiver, ventilateur arrêté","Normal"],["Brume au soufflage intérieur en froid","Air humide refroidi brusquement","Normal ; si l'efficacité baisse, vérifier filtres et fluide"],["Fumée avec odeur de brûlé","Odeur, bruit anormal","Couper immédiatement au disjoncteur et appeler un technicien"]],prod:[]},
   {t:"Mauvaise odeur",tags:["Performance"],ask:["Odeur de moisi, de poussière ou de brûlé ?","Dernier nettoyage ?"],
    causes:[["Filtres et batterie encrassés","Moisissures visibles","Nettoyage, spray désinfectant pour batterie"],["Bac à condensats stagnant","Eau croupie","Nettoyer, vérifier l'écoulement"],["Poussière brûlée au premier chauffage","Odeur à la reprise en automne","Normal, disparaît après quelques heures"]],prod:["Spray nettoyant désinfectant","Filtres"]},
   {t:"Bruit anormal",tags:["Bruit"],ask:["Bruit à l'intérieur ou à l'extérieur ?","Craquements, sifflement, vibration ou frottement ?"],
    causes:[["Craquements","Dilatation des plastiques au changement de mode","Normal"],["Écoulement ou sifflement de fluide","Glouglou au démarrage ou au dégivrage","Normal"],["Vibration de l'unité extérieure","Plots usés, unité qui touche le mur, liaisons qui vibrent","Plots anti-vibratiles, fixer les liaisons"],["Ventilateur qui frotte","Feuilles, glace, hélice déformée","Dégager ; hélice ou moteur à remplacer (technicien)"]],prod:["Plots anti-vibratiles"]},
   {t:"Fait disjoncter",tags:["Disjoncte"],ask:["Disjoncteur ou différentiel ?","Au démarrage, en continu ou par temps de pluie ?"],
    causes:[["Différentiel sensible (variateur de vitesse)","Différentiel type AC, ou partagé avec d'autres circuits","Différentiel 30 mA type F dédié (recommandé par la norme 2024)"],["Humidité","Bornier de l'unité extérieure, boîte de dérivation non étanche","Sécher, boîte étanche IP55, presse-étoupes"],["Disjoncteur sous-calibré","Calibre inférieur à celui de la notice","Calibre et section de la notice"],["Défaut compresseur ou carte","Saute au démarrage du compresseur","Ne pas réarmer en boucle : technicien"]],prod:["Interrupteur différentiel type F","Boîte de dérivation étanche"]}
  ]
 },
 clim: {
  name: "Climatisation",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["premier","Première installation (pas de clim)"],["remp","Remplacement d'une clim existante"]]},
   {id:"pieces",q:"Combien de pièces à climatiser ?",opts:[["p1","1 pièce"],["p3","2 à 3 pièces"],["maison","Toute la maison"]]},
   {id:"surf",q:"Surface par pièce ?",opts:[["20","≤ 20 m²"],["30","20 à 35 m²"],["45","> 35 m²"]]},
   {id:"expo",q:"Exposition ?",opts:[["normale","Normale"],["chaude","Plein sud, sous toiture, grandes baies"]]},
   {id:"usage",q:"Usage ?",opts:[["froid","Rafraîchir surtout"],["rev","Rafraîchir et chauffer"]]},
   {id:"ext",q:"Unité extérieure possible ?",opts:[["oui","Oui, mur ou sol"],["combles","Oui, et combles accessibles"],["non","Non (copropriété, façade protégée)"]]}
  ],
  example:{projet:"premier",pieces:"p3",surf:"20",expo:"chaude",usage:"rev",ext:"oui"},
  rec(a){
   const coef=a.expo==="chaude"?130:100, n={p1:1,p3:3,maison:4}[a.pieces];
   const kwp=(+a.surf)*coef/1000, sizes=[2,2.5,3.5,5,7], each=sizes.find(s=>s>=kwp)||7;
   let title,why,prod=[],notes=[],warns=[];
   if(a.ext==="non"){title="Climatiseur sans unité extérieure";why="Monobloc mural avec deux percements en façade : la seule solution fixe quand l'unité extérieure est interdite. Moins puissant et plus bruyant qu'un split.";notes.push("Le climatiseur mobile reste une solution de dépannage (rendement faible, gaine par la fenêtre).");}
   else if(a.pieces==="maison"&&a.ext==="combles"){title="Climatisation gainable";why="Une unité cachée dans les combles distribue l'air par des gaines et des grilles : invisible et homogène.";prod.push("Gaines isolées, grilles de soufflage et de reprise","Thermostat ou zonage par pièce");}
   else if(a.pieces==="p1"){title="Mono-split mural réversible";why="Une unité intérieure et une unité extérieure : la solution la plus simple et la plus efficace pour une pièce.";}
   else {title="Multi-split réversible";why="Une seule unité extérieure pour plusieurs unités intérieures, une par pièce.";prod.push(`Unité extérieure multi-split ${Math.min(n,5)} sorties`);}
   if(a.ext!=="non"){const g=a.pieces==="maison"&&a.ext==="combles",L=LIAI(g?each*n:each);prod.push(`Liaisons frigorifiques isolées : ${L.d} (${L.mm})${g||n===1?"":" par unité intérieure"}. ${LIAI_REP}`);}
   prod.push("Goulotte, support mural ou socle","Pompe de relevage des condensats si pas d'écoulement naturel");
   if(a.usage==="rev") notes.push("Réversible : chauffe aussi en mi-saison, avec un très bon rendement.");
   if(a.projet==="remp"){notes.push("Remplacement : l'ancien fluide doit être récupéré par un frigoriste avant dépose. Les liaisons frigorifiques existantes ne sont réutilisables que si diamètres, état et compatibilité avec le nouveau fluide (R32) sont validés par le frigoriste, avec nettoyage ; sinon liaisons neuves.");notes.push("Circuit électrique existant : le réutiliser seulement si calibre et section correspondent à la notice du nouvel appareil, et si le différentiel est de type F ou A.");}
   else notes.push("Première installation : circuit électrique dédié à créer depuis le tableau, percement de mur et évacuation des condensats à prévoir.");
   if(a.ext!=="non") warns.push("La mise en service et toute intervention sur le fluide frigorigène demandent un professionnel avec attestation de capacité, y compris pour les kits à raccords rapides pré-chargés (règlement UE 2024/573).");
   notes.push("Mise en service (frigoriste avec attestation de capacité) : essai d'étanchéité à l'azote sec à la pression de la notice, tirage au vide jusqu'à moins de 500 microns (≈ 0,7 mbar) puis tenue du vide, dudgeons serrés à la clé dynamométrique (couples de la notice), condensats en pente d'au moins 1 % ou pompe de relevage.");
   return {title,why,
    liai:(()=>{const g=a.pieces==="maison"&&a.ext==="combles",L=LIAI(g?each*n:each);return a.ext==="non"?"":`${L.d} (${L.mm})${g||n===1?"":" par unité intérieure"}`;})(),
    kv:[["Puissance froid par pièce",`≈ ${String(each).replace(".",",")} kW`],["Base",`${a.surf} m² × ${coef} W/m²`],["Nombre d'unités intérieures",String(a.ext==="combles"&&a.pieces==="maison"?"1 gainable":n)]],
    prod,
    elec:["Alimentation : section et calibre de la notice (souvent 2,5 mm² / 16 à 20 A)","Différentiel 30 mA type F recommandé (variateur de vitesse), type A au minimum","Interrupteur-sectionneur près de l'unité extérieure","Câble de liaison entre unités selon la notice"],
    notes,warns};
  },
  problems:[
   {t:"La clim ne refroidit pas",tags:["Performance"],ask:["Mode froid bien sélectionné (pas ventilation ou déshumidification) ?","Filtres nettoyés quand ?","L'unité extérieure tourne-t-elle ?"],
    causes:[["Mauvais mode ou consigne","Télécommande","Mode froid, consigne 24–26 °C"],["Filtres encrassés","Filtres de l'unité intérieure","Nettoyer les filtres (tous les mois en saison)"],["Unité extérieure à l'arrêt","Ventilateur immobile","Voir « Ne démarre pas / code erreur »"],["Manque de fluide","Givre sur les tuyaux, performances en baisse","Recherche de fuite par un frigoriste"],["Clim sous-dimensionnée","Pièce très exposée","Unité plus puissante, protections solaires"]],prod:["Nettoyant batterie","Filtres de rechange"]},
   {t:"De l'eau coule de l'unité intérieure",tags:["Eau / fuite"],ask:["Goutte à goutte ou écoulement ?","Pompe de relevage installée ?"],
    causes:[["Évacuation des condensats bouchée","Tuyau, bac","Déboucher, nettoyer le bac"],["Pente insuffisante","Tuyau qui remonte","Reprendre la pente ou poser une pompe de relevage"],["Pompe de relevage HS","Pas de bruit de pompe","Remplacer la pompe"]],prod:["Pompe de relevage","Tuyau de condensats"]},
   {t:"Mauvaise odeur au démarrage",tags:["Performance"],ask:["Odeur de moisi ?","Dernier nettoyage ?"],
    causes:[["Filtres et batterie encrassés","Moisissures visibles","Nettoyage, spray désinfectant pour batterie"],["Bac à condensats stagnant","Eau croupie","Nettoyer, vérifier l'écoulement"]],prod:["Spray nettoyant désinfectant","Filtres"]},
   {t:"La télécommande ne répond plus",tags:["Ne fonctionne pas"],ask:["Piles changées ?","Le voyant de l'unité réagit-il ?"],
    causes:[["Piles usées","Écran de la télécommande","Piles neuves"],["Capteur infrarouge masqué","Obstacle, soleil direct","Dégager, tester de près"],["Télécommande HS","Bouton de secours sur l'unité","Télécommande universelle ou d'origine"]],prod:["Télécommande universelle clim"]},
   {t:"Ne démarre pas / code erreur",tags:["Ne fonctionne pas","Code erreur"],ask:["Quel code clignote ?","Marque et modèle ?","Disjoncteur enclenché ?"],
    causes:[["Alimentation coupée","Disjoncteur, sectionneur","Réenclencher"],["Défaut de communication","Code de liaison","Contrôle du câble entre unités"],["Sécurité haute pression","Unité extérieure en plein soleil, encrassée","Nettoyer la batterie extérieure, dégager l'air"]],prod:["Interrupteur-sectionneur"]}
  ]
 },

 plancher: {
  name: "Plancher chauffant élec.",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["neuf","Neuf (sous chape)"],["renov","Rénovation (sur sol existant)"]]},
   {id:"rev",q:"Revêtement de sol ?",opts:[["carrelage","Carrelage"],["parquet","Parquet / stratifié"],["souple","Vinyle / sol souple"]]},
   {id:"usage",q:"Usage ?",opts:[["principal","Chauffage principal"],["confort","Confort (sol chaud, salle de bain)"]]},
   {id:"surf",q:"Surface à couvrir ?",hint:"Surface chauffée réelle (hors meubles fixes, cuisine équipée, baignoire…). Pour toute une maison, compter la somme des pièces équipées.",opts:[["5","≈ 5 m²"],["10","≈ 10 m²"],["20","≈ 20 m²"],["40","≈ 40 m²"],["60","≈ 60 m²"],["80","≈ 80 m²"],["120","≈ 120 m²"],["180","≈ 180 m²"],["250","≈ 250 m²"]]}
  ],
  example:{projet:"renov",rev:"carrelage",usage:"confort",surf:"5"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[]; let wm2;
   if(a.projet==="neuf"){title="Plancher rayonnant électrique sous chape";why="Câbles ou trames posés sur un isolant puis noyés dans la chape : invisible et très confortable.";wm2=a.usage==="principal"?"selon étude (souvent ≈ 100 W/m²)":"100 à 150 W/m²";prod.push("Isolant sous chape","Câbles ou trames chauffantes");}
   else if(a.rev==="carrelage"){title="Trame chauffante fine sous carrelage";why="Natte de quelques millimètres collée sous le carrelage : idéale en rénovation, sans casser la chape.";wm2="150 à 200 W/m²";prod.push("Natte chauffante","Primaire et colle compatibles");}
   else {title="Film chauffant sous parquet ou sol souple";why="Film très fin sous un parquet flottant ou un sol souple compatible chauffage au sol.";wm2="60 à 80 W/m²";warns.push("Parquet : température de surface limitée (environ 27–28 °C). Vérifier que le revêtement est compatible chauffage au sol.");prod.push("Film chauffant","Sous-couche compatible");}
   prod.push("Thermostat avec sonde de sol (obligatoire pour limiter la température)");
   notes.push("Mesurer la résistance et l'isolement avant et après la pose, et photographier le plan de pose.");
   if(a.usage==="confort") notes.push("En usage confort, le plancher ne remplace pas le chauffage principal de la pièce.");
   const S=+a.surf||0, wn=a.projet==="neuf"?(a.usage==="principal"?100:125):a.rev==="carrelage"?150:70, PT=Math.round(S*wn/50)*50;
   const plc=w=>w<=1700?"1,5 mm² / 16 A":w<=3400?"2,5 mm² / 20 A":w<=4200?"4 mm² / 25 A":w<=5400?"6 mm² / 32 A":null;
   const nc=Math.max(1,Math.ceil(PT/5400));
   if(S>40){notes.push(`Grande surface : une zone par pièce, chacune avec son thermostat et sa sonde de sol, et au moins ${nc} circuit${nc>1?"s":""} (5 400 W maximum par circuit en 6 mm² / 32 A ; plus simple : un circuit par pièce).`);warns.push(`Puissance totale ≈ ${PT.toLocaleString("fr-FR")} W : la comparer à l'abonnement (kVA) avec les autres usages ; prévoir un délesteur ou un abonnement adapté.`);}
   if(S>=120&&a.projet==="neuf") warns.push("Maison entière en neuf : la puissance par pièce se fixe avec l'étude thermique (RE2020) et le plan de calepinage du fabricant.");
   return {title,why,
    kv:[["Puissance surfacique",wm2],["Surface",`${a.surf} m²`],["Puissance totale estimée",`≈ ${PT.toLocaleString("fr-FR")} W (${wn} W/m²)`],["Circuits",plc(PT)?`1 circuit ${plc(PT)}`:`${nc} circuits minimum (un par pièce conseillé)`],["Revêtement",{carrelage:"Carrelage",parquet:"Parquet / stratifié",souple:"Sol souple"}[a.rev]]],
    prod,
    elec:["Circuit dédié selon la puissance totale (NF C 15-100) : ≤ 1 700 W → 1,5 mm² / 16 A ; ≤ 3 400 W → 2,5 mm² / 20 A ; ≤ 4 200 W → 4 mm² / 25 A ; ≤ 5 400 W → 6 mm² / 32 A","Différentiel 30 mA","Salle de bain : grille ou tresse de masse reliée à la terre","Thermostat avec sonde de sol sur le même circuit"],
    notes,warns};
  },
  problems:[
   {t:"Le plancher ne chauffe plus",tags:["Ne fonctionne pas"],ask:["Le thermostat est-il allumé ?","Un message d'erreur de sonde ?","Travaux récents (perçage, carrelage cassé) ?"],
    causes:[["Thermostat HS ou mal réglé","Écran, consigne","Remplacer le thermostat"],["Sonde de sol HS","Code erreur sonde, mesure de la sonde","Remplacer la sonde (gaine prévue à la pose)"],["Câble chauffant coupé","Résistance infinie au multimètre","Localisation du défaut par un pro, réparation par manchon"]],prod:["Thermostat avec sonde","Sonde de sol","Kit de réparation"]},
   {t:"Ça fait disjoncter",tags:["Disjoncte"],ask:["Différentiel ou disjoncteur ?","Depuis des travaux ou un dégât des eaux ?"],
    causes:[["Défaut d'isolement du câble","Contrôle d'isolement","Localisation et réparation par un pro"],["Circuit sous-dimensionné","Puissance totale / calibre","Circuit adapté à la puissance"]],prod:["Contrôleur d'isolement"]},
   {t:"Le sol est trop chaud",tags:["Performance","Sécurité"],ask:["Thermostat avec sonde de sol ?","Limite de température réglée ?"],
    causes:[["Pas de limitation par sonde de sol","Thermostat d'ambiance seul","Thermostat avec sonde de sol et limite réglée"],["Sonde mal placée","Plan de pose","Régler la limite plus bas"]],prod:["Thermostat avec sonde de sol"]},
   {t:"Une partie seulement chauffe",tags:["Performance"],ask:["Plusieurs nattes ou trames raccordées ?","Meubles posés sur la zone ?"],
    causes:[["Une natte non raccordée ou coupée","Résistance de chaque natte","Reprendre le raccordement ou réparer"],["Zone sous un meuble","Surchauffe locale, sécurité","Ne pas couvrir la zone chauffée"]],prod:[]}
  ]
 },

 plancheau: {
  name: "Plancher chauffant eau",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["neuf","Neuf (sous chape)"],["renov","Rénovation (faible épaisseur)"]]},
   {id:"gen",q:"Générateur ?",opts:[["pac","PAC air/eau ou géothermie"],["cond","Chaudière à condensation"],["ht","Chaudière haute température / bois"]]},
   {id:"usage",q:"Usage ?",opts:[["chauf","Chauffage"],["rafr","Chauffage + rafraîchissement"]]},
   {id:"surf",q:"Surface à chauffer ?",hint:"Surface au sol réellement chauffée (hors placards, cuisine équipée, baignoire).",opts:[["20","≈ 20 m²"],["40","≈ 40 m²"],["60","≈ 60 m²"],["90","≈ 90 m²"],["120","≈ 120 m²"],["160","≈ 160 m²"]]},
   {id:"pieces",q:"Pièces avec thermostat ?",opts:[["1","1"],["3","2 à 3"],["5","4 à 5"],["7","6 à 7"],["9","8 et plus"]]},
   {id:"pas",q:"Pas de pose ?",hint:"Écart entre deux tubes. 10 cm en salle de bain et le long des baies, 15 cm en général.",opts:[["10","10 cm (besoin fort)"],["15","15 cm (courant)"],["20","20 cm (bien isolé)"]]}
  ],
  example:{projet:"neuf",gen:"pac",usage:"chauf",surf:"90",pieces:"5",pas:"15"},
  rec(a){
   const S=+a.surf||60, pas=+a.pas||15, mm2=Math.round(100/pas*10)/10, np=+a.pieces||1, ren=a.projet==="renov";
   const d=ren?12:16, Lmax=ren?80:100, lt=Math.ceil(S*100/pas*1.1), nb=Math.max(np,Math.ceil(lt/Lmax),Math.ceil(S/(ren?12:18)));
   const notes=[],warns=[],prod=[];
   const title=ren?`Plancher chauffant faible épaisseur · ${nb} boucles`:`Plancher chauffant sous chape · ${nb} boucles`;
   const why=ren?"Système mince collé ou posé sur le sol existant, tube de petit diamètre : peu de surépaisseur, montée en température plus rapide.":"Tubes posés sur un isolant puis noyés dans la chape : chaleur douce à basse température, idéal avec une PAC ou une chaudière à condensation.";
   prod.push(ren?"Système plancher faible épaisseur (plaques + tube Ø 10 à 12 mm)":"Isolant de plancher chauffant (dalle à plots ou lisse + agrafes)","Tube PER-BAO (barrière anti-oxygène) ou multicouche Ø "+d,"Collecteur "+nb+" départs avec débitmètres","Thermostat par pièce + têtes électrothermiques");
   if(a.gen==="ht"){prod.push("Module de régulation : vanne mélangeuse 3 voies + circulateur");warns.push("Chaudière haute température ou bois : vanne mélangeuse et thermostat de sécurité (aquastat) qui coupe le circulateur en cas d'eau trop chaude, obligatoires pour protéger le plancher.");}
   if(a.usage==="rafr"){prod.push("Sonde de point de rosée + régulation chaud / froid");warns.push("Rafraîchissement : départ d'eau limité (≈ 18 °C minimum) et sonde de point de rosée pour éviter la condensation sur le sol. On rafraîchit de quelques degrés, ce n'est pas une climatisation.");}
   notes.push(`Longueur de tube ≈ ${lt} m (${String(mm2).replace(".",",")} m par m² au pas de ${pas} cm, plus 10 % pour les amenées) ; ${Lmax} m maximum par boucle en Ø ${d}.`);
   notes.push("Une boucle ne traverse pas un joint de fractionnement ; une pièce = une ou plusieurs boucles, jamais une boucle pour deux pièces avec des thermostats différents.");
   notes.push("Avant la chape : essai de pression du réseau (valeur et durée de la notice), réseau laissé en pression pendant le coulage. Première mise en chauffe progressive, après séchage, suivant le protocole du fabricant.");
   if(!ren)notes.push("Chape au-dessus des tubes : environ 5 cm en chape ciment (moins en chape fluide, selon l'avis technique). Bande périphérique contre tous les murs.");
   return {title,why,
    kv:[["Tube",`PER-BAO ou multicouche Ø ${d}`],["Pas de pose",`${pas} cm · ≈ ${String(mm2).replace(".",",")} m/m²`],["Longueur de tube",`≈ ${lt} m`],["Boucles / départs",String(nb)],["Eau au départ","30 à 45 °C (basse température)"],["Sol","28 °C maximum en surface"]],
    prod,
    elec:["Plancher chauffant à eau : NF DTU 65.14","Température de surface du sol : 28 °C maximum en pièce de vie","Équilibrage : régler les débitmètres boucle par boucle selon les longueurs"],
    notes,warns};
  },
  problems:[
   {t:"Une pièce ne chauffe pas",tags:["Ne fonctionne pas","Performance"],ask:["Le thermostat de la pièce demande-t-il de la chaleur ?","Le débitmètre de la boucle bouge-t-il ?","Les autres pièces chauffent-elles ?"],causes:[["Tête électrothermique HS ou bloquée","Pas de chaleur au départ du collecteur","Remplacer la tête ; vérifier le thermostat"],["Débitmètre fermé ou bouché","Débit à 0 sur la boucle","Ouvrir, nettoyer, rééquilibrer"],["Air dans la boucle","Bruit, débit faible","Purger boucle par boucle"]],prod:["Tête électrothermique","Débitmètre","Purgeur"]},
   {t:"Le sol est tiède partout",tags:["Performance"],ask:["Température d'eau au départ ?","Courbe de chauffe réglée ?"],causes:[["Eau de départ trop froide","Courbe de chauffe basse","Régler la courbe (sans dépasser 28 °C au sol)"],["Débit insuffisant","Circulateur, filtre","Contrôler le circulateur et nettoyer le filtre"],["Boues dans les tubes (vieux tube sans BAO)","Eau noire à la purge","Désembouage + inhibiteur"]],prod:["Produit de désembouage","Inhibiteur"]},
   {t:"Fuite au collecteur",tags:["Eau / fuite"],ask:["Où exactement : raccord, vanne, purgeur ?"],causes:[["Raccord d'adaptateur desserré","Goutte sur l'écrou","Resserrer ou changer l'adaptateur (bon Ø de tube)"],["Joint de vanne ou de débitmètre","Goutte sur la tête","Changer le joint ou la pièce"]],prod:["Adaptateurs de collecteur","Joints"]}
  ]
 },

 eclairage: {
  name: "Éclairage",
  questions:[
   {id:"piece",q:"Quelle pièce ?",opts:[["sejour","Séjour / chambre"],["cuisine","Cuisine"],["sdb","Salle de bain"],["bureau","Bureau / atelier"],["couloir","Couloir / entrée"],["garage","Garage"],["ext","Extérieur"]]},
   {id:"surf",q:"Surface ?",opts:[["6","≈ 6 m²"],["12","≈ 12 m²"],["20","≈ 20 m²"],["35","≈ 35 m²"]]},
   {id:"type",q:"Type d'éclairage ?",opts:[["spots","Spots encastrés"],["plafonnier","Plafonnier / suspension"],["ruban","Ruban LED"],["pcmd","Prise commandée (lampadaire, lampe d'appoint)"],["projecteur","Projecteur / applique extérieure"]]},
   {id:"var",q:"Variation ?",opts:[["non","Non"],["oui","Oui (variateur)"]]},
   {id:"detect",q:"Allumage automatique ?",opts:[["non","Non"],["oui","Oui (détecteur)"]]}
  ],
  example:{piece:"cuisine",surf:"12",type:"spots",var:"non",detect:"non"},
  rec(a){
   const lux={sejour:200,cuisine:400,sdb:300,bureau:500,couloir:100,garage:300,ext:50}[a.piece];
   const lm=lux*(+a.surf), K={sejour:"2 700 K (blanc chaud)",cuisine:"3 000 à 4 000 K",sdb:"3 000 à 4 000 K",bureau:"4 000 K (blanc neutre)",couloir:"2 700 à 3 000 K",garage:"4 000 à 6 500 K",ext:"2 700 à 3 000 K"}[a.piece];
   let title,why,prod=[],notes=[],warns=[]; let qty;
   if(a.type==="spots"){qty=Math.max(1,Math.ceil(lm/450));title=`${qty} spots LED encastrés (≈ 450 lm chacun)`;why="Lumière répartie et discrète ; l'espacement donne un éclairage homogène.";prod.push("Spots compatibles isolant (« BBC » ou capot de protection)","Lampes GU10 ou spots LED intégrés");}
   else if(a.type==="ruban"){const m=Math.ceil(Math.sqrt(+a.surf)*2);title=`Ruban LED ≈ ${m} m`;why="Éclairage d'ambiance ou d'appoint (plan de travail, corniche, meuble).";prod.push(`Alimentation 24 V ≈ ${Math.ceil(m*10*1.2)} W (ruban 10 W/m + 20 % de marge)`,"Profilé aluminium avec diffuseur");notes.push("Au-delà de 5 m, alimenter le ruban par les deux bouts pour éviter la baisse de luminosité.");}
   else if(a.type==="projecteur"){title="Projecteur ou applique LED extérieure";why="Pour l'extérieur, choisir l'étanchéité et la résistance aux chocs.";prod.push("Indice IP44 minimum (IP65 si exposé à la pluie battante)","IK08 et plus si accessible");}
   else if(a.type==="pcmd"){title="Prise commandée par interrupteur";why="Le lampadaire branché dessus s'allume depuis l'interrupteur de l'entrée. Pour la norme, elle compte comme un point d'éclairage.";prod.push("Prise 2P+T 16 A repérée « commandée »","Lampadaire ou lampe d'appoint au choix du client");if(a.piece==="sdb")warns.push("Salle de bain : prise hors volumes 0, 1 et 2.");}
   else {title="Plafonnier ou suspension LED";why="Un point lumineux central, à compléter si besoin par un éclairage d'appoint.";if(lm>3000)notes.push("Besoin important : compléter par des appliques ou des spots.");}
   if(a.piece==="sdb") warns.push("Salle de bain : respecter les volumes (TBTS 12 V en volume 0, IP adapté et classe II en volumes 1 et 2).");
   if(a.var==="oui") prod.push("Variateur compatible LED + lampes « dimmables »");
   if(a.detect==="oui") prod.push(a.piece==="ext"?"Détecteur de mouvement extérieur IP55":"Détecteur de présence plafond (3 fils si possible, neutre nécessaire)");
   return {title,why,n:qty||1,
    kv:[["Flux lumineux total",`≈ ${lm.toLocaleString("fr-FR")} lm`],["Base",`${lux} lux × ${a.surf} m²`],["Couleur conseillée",K],["IRC","80 minimum, 90 en cuisine et salle de bain"]],
    prod,
    elec:["Circuit éclairage 1,5 mm² + disjoncteur 16 A (ou 10 A), 8 points lumineux maximum","Point lumineux : boîte DCL obligatoire en neuf","Extérieur : un point d'éclairage au-dessus de chaque accès","Différentiel 30 mA","Variateur : vérifier la charge minimale (faible avec les LED)","Ruban LED : alimentation 12/24 V hors volume humide"],
    notes,warns};
  },
  problems:[
   {t:"Les LED clignotent ou restent faiblement allumées",tags:["Performance"],ask:["Interrupteur à voyant lumineux ?","Variateur sur le circuit ?"],
    causes:[["Interrupteur à voyant","Lueur une fois éteint","Interrupteur sans voyant ou compensateur"],["Variateur incompatible","Lampes non dimmables","Variateur LED ou lampes dimmables"],["Phase et neutre inversés à l'interrupteur","Mesure","Couper la phase, pas le neutre"]],prod:["Compensateur LED","Variateur LED"]},
   {t:"Les lampes grillent souvent",tags:["Performance"],ask:["Spots encastrés fermés ?","Toujours le même point lumineux ?"],
    causes:[["Surchauffe dans un spot fermé ou sous isolant","Spot sans ventilation","Spot BBC ventilé, lampe adaptée"],["Mauvais contact dans la douille","Douille noircie","Changer la douille"],["Surtensions","Plusieurs appareils touchés","Parafoudre au tableau"]],prod:["Douilles","Spots BBC","Parafoudre"]},
   {t:"Le ruban LED éclaire moins au bout",tags:["Performance"],ask:["Longueur du ruban ?","Tension 12 ou 24 V ?"],
    causes:[["Chute de tension","Ruban long en 12 V","Alimenter par les deux bouts, passer en 24 V"],["Alimentation sous-dimensionnée","Puissance de l'alimentation","Alimentation + 20 % de marge"]],prod:["Alimentation 24 V","Connecteurs de ruban"]},
   {t:"Le détecteur reste allumé ou s'allume seul",tags:["Programmation"],ask:["Détecteur intérieur ou extérieur ?","Proche d'une source de chaleur ou de branches ?"],
    causes:[["Sensibilité trop élevée","Réglage","Baisser la sensibilité, réduire la portée"],["Source de chaleur ou mouvement parasite","Radiateur, arbres, rue","Réorienter, masquer une partie de la lentille"],["Temporisation longue","Réglage","Réduire la durée"]],prod:["Détecteur réglable"]},
   {t:"La lumière ne s'allume plus (boutons poussoirs)",tags:["Ne fonctionne pas"],ask:["Télérupteur ou minuterie au tableau ?","Bruit de déclic quand on appuie ?"],
    causes:[["Télérupteur HS","Pas de déclic","Remplacer le télérupteur"],["Bouton poussoir bloqué","Claquements répétés","Remplacer le bouton"],["Minuterie HS","Mode manuel au tableau","Remplacer la minuterie"]],prod:["Télérupteur","Minuterie","Bouton poussoir"]}
  ]
 },

 appareillage: {
  name: "Prises & interrupteurs",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["prise","Prise de courant"],["simple","Allumer depuis 1 endroit"],["vv","Allumer depuis 2 endroits"],["multi","Allumer depuis 3 endroits ou plus"],["pcmd","Prise commandée par un interrupteur"],["volet","Commande de volet roulant"]]},
   {id:"section",q:"Pour les prises : section du circuit ?",hint:"Ignorer pour les interrupteurs et volets.",opts:[["25","2,5 mm² · 20 A (12 socles max)"],["15","1,5 mm² · 16 A (8 socles max)"]]},
   {id:"meca",q:"Pour les prises : type de mécanisme ?",hint:"Ignorer pour les interrupteurs et volets.",opts:[["multi","Mécanismes doubles / triples d'un bloc"],["unit","Mécanismes 1 prise + plaques multipostes"]]},
   {id:"pose",q:"Pose ?",opts:[["encastre","Encastrée"],["saillie","En saillie (apparente)"]]},
   {id:"support",q:"Support ?",opts:[["placo","Cloison placo"],["macon","Brique, béton, pierre"]]},
   {id:"lieu",q:"Lieu ?",opts:[["sec","Pièce sèche"],["sdb","Salle de bain"],["ext","Extérieur, garage humide"]]},
   {id:"gamme",q:"Gamme ?",opts:[["eco","Économique"],["design","Design / finitions"]]}
  ],
  example:{besoin:"prise",section:"25",meca:"multi",pose:"encastre",support:"placo",lieu:"sec",gamme:"eco"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const T={prise:["Prise 2P+T 16 A","Avec éclips de protection (obligatoire) ; bornes automatiques pour un câblage rapide."],simple:["Interrupteur simple allumage","Coupe la phase vers le point lumineux."],vv:["2 interrupteurs va-et-vient","Les deux interrupteurs sont reliés par deux fils de navette."],multi:["Télérupteur + boutons poussoirs","Au-delà de 2 points de commande, le télérupteur au tableau est le plus simple ; autant de boutons que de points."],pcmd:["Interrupteur + prise commandée","La prise est alimentée par le retour de l'interrupteur : le lampadaire s'allume depuis l'entrée. Elle se raccorde sur le circuit éclairage et compte comme un point d'éclairage."],volet:["Interrupteur de volet roulant (montée / stop / descente)","Inverseur à verrouillage pour ne jamais envoyer montée et descente en même temps."]}[a.besoin];
   title=T[0];why=T[1];
   if(a.besoin==="prise"){const Q=qOf("appareillage"),soc=Q.S+2*Q.D+3*Q.T,max=a.section==="15"?8:12,nc=Math.max(1,Math.ceil(soc/max));title=`${Q.S+Q.D+Q.T} emplacements de prises · ${soc} socles`;why=(a.meca==="unit"?"Mécanismes 1 prise assemblés sous plaques multipostes. ":"Prises doubles et triples d'un bloc (pose plus rapide). ")+`${Q.S} simple${Q.S>1?"s":""}, ${Q.D} double${Q.D>1?"s":""}, ${Q.T} triple${Q.T>1?"s":""}. Une double compte pour 2 socles, une triple pour 3 : il faut ${nc} circuit${nc>1?"s":""} en ${a.section==="15"?"1,5 mm² / 16 A":"2,5 mm² / 20 A"}.`;}
   if(a.pose==="encastre") prod.push(a.support==="placo"?"Boîte d'encastrement à griffes pour cloison creuse (Ø 67 mm, profondeur 40 ou 50 mm)":"Boîte à sceller (Ø 67 mm)");
   else prod.push("Appareillage en saillie avec boîtier","Moulure ou goulotte pour le câble");
   if(a.lieu==="ext"){prod.push("Gamme étanche à clapet IP44 minimum (IP55 si exposée à la pluie, IK08 si exposée aux chocs)");notes.push("Prise extérieure : circuit protégé par un différentiel 30 mA ; une prise suffit le plus souvent, à 1 m du sol environ, à l'abri si possible.");warns.push("Câble enterré vers un abri ou un jardin : U1000 R2V sous gaine TPC rouge, à 50 cm de profondeur au moins avec grillage avertisseur rouge.");if(a.besoin==="prise"){const Q=qOf("appareillage"),n=Q.S+Q.D+Q.T,sc=Q.S+2*Q.D+3*Q.T;title=`${n} prise${n>1?"s":""} extérieure${n>1?"s":""} étanche${n>1?"s":""} · ${sc} socle${sc>1?"s":""}`;}}
   if(a.lieu==="sdb") warns.push("Salle de bain : prises hors volumes 0, 1 et 2 (sauf prise rasoir à transformateur en volume 2).");
   if(a.besoin==="multi") prod.push("Télérupteur modulaire au tableau");
   if(a.besoin==="prise") notes.push("Cuisine : 6 prises minimum dont 4 au-dessus du plan de travail. Prise USB intégrée possible.");
   prod.push(a.gamme==="design"?"Gamme design : mécanisme + enjoliveur + plaque (vendus séparément)":"Gamme économique complète (mécanisme + plaque)");
   return {title,why,
    kv:[["Pose",a.pose==="encastre"?"Encastrée":"En saillie"],["Support",a.support==="placo"?"Placo":"Maçonnerie"],["Lieu",{sec:"Pièce sèche",sdb:"Salle de bain",ext:"Extérieur / humide"}[a.lieu]]],
    prod,
    elec:[a.besoin==="prise"?"Circuit prises : 8 socles max en 1,5 mm² / 16 A, 12 socles max en 2,5 mm² / 20 A — chaque socle compte (double = 2, triple = 3)":"Circuit éclairage 1,5 mm² / 16 A","Appareillage fixé par vis : la fixation à griffes dans la boîte est interdite en neuf",...(a.besoin==="prise"?["Prises doubles / triples d'un bloc : vérifier la boîte demandée par le fabricant (multipostes entraxe 71 mm ou boîte spécifique)"]:[]),"On coupe toujours la phase, jamais le neutre","Hauteur des commandes : entre 0,90 et 1,30 m (accessibilité, logement neuf)"],
    notes,warns};
  },
  problems:[
   {t:"Le va-et-vient ne fonctionne que dans une position",tags:["Ne fonctionne pas"],ask:["Installation neuve ou ancienne ?","Ça marche depuis un seul interrupteur ?"],
    causes:[["Navettes et phase mal raccordées","Borne commune (L) mal identifiée","Phase sur le commun du 1er, retour lampe sur le commun du 2nd, navettes entre les deux"]],prod:["Interrupteurs va-et-vient"]},
   {t:"Le télérupteur claque ou ne commute plus",tags:["Ne fonctionne pas","Bruit"],ask:["Claquements en continu ?","Plus de déclic du tout ?"],
    causes:[["Bouton poussoir bloqué enfoncé","Claquements répétés","Remplacer le bouton"],["Bouton lumineux incompatible","Collages, claquements","Boutons sans voyant ou télérupteur compatible"],["Bobine HS","Aucun déclic","Remplacer le télérupteur"]],prod:["Télérupteur","Bouton poussoir"]},
   {t:"La prise est lâche, noircie ou chauffe",tags:["Sécurité"],safety:true,ask:["Traces noires ?","Appareil puissant branché dessus ?"],
    causes:[["Contacts usés, mauvais serrage","Prise qui ne tient plus la fiche","Couper le circuit, remplacer la prise"],["Surcharge (radiateur, multiprise)","Usage","Circuit spécialisé"]],prod:["Prise 2P+T neuve"]},
   {t:"L'interrupteur ne commande plus la lumière",tags:["Ne fonctionne pas"],ask:["Lampe testée ailleurs ?","Disjoncteur éclairage enclenché ?"],
    causes:[["Lampe HS","Tester une autre lampe","Remplacer la lampe"],["Mécanisme d'interrupteur HS","Continuité","Remplacer le mécanisme"],["Fil desserré","Ouvrir hors tension","Resserrer, bornes automatiques"]],prod:["Mécanisme d'interrupteur","Bornes de connexion"]},
   {t:"Le volet roulant ne répond plus",tags:["Ne fonctionne pas"],ask:["Moteur filaire ou radio ?","Un bruit de moteur ?"],
    causes:[["Sécurité thermique du moteur","Après plusieurs manœuvres","Attendre 20 minutes"],["Inverseur HS","Continuité","Remplacer l'inverseur"],["Moteur HS","Aucun bruit, tension présente","Moteur de remplacement (installateur)"]],prod:["Inverseur de volet","Moteur tubulaire"]}
  ]
 },

 eclco: {
  name: "Éclairage connecté",
  questions:[
   {id:"install",q:"Que veut faire le client ?",opts:[["remplacer","Rendre un interrupteur existant connecté"],["ajouter","Ajouter un point de commande (va-et-vient sans fil)"],["centraliser","Tout éteindre d'un geste, scénarios"]]},
   {id:"neutre",q:"Le neutre arrive-t-il dans la boîte de l'interrupteur ?",hint:"Fil bleu derrière l'interrupteur. Souvent absent dans les installations anciennes : demander une photo du câblage.",opts:[["oui","Oui"],["non","Non"],["nsp","Ne sait pas"]]},
   {id:"charge",q:"Type d'éclairage ?",opts:[["led","LED (ampoules, spots)"],["ledfaible","Petite LED (moins de 10 W au total)"],["halo","Halogène / incandescence"],["ruban","Ruban LED avec alimentation"]]},
   {id:"varia",q:"Variation souhaitée ?",opts:[["non","Non, marche / arrêt"],["oui","Oui, variation"]]},
   {id:"eco",q:"Écosystème déjà en place ?",hint:"La marque de la box ou de l'appli fixe le protocole : on ne mélange pas sans passerelle.",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo (Home + Control)"],["deltadore","Delta Dore (Tydom, Tyxia)"],["somfy","Somfy"],["autre","Autre (Hager, Schneider Wiser…)"]]},
   {id:"pilot",q:"Pilotage voulu ?",opts:[["local","Local seulement (sans box)"],["appli","Smartphone et voix (avec box)"]]}
  ],
  example:{install:"remplacer",neutre:"nsp",charge:"led",varia:"non",eco:"aucun",pilot:"appli"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const dd=a.eco==="deltadore"||(a.eco==="aucun"&&a.install==="ajouter");
   const lg=a.eco==="legrand"||(a.eco==="aucun"&&a.install!=="ajouter");
   if(a.eco==="somfy"){title="Récepteur d'éclairage compatible Somfy";why="Le client a déjà une box Somfy : on reste dans son protocole pour tout piloter depuis la même appli.";prod.push("Récepteur éclairage Somfy (micromodule)","Point de commande sans fil Somfy");}
   else if(a.eco==="autre"){title="Micromodule de la marque du client";why="Rester sur le protocole de la box existante (Hager, Schneider Wiser…) ; sinon vérifier la compatibilité Matter ou passer par une passerelle.";prod.push("Micromodule éclairage de la même marque que la box");}
   else if(dd){
     title=a.install==="ajouter"?(a.neutre==="oui"?"Pack va-et-vient Tyxia 501 avec neutre (Delta Dore)":"Émetteur Tyxia 2600 + récepteur éclairage Delta Dore"):"Récepteur éclairage Tyxia (Delta Dore) derrière l'interrupteur";
     why=a.install==="ajouter"?"Crée un va-et-vient à partir d'un interrupteur existant, sans saignée : l'émetteur sur pile se colle au mur, le récepteur coupe la lampe.":"Le récepteur radio X3D se loge derrière l'interrupteur et garde le retour d'état dans l'appli Tydom.";
     prod.push(a.install==="ajouter"?"Pack Tyxia 501 (émetteur 2600 + récepteur 5610) ou émetteur Tyxia 2600 seul":"Récepteur éclairage Tyxia (marche / arrêt ou variation)");
     if(a.pilot==="appli") prod.push("Box Tydom Home pour l'appli et la voix");
   } else {
     title=a.install==="centraliser"?"Pack de démarrage Legrand with Netatmo + commande sans fil":"Interrupteur connecté Céliane / dooxie with Netatmo";
     why=a.install==="centraliser"?"La commande « Départ » éteint toutes les lumières et ferme les volets d'un geste ; l'appli Home + Control gère les scénarios.":"Remplace l'interrupteur existant : commande locale, à distance par l'appli Home + Control ou par la voix.";
     prod.push(a.pilot==="appli"?"Pack de démarrage with Netatmo (module Control + interrupteur connecté)":"Interrupteur connecté with Netatmo","Commande sans fil (va-et-vient, commande générale)");
     if(a.charge==="ledfaible"||a.neutre!=="oui") prod.push("Compensateur LED (livré avec certains interrupteurs, pour LED de 5 à 10 W)");
   }
   if(a.neutre==="non") warns.push("Pas de neutre : prendre un produit « sans neutre ». Avec des LED de faible puissance, prévoir un compensateur pour éviter le scintillement.");
   if(a.neutre==="nsp") notes.push("Neutre inconnu : faire démonter l'interrupteur (couper au tableau) et regarder si un fil bleu est présent avant de vendre.");
   if(a.varia==="oui") notes.push("Variation : ampoules marquées « dimmables » obligatoires, et récepteur variateur (pas un simple marche / arrêt).");
   if(a.charge==="ruban") notes.push("Ruban LED : le module commande le 230 V de l'alimentation du ruban. Pour varier, alimentation et module doivent être compatibles.");
   if(a.charge==="halo") notes.push("Halogène : vérifier la puissance maximale du récepteur (notice) et proposer le passage en LED.");
   if(a.pilot==="local") notes.push("Sans box : commande locale et sans fil seulement, pas d'appli, pas de scénarios. La box peut s'ajouter plus tard dans la même marque.");
   return {title,why,
    kv:[["Neutre",{oui:"Présent",non:"Absent : produit sans neutre",nsp:"À vérifier"}[a.neutre]],["Éclairage",{led:"LED",ledfaible:"LED faible puissance",halo:"Halogène",ruban:"Ruban LED"}[a.charge]],["Commande",a.varia==="oui"?"Variation":"Marche / arrêt"],["Pilotage",a.pilot==="appli"?"Appli + voix (box)":"Local"]],
    prod,
    elec:["Circuit éclairage : 1,5 mm², disjoncteur 16 A maximum, 8 points lumineux par circuit (NF C 15-100)","Micromodule : boîte d'encastrement profonde pour loger le module derrière l'appareillage","Couper le circuit au tableau avant toute intervention","Respecter les puissances mini et maxi du récepteur (notice)"],
    notes,warns};
  },
  problems:[
   {t:"La LED clignote ou reste faiblement allumée",tags:["Performance"],ask:["Le produit est-il « sans neutre » ?","Puissance totale des ampoules ?","Depuis la pose du module ?"],
    causes:[["Charge trop faible pour un produit sans neutre","Moins de 5 à 10 W de LED","Ajouter un compensateur LED, ou passer en produit avec neutre"],["Ampoule de mauvaise qualité","Essai avec une autre ampoule","Ampoule LED de marque"]],prod:["Compensateur LED","Ampoules LED dimmables"]},
   {t:"La variation grésille ou saute",tags:["Performance"],ask:["Les ampoules sont-elles dimmables ?","Module marche / arrêt ou variateur ?"],
    causes:[["Ampoule non dimmable","Logo absent sur l'emballage","Ampoules dimmables"],["Puissance mini du variateur non atteinte","Notice du récepteur","Ajouter une ampoule ou un compensateur"]],prod:["Ampoules LED dimmables","Récepteur variateur"]},
   {t:"Plus de réponse dans l'appli, mais l'interrupteur marche",tags:["Ne fonctionne pas"],ask:["Nouvelle box Internet ou nouveau mot de passe Wi-Fi ?","La box domotique est-elle allumée ?"],
    causes:[["Box domotique hors ligne","Voyant de la box","Redémarrer la box, vérifier le câble RJ45 ou le Wi-Fi"],["Box Internet changée","Changement d'opérateur","Reconfigurer la passerelle dans l'appli"]],prod:["Câble RJ45","Répéteur Wi-Fi"]},
   {t:"Impossible d'appairer le module",tags:["Ne fonctionne pas"],ask:["Même marque que la box ?","Le module a-t-il déjà été appairé ailleurs ?"],
    causes:[["Protocole différent","Marque du module ≠ marque de la box","Prendre la gamme de la box"],["Module déjà associé","Ancienne installation","Remise à zéro du module (notice)"]],prod:[]},
   {t:"La commande sans fil ne marche qu'à courte distance",tags:["Performance"],ask:["Quand la pile a-t-elle été changée ?","Murs en béton, métal entre les deux ?"],
    causes:[["Pile faible","Voyant faible ou absent","Pile neuve (souvent CR2032 ou lithium)"],["Obstacles","Béton armé, tableau métallique","Rapprocher, ajouter un produit secteur qui relaie (réseau maillé)"]],prod:["Piles CR2032 / lithium"]}
  ]
 },

 priseco: {
  name: "Prises connectées",
  questions:[
   {id:"appareil",q:"Qu'est-ce qui sera piloté ?",opts:[["prise","Appareil sur prise (lampe, box, électroménager)"],["radiateur","Radiateur en sortie de câble"],["ce","Chauffe-eau"],["ext","Prise extérieure (jardin, terrasse)"]]},
   {id:"pose",q:"Pose souhaitée ?",opts:[["encastre","Encastrée (remplace une prise murale)"],["mobile","Prise mobile (à brancher)"]]},
   {id:"mesure",q:"Suivre la consommation ?",opts:[["oui","Oui"],["non","Non"]]},
   {id:"eco",q:"Écosystème déjà en place ?",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo"],["deltadore","Delta Dore"],["autre","Autre"]]}
  ],
  example:{appareil:"prise",pose:"encastre",mesure:"oui",eco:"aucun"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.appareil==="radiateur"){title="Sortie de câble connectée fil pilote";why="Remplace la sortie de câble du radiateur : pilotage par l'appli (confort, éco, hors-gel) sans changer d'appareil.";prod.push("Sortie de câble connectée fil pilote 3 000 W (Legrand)");notes.push("Le radiateur doit avoir un fil pilote (noir ou gris). Puissance du radiateur ≤ 3 000 W.");}
   else if(a.appareil==="ce"){title="Pilotage du chauffe-eau par contacteur ou gestionnaire";why="Le chauffe-eau reste sur son circuit dédié et sa sortie de câble ; on pilote par contacteur heures creuses ou gestionnaire d'énergie connecté.";prod.push("Contacteur jour / nuit","Gestionnaire d'énergie connecté (ou routeur solaire)");warns.push("Ne jamais brancher un chauffe-eau sur une prise, même connectée : circuit dédié 2,5 mm² / 20 A et sortie de câble.");}
   else if(a.appareil==="ext"){title="Prise extérieure étanche pilotée";why="Pour l'éclairage de jardin ou une pompe : prise étanche commandée par un module connecté.";prod.push("Prise étanche (Plexo ou équivalent, IP adapté à l'extérieur)","Module connecté dans une boîte à l'intérieur ou prise connectée de la marque");notes.push("Circuit extérieur protégé par différentiel 30 mA ; câble enterré sous fourreau TPC rouge.");}
   else if(a.pose==="mobile"){title="Prise mobile connectée";why="Se branche sur une prise existante, sans travaux : idéal pour une lampe, une box ou un petit appareil.";prod.push(a.eco==="deltadore"?"Prise connectée Delta Dore":"Prise mobile connectée Céliane with Netatmo (Legrand)");}
   else {title="Prise de courant connectée encastrée 16 A";why="Remplace une prise murale : marche / arrêt à distance, programmation, et mesure de la consommation selon le modèle.";prod.push(a.eco==="deltadore"?"Prise connectée Delta Dore (gamme de la box)":"Prise connectée Céliane ou dooxie with Netatmo 16 A (Legrand)","Enjoliveur et plaque de la même gamme");if(a.eco!=="legrand"&&a.eco!=="deltadore")prod.push("Pack de démarrage with Netatmo si le client n'a pas de box");}
   if(a.mesure==="oui"&&a.appareil==="prise") notes.push("Mesure : les prises with Netatmo indiquent la consommation de l'appareil branché dans l'appli.");
   if(a.eco==="autre") notes.push("Rester dans la marque de la box du client ou vérifier la compatibilité Matter.");
   return {title,why,
    kv:[["Usage",{prise:"Appareil sur prise",radiateur:"Radiateur (fil pilote)",ce:"Chauffe-eau",ext:"Extérieur"}[a.appareil]],["Charge maxi",a.appareil==="radiateur"?"3 000 W":a.appareil==="ce"?"Circuit dédié 20 A":"16 A · 3 680 W"],["Mesure",a.mesure==="oui"?"Oui":"Non"]],
    prod,
    elec:["Prises 16 A : 1,5 mm² / 16 A (8 prises maxi) ou 2,5 mm² / 20 A (12 prises maxi)","Une prise connectée 16 A supporte au plus 3 680 W","Gros électroménager : sur son circuit dédié, avec une prise connectée annoncée compatible par le fabricant","Différentiel 30 mA"],
    notes,warns};
  },
  problems:[
   {t:"La prise connectée coupe toute seule",tags:["Disjoncte"],ask:["Quel appareil est branché ?","Puissance de l'appareil ?"],
    causes:[["Surcharge (plus de 16 A)","Plaque de l'appareil","Brancher l'appareil sur un circuit dédié"],["Programmation active","Plages horaires dans l'appli","Vérifier les automatisations"]],prod:[]},
   {t:"La prise ne répond plus à l'appli",tags:["Ne fonctionne pas"],ask:["La box domotique est-elle en ligne ?","Le bouton local de la prise fonctionne-t-il ?"],
    causes:[["Box hors ligne","Voyant de la box","Redémarrer, vérifier la connexion Internet"],["Prise trop loin","Distance, murs","Ajouter un produit secteur qui relaie"]],prod:["Répéteur"]},
   {t:"Le radiateur ne suit pas la sortie de câble connectée",tags:["Programmation"],ask:["Le fil pilote est-il raccordé ?","Le radiateur est-il en mode programmation ?"],
    causes:[["Fil pilote non raccordé","Fil noir ou gris isolé","Raccorder le fil pilote"],["Radiateur en mode local","Menu de l'appareil","Passer en mode « fil pilote »"]],prod:[]}
  ]
 },

 voletco: {
  name: "Volets roulants connectés",
  questions:[
   {id:"moteur",q:"Type de moteur ?",hint:"Inter montée / descente filaire = moteur filaire. Télécommande d'origine = moteur radio déjà intégré.",opts:[["filaire","Filaire 3 ou 4 fils (inter montée / descente)"],["rts","Radio Somfy RTS"],["io","Radio Somfy io"],["autre","Autre radio d'origine"],["nsp","Ne sait pas"]]},
   {id:"couple",q:"Courant ou couple du moteur ?",hint:"Sur l'étiquette du moteur ou dans la notice.",opts:[["c30","Jusqu'à 30 Nm (1 A maxi)"],["c80","30 à 80 Nm (2 A maxi)"],["nsp","Ne sait pas"]]},
   {id:"nb",q:"Combien de volets ?",opts:[["1","1"],["3","2 à 4"],["6","5 et plus"]]},
   {id:"cmd",q:"Commande voulue ?",opts:[["indiv","Individuelle (un point de commande par volet)"],["centr","Centralisée (tout fermer d'un geste)"],["appli","Smartphone, voix, horaires"]]},
   {id:"eco",q:"Écosystème déjà en place ?",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo"],["deltadore","Delta Dore"],["somfy","Somfy"]]},
   {id:"fumee",q:"Ouverture automatique en cas de fumée ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{moteur:"filaire",couple:"c30",nb:"3",cmd:"appli",eco:"aucun",fumee:"non"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const rcp=a.couple==="c30"?"Tyxia 5630 (1 A, 30 Nm)":"Tyxia 5730 (2 A, 80 Nm)";
   if(a.moteur==="rts"||a.moteur==="io"||a.moteur==="autre"){
     title=a.moteur==="autre"?"Rester sur la marque du moteur radio":"Rester sur la gamme Somfy "+(a.moteur==="io"?"io":"RTS");
     why="Le moteur a déjà sa radio : un récepteur filaire (Tyxia, Yokis, dooxie) ne peut pas le commander. On ajoute des points de commande et la box de la même marque.";
     prod.push(a.moteur==="io"?"Point de commande io supplémentaire":a.moteur==="rts"?"Point de commande RTS supplémentaire":"Télécommande de la marque du moteur","Box de la marque pour l'appli");
     if(a.moteur==="rts") notes.push("RTS est unidirectionnel : pas de retour de position dans l'appli. io renvoie la position du volet.");
     warns.push("Le prêt-à-poser dooxie de Legrand n'est pas compatible avec les volets à commande radio.");
   } else if(a.eco==="legrand"||(a.eco==="aucun"&&a.cmd==="centr"&&a.nb!=="1")){
     title=a.cmd==="appli"?"Commandes de volet connectées with Netatmo (Legrand)":"Prêt-à-poser : centraliser les volets (dooxie, Legrand)";
     why="Commande montée / descente / stop locale, centralisation sans tirer de fils, et pilotage par l'appli Home + Control avec le pack de démarrage.";
     prod.push("Commande de volet connectée with Netatmo (1 par volet)","Commande sans fil de centralisation (pile CR2032)");
     if(a.cmd==="appli") prod.push("Pack de démarrage with Netatmo (module Control)");
     notes.push("Compatible avec les volets à butée mécanique ou électronique.");
   } else if(a.eco==="somfy"){
     title="Récepteur ou moteur Somfy compatible avec la box";why="Le client a une box Somfy : rester dans son protocole pour garder une seule appli.";prod.push("Récepteur volet Somfy pour moteur filaire");
   } else {
     title=a.nb!=="1"&&a.cmd!=="indiv"?"Pack volets roulants connectés Tyxia 642 (Delta Dore)":"Récepteur volet roulant "+rcp;
     why="Récepteur radio X3D derrière l'interrupteur : commande individuelle ou par groupe, retour d'état de la position et 2 positions favorites.";
     prod.push("Récepteur "+rcp+" (1 par volet)");
     if(a.cmd==="centr"||a.cmd==="appli") prod.push("Télécommande Tyxia 1700, 5 canaux");
     if(a.cmd==="appli") prod.push("Box Tydom Home pour l'appli et la voix");
     if(a.cmd==="indiv"&&a.eco==="aucun") notes.push("Commande locale sans radio : récepteur filaire Tyxia 3730 (jusqu'à 2 A, inter ou bouton-poussoir). Autre option : pack prêt-à-poser Yokis (MVR500ER + TLM1T45), centralisable par fil pilote.");
   }
   if(a.couple==="nsp"&&a.moteur==="filaire") warns.push("Courant moteur inconnu : relever l'étiquette, ou prendre le récepteur 2 A (80 Nm), qui couvre aussi les petits moteurs.");
   if(a.moteur==="nsp") warns.push("Identifier le moteur avant de vendre : inter filaire montée / descente ou télécommande d'origine ? Marque et étiquette du moteur ?");
   if(a.fumee==="oui") prod.push("Pack Tyxia 642 + détecteur de fumée Delta Dore compatible : les volets s'ouvrent en cas de fumée");
   return {title,why,
    kv:[["Moteur",{filaire:"Filaire",rts:"Somfy RTS",io:"Somfy io",autre:"Radio d'origine",nsp:"À identifier"}[a.moteur]],["Récepteur",a.moteur==="filaire"?rcp:"Selon marque du moteur"],["Volets",{"1":"1","3":"2 à 4","6":"5 et plus"}[a.nb]],["Commande",{indiv:"Individuelle",centr:"Centralisée",appli:"Appli + voix"}[a.cmd]]],
    prod,
    elec:["Circuit volets : 1,5 mm², disjoncteur 16 A, un circuit dédié pour l'ensemble (2 circuits conseillés)","Moteur 4 fils : phase montée, phase descente, neutre, terre","Récepteur choisi selon le courant du moteur (1 A ≈ 30 Nm, 2 A ≈ 80 Nm sur la gamme Tyxia)","Ne jamais relier deux inters filaires sur un même moteur sans module prévu : risque d'envoyer montée et descente en même temps"],
    notes,warns};
  },
  problems:[
   {t:"Le volet part dans le mauvais sens",tags:["Programmation"],ask:["Juste après la pose du module ?","Tous les volets ou un seul ?"],
    causes:[["Fils montée et descente inversés","Raccordement du récepteur","Inverser les deux phases moteur ou le sens dans l'appli"]],prod:[]},
   {t:"Le volet s'arrête avant la fin de course",tags:["Performance"],ask:["Volet récent ou ancien ?","Courant du moteur ?"],
    causes:[["Fins de course mal réglées","Réglage du moteur","Régler les fins de course (outil de réglage)"],["Récepteur sous-dimensionné","Courant moteur > courant du récepteur","Récepteur 2 A (80 Nm)"],["Tablier qui frotte ou gèle","Coulisses","Nettoyer les coulisses"]],prod:["Récepteur 80 Nm","Outil de réglage fin de course"]},
   {t:"Le volet ne répond plus à l'appli",tags:["Ne fonctionne pas"],ask:["L'inter local marche-t-il ?","La box est-elle en ligne ?"],
    causes:[["Box hors ligne","Voyant de la box","Redémarrer, vérifier Internet"],["Portée radio insuffisante","Distance, murs","Rapprocher ou ajouter un relais"]],prod:["Répéteur"]},
   {t:"Le volet ne répond plus du tout",tags:["Ne fonctionne pas"],ask:["Disjoncteur des volets enclenché ?","Après un orage ou une coupure ?"],
    causes:[["Disjoncteur déclenché","Tableau","Réenclencher"],["Sécurité thermique du moteur","Après plusieurs manœuvres de suite","Attendre 15 à 20 minutes"],["Pile de la télécommande vide","Voyant","Pile neuve"]],prod:["Piles"]},
   {t:"Volet radio Somfy qui ne réagit pas au récepteur filaire",tags:["Ne fonctionne pas"],ask:["Le moteur a-t-il une télécommande d'origine ?"],
    causes:[["Moteur radio intégré","Télécommande RTS ou io","Revenir à une commande de la marque du moteur"]],prod:[]}
  ]
 },

 domobox: {
  name: "Box et automatisations",
  questions:[
   {id:"usages",q:"Que veut automatiser le client ?",opts:[["volets","Volets et éclairage"],["chauffage","Chauffage et énergie"],["securite","Sécurité (alarme, caméras, détecteurs)"],["tout","Toute la maison"]]},
   {id:"eco",q:"Écosystème déjà en place ?",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo"],["deltadore","Delta Dore"],["somfy","Somfy"],["autre","Autre"]]},
   {id:"logement",q:"Logement ?",opts:[["neuf","Neuf ou grosse rénovation"],["renov","Rénovation sans travaux"]]},
   {id:"scenario",q:"Scénario prioritaire ?",opts:[["depart","Départ : tout éteindre, tout fermer"],["soleil","Volets selon soleil ou horaires"],["presence","Simulation de présence"],["energie","Heures creuses ou surplus solaire"],["fumee","Sécurité fumée"]]},
   {id:"internet",q:"Box Internet à proximité ?",opts:[["oui","Oui"],["non","Non, Wi-Fi faible"]]}
  ],
  example:{usages:"tout",eco:"aucun",logement:"renov",scenario:"depart",internet:"oui"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.eco==="deltadore"||(a.eco==="aucun"&&(a.usages==="securite"||a.usages==="tout"))){title="Box domotique Tydom Home (Delta Dore)";why="Couvre la protection des biens, le confort thermique, les ouvrants, l'éclairage et l'affichage des consommations, depuis le smartphone ou la voix.";prod.push("Box Tydom Home","Produits radio X3D : récepteurs Tyxia, détecteurs, thermostats Delta Dore");}
   else if(a.eco==="legrand"||(a.eco==="aucun"&&a.usages==="volets")){title="Pack de démarrage Legrand with Netatmo";why="Le module Control et l'appli Home + Control pilotent éclairage, prises et volets, avec des automatisations à conditions multiples (météo, production solaire…).";prod.push("Pack de démarrage with Netatmo","Commande « Départ » sans fil");}
   else if(a.eco==="somfy"){title="Box Somfy";why="Le client a des moteurs Somfy : la box de la marque garde tout dans une seule appli.";prod.push("Box Somfy compatible io / RTS");}
   else if(a.usages==="chauffage"){title="Gestionnaire d'énergie connecté (Schneider Wiser ou équivalent)";why="Pilote chauffage, eau chaude et délestage, et affiche la consommation par poste.";prod.push("Gestionnaire d'énergie connecté","Modules fil pilote ou thermostats compatibles");}
   else {title="Passerelle de la marque déjà installée";why="Rester sur le protocole existant, ou vérifier la compatibilité Matter avant d'ajouter une autre marque.";prod.push("Passerelle de la marque du client");}
   const S={depart:["Commande « Départ » : tout éteindre, fermer les volets, baisser le chauffage","Récepteurs éclairage et volets"],soleil:["Automatisme horaire ou astronomique (lever / coucher du soleil)","Récepteurs volets"],presence:["Mode vacances : allumages aléatoires le soir","Récepteurs éclairage"],energie:["Gestionnaire d'énergie : lancer chauffe-eau ou appareils en heures creuses ou sur surplus","Sortie de câble ou prise connectée"],fumee:["Détecteur de fumée compatible relié à la box","Pack volets Tyxia 642 : ouverture en cas de fumée"]}[a.scenario];
   prod.push(...S);
   if(a.internet==="non") notes.push("Box domotique raccordée en RJ45 sur la box Internet de préférence ; sinon un répéteur ou un CPL.");
   if(a.logement==="neuf") notes.push("Neuf : placer la box dans le coffret de communication (GTL), prévoir RJ45 et 20 % de place libre au tableau.");
   notes.push("Une automatisation = un déclencheur (heure, soleil, capteur, géolocalisation, bouton, voix) + une condition facultative + des actions.");
   if(a.eco==="aucun") notes.push("Choisir une seule marque de box pour toute la maison : on ne mélange pas les protocoles sans passerelle.");
   return {title,why,
    kv:[["Usages",{volets:"Volets + éclairage",chauffage:"Chauffage + énergie",securite:"Sécurité",tout:"Toute la maison"}[a.usages]],["Scénario",{depart:"Départ",soleil:"Soleil / horaires",presence:"Présence simulée",energie:"Énergie",fumee:"Fumée"}[a.scenario]],["Liaison",a.internet==="oui"?"RJ45 sur la box Internet":"Répéteur ou CPL"]],
    prod,
    elec:["Box : sur prise ou dans le coffret de communication, liaison RJ45 à la box Internet conseillée","Coffret de communication et prises RJ45 obligatoires en neuf (NF C 15-100)","Tableau : garder au moins 20 % d'emplacements libres","Tous les produits doivent parler le protocole de la box (X3D, Zigbee, io…)"],
    notes,warns};
  },
  problems:[
   {t:"La box est hors ligne",tags:["Ne fonctionne pas"],ask:["Box Internet changée ?","Voyant de la box domotique ?"],
    causes:[["Coupure Internet ou box Internet changée","Voyant, appli","Redémarrer les deux box, reconfigurer la liaison"],["Câble RJ45 débranché","Câble","Rebrancher ou remplacer le câble"]],prod:["Câble RJ45"]},
   {t:"Le scénario ne se déclenche pas",tags:["Programmation"],ask:["Déclencheur horaire, soleil ou géolocalisation ?","Le téléphone a-t-il l'autorisation de localisation ?"],
    causes:[["Heure ou fuseau mal réglé","Réglages de la box","Corriger, activer l'heure automatique"],["Géolocalisation bloquée","Réglages du téléphone","Autoriser la localisation « toujours » pour l'appli"],["Condition jamais remplie","Règle trop stricte","Simplifier la condition"]],prod:[]},
   {t:"Un produit n'apparaît pas dans l'appli",tags:["Ne fonctionne pas"],ask:["Même marque que la box ?","Produit à portée ?"],
    causes:[["Protocole différent","Marque","Produit de la gamme de la box"],["Appairage non terminé","Mode association","Relancer l'association (notice), remise à zéro si besoin"]],prod:[]}
  ]
 },

 portailco: {
  name: "Portail et garage connectés",
  questions:[
   {id:"exist",q:"Le portail est-il déjà motorisé ?",opts:[["oui","Oui, motorisé"],["non","Non, à motoriser"]]},
   {id:"type",q:"Type ?",opts:[["coul","Portail coulissant"],["batt","Portail battant"],["garage","Porte de garage"]]},
   {id:"dim",q:"Dimensions et poids ?",opts:[["petit","Standard (battant ≤ 2,5 m et 300 kg par vantail, coulissant ≤ 400 kg)"],["grand","Grand ou lourd"]]},
   {id:"pilot",q:"Pilotage voulu ?",opts:[["telec","Télécommande seule"],["appli","Smartphone à distance"],["domo","Intégré à la box domotique"]]}
  ],
  example:{exist:"oui",type:"batt",dim:"petit",pilot:"domo"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.exist==="oui"){
     if(a.pilot==="telec"){title="Télécommande supplémentaire de la marque de l'automatisme";why="Le client veut juste une commande de plus : relever la marque et la fréquence de l'automatisme.";prod.push("Télécommande compatible (même marque, même fréquence)");}
     else {title="Micromodule à contact sec (ex. Hager TRM694G)";why="Envoie une impulsion d'ouverture à l'automatisme existant : le portail devient pilotable depuis la box ou l'appli.";prod.push("Micromodule émetteur / récepteur contact sec (1 sortie 4 A libre de potentiel)",a.pilot==="domo"?"Box de la même marque que le micromodule":"Passerelle de la marque");notes.push("Automatisme Came Connect Line : pilotage à distance par la passerelle CONNECT GW (GSM, Wi-Fi ou LAN).");}
   } else if(a.type==="coul"){title=a.dim==="petit"?"Kit Came BXV400 Connect Line 24 V":"Kit Came BXV600 Connect Line 24 V";why=a.dim==="petit"?"Portail coulissant jusqu'à 14 m et 400 kg ; connexion cloud, ouverture piéton, ralentissement en fin de course.":"Portail coulissant jusqu'à 18 m et 600 kg ; connexion cloud, ouverture piéton.";prod.push("Kit complet : automatisme, 2 télécommandes, photocellules selon composition");}
   else if(a.type==="batt"){title=a.dim==="petit"?"Kit Came AXI Connect Line 24 V (vis sans fin)":"Kit Came AX030K01 24 V";why=a.dim==="petit"?"2 battants jusqu'à 2,5 m et 300 kg par vantail ; passerelle CONNECT GW pour le pilotage à distance.":"2 battants jusqu'à 3 m ou 500 kg par vantail ; photocellules et clignotant fournis.";prod.push("Kit complet avec armoire de commande et télécommandes");if(a.dim==="grand"&&a.pilot!=="telec")prod.push("Micromodule contact sec pour le pilotage connecté");}
   else {title="Automatisme de porte de garage + module contact sec";why="Motorisation de la porte, puis micromodule pour l'ouvrir depuis l'appli.";prod.push("Automatisme porte basculante ou sectionnelle","Micromodule contact sec");}
   if(a.pilot!=="telec") notes.push("Prévoir la couverture Wi-Fi ou GSM au niveau du portail selon la passerelle.");
   return {title,why,
    kv:[["Portail",{coul:"Coulissant",batt:"Battant",garage:"Garage"}[a.type]],["Existant",a.exist==="oui"?"Déjà motorisé":"À motoriser"],["Pilotage",{telec:"Télécommande",appli:"Appli",domo:"Box domotique"}[a.pilot]]],
    prod,
    elec:["Alimentation de l'automatisme : circuit et protection selon la notice, différentiel 30 mA","Câble enterré sous fourreau TPC rouge avec grillage avertisseur","Contact sec : sortie libre de potentiel, jamais de 230 V sur l'entrée de commande de l'automatisme","Sécurités (photocellules, clignotant) : installer celles prévues par le fabricant"],
    notes,warns};
  },
  problems:[
   {t:"Le portail ne réagit plus à l'appli",tags:["Ne fonctionne pas"],ask:["La télécommande marche-t-elle ?","Passerelle en ligne ?"],
    causes:[["Passerelle hors ligne","Voyant, Wi-Fi au portail","Redémarrer, rapprocher ou répéteur"],["Contact sec mal raccordé","Bornes de l'armoire","Contrôler le raccordement (notice)"]],prod:["Répéteur Wi-Fi"]},
   {t:"Le portail s'arrête et repart",tags:["Performance","Sécurité"],ask:["Photocellules propres et alignées ?","Obstacle, végétation ?"],
    causes:[["Photocellules sales ou désalignées","Voyant des cellules","Nettoyer, réaligner"],["Détection d'obstacle trop sensible","Réglage de l'armoire","Réglage par l'installateur"]],prod:["Photocellules"]},
   {t:"La télécommande ne porte plus",tags:["Performance"],ask:["Pile changée quand ?"],
    causes:[["Pile faible","Voyant faible","Pile neuve"],["Antenne débranchée","Antenne de l'armoire","Reconnecter l'antenne"]],prod:["Piles","Antenne"]}
  ]
 },

 regul: {
  name: "Régulation & domotique",
  questions:[
   {id:"equip",q:"Que veut piloter le client ?",opts:[["rad","Radiateurs électriques"],["pac","PAC ou chaudière"],["ce","Chauffe-eau"],["global","Toute la maison (consommation)"]]},
   {id:"filpilote",q:"Fil pilote câblé (pour les radiateurs) ?",opts:[["oui","Oui"],["non","Non / ne sait pas"]]},
   {id:"tech",q:"Technologie souhaitée ?",opts:[["filaire","Filaire"],["radio","Radio (sans travaux)"],["connect","Connecté (smartphone)"]]},
   {id:"obj",q:"Objectif principal ?",opts:[["eco","Économies"],["confort","Confort"],["delest","Éviter que ça disjoncte"],["suivi","Suivre la consommation"]]},
   {id:"pv",q:"Panneaux solaires ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{equip:"rad",filpilote:"oui",tech:"connect",obj:"eco",pv:"non"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.obj==="delest"){title="Délesteur ou gestionnaire d'énergie";why="Coupe temporairement le chauffage quand un gros appareil démarre, pour rester sous l'abonnement.";prod.push("Délesteur 1 à 3 voies (modulaire)","Ou gestionnaire d'énergie avec délestage par fil pilote");}
   else if(a.equip==="rad"){
     if(a.filpilote==="oui"){title=a.tech==="connect"?"Gestionnaire d'énergie connecté (fil pilote)":"Centrale de programmation fil pilote";why="Programme toutes les zones depuis le tableau par le fil pilote déjà câblé.";}
     else {title=a.tech==="filaire"?"Câbler un fil pilote + centrale de programmation":"Modules radio fil pilote ou radiateurs connectés";why="Sans fil pilote, on pilote chaque radiateur par radio, sans travaux.";}
   } else if(a.equip==="pac"){title="Thermostat d'ambiance programmable";why="Commande la PAC ou la chaudière selon la température réelle de la pièce.";prod.push(a.tech==="filaire"?"Thermostat filaire (contact sec)":a.tech==="radio"?"Thermostat radio avec récepteur":"Thermostat connecté compatible avec la marque (vérifier la compatibilité)");}
   else if(a.equip==="ce"){title=a.pv==="oui"?"Routeur solaire pour chauffe-eau":"Contacteur heures creuses (ou programmateur)";why=a.pv==="oui"?"Envoie le surplus des panneaux dans le chauffe-eau au lieu de le revendre.":"Chauffe l'eau pendant les heures creuses, au tarif le plus bas.";}
   else {title="Gestionnaire d'énergie avec lecture du compteur";why="Mesure la consommation par poste et pilote chauffage, eau chaude et délestage.";prod.push("Module de lecture du compteur (prise téléinformation)","Tores de mesure par circuit");}
   if(a.pv==="oui"&&a.equip!=="ce") notes.push("Avec des panneaux : penser au routeur solaire pour le chauffe-eau et au pilotage des gros appareils sur le surplus.");
   if(a.tech==="connect") notes.push("Vérifier la couverture Wi-Fi à l'emplacement du boîtier.");
   if(a.equip==="pac")notes.push("Compatibilité avant de vendre un thermostat : contact sec (marche/arrêt) = universel ; OpenTherm = modulation sur de nombreuses chaudières (vérifier la notice) ; eBUS = protocole Vaillant / Saunier Duval (thermostats de la marque) ; Frisquet, De Dietrich, Atlantic : souvent leurs propres thermostats radio. Toujours vérifier la liste de compatibilité du fabricant.");
   return {title,why,
    kv:[["Équipement",{rad:"Radiateurs électriques",pac:"PAC / chaudière",ce:"Chauffe-eau",global:"Toute la maison"}[a.equip]],["Technologie",{filaire:"Filaire",radio:"Radio",connect:"Connecté"}[a.tech]],["Objectif",{eco:"Économies",confort:"Confort",delest:"Délestage",suivi:"Suivi de consommation"}[a.obj]]],
    prod,
    elec:["Fil pilote sur le même disjoncteur et le même différentiel que le radiateur","Modules au tableau : prévoir la place (modules de 17,5 mm)","Thermostat de chaudière/PAC : raccordement sur le contact prévu (notice)"],
    notes,warns};
  },
  problems:[
   {t:"Le thermostat ne commande plus la chaudière ou la PAC",tags:["Ne fonctionne pas","Programmation"],ask:["Thermostat radio : piles changées ?","Le voyant du récepteur s'allume-t-il ?"],
    causes:[["Piles usées","Écran faible","Piles neuves"],["Perte d'appairage radio","Voyant du récepteur","Refaire l'appairage (notice)"],["Contact mal raccordé","Bornier de la chaudière","Contrôler le raccordement"]],prod:["Piles","Thermostat de remplacement"]},
   {t:"Le module connecté se déconnecte",tags:["Ne fonctionne pas"],ask:["Nouvelle box ou nouveau mot de passe ?","Distance à la box ?"],
    causes:[["Wi-Fi modifié","Changement de box","Reconfigurer le module"],["Signal trop faible","Distance, murs","Répéteur Wi-Fi"]],prod:["Répéteur Wi-Fi"]},
   {t:"Le délestage coupe le chauffage trop souvent",tags:["Performance"],ask:["Quel abonnement ?","Quels appareils tournent en même temps ?"],
    causes:[["Seuil réglé trop bas","Réglage du délesteur","Ajuster au calibre du disjoncteur général"],["Abonnement trop juste","Consommation réelle","Augmenter les kVA"]],prod:["Délesteur réglable"]},
   {t:"La programmation est décalée d'une heure",tags:["Programmation"],ask:["Depuis le changement d'heure ?"],
    causes:[["Pas de passage automatique à l'heure d'été/hiver","Menu horloge","Régler l'heure, activer le changement automatique"],["Pile de sauvegarde HS","Heure perdue après coupure","Remplacer la pile ou l'appareil"]],prod:[]}
  ]
 },

 cables: {
  name: "Câbles & conduits",
  questions:[
   {id:"usage",q:"Pour quoi faire ?",opts:[["encastre","Circuit encastré (cloisons, murs)"],["apparent","Circuit apparent (garage, cave)"],["enterre","Câble enterré (abri, portail, PAC)"],["annexe","Alimenter un bâtiment annexe"],["souple","Raccorder un appareil mobile (RNF)"],["reseau","Réseau RJ45 (courants faibles)"]]},
   {id:"amp",q:"Protection du circuit ?",opts:[["16","16 A"],["20","20 A"],["32","32 A"],["40","40 A et plus"]]},
   {id:"long",q:"Longueur ?",opts:[["court","< 20 m"],["moyen","20 à 50 m"],["long","> 50 m"]]},
   {id:"phase",q:"Alimentation ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]}
  ],
  example:{usage:"enterre",amp:"20",long:"moyen",phase:"mono"},
  rec(a){
   if(a.usage==="reseau") return {title:"Câble réseau Grade 2TV (cat. 6, F/UTP) ou Grade 3TV (cat. 6a, F/FTP)",why:"Une ligne par prise, en étoile depuis le coffret de communication, dans une gaine séparée des câbles électriques.",normTitle:"Règles",
     kv:[["Grade 2TV","cat. 6 · 1 Gbit/s"],["Grade 3TV","cat. 6a · 10 Gbit/s"],["Longueur max","100 m par lien"]],
     prod:["Câble rigide (monobrin) en couronne","Gaine ICTA Ø 20 dédiée","Prises RJ45 et cordons de la même catégorie"],
     elec:["U/UTP = sans blindage ; F/UTP (FTP) = feuillard global ; U/FTP (STP) = écran par paire ; S/FTP = tresse + écran par paire","Courants faibles séparés des courants forts","Marquage de catégorie et de blindage imprimé sur la gaine"],notes:[],warns:[]};
   const S=[1.5,2.5,4,6,10,16,25], base={16:0,20:1,32:3,40:4}[a.amp];
   let up=a.long==="long"?(+a.amp>=32?2:1):a.long==="moyen"&&+a.amp>=32?1:0;
   const sec=S[Math.min(S.length-1,base+up)], g=(a.phase==="tri"?"5G":"3G")+String(sec).replace(".",",");
   let title,why,prod=[],notes=[],warns=[];
   if(a.usage==="encastre"){title=`Fils H07V-U sous gaine ICTA, ou câble R2V ${g}`;why="En cloison : fils sous conduit ICTA (repérage par couleurs), ou câble R2V directement en passage protégé.";prod.push("Gaine ICTA Ø "+gaineFor(sec,a.phase==="tri"?5:3)+" ("+(a.phase==="tri"?"5":"3")+" fils de "+String(sec).replace(".",",")+" mm²)","Boîtes d'encastrement et de dérivation");}
   else if(a.usage==="apparent"){title=`Câble R2V ${g} sous tube IRL ou moulure`;why="Pose apparente protégée contre les chocs.";prod.push("Tube IRL + colliers","Ou goulotte / moulure");}
   else if(a.usage==="enterre"){title=`Câble U1000 R2V ${g} sous fourreau TPC rouge`;why="Le câble enterré passe toujours dans un fourreau rouge, avec un grillage avertisseur au-dessus.";prod.push("Fourreau TPC rouge","Grillage avertisseur rouge (≈ 20 cm au-dessus)","Boîtes de jonction étanches si besoin");warns.push("Profondeur : environ 50 cm (85 cm sous une voie carrossable).");}
   else if(a.usage==="annexe"){title=`Câble U1000 R2V ${g} + tableau divisionnaire`;why="Un bâtiment annexe reçoit son propre petit tableau avec différentiel 30 mA.";prod.push("Fourreau TPC rouge + grillage avertisseur","Coffret divisionnaire, différentiel 30 mA, disjoncteurs");notes.push("Prévoir une prise de terre locale si le bâtiment est éloigné (à valider par l'électricien).");}
   else {title=`Câble souple H07RN-F ${g}`;why="Câble caoutchouc souple, résistant à l'extérieur et aux chantiers (H05VV-F pour l'intérieur léger).";}
   if(up) notes.push(`Section augmentée à cause de la longueur (chute de tension). Le disjoncteur reste à ${a.amp} A.`);
   notes.push("Estimation de comptoir : la section exacte se valide par un calcul de chute de tension (3 % éclairage, 5 % autres).");
   return {title,why,
    kv:[["Section conseillée",`${String(sec).replace(".",",")} mm²`],["Référence",g],["Protection",`${a.amp} A`]],
    prod,
    elec:["Désignation « 3G2,5 » : 3 conducteurs, G = avec vert-jaune (X = sans), 2,5 mm²","Couleurs : vert-jaune = terre, bleu = neutre, autre couleur = phase","Ne jamais monter le calibre du disjoncteur sur un câble existant","Gaine ICTA : Ø 16 pour 3 fils de 1,5 mm², Ø 20 pour 3 fils de 2,5 mm², Ø 25 pour 3 fils de 6 mm² (règle du tiers de la section)"],
    notes,warns};
  },
  problems:[
   {t:"Le câble ou la gaine chauffe",tags:["Sécurité"],safety:true,ask:["Quelle section et quel disjoncteur ?","Appareil puissant sur ce circuit ?"],
    causes:[["Section trop faible pour le calibre","Comparer section / disjoncteur","Couper le circuit, remettre un disjoncteur adapté ou tirer un câble plus gros"],["Mauvaise connexion","Échauffement localisé (boîte)","Refaire la connexion avec des bornes adaptées"]],prod:["Bornes de connexion","Câble de section adaptée"]},
   {t:"Impossible de passer les fils dans la gaine",tags:["Performance"],ask:["Diamètre de la gaine ?","Combien de fils déjà dedans ?"],
    causes:[["Gaine trop remplie","Nombre et section des fils","Gaine plus grosse (Ø 25 mm) ou seconde gaine"],["Gaine écrasée ou coudée","Tire-fils bloqué","Tire-fils + lubrifiant, ou repasser une gaine"]],prod:["Tire-fils","Lubrifiant de tirage","Gaine ICTA Ø 25"]},
   {t:"Coupure sur un câble enterré",tags:["Ne fonctionne pas","Disjoncte"],ask:["Travaux de jardin récents ?","Fourreau présent ?"],
    causes:[["Câble sectionné (bêche, racines)","Plus de tension au bout, différentiel qui saute","Remplacer le tronçon, jonction étanche"],["Câble posé sans fourreau","Câble abîmé","Repasser sous fourreau TPC"]],prod:["Kit de jonction étanche","Fourreau TPC"]},
   {t:"Connexions qui se desserrent",tags:["Sécurité"],safety:true,ask:["Dominos à vis ?","Fils souples dans des bornes automatiques ?"],
    causes:[["Dominos desserrés","Traces de chauffe","Bornes automatiques ou à levier"],["Fil souple sans embout","Brins écrasés","Embouts de câblage, bornes à levier"]],prod:["Bornes à levier","Embouts de câblage"]}
  ]
 }
};
function S_OF(a){const S=[1.5,2.5,4,6,10,16,25],base={16:0,20:1,32:3,40:4}[a.amp];const up=a.long==="long"?(+a.amp>=32?2:1):a.long==="moyen"&&+a.amp>=32?1:0;return S[Math.min(S.length-1,base+up)];}
const ICTA_FILL={"1.5":[[16,3],[20,6],[25,10]],"2.5":[[16,2],[20,4],[25,7],[32,10]],"4":[[16,1],[20,3],[25,5],[32,10]],"6":[[16,1],[20,2],[25,3],[32,6]],"10":[[20,1],[25,1],[32,4]],"16":[[20,1],[32,3]]};
function gaineFor(sec,n=3){const t=ICTA_FILL[String(sec).replace(",",".")]||ICTA_FILL["2.5"];const f=t.find(([d,max])=>max>=n);return f?f[0]:32;}
function circuitGroup({cal,sec,diff="AC ou A",fils=true,cond="3G",label="Circuit électrique (si création)",ext=false}){
  const g=gaineFor(sec,cond==="5G"?5:3);
  return [label,[
    ["Disjoncteur divisionnaire "+cal+" courbe C","1","N"],
    ["Interrupteur différentiel 30 mA type "+diff+" (si plus de place sur un différentiel existant)","1","C"],
    fils?["Fils H07V-U "+sec+" mm² : rouge ou marron (phase), bleu (neutre), vert-jaune (terre)","3 × longueur","N"]:["Câble U1000 R2V "+cond+sec,"longueur + 10 %","N"],
    ext?["Fourreau TPC rouge (enterré) ou tube IRL (apparent)","longueur","N"]:["Gaine ICTA Ø "+g+" ("+(cond==="5G"?"5":"3")+" fils de "+sec+" mm²)"+(fils?" — obligatoire pour les fils H07V":""),"longueur",fils?"N":"C"],
    ["Boîtes d'encastrement / de dérivation","selon besoin","N"],
    ["Bornes de connexion à levier","1 lot","C"],
    ["Étiquette de repérage du circuit au tableau","1","C"]
  ]];
}
const KITS={
 // Quantité en mètres calculée ici (distance entre unités), à la place de la « longueur » saisie (câble depuis le tableau)
 pac(a){const bb=a.emet!=="aucun"&&a.besoin!=="clim",mono=a.format!=="bi",ecs=a.besoin==="chaufecs",froid=a.hiver==="froid",z2=a.zones==="z2",plancher=a.emet==="plancher",
   D=pacDist(a),m=v=>({v:Math.ceil(v),u:"m"});return{
  kit:{t:bb?`Pack PAC air/eau ${mono?"monobloc":"bi-bloc"}${ecs?" duo":""} (unité extérieure + ${mono?"module intérieur":"module hydraulique"}${ecs?" avec ballon d'eau chaude":""})`:"Pack climatisation réversible air/air (unités + télécommandes)",
       inc:["Unité extérieure","Module intérieur / unités intérieures","Commande ou thermostat d'origine"]},
  groups:[
   ["Électricité",[["Disjoncteur courbe C ou D, calibre selon notice","1","N"],["Interrupteur différentiel 30 mA type F (A au minimum)","1","N"],["Interrupteur-sectionneur extérieur IP65","1","N"],[(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre)":"Câble U1000 R2V 3G (phase + neutre + terre)")+" — alimentation, section selon le calibre : 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm², 40 A → 10 mm²","longueur + 10 %","N"],["Câble de liaison / bus entre unités (type selon notice)",bb?m(D+2):"longueur","N"],["Gaine ICTA (Ø 20 pour 3 fils de 2,5 mm², Ø 25 pour 3 fils de 6 mm²) ou goulotte pour le passage intérieur","longueur","N"],["Fourreau TPC rouge + grillage avertisseur si enterré","longueur","C"],["Disjoncteur dédié pour l'appoint électrique","1","C"],["Parafoudre (supplémentaire si unité à plus de 10 m du tableau)","1","C"],...(bb?[["Sonde extérieure + câble 2 fils (sonde souvent fournie avec la PAC)","1","C"]]:[])]],
   ...(bb?[["Hydraulique",[["Flexibles anti-vibratiles départ / retour","2","N"],["Vannes d'isolement","2","N"],
     ...(mono?[["Tubes pré-isolés départ / retour pour l'extérieur (isolant protégé des UV)",m(2*D*1.1),"N"],["Protection antigel : 2 vannes antigel (ou eau glycolée selon la notice)","2","N"]]:[]),
     ["Filtre à tamis ou pot à boue magnétique","1","C"],["Vase d'expansion (si non intégré)","1","C"],
     ["Ballon tampon (si la notice impose un volume d'eau minimal, ou robinets thermostatiques partout)","1",plancher&&!z2?"O":"C"],
     ...(z2?[["Kit 2 circuits (vanne mélangeuse 3 voies + circulateur) ou bouteille de découplage","1","N"]]:[]),
     ...(plancher||z2?[["Thermostat de sécurité du circuit plancher chauffant","1",plancher&&z2?"N":"C"]]:[]),
     ...(a.energie==="neuf"?[["Émetteurs à créer : plancher chauffant eau (collecteurs, tubes) ou radiateurs basse température","selon étude","N"],["Inhibiteur de corrosion (réseau neuf)","1","C"]]:[["Désembouant (réseau existant)","1","N"],["Inhibiteur de corrosion","1","N"]]),["Disconnecteur de remplissage CA (obligatoire NF EN 1717)","1","N"]]],
     ...(mono?[]:[["Frigorifique",[["Liaisons frigorifiques cuivre isolées, en paire (diamètres selon la notice)",m(D*1.1),"N"],["Goulotte de finition + coudes + traversée de mur",m(D),"C"]]]]),
     ...(ecs?[["Eau chaude",[["Groupe de sécurité 7 bar + siphon","1","N"],["Raccords diélectriques","2","C"],["Mitigeur thermostatique en sortie d'eau chaude","1","C"],["Vase d'expansion sanitaire","1","O"]]]]:[])]
    :[["Frigorifique",[["Liaisons frigorifiques cuivre isolées (diamètres selon puissance)","longueur","N"],["Goulotte de finition + coudes + traversée de mur","longueur","C"]]]]),
   ["Pose",[["Socle au sol ou supports muraux","1","N"],["Plots anti-vibratiles","4",a.ext==="mitoyen"?"N":"C"],...(bb&&froid?[["Rehausse : unité posée au-dessus de la hauteur de neige habituelle","1","N"]]:[]),["Évacuation des condensats (tuyau d'évacuation ou lit de gravier)","1","C"],["Cordon chauffant pour l'évacuation des condensats","1",froid?"N":"O"],["Thermostat d'ambiance (filaire, radio ou connecté)","1","O"]]]
  ]};},
 pacaa(a,r){const n=+a.pieces||1,gain=a.pose==="combles"&&n>=3,ecsN=a.ecs==="chaud"?"N":a.ecs==="aucune"?"N":a.ecs==="cumulus"?"O":"—";return{
  kit:{t:gain?"Pack gainable (unité gainable + unité extérieure)":n===1?"Kit mono-split réversible":`Pack multi-split ${n} sorties`,inc:["Unité(s) intérieure(s) + télécommande(s)","Unité extérieure"]},
  groups:[
   ["Électricité",[["Disjoncteur dédié courbe C (calibre selon notice)","1","N"],["Interrupteur différentiel 30 mA type F (A au minimum)","1","N"],["Interrupteur-sectionneur extérieur","1","N"],[(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre)":"Câble U1000 R2V 3G (phase + neutre + terre)")+" — alimentation, section selon le calibre : 16 A → 1,5 mm², 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm²","longueur + 10 %","N"],["Câble de liaison entre unités (souvent 4G1,5, selon notice)",gain?"1":"1 par unité intérieure","N"],["Gaine ICTA Ø 20 ou goulotte en apparent","longueur","N"]]],
   ["Frigorifique et condensats",[["Liaisons cuivre isolées "+(r&&r.liai?r.liai:"(diamètres selon notice)"),gain?"1":"1 par unité intérieure","N"],["Tuyau d'évacuation des condensats","longueur","N"],["Pompe de relevage (si pas d'écoulement naturel)","1 par unité","C"]]],
   ...(gain?[["Réseau d'air",[["Plénum de soufflage","1","N"],["Gaines isolées Ø 160 / 200",`${n} départs`,"N"],["Grilles de soufflage",String(n),"N"],["Grille de reprise","1","N"],["Zonage (registres motorisés + thermostats)","1","O"]]]]:[]),
   ["Eau chaude",[["Chauffe-eau thermodynamique "+({f2:"150–200 L",f4:"200–250 L",f5:"250–300 L"}[a.foyer]||"200 L"),ecsN==="—"?"—":"1",ecsN==="—"?"O":ecsN],["Groupe de sécurité + raccords diélectriques",ecsN==="—"?"—":"1",ecsN==="—"?"O":ecsN]]],
   ["Ancien chauffage",[["Sèche-serviettes (salle de bain)",a.existant==="conv"||a.existant==="poele"?"—":"1","C"],["Programmateur fil pilote pour les convecteurs gardés",a.existant==="conv"?"1":"—","O"]]],
   ["Pose et finition",[["Supports muraux / socle + plots anti-vibratiles","1","N"],["Goulotte + angles + traversée de mur","longueur","C"],["Mastic / bouchon de traversée","1","C"]]]
  ]};},
 clim(a,r){const multi=a.pieces!=="p1",LD=r&&r.liai?r.liai:"1/4 – 3/8 ou 1/4 – 1/2 selon puissance";return{
  kit:{t:a.ext==="non"?"Climatiseur monobloc sans unité extérieure + kit de traversée de mur":multi?"Pack multi-split (unité extérieure + unités intérieures)":"Kit mono-split (liaisons pré-chargées à raccords rapides si disponible ; mise en service par un professionnel avec attestation de capacité)",inc:["Unité(s) intérieure(s) + télécommande(s)","Unité extérieure","Liaisons pré-chargées (kit prêt à poser uniquement)"]},
  groups:[
   [a.projet==="remp"?"Électricité (circuit existant à vérifier)":"Électricité (création)",[["Disjoncteur dédié (calibre selon notice)","1",a.projet==="remp"?"O":"N"],["Interrupteur différentiel 30 mA type F (A au minimum)","1",a.projet==="remp"?"C":"N"],["Interrupteur-sectionneur extérieur","1","N"],["Câble U1000 R2V 3G (phase + neutre + terre) — alimentation, section selon le calibre : 16 A → 1,5 mm², 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm² (5G en triphasé)","longueur + 10 %",a.projet==="remp"?"O":"N"],["Câble de liaison entre unités (souvent 4G1,5, selon notice)","longueur","N"],["Gaine ICTA Ø 20 (3 fils de 2,5 mm² ; Ø 25 en 4 ou 6 mm²) ou goulotte en apparent","longueur","N"],["Boîte de dérivation étanche","1","C"]]],
   ["Frigorifique et condensats",[[a.projet==="remp"?"Liaisons cuivre isolées neuves "+LD+" (si les anciennes ne sont pas validées par le frigoriste)":"Liaisons cuivre isolées "+LD,multi?"1 par unité intérieure":"1",a.projet==="remp"?"C":"N"],["Tuyau d'évacuation des condensats","longueur","N"],["Pompe de relevage (si pas d'écoulement naturel)","1 par unité","C"]]],
   ["Pose et finition",[["Support mural ou socle + plots anti-vibratiles","1","N"],["Goulotte + angles + traversée de mur","longueur","C"],["Mastic / bouchon de traversée","1","C"]]]
  ]};},
 chauffage(a,r){if(HMULTI())return hMultiKit(a);return{
  kit:{t:"Radiateur livré avec son support mural",inc:["Radiateur","Support / gabarit de fixation","Câble d'alimentation intégré (3 fils + fil pilote)"]},
  groups:[
   ["Raccordement",[["Boîtier de sortie de câble + couvercle","1 par radiateur","N"],...(a.projet==="neuf"?[["Boîte d'encastrement pour la sortie de câble (placo ou maçonnerie)","1 par radiateur","N"]]:[["Plaque de finition / cache si l'ancien appareil laissait des traces ou des trous","1","O"]]),["Bornes de connexion (à levier)","1 lot","C"],["Chevilles adaptées (métalliques à expansion pour placo)","1 lot","N"]]],
   [a.projet==="neuf"?"Circuit (création)":"Circuit (seulement si ajout ou si le circuit existant ne convient pas)",[["Disjoncteur divisionnaire selon la puissance du circuit","1",a.projet==="neuf"?"N":"O"],["Câble R2V 4G1,5 / 4G2,5 (phase, neutre, terre, fil pilote) ou fils H07V sous ICTA","longueur",a.projet==="neuf"?"N":"O"],["Gaine ICTA Ø 20 (4 fils de 1,5 ou 2,5 mm² : phase, neutre, terre, fil pilote) — obligatoire si fils H07V","longueur",a.projet==="neuf"?"N":"O"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1",a.projet==="neuf"?"C":"O"],["Étiquette de repérage du circuit","1",a.projet==="neuf"?"N":"O"]]],
   ["Pilotage",[["Centrale de programmation fil pilote",a.pilot==="fp"?"1":"—",a.pilot==="fp"?"C":"O"],["Module fil pilote connecté",a.pilot==="connect"?"1":"—",a.pilot==="connect"?"C":"O"],["Délesteur","1","O"]]]
  ]};},
 plancheau(a,r){const S=+a.surf||60,pas=+a.pas||15,ren=a.projet==="renov",d=ren?12:16,lt=Math.ceil(S*100/pas*1.1),nb=+((r&&r.kv||[]).find(x=>x[0]==="Boucles / départs")||[0,1])[1]||1,np=+a.pieces||1;return{
  kit:{t:`Kit plancher chauffant ${ren?"faible épaisseur":"sous chape"} (isolant, tube, collecteur ${nb} départs)`,inc:["Isolant ou plaques","Tube PER-BAO","Collecteur avec débitmètres","Bande périphérique"]},
  groups:[
   ["Sol",[[ren?"Plaques de plancher chauffant faible épaisseur":"Isolant de plancher chauffant (dalle à plots)",String(Math.ceil(S*1.05)),"N"],["Bande périphérique",String(Math.ceil(Math.sqrt(S)*4*1.2)),"N"],...(ren?[]:[["Film polyéthylène",String(Math.ceil(S*1.1)),"C"],["Adjuvant pour chape de plancher chauffant","1","C"]])]],
   ["Réseau",[[`Tube PER-BAO ou multicouche Ø ${d}`,String(lt),"N"],[`Collecteur ${nb} départs avec débitmètres et vannes`,"1","N"],["Coffret de collecteur","1","C"],[`Adaptateurs de collecteur Ø ${d}`,String(nb*2),"N"],["Guide-tubes (courbes)",String(nb*2),"C"],["Purgeurs + vannes de remplissage / vidange","1","N"]]],
   ["Régulation",[["Thermostat d'ambiance (filaire ou radio)",String(np),"N"],["Tête électrothermique",String(nb),"N"],["Boîtier de connexion des têtes",np>1?"1":"—",np>1?"N":"O"],...(a.gen==="ht"?[["Vanne mélangeuse 3 voies + moteur + circulateur","1","N"],["Thermostat de sécurité (aquastat) sur le départ","1","N"]]:[]),...(a.usage==="rafr"?[["Sonde de point de rosée","1","N"]]:[])]],
   ["Mise en service",[["Pompe d'essai de pression + manomètre","prêt ou vente","C"],["Inhibiteur de corrosion pour circuit de chauffage","1","C"]]]
  ]};},
 plancher(a){return{
  kit:{t:a.projet==="neuf"?"Kit plancher rayonnant (câble ou trame + thermostat + sonde)":a.rev==="carrelage"?"Kit natte chauffante + thermostat avec sonde de sol":"Kit film chauffant + thermostat avec sonde de sol",inc:["Élément chauffant à la surface voulue","Thermostat avec sonde de sol","Notice + fiche de mesures"]},
  groups:[
   ["Sol",[[a.projet==="neuf"?"Isolant sous chape":"Primaire d'accrochage","selon m²","N"],[a.rev==="carrelage"?"Colle flexible compatible plancher chauffant":"Sous-couche compatible plancher chauffant","selon m²","N"],["Gaine ICTA Ø 16 pour la sonde de sol (remplaçable)","1","N"]]],
   ["Électricité",[["Disjoncteur selon puissance (≤ 1 700 W : 16 A en 1,5 mm² ; ≤ 3 400 W : 25 A en 2,5 mm²…)","1","N"],["Câble d'alimentation de section adaptée","longueur","N"],["Gaine ICTA pour l'alimentation du thermostat : Ø 16 en 1,5 mm², Ø 20 en 2,5 mm², Ø 25 en 4 ou 6 mm²","longueur","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Boîte de raccordement du câble froid","1","N"],["Salle de bain : grille ou tresse de masse reliée à la terre","1","N"]]],
   ["Contrôle",[["Mesure de résistance et d'isolement avant / après pose (contrôleur d'isolement)","prêt ou vente","C"]]]
  ]};},
 ecs(a){
  if(a.role==="inst"||a.role==="appoint"){const inst=a.role==="inst";return{
   kit:{t:inst?"Chauffe-eau instantané + raccords":"Petit chauffe-eau d'appoint + groupe de sécurité sous évier",inc:inst?["Chauffe-eau instantané","Raccords"]:["Chauffe-eau 10 à 30 L","Fixations"]},
   groups:[
    ["Plomberie",[...(inst?[]:[["Groupe de sécurité spécial petit chauffe-eau (sous évier)","1","N"]]),["Flexibles de raccordement","2","N"],["Robinet d'arrêt (eau froide)","1","C"],["Raccords diélectriques",inst?"—":"2",inst?"O":"C"]]],
    ["Électricité",[[inst?"Circuit dédié selon la puissance de la notice (disjoncteur + câble)":"Prise 2P+T 16 A ou sortie de câble selon la notice","1","N"],["Câble selon la puissance","longueur",inst?"N":"O"],["Différentiel 30 mA (si plus de place sur un différentiel existant)","1","O"]]],
    ["Pose",[["Fixations murales adaptées au support","1","N"]]]
   ]};}
  const cet=a.type==="thermo"&&a.place!=="evier";return{
  kit:{t:cet?"Chauffe-eau thermodynamique + kit de raccordement":"Chauffe-eau + kit de raccordement (groupe de sécurité, raccords diélectriques)",inc:["Chauffe-eau","Groupe de sécurité","Raccords diélectriques"]},
  groups:[
   ["Plomberie",[["Groupe de sécurité NF (obligatoire)","1","N"],["Siphon d'évacuation du groupe de sécurité","1","N"],["Raccords diélectriques (manchons)","2","N"],["Réducteur de pression (si plus de 3 bar)","1","C"],["Flexibles ou tubes de raccordement","2","N"],["Vanne d'arrêt","1","C"]]],
   ...(a.projet==="neuf"?[["Eau (création)",[["Alimentation eau froide + départ eau chaude (PER ou multicouche) + raccords","longueur","N"],["Évacuation du groupe de sécurité raccordée aux eaux usées (siphon + PVC Ø 32)","1","N"]]]]:[["Dépose",[["Tuyau de vidange de l'ancien ballon","1","C"]]]]),
   [a.projet==="neuf"?"Électricité (création)":"Électricité (circuit existant à vérifier)",[["Disjoncteur divisionnaire 20 A courbe C","1",a.projet==="neuf"?"N":"O"],["Câble U1000 R2V 3G2,5 (ou fils H07V-U 2,5 mm²)","longueur",a.projet==="neuf"?"N":"O"],["Gaine ICTA Ø 20 (3 fils de 2,5 mm²) — obligatoire si fils H07V","longueur",a.projet==="neuf"?"N":"O"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1",a.projet==="neuf"?"C":"O"],...(cet?[]:[["Contacteur jour / nuit (heures creuses)",a.hc==="oui"?"1":"—",a.hc==="oui"?(a.projet==="neuf"?"N":"C"):"O"],["Disjoncteur 2 A pour la commande du contacteur",a.hc==="oui"?"1":"—",a.hc==="oui"?(a.projet==="neuf"?"N":"C"):"O"]]),["Boîtier de sortie de câble","1",a.projet==="neuf"?"N":"C"]]],
   ["Pose",[[a.place==="sol"?"Socle ou trépied":"Étrier / fixations murales adaptées au support","1","N"],...(cet?[["Gaines isolées Ø 160 + grilles (si raccordé à l'extérieur)","selon longueur","C"],["Évacuation des condensats","1","N"]]:[]),["Anode ou résistance de rechange","1","O"]]],
   ["Appoint",[["Petit ballon d'appoint 10 à 30 L pour un point d'eau éloigné","1","O"],["Chauffe-eau instantané sous évier (sans réserve)","1","O"]]]
  ]};},
 vmc(a){const dbl=a.obj==="air"&&a.log==="maison"&&a.combles==="oui";const pp=Math.min(6,Math.max(1,+a.pp||3)),nbx={p3:3,p4:4,p5:4}[a.humides]||3;return{
  kit:{t:dbl?"Kit VMC double flux (caisson + bouches + gaines isolées)":"Kit VMC complet (groupe + bouches cuisine / SdB / WC + manchettes)",inc:["Groupe d'extraction"+(dbl?" avec échangeur":""),"Bouches d'extraction"+(dbl?" et d'insufflation":""),"Manchettes / manchons de bouche","Gaines (selon kit)"]},
  groups:[
   ["Réseau d'air",[["Gaine souple isolée Ø 80 (bouches SdB / WC)","selon longueurs","N"],["Gaine souple isolée Ø 125 (bouche cuisine)","selon longueur","N"],["Gaine plate ou rigide PVC (passages étroits : faux plafond, plancher)","selon besoin","O"],["Colliers de serrage + ruban adhésif aluminium","1 lot","N"],["Sortie de toiture ou chapeau de rejet + gaine de rejet isolée","1","N"],["Suspentes / kit de suspension du groupe","1","C"]]],
   ...(dbl?[["Insufflation",[["Bouches d'insufflation (séjour + chambres)",String(pp+1),"N"],["Gaine isolée Ø 80 / Ø 90 (insufflation)","longueur","N"],["Gaines isolées Ø 160 prise d'air neuf + rejet","longueur","N"],["Bouchons d'obturation des entrées d'air existantes",String(pp+1),"C"]]]]:
     [["Entrées d'air",[["Entrées d'air "+(a.obj==="prix"?"autoréglables":"hygroréglables")+" (pièces principales : 2 au séjour, 1 par chambre)",String(pp+1),"N"],["Manchons acoustiques (zone bruyante)","selon besoin","O"]]]]),
   ["Extraction",[["Bouches d'extraction "+(a.obj==="prix"?"autoréglables":"hygroréglables")+" (cuisine, SdB, WC) — si non fournies avec le groupe",String(nbx),"C"],["Manchettes / manchons de bouche",String(nbx),"C"]]],
   ["Électricité",[["Disjoncteur 2 A (circuit spécialisé)","1","N"],["Câble R2V 3G1,5 (alimentation du groupe)","longueur","N"],["Câble 4G1,5 pour la commande grande vitesse","longueur","C"],["Gaine ICTA Ø 16 (Ø 20 si 4 fils pour la commande 2 vitesses) — descente vers l'interrupteur","longueur","N"],["Boîte d'encastrement pour l'interrupteur","1","N"],["Boîte de dérivation (combles)","1","C"],["Interrupteur VMC 2 vitesses (ou cordelette / temporisé)","1","C"],["Parafoudre (circuit permanent)","1","O"]]],
   ...(dbl?[["Double flux",[["Filtres de rechange","1 jeu","C"],["Évacuation des condensats + siphon","1","N"],["Silencieux / pièges à son","2","O"]]]]:[])
  ]};},
 pv(a,r,Q){const kit=a.obj==="kit";const N=(Q&&Q.N)||1,cro=String(2*N+2),rails=String(Math.ceil(N*2*1.15/4.2)),pm=String(2*N);const micro=a.ombre!=="non"||a.orient==="eo";const hyb=!micro&&a.batt==="oui";
  const fix={
   tuile:[["Crochets de toit inox réglables (≈ 1 tous les 1,2 m, selon l'étude au vent et à la neige)",cro,"N"],["Rails aluminium 4,2 m (2 rails par rangée) + éclisses de jonction",rails,"N"],["Pinces milieu",pm,"N"],["Pinces d'extrémité (4 par rangée)","4","N"],["Tuiles de remplacement / ardoisier pour les tuiles cassées","quelques unités","C"]],
   ardoise:[["Crochets ardoise + plaques d'étanchéité (abergements)",cro,"N"],["Rails aluminium 4,2 m + éclisses",rails,"N"],["Pinces milieu",pm,"N"],["Pinces d'extrémité (4 par rangée)","4","N"]],
   bac:[["Brides ou pontets pour bac acier (selon profil de tôle)",cro,"N"],["Vis autoperceuses + rondelles EPDM","1 lot","N"],["Mini-rails (2 par panneau)",String(2*N),"N"],["Pinces milieu",pm,"N"],["Pinces d'extrémité (4 par rangée)","4","N"]],
   plat:[["Supports triangulés ou bacs lestés inclinés 10 à 15°","1 par panneau","N"],["Lests (béton) selon note de calcul au vent","selon étude","N"],["Tapis de protection de l'étanchéité","1 par appui","N"]],
   sol:[["Structure au sol (pieux ou lestée) ou kit carport / abri","1","N"],["Gaine TPC rouge + grillage avertisseur pour la tranchée","longueur","N"]]
  }[a.toit||"tuile"];
  return{
  kit:{t:kit?"Kit plug & play (panneaux + micro-onduleur + câble + support)":"Kit solaire complet (panneaux + "+(micro?"micro-onduleurs":hyb?"onduleur hybride + batterie":"onduleur")+" + fixation + supervision)",inc:kit?["Panneau(x)","Micro-onduleur","Câble AC avec connecteur","Support"]:["Panneaux","Micro-onduleurs ou onduleur","Système de fixation","Passerelle de suivi (selon kit)"]},
  groups:kit?[
   ["Raccordement",[["Circuit dédié 2,5 mm² / 20 A avec différentiel 30 mA (pas de prise ordinaire partagée)","1","N"],["Socle de raccordement adapté au kit (notice fabricant)","1","N"],["Support (sol, balcon, mur) + fixations","1","N"]]],
   ["Domotique et supervision",[["Prise ou compteur connecté pour suivre la production","1","O"]]]
  ]:[
   ["Panneau et onduleur",[["Panneaux (même modèle, même série) — vérifier l'éligibilité bas carbone pour la TVA 5,5 %","1 par panneau","N"],[micro?"Micro-onduleurs (1 pour 1, 2 ou 4 panneaux selon modèle)":hyb?"Onduleur hybride (monophasé ou triphasé selon compteur)":"Onduleur string (puissance ≈ 0,8 à 1 × la puissance crête)",micro?"1 par panneau":"1","N"],...(micro?[["Câble de bus AC du fabricant + bouchons et outils de déconnexion","longueur","N"]]:[]),...(a.batt==="oui"?[["Batterie lithium LFP compatible (capacité ≈ consommation du soir)","1","N"],["Câble de communication batterie / onduleur","1","N"]]:[])]],
   ["Système de montage",[...fix,["Câble cuivre vert-jaune 6 mm² + cosses pour la liaison équipotentielle des structures","longueur","N"]]],
   ["Câble et connectique",[...(micro?[]:[["Câble solaire H1Z2Z2-K 4 ou 6 mm² rouge + noir (double isolation, UV)","longueur","N"]]),["Connecteurs MC4 mâle / femelle — même fabricant et même modèle que ceux des panneaux","1 lot","N"],["Câble AC U1000 R2V (section selon intensité et longueur, chute de tension ≤ 1 % conseillée)","longueur","N"],["Gaine ICTA / fourreau TPC / goulotte + traversée de toiture étanche","longueur","N"],["Colliers UV inox ou clips de câble sous panneaux","1 lot","C"]]],
   ["Coffret photovoltaïque",[...(micro?[]:[["Coffret DC : interrupteur-sectionneur DC + parafoudre DC (fusibles si plus de 2 chaînes en parallèle)","1","N"]]),["Coffret AC : disjoncteur + différentiel 30 mA (type selon notice : A ou B) + parafoudre AC si exigé","1","N"],["Disjoncteur dédié au tableau (calibre selon l'onduleur)","1","N"],["Étiquettes de signalisation photovoltaïque (coffrets, tableau, compteur, coupure pompiers)","1 lot","N"]]],
   ["Domotique et supervision",[["Passerelle de supervision (Wi-Fi / Ethernet) ou compteur de production","1","C"],["Gestionnaire d'énergie (EMS) pilotant au moins 2 usages — obligatoire pour la TVA 5,5 %","1",a.pilot==="aucun"?"C":"N"],...(a.pilot==="ecs"?[["Routeur solaire pour le chauffe-eau + pince de mesure","1","N"]]:[]),...(a.pilot==="ve"?[["Borne de recharge pilotable « solaire » + délestage","1","C"]]:[]),["Adaptateur CPL si le Wi-Fi n'atteint pas l'onduleur","1","O"]]],
   ["Outillage et EPI",[["Pince à sertir MC4 + outil de déconnexion","1","C"],["Multimètre / pince 1 000 V DC (CAT III), contrôleur d'isolement","1","C"],["Gants isolants classe 0 (1 500 V DC) + écran facial","1","C"],["Harnais antichute + ligne de vie ou échafaudage (travail en hauteur)","1","N"]]]
  ]};},
 onduleur(a,r){
  if(a.usage==="isole")return{kit:{t:"Kit site isolé (onduleur-chargeur + régulateur MPPT + batterie)",inc:["Onduleur-chargeur","Régulateur MPPT (intégré ou séparé)","Batterie LFP + BMS"]},groups:[
   ["Batterie",[["Câbles batterie de grosse section + cosses serties","2","N"],["Fusible ou disjoncteur DC à fort pouvoir de coupure au plus près de la batterie","1","N"],["Shunt / moniteur de batterie","1","C"]]],
   ["Côté panneaux",[["Câble solaire H1Z2Z2-K + MC4 identiques","longueur","N"],["Coffret DC : sectionneur + parafoudre DC","1","N"]]],
   ["Côté AC",[["Tableau de distribution avec différentiel 30 mA","1","N"],["Groupe électrogène d'appoint + inverseur","1","O"]]]]};
  const micro=/Micro/i.test(r.title),ac=/couplée en AC/i.test(r.title),opti=/optimiseurs/i.test(r.title),hyb=/hybride/i.test(r.title);
  return{kit:{t:r.title,inc:micro?["Micro-onduleurs","Câble de bus AC","Passerelle de supervision"]:ac?["Batterie avec convertisseur","Tore ou compteur de mesure"]:["Onduleur","Carte de communication Wi-Fi / Ethernet"]},groups:[
   ...(micro||ac?[]:[["Côté DC",[["Coffret DC : interrupteur-sectionneur + parafoudre DC","1","N"],["Connecteurs MC4 identiques à ceux des panneaux","1 lot","N"],["Câble solaire H1Z2Z2-K 4 ou 6 mm²","longueur","N"],...(opti?[["Optimiseurs (même marque que l'onduleur)","selon panneaux","N"]]:[])]]]),
   ...(micro?[["Côté micro-onduleurs",[["Câble de bus AC du fabricant + bouchons d'extrémité","longueur","N"],["Outil de déconnexion du bus","1","C"],["Boîte de jonction étanche en sortie de toiture","1","N"]]]]:[]),
   ["Côté AC",[["Coffret AC : disjoncteur + différentiel 30 mA (type selon notice) + parafoudre AC si exigé","1","N"],["Disjoncteur dédié au tableau","1","N"],["Câble AC U1000 R2V (≤ 1 % de chute de tension)","longueur","N"],["Étiquettes de signalisation photovoltaïque","1 lot","N"]]],
   ["Batterie et mesure",[...(hyb||ac||/batterie/i.test(r.title)?[["Batterie LFP compatible (même marque que l'onduleur le plus souvent)","1",a.batt==="oui"||a.projet==="ajout"?"N":"O"],["Câble de communication batterie / onduleur","1",a.batt==="oui"||a.projet==="ajout"?"N":"O"]]:[]),["Compteur ou tore de mesure sur l'arrivée générale","1",hyb||ac?"N":"C"],["Passerelle / clé Wi-Fi de supervision","1","C"]]]
  ]};},
 irve(a){const prise=a.km==="k1",tri11=!prise&&a.compteur==="tri"&&a.km==="k3";return{
  kit:{t:prise?"Kit prise renforcée 3,7 kW (prise + support)":"Borne murale + pied de fixation (option)",inc:[prise?"Prise renforcée":"Borne","Support mural"]},
  groups:[
   ["Électricité",[[prise?"Disjoncteur 20 A courbe C":tri11?"Disjoncteur 4P 20 A courbe C (selon notice)":"Disjoncteur 32 A courbe C (selon notice)","1","N"],[prise?"Câble R2V 3G2,5":tri11?"Câble R2V 5G (section selon notice et longueur)":"Câble R2V 3G6 (3G10 si grande longueur)","longueur","N"],["Interrupteur différentiel 30 mA dédié : type B, ou type A / F si la borne intègre la détection 6 mA DC (voir notice)","1","N"],["Gestionnaire de puissance / délesteur","1","C"],["Parafoudre","1","O"]]],
   ["Pose",[[a.lieu==="ext"?"Fourreau TPC rouge (enterré) + grillage avertisseur":(prise?"Gaine ICTA Ø 20 (3 fils de 2,5 mm²)":tri11?"Gaine ICTA Ø 32 (câble 5G)":"Gaine ICTA Ø 25 (3 fils de 6 mm²)")+" en encastré, ou tube IRL en apparent","longueur","N"],["Boîte de dérivation / de raccordement","1","C"],["Pied de fixation",a.lieu==="ext"?"1":"—",a.lieu==="ext"?"C":"O"],["Câble de recharge type 2 (si non attaché)","1","O"]]]
  ]};},
 prot(a,r){const KV=Object.fromEntries((r&&r.kv)||[]),cal=KV["Disjoncteur"]||"",sec=(KV["Section"]||"").replace(/\s*mm²/,""),dty=((KV["Différentiel 30 mA"]||"").match(/^[A-Z]+/)||["A"])[0],gn={"1,5":"16","2,5":"20","4":"25","6":"25","10":"32"}[sec]||"20";const map={plaque:"Sortie de câble 32 A",ll:"Prise 16 A dédiée (étiquetée)",four:"Prise 16 A dédiée ou sortie de câble",ce:"Contacteur jour / nuit + sortie de câble",vmc:"Boîtier de raccordement VMC",rad:"Sorties de câble",plancher:"Thermostat avec sonde de sol",volets:"Inverseurs de volet",congel:"Prise 16 A dédiée",pac:"Interrupteur-sectionneur extérieur",irve:"Prise renforcée ou borne",ext:"Prises et boîtiers IP44 / IP55",ecl:"Boîtes DCL",prises:"Prises 2P+T 16 A"};return{
  kit:{t:"Tableau pré-équipé / pré-câblé (rangées + différentiels + peignes)",inc:["Coffret 13 modules par rangée","Interrupteurs différentiels 30 mA","Disjoncteurs","Peignes et bornier de terre"]},
  groups:[
   ["Au tableau",[[cal?`Disjoncteur divisionnaire ${cal} courbe ${KV["Courbe"]||"C"}`:"Disjoncteur divisionnaire","1","N"],[`Interrupteur différentiel 30 mA type ${dty} (si plus de place sur l'existant)`,"1","C"],["Peigne d'alimentation","1","C"],["Obturateurs + étiquettes de repérage","1 lot","C"],["Parafoudre (selon zone et alimentation)","1","O"]]],
   ["Circuit",[[sec?`Câble R2V 3G${sec} ou fils H07V-U ${sec} mm² (phase, neutre, terre)`:"Câble ou fils de la section indiquée","longueur + 10 %","N"],[`Gaine ICTA Ø ${gn}`,"longueur","N"],["Boîtes d'encastrement / de dérivation","selon besoin","N"],["Bornes de connexion à levier","1 lot","C"]]],
   ["Terminal",[[map[a.circ],"selon besoin","N"]]]
  ]};},
 appareillage(a,r,Q){
  Q=Q||qOf("appareillage");
  const B=a.besoin, enc=a.pose==="encastre", ext=a.lieu==="ext";
  const boite=enc?(a.support==="placo"?"Boîte d'encastrement à griffes Ø 67 (prof. 40 ou 50)":"Boîte à sceller Ø 67 + plâtre"):"Boîtier saillie";
  const gaine=n=>enc?["Gaine ICTA Ø "+(n<=3?16:20)+" ("+n+" fils de 1,5 mm²)","longueur","N"]:["Moulure ou goulotte","longueur","N"];
  const autre="couleur libre sauf bleu et vert-jaune (ex. orange, violet)";
  const P="Phase : fil H07V-U 1,5 mm² rouge (ou marron, noir)", N="Neutre : fil H07V-U 1,5 mm² bleu", T="Terre : fil H07V-U 1,5 mm² vert-jaune";
  const ret="Retour lampe : fil H07V-U 1,5 mm², "+autre;
  const lampe=["Côté point lumineux",[[ret+" — de l'interrupteur au point lumineux","longueur","N"],[N+" — du tableau au point lumineux","longueur","N"],[T+" — du tableau au point lumineux","longueur","N"],gaine(3),["Boîte DCL de plafond + douille / fiche DCL","1 par point","N"]]];
  const tableau=(cal,txt)=>["Au tableau (si nouveau circuit)",[["Disjoncteur divisionnaire "+cal+" courbe C — "+txt,"1","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Étiquette de repérage","1","C"]]];
  const fin=["Raccordement",[["Bornes de connexion à levier","1 lot","C"],["Boîte de dérivation (si les fils se rejoignent hors des boîtes d'appareillage)","selon tracé","C"],...(ext?[["Appareillage étanche IP44 / IP55","selon besoin","N"]]:[])]];
  let kit,groups;
  if(B==="prise"){
   const S=Q.S,D=Q.D,T3=Q.T,soc=S+2*D+3*T3,pts=S+D+T3,s25=(a.section||"25")==="25",max=s25?12:8,nc=Math.max(1,Math.ceil(soc/max)),sec=s25?"2,5":"1,5";
   const b1=enc?(a.support==="placo"?"Boîte d'encastrement 1 poste Ø 67 à griffes (placo)":"Boîte à sceller 1 poste Ø 67"):"Boîtier saillie 1 poste";
   const bm=n=>enc?(a.support==="placo"?`Boîte d'encastrement ${n} postes horizontale, entraxe 71 mm (placo)`:`Boîte à sceller ${n} postes, entraxe 71 mm`):`Boîtier saillie ${n} postes`;
   kit={t:a.meca==="unit"?"Prises 2P+T : mécanismes 1 prise + plaques 1, 2 et 3 postes":"Prises 2P+T simples, doubles et triples d'un bloc",inc:["Mécanismes 2P+T à éclips","Plaques de finition","Boîtes adaptées"]};
   groups=[[`Prises (${pts} emplacements · ${soc} socles)`,[
      [b1,S,"N"],[bm(2),D,"N"],[bm(3),T3,"N"],
      ...(a.meca==="unit"?[
       ["Mécanisme prise 2P+T 16 A à éclips (1 prise, fixation par vis)",soc,"N"],
       ["Plaque de finition 1 poste",S,"N"],["Plaque de finition 2 postes",D,"N"],["Plaque de finition 3 postes",T3,"N"]]
      :[
       ["Prise simple 2P+T 16 A à éclips (mécanisme + plaque)",S,"N"],
       ["Prise double 2P+T 16 A — mécanisme double d'un bloc (+ plaque si non fournie)",D,"N"],
       ["Prise triple 2P+T 16 A — mécanisme triple d'un bloc (+ plaque si non fournie)",T3,"N"]])]],
     [`Fils (${nc} circuit${nc>1?"s":""} en ${sec} mm²)`,[
      [`Phase : fil H07V-U ${sec} mm² rouge (ou marron, noir)`,"longueur","N"],[`Neutre : fil H07V-U ${sec} mm² bleu`,"longueur","N"],[`Terre : fil H07V-U ${sec} mm² vert-jaune`,"longueur","N"],
      enc?[`Gaine ICTA Ø ${s25?20:16} (3 fils de ${sec} mm²)`,"longueur","N"]:["Moulure ou goulotte","longueur","N"]]],
     ["Au tableau",[[`Disjoncteur divisionnaire ${s25?"20":"16"} A courbe C (${max} socles max par circuit)`,nc,"N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Étiquette de repérage du circuit",nc,"C"]]],fin];
  } else if(B==="simple"){
   kit={t:"Interrupteur simple allumage (mécanisme + plaque)",inc:["Interrupteur","Plaque"]};
   groups=[["Côté interrupteur",[[boite,"1","N"],["Interrupteur simple allumage","1","N"],[P+" — du tableau à l'interrupteur","longueur","N"],[ret+" — de l'interrupteur au point lumineux","longueur","N"],gaine(2)]],
     ["Côté point lumineux",lampe[1].slice(1)],tableau("16 A","circuit éclairage, 8 points max"),fin];
  } else if(B==="vv"){
   kit={t:"Kit va-et-vient (2 interrupteurs va-et-vient + plaques)",inc:["2 interrupteurs va-et-vient","2 plaques"]};
   groups=[["Interrupteur n° 1",[[boite,"1","N"],["Interrupteur va-et-vient","1","N"],[P+" — du tableau à l'interrupteur n° 1","longueur","N"]]],
     ["Entre les deux interrupteurs",[["Navette 1 : fil H07V-U 1,5 mm², "+autre,"longueur","N"],["Navette 2 : fil H07V-U 1,5 mm², autre couleur que la navette 1","longueur","N"],gaine(3)]],
     ["Interrupteur n° 2",[[boite,"1","N"],["Interrupteur va-et-vient","1","N"],[ret+" — de l'interrupteur n° 2 au point lumineux","longueur","N"]]],
     ["Côté point lumineux",lampe[1].slice(1)],tableau("16 A","circuit éclairage"),fin];
  } else if(B==="multi"){
   kit={t:"Kit télérupteur (télérupteur modulaire + boutons poussoirs)",inc:["Télérupteur modulaire","Boutons poussoirs","Plaques"]};
   groups=[["Au tableau",[["Télérupteur modulaire (bobine 230 V)","1","N"],["Disjoncteur divisionnaire 16 A courbe C — circuit éclairage","1","N"],["Interrupteur différentiel 30 mA (si plus de place)","1","C"]]],
     ["Commande (boutons poussoirs)",[[boite,"1 par bouton","N"],["Bouton poussoir (sans voyant, ou télérupteur compatible voyants)","3 et plus","N"],["Alimentation des boutons : fil H07V-U 1,5 mm² rouge — du tableau à chaque bouton","longueur","N"],["Fil de commande : fil H07V-U 1,5 mm², "+autre+" — de chaque bouton à la bobine du télérupteur","longueur","N"],enc?["Gaine ICTA Ø 16 (2 fils par bouton)","longueur","N"]:["Moulure ou goulotte","longueur","N"]]],
     ["Côté point lumineux",[[ret+" — du contact du télérupteur au point lumineux","longueur","N"],...lampe[1].slice(1)]],fin];
  } else if(B==="pcmd"){
   kit={t:"Interrupteur + prise 2P+T commandée (mécanismes + plaques)",inc:["Interrupteur simple allumage","Prise 2P+T à éclips","Plaques"]};
   groups=[["Côté interrupteur",[[boite,"1","N"],["Interrupteur simple allumage","1","N"],[P+" — du tableau à l'interrupteur","longueur","N"],["Retour : fil H07V-U 1,5 mm², "+autre+" — de l'interrupteur à la borne phase de la prise","longueur","N"],gaine(2)]],
     ["Côté prise commandée",[[boite,"1","N"],["Prise 2P+T 16 A à éclips","1","N"],[N+" — du tableau à la prise","longueur","N"],[T+" — du tableau à la prise","longueur","N"],gaine(3),["Repère « prise commandée » (pastille ou étiquette)","1","C"]]],
     tableau("16 A","circuit éclairage, 8 points max (la prise commandée compte pour un point)"),fin];
  } else {
   kit={t:"Interrupteur de volet roulant (montée / stop / descente)",inc:["Inverseur à verrouillage","Plaque"]};
   groups=[["Côté interrupteur",[[boite,"1","N"],["Inverseur de volet (montée / stop / descente)","1","N"],[P+" — du tableau à l'inverseur","longueur","N"]]],
     ["Vers le moteur (4 fils)",[["Montée : fil H07V-U 1,5 mm², "+autre,"longueur","N"],["Descente : fil H07V-U 1,5 mm², autre couleur","longueur","N"],[N+" — du tableau au moteur","longueur","N"],[T+" — du tableau au moteur","longueur","N"],enc?["Gaine ICTA Ø 20 (4 fils de 1,5 mm²)","longueur","N"]:["Moulure ou goulotte","longueur","N"],["Boîte de raccordement près du coffre de volet","1","N"]]],
     tableau("16 A","circuit volets roulants"),fin];
  }
  return {kit,groups};
 },
 cables(a){return{
  kit:{t:"Couronne de câble à la bonne longueur + fourreau",inc:["Câble (couronne de 25, 50 ou 100 m)","Fourreau ou gaine assortie"]},
  groups:[
   ["Protection du câble",[[a.usage==="enterre"||a.usage==="annexe"?"Fourreau TPC rouge":a.usage==="apparent"?"Tube IRL + colliers":"Gaine ICTA Ø "+gaineFor(S_OF(a),a.phase==="tri"?5:3)+" ("+(a.phase==="tri"?"5":"3")+" fils de "+String(S_OF(a)).replace(".",",")+" mm²)","longueur","N"],["Grillage avertisseur rouge",a.usage==="enterre"||a.usage==="annexe"?"longueur":"—",a.usage==="enterre"||a.usage==="annexe"?"N":"O"]]],
   ["Au tableau",[["Disjoncteur divisionnaire "+a.amp+" A courbe C","1","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"]]],
   ["Raccordement",[["Boîtes de jonction ou de dérivation (étanches dehors)","selon besoin","N"],["Presse-étoupes","selon besoin","C"],["Embouts de câblage pour fils souples","1 lot","C"],["Bornes à levier","1 lot","C"]]],
   ["Outillage",[["Tire-fils + lubrifiant de tirage","1","O"],["Étiquettes de repérage","1 lot","O"]]],
   ...(a.usage==="annexe"?[["Bâtiment annexe",[["Coffret divisionnaire","1","N"],["Interrupteur différentiel 30 mA + disjoncteurs","1 lot","N"],["Piquet de terre + câble de terre (si prise de terre locale)","1","C"]]]]:[])
  ]};},
 eclairage(a){
  const sdb=a.piece==="sdb", ext=a.piece==="ext", t=a.type;
  const lum={spots:"Spots LED encastrés",plafonnier:"Plafonnier / suspension LED",ruban:"Ruban LED",pcmd:"Prise 2P+T 16 A commandée",projecteur:"Projecteur / applique LED extérieure"}[t];
  const ip=sdb?" — IP44 minimum, classe II (au-dessus de la baignoire / douche : uniquement du matériel TBTS 12 V autorisé en volume 1)":ext?" — IP44 minimum (IP65 si exposé), IK08 si accessible":"";
  const groups=[
   ["Luminaire",[
     [lum+ip,t==="spots"?"1 par spot":"1 par point","N"],
     ...(t==="spots"?[["Lampes GU10 LED (ou spots à LED intégrées)","1 par spot","N"],["Capot / cloche de protection (spots sous isolant)","1 par spot","C"],["Scie cloche au diamètre des spots","1","O"]]:[]),
     ...(t==="spots"&&sdb?[["Spots TBTS 12 V + transformateur de sécurité (si spots au-dessus de la douche)","selon besoin","C"]]:[]),
     ...(t==="plafonnier"?[["Boîte DCL de plafond + douille / fiche DCL","1","N"],["Lampe LED (si plafonnier sans LED intégrée)","selon modèle","C"]]:[]),
     ...(t==="ruban"?[["Alimentation 24 V (puissance du ruban + 20 %), placée hors volumes humides","1","N"],["Profilé aluminium + diffuseur","longueur","C"],["Connecteurs de ruban","1 lot","C"],["Ruban IP65 (si salle de bain ou extérieur)",sdb||ext?"longueur":"—",sdb||ext?"N":"O"]]:[]),
     ...(t==="projecteur"?[["Boîte de dérivation étanche IP55","1","N"],["Presse-étoupe","1","C"]]:[]),
     ...(t==="pcmd"?[["Boîte d'encastrement pour la prise","1","N"],["Repère « prise commandée » (pastille ou étiquette)","1","C"]]:[])
   ]],
   ["Commande",[
     [a.detect==="oui"?(ext?"Détecteur de mouvement extérieur IP55":"Détecteur de présence (3 fils, neutre nécessaire)"):"Interrupteur simple allumage (va-et-vient si 2 points)","1","N"],
     ["Boîte d'encastrement pour l'interrupteur"+(sdb?" (placée hors volumes 0, 1 et 2)":""),"1","N"],
     ["Variateur compatible LED",a.var==="oui"?"1":"—",a.var==="oui"?"N":"O"]
   ]],
   ...(ext?[circuitGroup({cal:"16 A",sec:"1,5",fils:false,ext,label:"Circuit éclairage (si création, 8 points maximum)"})]:[
    ["Fils (fil par fil)",[
     ["Phase : fil H07V-U 1,5 mm² rouge (ou marron, noir) — du tableau à l'interrupteur","longueur","N"],
     ["Retour : fil H07V-U 1,5 mm², couleur libre sauf bleu et vert-jaune (ex. orange, violet) — de l'interrupteur "+(t==="pcmd"?"à la borne phase de la prise":"au point lumineux"),"longueur","N"],
     ["Neutre : fil H07V-U 1,5 mm² bleu — du tableau "+(t==="pcmd"?"à la prise":"au point lumineux"),"longueur","N"],
     ["Terre : fil H07V-U 1,5 mm² vert-jaune — du tableau "+(t==="pcmd"?"à la prise":"au point lumineux"),"longueur","N"],
     ["Gaine ICTA Ø 16 côté interrupteur (2 fils : phase + retour)","longueur","N"],
     ["Gaine ICTA Ø 16 côté "+(t==="pcmd"?"prise":"point lumineux")+" (3 fils : retour + neutre + terre)","longueur","N"],
     ["Boîtes de dérivation (si besoin)","selon tracé","C"],["Bornes de connexion à levier","1 lot","C"]]],
    ["Au tableau (si nouveau circuit)",[["Disjoncteur divisionnaire 16 A courbe C — circuit éclairage, 8 points max (une prise commandée compte pour un point)","1","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Étiquette de repérage du circuit","1","C"]]]
   ])
  ];
  if(sdb) groups.push(["Salle de bain",[["Différentiel 30 mA en amont (obligatoire)","vérifier","N"],["Liaison équipotentielle locale (vérifier qu'elle existe)","vérifier","C"]]]);
  return{kit:{t:t==="pcmd"?"Interrupteur + prise 2P+T (mécanismes + plaques)":t==="spots"?"Kit spots (spot + douille GU10 + lampe LED)":t==="ruban"?"Kit ruban LED (ruban + alimentation + télécommande)":t==="projecteur"?"Projecteur LED complet":"Plafonnier LED complet"+(sdb?" IP44":""),inc:t==="ruban"?["Ruban","Alimentation","Variateur / télécommande"]:["Luminaire(s)","Lampes ou LED intégrées"]},groups};
 },
 eclco(a){return{
  kit:{t:a.install==="ajouter"?"Pack va-et-vient sans fil (émetteur + récepteur)":"Pack de démarrage connecté (box + interrupteur)",inc:["Émetteur ou interrupteur connecté","Récepteur / micromodule","Box selon pack"]},
  groups:[
   ["Commande",[["Interrupteur connecté ou émetteur sans fil","1 par point","N"],["Récepteur / micromodule éclairage","1 par circuit","N"],["Box domotique",a.pilot==="appli"?"1":"—",a.pilot==="appli"?"N":"O"]]],
   ["Pose",[["Boîte d'encastrement profonde","1","C"],["Bornes de connexion automatiques","1 lot","C"],["Compensateur LED",a.neutre!=="oui"||a.charge==="ledfaible"?"1":"—",a.neutre!=="oui"||a.charge==="ledfaible"?"N":"O"],["Enjoliveur + plaque de la gamme","1 par point","C"]]],
   ["Éclairage",[["Ampoules LED dimmables",a.varia==="oui"?"selon points":"—",a.varia==="oui"?"N":"O"],["Piles de rechange (CR2032 / lithium)","1","O"]]]
  ]};},
 priseco(a){return{
  kit:{t:"Pack prises connectées",inc:["Prises connectées","Box selon pack"]},
  groups:[
   ["Produit",[[a.appareil==="radiateur"?"Sortie de câble connectée fil pilote":a.pose==="mobile"?"Prise mobile connectée":"Prise connectée encastrée 16 A","1","N"],["Enjoliveur + plaque de la gamme",a.pose==="encastre"&&a.appareil==="prise"?"1":"—",a.pose==="encastre"&&a.appareil==="prise"?"N":"O"],["Box / pack de démarrage",a.eco==="aucun"?"1":"—",a.eco==="aucun"?"C":"O"]]],
   ["Pose",[["Boîte d'encastrement profonde",a.pose==="encastre"?"1":"—","C"],["Bornes de connexion","1 lot","C"],["Prise étanche + boîte étanche",a.appareil==="ext"?"1":"—",a.appareil==="ext"?"N":"O"],["Fourreau TPC rouge + grillage avertisseur",a.appareil==="ext"?"longueur":"—",a.appareil==="ext"?"C":"O"]]]
  ]};},
 voletco(a){const filaire=a.moteur==="filaire";return{
  kit:{t:"Pack volets roulants connectés (récepteurs + télécommande)",inc:["Récepteurs volets","Télécommande multicanal","Box selon pack"]},
  groups:[
   ["Commande",[["Récepteur volet (selon courant moteur)",filaire?"1 par volet":"—",filaire?"N":"O"],["Télécommande multicanal (Tyxia 1700, 5 canaux)",a.cmd!=="indiv"?"1":"—",a.cmd!=="indiv"?"C":"O"],["Box domotique",a.cmd==="appli"?"1":"—",a.cmd==="appli"?"N":"O"],["Détecteur de fumée compatible",a.fumee==="oui"?"1":"—",a.fumee==="oui"?"N":"O"]]],
   ["Câblage",[["Câble 4 conducteurs (montée, descente, neutre, terre)",filaire?"longueur":"—",filaire?"C":"O"],["Gaine ICTA Ø 16","longueur","C"],["Bornes de connexion automatiques","1 lot","C"],["Boîte d'encastrement profonde","1 par volet","C"]]],
   ["Au tableau",[["Disjoncteur 16 A circuit volets","1","C"]]]
  ]};},
 domobox(a){return{
  kit:{t:"Pack de démarrage domotique (box + premiers produits)",inc:["Box","Commande Départ","Récepteurs selon pack"]},
  groups:[
   ["Box",[["Box domotique de la marque choisie","1","N"],["Câble RJ45",a.internet==="oui"?"1":"—","C"],["Répéteur Wi-Fi ou CPL",a.internet==="non"?"1":"—",a.internet==="non"?"C":"O"]]],
   ["Scénarios",[["Commande « Départ » sans fil",a.scenario==="depart"?"1":"—",a.scenario==="depart"?"N":"O"],["Récepteurs éclairage","selon pièces",a.usages!=="chauffage"?"C":"O"],["Récepteurs volets","selon volets",a.usages==="volets"||a.usages==="tout"?"C":"O"],["Détecteur de fumée compatible",a.scenario==="fumee"||a.usages==="securite"?"1":"—",a.scenario==="fumee"?"N":"O"],["Gestionnaire d'énergie",a.scenario==="energie"||a.usages==="chauffage"?"1":"—",a.scenario==="energie"?"N":"O"]]]
  ]};},
 portailco(a){return{
  kit:{t:a.exist==="oui"?"Module de pilotage connecté (contact sec)":"Kit automatisme complet (moteurs, armoire, télécommandes, sécurités)",inc:a.exist==="oui"?["Micromodule contact sec"]:["Motoréducteurs","Armoire de commande","Télécommandes","Photocellules","Clignotant"]},
  groups:[
   ["Pilotage",[["Micromodule contact sec",a.exist==="oui"&&a.pilot!=="telec"?"1":"—",a.exist==="oui"&&a.pilot!=="telec"?"N":"O"],["Passerelle connectée (ex. Came CONNECT GW)",a.pilot!=="telec"?"1":"—","O"],["Télécommande supplémentaire","1","O"]]],
   ["Sécurité et câblage",[["Photocellules",a.exist==="non"?"1 paire":"—",a.exist==="non"?"N":"O"],["Clignotant",a.exist==="non"?"1":"—",a.exist==="non"?"N":"O"],["Câble R2V + fourreau TPC rouge + grillage avertisseur","longueur",a.exist==="non"?"N":"O"]]]
  ]};},
 regul(a){return{
  kit:{t:"Pack gestionnaire d'énergie (boîtier + modules + capteurs)",inc:["Boîtier ou centrale","Modules de sortie","Capteurs / tores selon pack"]},
  groups:[
   ["Au tableau",[["Disjoncteur 2 A (circuit de pilotage : fil pilote, gestionnaire)","1","N"],["Tores de mesure par circuit",a.obj==="suivi"||a.equip==="global"?"selon circuits":"—",a.obj==="suivi"||a.equip==="global"?"C":"O"],["Délesteur",a.obj==="delest"?"1":"—",a.obj==="delest"?"N":"O"]]],
   ["Câblage",[["Fil pilote H07V 1,5 mm² (noir ou gris)",a.filpilote==="non"&&a.tech==="filaire"?"longueur":"—",a.filpilote==="non"&&a.tech==="filaire"?"N":"O"],["Gaine ICTA Ø 16 pour le fil pilote / le câble TIC","longueur",a.filpilote==="non"&&a.tech==="filaire"?"N":"C"],["Câble téléinformation (TIC) depuis le compteur","longueur","C"]]],
   ["Équipements",[["Modules radio fil pilote","1 par radiateur",a.equip==="rad"&&a.filpilote==="non"&&a.tech!=="filaire"?"N":"O"],["Thermostat + récepteur",a.equip==="pac"?"1":"—",a.equip==="pac"?"N":"O"],["Routeur solaire",a.pv==="oui"?"1":"—",a.pv==="oui"?"C":"O"],["Répéteur Wi-Fi",a.tech==="connect"?"1":"—","O"]]]
  ]};}
};
Object.assign(CATS,{

 /* ---------- SANITAIRE ---------- */
 robinet:{
  name:"Robinetterie",
  questions:[
   {id:"poste",q:"Pour quel poste ?",opts:[["lavabo","Lavabo / vasque"],["evier","Évier de cuisine"],["douche","Douche"],["bain","Baignoire / bain-douche"]]},
   {id:"type",q:"Type de commande ?",opts:[["meca","Mitigeur mécanique"],["thermo","Mitigeur thermostatique"],["melangeur","Mélangeur 2 manettes"]]},
   {id:"pose",q:"Pose ?",opts:[["plage","Sur plage / monotrou"],["mural","Mural (entraxe 150 mm)"],["encastre","Encastré (corps dans le mur)"]]},
   {id:"pression",q:"Pression d'eau connue ?",opts:[["normale","Normale (≤ 3 bar)"],["forte","Forte (> 3 bar, coups de bélier)"],["faible","Faible (chauffe-eau gravitaire, étage)"]]},
   {id:"public",q:"Utilisateurs ?",opts:[["std","Standard"],["enfants","Enfants / personnes âgées"]]}
  ],
  example:{poste:"douche",type:"thermo",pose:"mural",pression:"forte",public:"enfants"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const nom={lavabo:"lavabo",evier:"évier",douche:"douche",bain:"bain-douche"}[a.poste];
   title=({meca:"Mitigeur mécanique",thermo:"Mitigeur thermostatique",melangeur:"Mélangeur"})[a.type]+" "+nom+(a.pose==="encastre"?" encastré":a.pose==="mural"?" mural":"");
   why=a.type==="thermo"?"La température reste stable même si la pression varie, avec une butée de sécurité à 38 °C contre les brûlures.":a.type==="meca"?"Une seule manette pour le débit et la température : simple et économique.":"Deux manettes séparées : look rétro, mais réglage moins précis.";
   if(a.public==="enfants"&&a.type!=="thermo") warns.push("Avec des enfants ou des personnes âgées, conseiller un thermostatique (butée 38 °C) : risque de brûlure.");
   if(a.pression==="forte") prod.push("Réducteur de pression sur l'arrivée générale (repère : 3 bar au robinet)");
   if(a.pression==="faible"&&a.type==="thermo") warns.push("Pression faible : vérifier la pression minimale du thermostatique dans la notice (souvent ≥ 0,5 à 1 bar).");
   if(a.pose==="encastre") notes.push("Encastré : le corps se pose avant le carrelage ; prévoir l'accès pour l'entretien.");
   if(a.poste==="douche"||a.poste==="bain") prod.push("Ensemble de douche (barre, flexible, douchette) ou colonne de douche");
   if(a.poste==="evier") prod.push("Douchette extractible en option");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Poste",nom],["Pose",{plage:"Sur plage",mural:"Mural entraxe 150",encastre:"Encastré"}[a.pose]],["Commande",{meca:"Mécanique",thermo:"Thermostatique",melangeur:"2 manettes"}[a.type]]],
    prod,
    elec:["Robinetterie sanitaire : marquage NF (classement de débit et d'acoustique) conseillé","Pression au robinet : repère 3 bar (DTU 60.1) — au-delà, réducteur de pression","Eau chaude avec mitigeurs thermostatiques et bouclage : clapet anti-retour EA (NF EN 1717)","Rinçage des canalisations avant la pose (les débris abîment les cartouches)"],
    notes,warns};
  },
  problems:[
   {t:"Le robinet goutte",tags:["Eau / fuite"],ask:["Mitigeur ou mélangeur ?","La fuite vient du bec ou du corps ?"],
    causes:[["Cartouche usée (mitigeur)","Gouttes au bec manette fermée","Cartouche de même diamètre (souvent 35 ou 40 mm)"],["Clapet / joint usé (mélangeur)","Fuite au bec","Clapet ou tête de robinet"],["Joint torique du bec","Fuite à la base du bec","Kit de joints"]],prod:["Cartouche céramique","Tête / clapets","Kit de joints"]},
   {t:"Plus d'eau chaude au mitigeur thermostatique",tags:["Ne fonctionne pas","Performance"],ask:["Les autres robinets ont-ils de l'eau chaude ?","Filtres d'entrée nettoyés ?"],
    causes:[["Filtres d'entrée entartrés","Débit faible","Nettoyer les filtres"],["Clapets anti-retour bloqués","Mélange eau chaude / froide","Nettoyer ou remplacer"],["Cartouche thermostatique entartrée","Température instable","Cartouche thermostatique de remplacement"]],prod:["Cartouche thermostatique","Clapets anti-retour","Détartrant"]},
   {t:"Débit faible",tags:["Performance"],ask:["Sur un seul robinet ?","Eau calcaire ?"],
    causes:[["Mousseur entartré","Jet irrégulier","Détartrer ou changer le mousseur"],["Flexible écrasé","Contrôle","Flexible neuf"],["Vanne d'arrêt mal ouverte","Vanne","Ouvrir à fond"]],prod:["Mousseurs","Flexibles","Détartrant"]},
   {t:"Coups de bélier",tags:["Bruit"],ask:["À la fermeture rapide ?","Pression mesurée ?"],
    causes:[["Pression trop forte","Manomètre","Réducteur de pression"],["Tuyau mal fixé","Vibrations","Colliers"],["Fermeture brutale","Mitigeur, électrovanne","Antibélier près de l'appareil"]],prod:["Réducteur de pression","Antibélier","Manomètre"]}
  ]
 },

 wc:{
  name:"WC & bâti-support",
  questions:[
   {id:"type",q:"Type de WC ?",opts:[["pose","WC à poser (pack)"],["suspendu","WC suspendu"],["broyeur","WC avec broyeur"]]},
   {id:"evac",q:"Évacuation existante ?",opts:[["sol","Sortie au sol"],["mur","Sortie horizontale (murale)"],["loin","Pas d'évacuation Ø 100 proche"]]},
   {id:"cloison",q:"Pour un suspendu : support ?",hint:"Ignorer si WC à poser.",opts:[["porteur","Mur porteur"],["placo","Cloison légère / placo"],["autoportant","Pose autoportante (au sol)"]]},
   {id:"pmr",q:"Accessibilité ?",opts:[["non","Standard"],["oui","Personne à mobilité réduite"]]}
  ],
  example:{type:"suspendu",evac:"mur",cloison:"placo",pmr:"non"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.type==="broyeur"||a.evac==="loin"){title="WC avec broyeur (sanibroyeur)";why="Permet d'installer un WC loin de la chute : évacuation en petit diamètre, même en montée.";prod.push("Broyeur adapté (WC seul ou WC + lavabo / douche)");warns.push("Broyeur : alimentation électrique avec terre, hors volumes de la salle d'eau ; suivre la notice pour la prise ou le circuit.");}
   else if(a.type==="suspendu"){title=a.cloison==="autoportant"?"Bâti-support autoportant + WC suspendu":"Bâti-support + WC suspendu";why="Cuvette suspendue, réservoir caché : sol dégagé et nettoyage facile.";prod.push("Bâti-support (autoportant si la cloison ne porte pas)","Plaque de commande double touche","Cuvette suspendue + abattant");if(a.cloison==="placo")warns.push("Cloison placo : choisir un bâti autoportant, fixé au sol, et doubler en plaques hydrofuges.");}
   else {title="Pack WC à poser "+(a.evac==="sol"?"sortie verticale":"sortie horizontale");why="La solution la plus simple en remplacement : cuvette, réservoir et mécanisme livrés ensemble.";}
   if(a.pmr==="oui") notes.push("PMR : cuvette surélevée (assise ≈ 45–50 cm), barre d'appui, espace de manœuvre.");
   notes.push("Double chasse 3 / 6 L pour économiser l'eau.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Évacuation",a.type==="broyeur"||a.evac==="loin"?"Petit diamètre (selon broyeur)":"PVC Ø 100"],["Sortie",{sol:"Verticale",mur:"Horizontale",loin:"À créer"}[a.evac]],["Accessibilité",a.pmr==="oui"?"PMR":"Standard"]],
    prod,
    elec:["Évacuation WC : PVC Ø 100 (DTU 60.11)","Pente des évacuations : 1 à 3 % (1 à 3 cm par mètre)","Alimentation : robinet d'arrêt et flexible dédiés","Broyeur : alimentation avec terre, hors volumes ; respecter la notice"],
    notes,warns};
  },
  problems:[
   {t:"La chasse coule en permanence",tags:["Eau / fuite"],ask:["L'eau coule dans la cuvette ou remplit sans arrêt ?"],
    causes:[["Joint de mécanisme de chasse usé","Filet d'eau dans la cuvette","Joint ou mécanisme de chasse"],["Robinet flotteur défaillant","Niveau trop haut, trop-plein","Robinet flotteur neuf"]],prod:["Mécanisme de chasse","Robinet flotteur","Joints"]},
   {t:"Fuite au pied du WC",tags:["Eau / fuite"],ask:["Pendant la chasse ou en permanence ?"],
    causes:[["Pipe de raccordement mal emboîtée","Fuite pendant la chasse","Pipe ou manchon neuf"],["Joint réservoir / cuvette","Gouttes sous le réservoir","Joint de réservoir"]],prod:["Pipe WC","Joint réservoir"]},
   {t:"Le broyeur se met en route tout seul",tags:["Ne fonctionne pas","Bruit"],ask:["Une chasse fuit-elle ?","Démarre-t-il la nuit ?"],
    causes:[["Fuite de chasse","Filet d'eau dans la cuvette","Réparer la chasse"],["Clapet anti-retour HS","L'eau redescend","Clapet de remplacement"],["Membrane / pressostat","Démarrages répétés","Kit pressostat (référence fabricant)"]],prod:["Clapet anti-retour","Kit pressostat"]},
   {t:"WC qui se bouche souvent",tags:["Performance"],ask:["Longueur et pente de l'évacuation ?"],
    causes:[["Pente insuffisante","Mesure","Reprendre la pente (1 à 3 %)"],["Ventilation absente","Glouglous","Clapet aérateur ou ventilation primaire"]],prod:["Clapet aérateur","Furet"]}
  ]
 },

 douche:{
  name:"Douche & baignoire",
  questions:[
   {id:"type",q:"Type de douche ?",opts:[["receveur","Receveur + paroi"],["italienne","Douche à l'italienne (zéro ressaut)"],["baignoire","Baignoire"]]},
   {id:"support",q:"Support ?",opts:[["chape","Chape / dalle béton"],["bois","Plancher bois"]]},
   {id:"evac",q:"Évacuation ?",opts:[["sol","Dans le sol (siphon de sol possible)"],["mur","Horizontale (peu de hauteur)"]]},
   {id:"pmr",q:"Accessibilité ?",opts:[["non","Standard"],["oui","Accès de plain-pied souhaité"]]}
  ],
  example:{type:"italienne",support:"chape",evac:"sol",pmr:"oui"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.type==="italienne"){title="Douche de plain-pied (zéro ressaut) carrelée";why="Accès sans marche ; l'étanchéité sous carrelage est indispensable.";prod.push("Système d'étanchéité sous carrelage (SPEC résine ou natte)","Siphon de sol ou caniveau","Receveur à carreler ou forme de pente");if(a.support==="bois")warns.push("Plancher bois : non visé par les fiches de douche zéro ressaut ; privilégier un receveur extra-plat ou un système sous Avis Technique.");}
   else if(a.type==="receveur"){title="Receveur extra-plat + paroi de douche";why="Pose rapide et étanche ; l'extra-plat donne un accès presque de plain-pied.";prod.push("Receveur (céramique, résine ou acrylique)","Bonde Ø 90 adaptée au receveur","Paroi fixe ou porte");}
   else {title="Baignoire + vidage";why="Pour le bain ; prévoir un tablier et l'accès au vidage.";prod.push("Baignoire (acrylique ou acier)","Vidage avec trop-plein","Pieds réglables, tablier");}
   if(a.evac==="mur") notes.push("Évacuation horizontale : vérifier la hauteur disponible pour garder la pente (siphon extra-plat).");
   if(a.pmr==="oui"&&a.type!=="italienne") notes.push("Pour un accès de plain-pied, le receveur extra-plat posé au ras du sol est le compromis le plus simple.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Évacuation",a.type==="baignoire"?"PVC Ø 40":"PVC Ø 40 (Ø 50 si grand débit)"],["Pente évacuation","1 à 3 %"],["Zone douche zéro ressaut","1,20 × 0,90 m mini"]],
    prod,
    elec:["Carrelage collé : NF DTU 52.2 ; colle C2 en zone humide","Le carrelage et les joints ne sont pas étanches : SPEC sous carrelage en zone exposée à l'eau","Douche zéro ressaut : pente ≥ 1 % dans l'espace douche, étanchéité (guide CSTB)","Évacuation douche / baignoire Ø 40 (DTU 60.11)","Électricité : volumes 0, 1, 2 de la NF C 15-100 autour de la douche"],
    notes,warns};
  },
  problems:[
   {t:"La douche s'évacue mal",tags:["Performance"],ask:["Bonde nettoyée ?","Eau qui stagne sur le carrelage ?"],
    causes:[["Bonde / siphon encrassé (cheveux)","Démontage du panier","Nettoyage, furet"],["Pente insuffisante","Niveau","Reprise de la forme de pente"],["Évacuation sous-dimensionnée","Diamètre","Ø 40 minimum"]],prod:["Furet","Déboucheur","Bonde"]},
   {t:"Infiltrations, joints noirs, carrelage qui sonne creux",tags:["Eau / fuite"],ask:["Étanchéité posée sous le carrelage ?","Joints silicone refaits quand ?"],
    causes:[["Joint silicone dégradé","Noircissement, décollement","Refaire le joint (mastic sanitaire anti-moisissure)"],["Pas de SPEC sous carrelage","Support humide","Reprise avec système d'étanchéité"]],prod:["Mastic sanitaire","Nettoyant anti-moisissure","Kit SPEC"]},
   {t:"Odeurs d'égout",tags:["Performance"],ask:["Douche peu utilisée ?"],
    causes:[["Siphon désamorcé","Siphon sec","Faire couler l'eau, siphon à garde d'eau"],["Ventilation de chute absente","Glouglous","Clapet aérateur"]],prod:["Clapet aérateur","Siphon"]}
  ]
 },

 /* ---------- PLOMBERIE ---------- */
 raccords:{
  name:"Raccords et passerelles",
  questions:[
   {id:"exist",q:"Tube existant ?",opts:[["cuivre","Cuivre"],["per","PER"],["multi","Multicouche"],["acier","Acier / fer (fileté)"],["pvc","PVC pression"],["plomb","Plomb"]]},
   {id:"neuf",q:"Tube à raccorder ?",opts:[["cuivre","Cuivre"],["per","PER"],["multi","Multicouche"],["meme","Le même matériau"]]},
   {id:"acces",q:"Le raccord restera…",opts:[["visible","Accessible / visible"],["encastre","Encastré (mur, dalle)"]]},
   {id:"outil",q:"Outillage du client ?",opts:[["aucun","Aucun outillage spécial"],["sertir","Sertisseuse"],["glisser","Pince à glissement"],["souder","Chalumeau"]]},
   {id:"usage",q:"Réseau ?",opts:[["san","Eau sanitaire"],["chauf","Chauffage"],["gaz","Gaz"]]}
  ],
  example:{exist:"cuivre",neuf:"multi",acces:"visible",outil:"aucun",usage:"san"},
  rec(a){
   const N=a.neuf==="meme"?a.exist:a.neuf,notes=[],warns=[],prod=[];
   const cu=a.exist==="cuivre"&&N==="cuivre",gazKO=a.usage==="gaz"&&(a.exist==="per"||N==="per"||a.exist==="pvc"||a.exist==="plomb");
   let mode=a.usage==="gaz"?(N==="multi"||a.exist==="multi"?"sertir":"souder"):a.outil==="souder"?(cu?"souder":a.acces==="encastre"?"sertir":"compression"):a.acces==="encastre"?(a.outil==="glisser"?"glisser":"sertir"):a.outil==="aucun"?"compression":a.outil;
   if(mode==="glisser"&&N!=="per"&&a.exist!=="per")mode=a.acces==="encastre"?"sertir":"compression";
   const M={compression:"à compression (olive ou bague)",sertir:"à sertir",glisser:"à glissement",souder:"à souder (brasure)"};
   const pass=a.exist!==N;
   let title=pass?`Raccord passerelle ${{cuivre:"cuivre",per:"PER",multi:"multicouche",acier:"acier fileté",pvc:"PVC pression",plomb:"plomb"}[a.exist]} / ${{cuivre:"cuivre",per:"PER",multi:"multicouche"}[N]||N} ${M[mode]}`:`Raccord ${{cuivre:"cuivre",per:"PER",multi:"multicouche",acier:"acier",pvc:"PVC",plomb:"plomb"}[N]} ${M[mode]}`;
   let why=mode==="compression"?"Se monte avec deux clés, sans outillage spécial, et se démonte : il doit rester accessible.":mode==="sertir"?"Étanche et rapide à la sertisseuse ; certains modèles sont admis en encastré selon leur avis technique.":mode==="glisser"?"La bague glisse sur le tube évasé : très fiable, encastrable selon le fabricant.":"Brasure capillaire : la référence sur le cuivre, obligatoire en gaz (brasure forte).";
   if(gazKO){title="Gaz : pas de PER, de PVC ni de plomb";why="Ces matériaux ne sont pas admis pour une installation de gaz intérieure. En gaz : cuivre brasé (brasure forte), acier fileté, ou multicouche gaz certifié avec ses raccords à sertir.";}
   prod.push(gazKO?"Tube cuivre + raccords à braser (brasure forte)":title);if(gazKO)prod.push("Ou multicouche gaz certifié : tube, raccords et mâchoires du même système");
   if(a.usage==="gaz"&&mode==="sertir")notes.push("Gaz en multicouche : uniquement un système certifié gaz (marquage jaune), raccords et mâchoires de la même marque.");
   if(mode==="souder"&&a.acces==="encastre")notes.push("Cuivre encastré : brasure capillaire admise (NF DTU 60.1), comme le sertissage ; tube sous fourreau dans les traversées.");
   if(a.outil==="souder"&&!cu&&a.usage!=="gaz")notes.push("La brasure ne se fait que cuivre sur cuivre : côté PER ou multicouche, raccord "+(a.acces==="encastre"?"à sertir":"à compression")+".");
   if(a.exist==="plomb")warns.push("Plomb : le remplacer jusqu'au compteur plutôt que d'y raccorder (eau destinée à la consommation humaine).");
   if(a.exist==="acier"&&(N==="cuivre"||N==="multi"))notes.push("Acier galvanisé et cuivre : placer le cuivre en aval (sens de l'eau) ou un raccord diélectrique pour éviter la corrosion.");
   if(a.exist==="pvc")notes.push("PVC pression : raccord à coller (décapant + colle) puis transition vers le métal par un raccord PVC / laiton fileté.");
   if(a.acces==="encastre"&&mode!=="souder")notes.push("Raccord encastré : à sertir ou à glissement seulement si l'avis technique du fabricant l'autorise ; brasure admise sur le cuivre. Jamais de compression ni de vissé noyé.");
   if(mode==="sertir")notes.push("Utiliser la mâchoire du profil prévu par le fabricant du raccord (TH, U, B en multicouche ; M ou V en cuivre).");
   if(N==="multi"||N==="per")prod.push("Ébavureur / calibreur adapté au diamètre");
   if(mode==="compression")prod.push("Olives laiton (cuivre) ou bagues et inserts (PER, multicouche)");
   if(a.usage==="gaz")warns.push("Gaz : raccords et brasure forte selon la réglementation ; intervention réservée à un professionnel qualifié.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Mode de raccordement",gazKO?"Matériau non admis au gaz":M[mode]],["Accessibilité",a.acces==="encastre"?"Encastré : brasure (cuivre), sertir ou glissement agréé":"Visible : tous modes"],["Filetages courants","15×21 = 1/2\" · 20×27 = 3/4\" · 26×34 = 1\""],["Réseau",{san:"Eau sanitaire",chauf:"Chauffage",gaz:"Gaz"}[a.usage]]],
    prod,
    elec:["Correspondance cuivre (ext.) : 12, 14, 16, 18, 22, 28 mm ; PER : 12, 16, 20, 25 ; multicouche : 16, 20, 26, 32","Raccord vissé ou à compression : toujours accessible","Raccord à sertir : même marque et même profil de mâchoire que le fabricant","Matériaux au contact de l'eau potable avec attestation de conformité sanitaire (ACS)","NF DTU 60.1 (plomberie sanitaire) · NF DTU 65.10 (chauffage)"],
    notes,warns};
  },
  problems:[
   {t:"Raccord à compression qui suinte",tags:["Eau / fuite"],ask:["Olive neuve ?","Tube rayé ou ovalisé ?"],causes:[["Serrage insuffisant","Goutte lente","Resserrer d'un quart de tour"],["Olive réutilisée ou mal positionnée","Démontage récent","Olive neuve, tube coupé d'équerre"],["Tube ovalisé","Coupe à la pince","Recouper au coupe-tube"]],prod:["Olives laiton","Coupe-tube"]},
   {t:"Raccord à sertir qui fuit",tags:["Eau / fuite"],ask:["Mâchoire du bon profil ?","Tube ébavuré et inséré à fond ?"],causes:[["Profil de mâchoire inadapté","TH sur raccord U…","Refaire avec la bonne mâchoire"],["Tube pas inséré à fond","Contrôle par la fenêtre du raccord","Recouper, recalibrer, resertir un raccord neuf"],["Joint torique abîmé","Tube non ébavuré","Ébavurer, raccord neuf"]],prod:["Raccord à sertir neuf","Ébavureur / calibreur"]},
   {t:"Corrosion verte ou blanche sur un raccord",tags:["Eau / fuite"],ask:["Matériaux différents en contact ?"],causes:[["Couple galvanique (acier + cuivre)","Corrosion au raccord","Raccord diélectrique, cuivre en aval"],["Suintement ancien","Dépôt de tartre","Refaire l'étanchéité"]],prod:["Raccord diélectrique"]}
  ]
 },

 vannes:{
  name:"Vannes, collecteur et compteur",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["coupure","Couper l'eau (générale ou d'un appareil)"],["nourrice","Distribuer vers plusieurs pièces (nourrice)"],["compteur","Compter (compteur divisionnaire)"],["exterieur","Robinet extérieur"],["remplacement","Remplacer une vanne qui ne ferme plus"]]},
   {id:"diam",q:"Diamètre ?",opts:[["d12","15×21 (1/2\")"],["d34","20×27 (3/4\")"],["d1","26×34 (1\")"]]},
   {id:"nb",q:"Pour une nourrice : nombre de départs ?",show:a=>a.besoin==="nourrice",opts:[["4","4"],["6","6"],["8","8"]]},
   {id:"gel",q:"Exposé au gel ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{besoin:"coupure",diam:"d34",nb:"6",gel:"non"},
  rec(a){
   const D={d12:"15×21 (1/2\")",d34:"20×27 (3/4\")",d1:"26×34 (1\")"}[a.diam];const notes=[],warns=[];
   const T={
    coupure:["Vanne 1/4 de tour à boisseau sphérique, passage intégral","Fermeture franche en un quart de tour, sans perte de charge ; à placer en tête d'installation et devant chaque appareil.",["Vanne 1/4 de tour "+D,"Robinets d'arrêt d'appareil (WC, lave-linge)"]],
    nourrice:[`Nourrice (collecteur) laiton ${a.nb} départs avec vannes`,"Chaque pièce a son propre tube depuis la nourrice : aucun raccord caché et une vanne par départ.",[`Collecteur ${a.nb} départs eau froide + ${a.nb} départs eau chaude`,"Vannes d'isolement par départ","Supports de collecteur","Étiquettes de repérage des départs"]],
    compteur:["Compteur d'eau divisionnaire (classe métrologique R)","Mesure la consommation d'un logement, d'une dépendance ou de l'arrosage.",["Compteur divisionnaire "+D,"Raccords de compteur + joints","Clapet anti-retour en aval"]],
    exterieur:[a.gel==="oui"?"Robinet de puisage incongelable (antigel)":"Robinet de puisage avec clapet anti-retour","Point d'eau extérieur protégé contre les retours d'eau polluée"+(a.gel==="oui"?" et contre le gel (fermeture à l'intérieur du mur).":"."),["Robinet de puisage "+(a.gel==="oui"?"incongelable":"à nez fileté"),"Disconnecteur d'extrémité / clapet anti-retour (HA)","Vanne de purge intérieure"]],
    remplacement:["Vanne 1/4 de tour de même diamètre","Une ancienne vanne à soupape grippée se remplace par une vanne 1/4 de tour, plus fiable.",["Vanne 1/4 de tour "+D,"Raccords ou mamelons adaptés","Filasse + pâte ou fil téflonné"]]
   }[a.besoin];
   if(a.besoin==="coupure")notes.push("Manœuvrer les vannes une à deux fois par an pour éviter le grippage.");
   if(a.besoin==="compteur")notes.push("Un compteur divisionnaire sert à répartir ou suivre ; le compteur général reste celui du distributeur d'eau.");
   if(a.gel==="oui"&&a.besoin!=="exterieur")warns.push("Zone exposée au gel : vidange ou calorifugeage, robinet de purge en point bas.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Diamètre",D],["Commande",a.besoin==="nourrice"?"Une vanne par départ":"Quart de tour"],["Gel",a.gel==="oui"?"À protéger":"Sans risque"]],
    prod:T[2],
    elec:["Une vanne d'arrêt générale accessible après le compteur","Une vanne d'isolement devant chaque appareil (NF DTU 60.1)","Vanne à boisseau sphérique : passage intégral pour ne pas réduire le débit","Point d'eau extérieur : protection anti-retour (NF EN 1717)"],notes,warns};
  },
  problems:[
   {t:"La vanne ne ferme plus complètement",tags:["Eau / fuite"],ask:["Vanne à soupape ou 1/4 de tour ?","Ancienne ?"],causes:[["Siège entartré (soupape)","Filet d'eau en position fermée","Remplacer par une vanne 1/4 de tour"],["Sphère rayée","Fuite au passage","Remplacer la vanne"]],prod:["Vanne 1/4 de tour"]},
   {t:"Fuite par la tige de la vanne",tags:["Eau / fuite"],ask:["Fuite à la manœuvre ?"],causes:[["Presse-étoupe desserré","Goutte sous la poignée","Resserrer l'écrou de presse-étoupe"],["Joint de tige usé","Fuite persistante","Remplacer la vanne"]],prod:["Vanne 1/4 de tour"]},
   {t:"Le robinet extérieur a gelé",tags:["Eau / fuite"],ask:["Purge faite à l'automne ?"],causes:[["Eau restée dans le robinet","Corps fendu","Robinet incongelable + purge intérieure"]],prod:["Robinet incongelable","Vanne de purge"]}
  ]
 },

 traitement:{
  name:"Traitement de l'eau",
  questions:[
   {id:"pb",q:"Problème du client ?",opts:[["calcaire","Calcaire (tartre)"],["particules","Sable, particules, eau trouble"],["gout","Goût de chlore, odeur"],["boisson","Eau de boisson de meilleure qualité"]]},
   {id:"th",q:"Dureté de l'eau (TH) ?",hint:"Indiquée sur la facture d'eau ou mesurée avec une bandelette.",opts:[["t15","< 15 °f (douce)"],["t25","15 à 30 °f"],["t35","30 à 40 °f"],["t45","> 40 °f (très dure)"]]},
   {id:"pers",q:"Nombre de personnes ?",opts:[["2","1 à 2"],["4","3 à 4"],["6","5 à 6"]]},
   {id:"place",q:"Place et évacuation près de l'arrivée d'eau ?",opts:[["oui","Oui (égout + prise électrique)"],["non","Non"]]}
  ],
  example:{pb:"calcaire",th:"t35",pers:"4",place:"oui"},
  rec(a){
   const TH={t15:12,t25:25,t35:35,t45:45}[a.th],P=+a.pers,notes=[],warns=[];
   if(a.pb==="calcaire"){
    if(TH<15)return {title:"Pas d'adoucisseur nécessaire",why:"Eau déjà douce : un adoucisseur n'apporterait rien et rendrait l'eau agressive pour les canalisations.",normTitle:"Règles et normes",kv:[["Dureté",`≈ ${TH} °f`],["Conseil","Filtre à tamis en tête"]],prod:["Filtre à tamis lavable"],elec:["Dureté conseillée en sortie d'adoucisseur : 8 à 15 °f"],notes:[],warns:[]};
    const th=P*0.15*4*(TH-12)/5,vol=[10,15,20,25,30,40].find(x=>x>=th)||40;
    if(a.place==="non")warns.push("Sans évacuation ni prise à proximité : l'adoucisseur à résine n'est pas possible ; proposer un traitement anticalcaire par polyphosphates (eau chaude) en attendant.");
    notes.push("Régler la vanne de mélange pour garder 8 à 15 °f : une eau trop douce attaque les canalisations.");
    notes.push("Conserver un robinet d'eau non adoucie pour la boisson (cuisine).");
    return {title:`Adoucisseur à résine ≈ ${vol} litres`,why:`Eau à ≈ ${TH} °f pour ${P} personnes : environ ${vol} L de résine pour une régénération tous les 3 à 4 jours.`,normTitle:"Règles et normes",
     kv:[["Dureté",`≈ ${TH} °f`],["Volume de résine",`≈ ${vol} L`],["Réglage en sortie","8 à 15 °f"],["Sel","Pastilles de sel adoucisseur"]],
     prod:["Adoucisseur "+vol+" L (vanne volumétrique)","Kit by-pass","Filtre à tamis en amont","Clapet anti-retour","Sel en pastilles","Kit de mesure de dureté"],
     elec:["Installation après le compteur et le réducteur de pression, avant la production d'eau chaude","Évacuation à l'égout avec garde d'air (rupture de charge) — NF EN 1717","Prise électrique proche, local hors gel","Désinfection de la résine à la mise en service et chaque année"],notes,warns};
   }
   const T={
    particules:["Filtre à tamis lavable (ou à cartouche sédiments 20-50 µm)","Arrête sable et particules en tête d'installation, avant le réducteur, l'adoucisseur et les appareils.",["Filtre à tamis 90-100 µm avec purge","Vannes d'isolement","Cartouches de rechange (si filtre à cartouche)"]],
    gout:["Filtre à charbon actif","Retient chlore, goûts et odeurs ; souvent en sous-évier pour l'eau de boisson.",["Porte-cartouche + cartouche charbon actif","Robinet d'eau filtrée dédié","Cartouches de rechange (tous les 6 mois environ)"]],
    boisson:["Osmoseur sous évier (ou filtre charbon actif)","L'osmose inverse retient l'essentiel des sels et polluants ; le charbon actif est plus simple pour le goût.",["Osmoseur sous évier + robinet dédié","Préfiltres de rechange","Raccord sur l'évacuation de l'évier"]]
   }[a.pb];
   if(a.pb==="boisson")notes.push("L'osmoseur rejette une partie de l'eau à l'égout et donne une eau très peu minéralisée.");
   notes.push("Changer les cartouches aux échéances : une cartouche saturée relargue ce qu'elle a retenu.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",kv:[["Problème",{particules:"Particules",gout:"Goût, odeur",boisson:"Eau de boisson"}[a.pb]],["Dureté",`≈ ${TH} °f`],["Entretien","Cartouches à échéance"]],prod:T[2],
    elec:["Matériels au contact de l'eau potable avec attestation de conformité sanitaire (ACS)","Filtre en tête : après le compteur, avant le réducteur de pression","Raccordement à l'égout avec garde d'air pour les appareils qui rejettent de l'eau"],notes,warns};
  },
  problems:[
   {t:"Eau toujours calcaire avec l'adoucisseur",tags:["Performance"],ask:["Sel dans le bac ?","By-pass ouvert ?"],causes:[["Bac vide ou voûte de sel","Sel collé en croûte","Casser la voûte, remettre du sel"],["By-pass ouvert","Position de la vanne","Fermer le by-pass"],["Vanne de mélange trop ouverte","Test de dureté en sortie","Régler à 8-15 °f"]],prod:["Sel en pastilles","Kit de mesure de dureté"]},
   {t:"Pression faible après le filtre",tags:["Performance"],ask:["Date du dernier lavage ou changement ?"],causes:[["Tamis ou cartouche colmaté","Manomètres amont / aval","Laver le tamis, changer la cartouche"]],prod:["Cartouche de rechange"]},
   {t:"Goût salé avec l'adoucisseur",tags:["Performance"],ask:["Régénération récente ?"],causes:[["Rinçage insuffisant","Juste après régénération","Contrôler la vanne, laisser couler"],["Injecteur ou vanne défectueux","Persistant","SAV adoucisseur"]],prod:[]}
  ]
 },

 gaz:{
  name:"Gaz",
  questions:[
   {id:"type",q:"Quel gaz ?",opts:[["butane","Butane (bouteille, intérieur)"],["propane","Propane (bouteille extérieure ou citerne)"],["naturel","Gaz naturel (réseau)"]]},
   {id:"besoin",q:"Besoin ?",opts:[["flexible","Tuyau / flexible d'appareil"],["detendeur","Détendeur"],["inverseur","Inverseur (2 bouteilles)"],["robinet","Robinet d'appareil"],["fuite","Odeur de gaz"]]},
   {id:"app",q:"Appareil ?",opts:[["cuisson","Cuisinière / plaque"],["chauffe","Chauffe-eau / chaudière"],["exterieur","Barbecue / plancha"]]}
  ],
  example:{type:"butane",besoin:"flexible",app:"cuisson"},
  rec(a){
   const notes=[],warns=[];
   if(a.besoin==="fuite")return {title:"Odeur de gaz : sécurité d'abord",why:"Ne rien allumer ni actionner d'interrupteur, fermer le robinet (bouteille ou compteur), aérer, sortir et appeler le numéro d'urgence gaz.",normTitle:"Conduite à tenir",
    kv:[["Urgence gaz naturel","0 800 47 33 33 (GRDF, appel gratuit)"],["Bouteille / citerne","Fermer le robinet, appeler le fournisseur"],["Recherche de fuite","Produit moussant, jamais de flamme"]],
    prod:["Bombe de détection de fuite (produit moussant)","Joints neufs pour le raccord concerné"],elec:["Fermer l'arrivée de gaz avant toute intervention","Contrôle par un professionnel du gaz avant remise en service"],notes:[],warns:["Au comptoir : ne pas guider une réparation au téléphone sur une fuite active."]};
   const P={butane:"28 mbar",propane:"37 mbar",naturel:"20 mbar (réseau)"}[a.type];
   const T={
    flexible:a.type==="naturel"?["Flexible gaz naturel inox sans date limite (embouts mécaniques)","Raccord vissé étanche, durée d'emploi illimitée : pas de date à surveiller.",["Flexible inox gaz naturel NF (longueur adaptée)","Joints neufs NF"]]:["Flexible inox butane / propane sans date limite (embouts mécaniques)","Embouts vissés et inox onduleux : plus de date de remplacement à surveiller, contrairement au tuyau caoutchouc.",["Flexible inox butane-propane NF (entrée détendeur, sortie G 1/2\")","Joints neufs NF"]],
    detendeur:a.type==="naturel"?["Pas de détendeur au domicile","Le gaz naturel arrive déjà détendu par le réseau : on ne pose pas de détendeur de bouteille.",["Robinet de commande d'appareil"]]:[`Détendeur ${a.type} ${P}`,"Ramène la pression de la bouteille à celle des appareils ; butane et propane n'ont pas la même pression.",[`Détendeur ${a.type} ${P} NF (adapté au robinet de bouteille)`,"Joint de détendeur neuf"]],
    inverseur:a.type==="butane"?["Inverseur : plutôt pour le propane","L'inverseur automatique s'utilise surtout avec deux bouteilles de propane à l'extérieur.",["Inverseur automatique propane 37 mbar","Lyres de raccordement"]]:["Inverseur automatique 2 bouteilles","Bascule sur la bouteille de réserve quand la première est vide : plus de coupure en pleine cuisson.",["Inverseur automatique "+P,"2 lyres de raccordement","Support mural"]],
    robinet:["Robinet de commande d'appareil à sécurité","Permet de couper le gaz de chaque appareil ; les modèles à obturation automatique ferment si le flexible se débranche.",["Robinet de commande gaz NF "+(a.type==="naturel"?"gaz naturel":"butane-propane"),"Joints neufs"]]
   }[a.besoin];
   if(a.type==="butane")notes.push("Le butane ne se vaporise plus au-dessous de 0 °C : bouteille à l'intérieur ; à l'extérieur, c'est le propane.");
   if(a.type==="propane")notes.push("Propane : bouteilles et citerne à l'extérieur, jamais en sous-sol.");
   if(a.besoin==="flexible")notes.push("Un tuyau caoutchouc porte « À remplacer avant… » : le changer avant la date ; un flexible inox onduleux porte « pas de date limite ».");
   warns.push("Toute modification de l'installation intérieure de gaz (canalisations, nouvel appareil raccordé en fixe) relève d'un professionnel du gaz.");
   if(a.app==="chauffe")warns.push("Chauffe-eau ou chaudière gaz : raccordement rigide et évacuation des fumées par un professionnel ; entretien annuel obligatoire pour la chaudière.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Gaz",{butane:"Butane",propane:"Propane",naturel:"Gaz naturel"}[a.type]],["Pression d'utilisation",P],["Appareil",{cuisson:"Cuisson",chauffe:"Chauffe-eau / chaudière",exterieur:"Barbecue / plancha"}[a.app]]],
    prod:T[2],
    elec:["Matériel marqué NF Gaz, adapté au gaz utilisé (un détendeur butane ne va pas sur du propane)","Flexible visible sur toute sa longueur, sans contact avec une paroi chaude","Joints neufs à chaque démontage","Recherche de fuite au produit moussant, jamais à la flamme"],notes,warns};
  },
  problems:[
   {t:"La chaudière gaz se met en sécurité (code affiché)",safety:1,tags:["Code erreur","Sécurité"],ask:["Quel code exactement (lettre + chiffres) ?","Quelle marque ?","Pression d'eau au manomètre ?","Odeur de gaz ?"],causes:[["Manque d'eau","Pression sous 0,8 à 1 bar","Remettre en pression à 1,5 bar environ, puis reset"],["Pas de gaz ou défaut d'allumage","Code d'allumage, robinet gaz fermé","Ouvrir le gaz, un seul reset ; sinon chauffagiste"],["Conduit ou condensats bouchés","Code fumées / ventilateur","Arrêt et contrôle par un pro"]],prod:["Clé de purge","Manomètre"]},
   {t:"Flamme jaune ou qui décroche",tags:["Performance"],ask:["Détendeur adapté au gaz ?","Brûleurs propres ?"],causes:[["Mauvais détendeur (butane sur propane)","Pression inadaptée","Détendeur adapté au gaz"],["Injecteurs non adaptés au gaz","Changement de gaz","Injecteurs du bon gaz (notice de l'appareil)"],["Brûleur encrassé","Chapeaux sales","Nettoyage"]],prod:["Détendeur adapté"]},
   {t:"Peu de gaz quand il fait froid",tags:["Performance"],ask:["Butane à l'extérieur ?"],causes:[["Butane qui ne se vaporise plus au froid","Bouteille dehors en hiver","Passer au propane à l'extérieur"]],prod:["Détendeur propane 37 mbar"]},
   {t:"Odeur de gaz",tags:["Eau / fuite"],ask:["Odeur forte ou légère ?"],causes:[["Fuite à un raccord","Produit moussant","Fermer, aérer, appeler l'urgence ou un professionnel"]],prod:["Bombe de détection de fuite","Joints neufs"]}
  ]
 },

 exterieur:{
  name:"Plomberie extérieure",
  questions:[
   {id:"besoin",q:"Projet ?",opts:[["pluie","Récupérer l'eau de pluie"],["videcave","Vider une cave / un regard (eaux claires)"],["arrosage","Arrosage"],["gouttiere","Gouttières et descentes"],["puisage","Robinet extérieur"]]},
   {id:"usage",q:"Pour la récupération : usages ?",show:a=>a.besoin==="pluie",opts:[["jardin","Jardin seulement"],["maison","Jardin + WC / lavage des sols"]]},
   {id:"toit",q:"Surface de toiture concernée ?",show:a=>a.besoin==="pluie"||a.besoin==="gouttiere",opts:[["t50","< 50 m²"],["t100","50 à 100 m²"],["t150","> 100 m²"]]},
   {id:"gel",q:"Région exposée au gel ?",opts:[["oui","Oui"],["non","Non"]]}
  ],
  example:{besoin:"pluie",usage:"jardin",toit:"t100",gel:"oui"},
  rec(a){
   const notes=[],warns=[];
   const S={t50:50,t100:100,t150:150}[a.toit]||100;
   const T={
    pluie:a.usage==="maison"?[`Cuve enterrée ≈ ${Math.round(S*0.04)} m³ + pompe + réseau séparé`,"Pour alimenter les WC ou le lavage des sols : cuve enterrée (eau fraîche, hors gel), pompe, filtre et un réseau entièrement séparé de l'eau potable.",["Cuve enterrée avec filtre","Pompe immergée ou surpresseur + manostat","Filtre à cartouche avant les WC","Plaques « Eau non potable » sur chaque robinet","Trop-plein vers l'exutoire"]]:[`Récupérateur ${S>80?"500 à 1 000":"300 à 500"} L au pied d'une descente`,"Pour le jardin : cuve aérienne avec collecteur filtrant sur la descente, simple et sans pompe.",["Récupérateur aérien + couvercle","Collecteur filtrant pour descente","Robinet de soutirage","Kit de liaison entre deux cuves"]],
    videcave:["Pompe de relevage eaux claires avec flotteur","Démarre seule quand l'eau monte ; dimensionnée sur le débit et la hauteur de refoulement.",["Pompe vide-cave avec flotteur","Tuyau de refoulement + clapet anti-retour","Raccords"]],
    arrosage:["Robinet extérieur + tuyau, raccords rapides et programmateur","Un programmateur sur le robinet évite l'oubli et arrose aux heures fraîches.",["Tuyau d'arrosage anti-vrille","Raccords rapides + nez de robinet","Programmateur d'arrosage","Clapet anti-retour sur le robinet"]],
    gouttiere:["Gouttière + descentes (zinc, PVC ou aluminium)","Le nombre et le diamètre des descentes dépendent de la surface de toiture et de la pente.",["Gouttière + crochets","Naissance (moignon) + descente","Coudes, colliers, dauphin en pied","Crapaudine (grille) à la naissance"]],
    puisage:[a.gel==="oui"?"Robinet de puisage incongelable":"Robinet de puisage à nez fileté","Robinet extérieur protégé contre les retours d'eau polluée"+(a.gel==="oui"?" et contre le gel.":"."),["Robinet de puisage","Clapet anti-retour / disconnecteur d'extrémité","Vanne de purge intérieure"]]
   }[a.besoin];
   if(a.besoin==="pluie"){warns.push("Jamais de raccordement entre le réseau d'eau de pluie et le réseau d'eau potable : réseaux séparés et repérés.");if(a.usage==="maison")notes.push("Usages intérieurs de l'eau de pluie : réglementés (WC, lavage des sols, sous conditions) ; déclaration en mairie.");}
   if(a.besoin==="videcave")notes.push("Choisir la pompe sur sa courbe : débit voulu (m³/h) à la hauteur de refoulement totale (m).");
   if(a.gel==="oui"&&a.besoin!=="gouttiere")notes.push("Hiver : fermer la vanne intérieure et purger le robinet extérieur.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Projet",{pluie:"Eau de pluie",videcave:"Vide-cave",arrosage:"Arrosage",gouttiere:"Gouttières",puisage:"Robinet extérieur"}[a.besoin]],...(a.besoin==="pluie"?[["Volume récupérable",`≈ ${Math.round(S*0.7)} L par 10 mm de pluie`]]:[]),["Gel",a.gel==="oui"?"À protéger":"Faible risque"]],
    prod:T[2],
    elec:["Point d'eau extérieur : protection anti-retour (NF EN 1717)","Eau de pluie : réseau séparé, repéré « eau non potable »","Gouttières : NF DTU 40.5 ; évacuation des eaux pluviales : NF DTU 60.11","Pompe : circuit électrique protégé par différentiel 30 mA"],notes,warns};
  },
  problems:[
   {t:"La pompe de relevage tourne sans arrêt",tags:["Ne fonctionne pas","Bruit"],ask:["Flotteur libre ?","Clapet anti-retour présent ?"],causes:[["Flotteur coincé en haut","Câble bloqué","Dégager le flotteur"],["Pas de clapet : l'eau redescend","Cycles courts","Ajouter un clapet anti-retour"]],prod:["Clapet anti-retour","Pompe avec flotteur"]},
   {t:"Gouttière qui déborde",tags:["Eau / fuite"],ask:["Feuilles dans la gouttière ?"],causes:[["Naissance bouchée","Feuilles, mousse","Nettoyer, poser une crapaudine"],["Descente sous-dimensionnée","Grande toiture","Ajouter une descente"]],prod:["Crapaudine","Descente supplémentaire"]},
   {t:"Eau de pluie qui sent mauvais",tags:["Performance"],ask:["Cuve à la lumière ?","Filtre entretenu ?"],causes:[["Dépôts organiques","Filtre non nettoyé","Nettoyer le filtre, vidanger la cuve"],["Lumière et chaleur (cuve aérienne)","Algues","Cuve opaque, à l'ombre"]],prod:["Collecteur filtrant"]}
  ]
 },

 etancheite:{
  name:"Étanchéité des raccords",
  questions:[
   {id:"raccord",q:"Type de raccord ?",opts:[["conique","Filetage métal sur métal (sans joint)"],["plat","Raccord à joint plat (écrou)"],["fini","Finition autour d'un sanitaire"]]},
   {id:"fluide",q:"Fluide ?",opts:[["ef","Eau froide"],["ec","Eau chaude / chauffage"],["gaz","Gaz"]]},
   {id:"demont",q:"Démontage futur ?",opts:[["oui","Doit rester démontable"],["non","Définitif"]]}
  ],
  example:{raccord:"conique",fluide:"ec",demont:"oui"},
  rec(a){
   const notes=[],warns=[];let T;
   if(a.raccord==="plat")T=[a.fluide==="gaz"?"Joint gaz NF neuf":a.fluide==="ec"?"Joint fibre (ou joint chauffage) neuf":"Joint caoutchouc ou fibre neuf","Sur un raccord à joint plat, c'est le joint qui étanche : pas de filasse ni de téflon sur le filetage.",[a.fluide==="gaz"?"Joints gaz NF au bon diamètre":"Assortiment de joints fibre / caoutchouc","Clé plate adaptée"]];
   else if(a.raccord==="fini")T=["Mastic silicone sanitaire anti-moisissure","Pour les joints de finition (baignoire, receveur, vasque) — jamais pour étancher un raccord.",["Silicone sanitaire blanc ou translucide","Lissoir","Nettoyant / dégraissant"]];
   else if(a.fluide==="gaz")T=["Ruban PTFE ou fil d'étanchéité certifiés gaz (NF EN 751)","Seuls les produits d'étanchéité certifiés pour le gaz conviennent sur un filetage gaz.",["Fil ou ruban d'étanchéité certifié gaz","Brosse métallique pour nettoyer le filetage"]];
   else if(a.demont==="non")T=["Résine anaérobie d'étanchéité pour filetages","Durcit en l'absence d'air dans le filetage : étanchéité définitive, très résistante.",["Résine d'étanchéité filetages (certifiée eau potable si sanitaire)","Nettoyant dégraissant"]];
   else T=[a.fluide==="ec"?"Filasse + pâte à joint (ou fil d'étanchéité)":"Fil d'étanchéité téflonné (ou filasse + pâte)","Restent démontables : la filasse avec pâte est la méthode classique, le fil téflonné est plus rapide et propre.",["Filasse de chanvre","Pâte à joint (certifiée eau potable)","Fil d'étanchéité téflonné"]];
   if(a.raccord==="conique")notes.push("Enrouler dans le sens du vissage, sans déborder sur la première spire.");
   if(a.raccord==="conique"&&a.fluide!=="gaz")notes.push("Un filetage cylindrique (G) étanche par un joint plat ; un filetage conique (R) étanche sur le filet avec filasse, fil ou résine.");
   if(a.fluide==="gaz")warns.push("Gaz : produits certifiés gaz uniquement, joints neufs à chaque démontage, contrôle d'étanchéité au produit moussant.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Raccord",{conique:"Filetage sans joint",plat:"Joint plat",fini:"Finition sanitaire"}[a.raccord]],["Fluide",{ef:"Eau froide",ec:"Eau chaude / chauffage",gaz:"Gaz"}[a.fluide]],["Démontable",a.demont==="oui"?"Oui":"Non"]],
    prod:T[2],
    elec:["Produits au contact de l'eau potable : attestation de conformité sanitaire (ACS)","Gaz : produits d'étanchéité certifiés NF EN 751","Ne jamais cumuler joint plat et filasse sur le même raccord"],notes,warns};
  },
  problems:[
   {t:"Raccord fileté qui suinte",tags:["Eau / fuite"],ask:["Filasse, téflon ou résine ?","Raccord à joint plat ?"],causes:[["Pas assez de filasse ou trop de pâte","Goutte au filet","Refaire : filasse fine + pâte"],["Filasse sur un raccord à joint plat","Le joint ne porte pas","Retirer la filasse, joint neuf"],["Filetage abîmé","Filet écrasé","Remplacer la pièce"]],prod:["Filasse + pâte","Joints neufs"]},
   {t:"Joint silicone qui noircit",tags:["Performance"],ask:["Silicone sanitaire anti-moisissure ?"],causes:[["Moisissures","Pièce humide, joint ancien","Retirer, nettoyer, refaire au silicone sanitaire"]],prod:["Silicone sanitaire","Lissoir"]}
  ]
 },

 alim:{
  name:"Alimentation eau",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["neuf","Réseau neuf / rénovation complète"],["ajout","Ajout d'un point d'eau"],["repar","Réparation d'une fuite"]]},
   {id:"mat",q:"Matériau souhaité ?",opts:[["per","PER (gaine)"],["multi","Multicouche"],["cuivre","Cuivre"]]},
   {id:"pose",q:"Pose ?",opts:[["encastre","Encastré / en dalle"],["apparent","Apparent"]]},
   {id:"point",q:"Point à alimenter ?",opts:[["lavabo","Lavabo / WC"],["evier","Évier / douche / lave-linge"],["bain","Baignoire"],["general","Arrivée générale / chauffe-eau"]]}
  ],
  example:{projet:"ajout",mat:"multi",pose:"apparent",point:"evier"},
  rec(a){
   let prod=[],notes=[],warns=[];
   const d={lavabo:["12 × 1,1 (PER) / 12 × 1 (cuivre) / 16 (multicouche)","Ø intérieur 10 mm"],evier:["16 × 1,5 (PER) / 14 × 1 (cuivre) / 16 (multicouche)","Ø intérieur 12 mm"],bain:["16 × 1,5 (PER) / 16 × 1 (cuivre) / 20 (multicouche)","Ø intérieur 13 mm"],general:["20 à 25 mm","Arrivée générale"]}[a.point];
   const title={per:"Réseau PER",multi:"Réseau multicouche",cuivre:"Réseau cuivre"}[a.mat]+(a.projet==="neuf"?" en pieuvre (nourrice)":"");
   const why={per:"Souple, se pose en grande longueur sous gaine sans raccord intermédiaire : idéal en encastré.",multi:"Garde sa forme une fois cintré, raccords à sertir ou à glissement : idéal en apparent et en rénovation.",cuivre:"Durable et esthétique en apparent ; demande soudure ou brasure."}[a.mat];
   if(a.mat==="per"&&a.pose==="apparent") warns.push("PER en apparent : pas conseillé (aspect, dilatation, UV) ; préférer le multicouche ou le cuivre.");
   if(a.mat==="per"&&a.pose==="encastre") notes.push("PER encastré : toujours sous gaine (bleue eau froide, rouge eau chaude), sans raccord noyé.");
   if(a.projet==="neuf") prod.push("Nourrice (collecteur) eau froide + eau chaude avec vannes par départ");
   if(a.projet==="repar") prod.push("Raccord de réparation adapté au matériau existant");
   return {title,why,normTitle:"Règles et normes (DTU 60.1)",
    kv:[["Tube conseillé",d[0]],["Minimum DTU 60.1",d[1]],["Pose",a.pose==="encastre"?"Encastré sous gaine":"Apparent"]],
    prod,
    elec:["Diamètres intérieurs minimaux par appareil : NF DTU 60.1","Aucun raccord mécanique noyé dans la dalle ou le mur","Eau chaude et eau froide séparées et repérées (gaines rouge / bleue)","Pression au robinet : repère 3 bar — réducteur au-delà","Rinçage puis essai d'étanchéité avant fermeture des cloisons"],
    notes,warns};
  },
  problems:[
   {t:"Fuite sur un raccord",tags:["Eau / fuite"],ask:["Raccord à sertir, à compression ou soudé ?","Depuis la pose ou récente ?"],
    causes:[["Raccord à compression desserré","Goutte au raccord","Resserrer, olive neuve"],["Sertissage mal fait","Mâchoire non adaptée","Refaire avec la bonne mâchoire (profil TH, U…)"],["Soudure poreuse","Cuivre","Reprendre la soudure / brasure"]],prod:["Raccords","Olives","Raccord de réparation"]},
   {t:"Pression trop forte / bruits",tags:["Bruit","Performance"],ask:["Pression mesurée ?","Coups de bélier ?"],
    causes:[["Pas de réducteur de pression","Manomètre > 3 bar","Réducteur après le compteur"],["Réducteur déréglé ou HS","Pression variable","Régler ou remplacer"]],prod:["Réducteur de pression","Manomètre","Antibélier"]},
   {t:"Eau tiède qui met du temps à arriver",tags:["Performance"],ask:["Longueur entre chauffe-eau et robinet ?"],
    causes:[["Distance trop longue","Plusieurs mètres de tube","Calorifuger, rapprocher la production ou bouclage"],["Tube non isolé","Apparent en local froid","Manchon isolant"]],prod:["Manchon isolant","Petit chauffe-eau d'appoint"]}
  ]
 },

 evac:{
  name:"Évacuation PVC",
  questions:[
   {id:"app",q:"Appareil à raccorder ?",opts:[["lavabo","Lavabo / lave-mains"],["evier","Évier / douche / lave-linge"],["bain","Baignoire"],["wc","WC"],["groupe","Plusieurs appareils sur un même tuyau"]]},
   {id:"long",q:"Longueur jusqu'à la chute ?",opts:[["court","< 3 m"],["moyen","3 à 6 m"],["long","> 6 m"]]},
   {id:"vent",q:"Ventilation de la chute ?",opts:[["oui","Ventilation primaire en toiture"],["non","Non / ne sait pas"]]}
  ],
  example:{app:"evier",long:"moyen",vent:"non"},
  rec(a){
   const D={lavabo:32,evier:40,bain:40,wc:100,groupe:50}[a.app];
   let prod=[],notes=[],warns=[];
   const title=`Tube PVC Ø ${D} + raccords`;
   const why=a.app==="groupe"?"Plusieurs appareils sur un même tuyau : on passe au diamètre supérieur au plus gros appareil (DTU 60.11).":"Diamètre minimal pour cet appareil (DTU 60.11), posé avec une pente régulière.";
   if(a.long!=="court") notes.push("Longue distance : garder la pente (1 à 3 %) et prévoir un clapet aérateur si risque de désiphonage.");
   if(a.vent==="non") prod.push("Clapet aérateur (si pas de ventilation primaire)");
   if(a.app==="evier"||a.app==="lavabo") prod.push("Siphon (à culot démontable)");
   return {title,why,normTitle:"Règles et normes (DTU 60.11)",
    kv:[["Diamètre",`PVC Ø ${D}`],["Pente","1 à 3 cm par mètre"],["Longueur",{court:"< 3 m",moyen:"3 à 6 m",long:"> 6 m"}[a.long]]],
    prod,
    elec:["Diamètres minimaux : lavabo Ø 32, douche / évier / baignoire / lave-linge Ø 40, WC Ø 100 (DTU 60.11)","Pente : 1 cm par mètre minimum, 3 % maximum","Collage : décapant + colle PVC, emboîtement complet","Colliers tous les ≈ 10 diamètres en horizontal (repère courant)"],
    notes,warns};
  },
  problems:[
   {t:"Écoulement lent / bouché",tags:["Performance"],ask:["Un seul appareil ou plusieurs ?"],
    causes:[["Siphon encrassé","Démontage du culot","Nettoyage"],["Pente insuffisante ou contre-pente","Niveau","Reprendre la pente"],["Bouchon dans la canalisation","Plusieurs appareils lents","Furet, curage"]],prod:["Furet","Déboucheur","Siphon"]},
   {t:"Glouglous, siphon qui se vide, odeurs",tags:["Bruit","Performance"],ask:["Ventilation de chute présente ?"],
    causes:[["Désiphonage","Bruit à la vidange d'un autre appareil","Clapet aérateur"],["Siphon sec","Appareil peu utilisé","Faire couler l'eau"]],prod:["Clapet aérateur"]},
   {t:"Fuite sur un raccord PVC",tags:["Eau / fuite"],ask:["Raccord collé ou à joint ?"],
    causes:[["Collage raté (sans décapant, emboîtement partiel)","Suintement","Refaire le tronçon"],["Joint à lèvre mal positionné","Raccord à joint","Repositionner, lubrifier"]],prod:["Colle PVC + décapant","Manchons"]}
  ]
 },

 protec:{
  name:"Protection du réseau",
  questions:[
   {id:"besoin",q:"Besoin du client ?",opts:[["pression","Pression trop forte"],["calcaire","Eau très calcaire"],["remplissage","Remplissage du chauffage"],["arrosage","Arrosage / robinet extérieur"],["filtre","Sable, particules"]]},
   {id:"logement",q:"Logement ?",opts:[["maison","Maison"],["appart","Appartement"]]}
  ],
  example:{besoin:"remplissage",logement:"maison"},
  rec(a){
   const T={
    pression:["Réducteur de pression + manomètre","Abaisse la pression du réseau pour protéger robinets, flexibles et chauffe-eau.",["Réducteur de pression","Manomètre","Vannes d'isolement"]],
    calcaire:["Adoucisseur (ou traitement anticalcaire)","Réduit le tartre dans le chauffe-eau, les résistances et la robinetterie.",["Adoucisseur avec by-pass","Sel","Filtre en amont","Robinet d'eau non adoucie pour la boisson (conseillé)"]],
    remplissage:["Disconnecteur de remplissage (type CA)","Empêche l'eau du chauffage de repartir dans le réseau d'eau potable : obligatoire (NF EN 1717).",["Disconnecteur CA (chauffage < 70 kW)","Vannes amont / aval","Entonnoir de vidange raccordé à l'égout"]],
    arrosage:["Robinet extérieur avec clapet anti-retour","Évite le retour d'eau polluée (tuyau dans une flaque, engrais) vers le réseau.",["Robinet de puisage avec disconnecteur d'extrémité (HA)","Robinet de purge antigel"]],
    filtre:["Filtre à tamis en tête d'installation","Arrête sable et particules avant les appareils.",["Filtre à tamis lavable","Vannes d'isolement"]]
   }[a.besoin];
   const warns=a.besoin==="remplissage"?["Le disconnecteur doit rester accessible et son évacuation raccordée à l'égout par entonnoir."]:[];
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Besoin",{pression:"Pression",calcaire:"Calcaire",remplissage:"Remplissage chauffage",arrosage:"Arrosage",filtre:"Filtration"}[a.besoin]],["Norme",a.besoin==="remplissage"||a.besoin==="arrosage"?"NF EN 1717":"DTU 60.1"],["Logement",a.logement==="maison"?"Maison":"Appartement"]],
    prod:T[2],
    elec:["Protection anti-pollution du réseau d'eau potable : NF EN 1717 (choix du dispositif selon le risque)","Remplissage du chauffage : disconnecteur obligatoire (type CA en dessous de 70 kW, BA selon le risque)","Après le compteur : clapet anti-retour","Chauffe-eau : groupe de sécurité NF EN 1487"],
    notes:[],warns};
  },
  problems:[
   {t:"Le disconnecteur coule",tags:["Eau / fuite"],ask:["En continu ou pendant le remplissage ?"],
    causes:[["Impureté sur un clapet","Écoulement continu","Démonter, nettoyer (filtre amont)"],["Pression aval > amont","Pendant le fonctionnement","Vérifier la pression du chauffage"]],prod:["Cartouche de disconnecteur","Filtre"]},
   {t:"Pression qui monte la nuit",tags:["Performance"],ask:["Réducteur installé ?"],
    causes:[["Réducteur qui fuit (siège usé)","Pression qui remonte à débit nul","Remplacer le réducteur"],["Dilatation du chauffe-eau","Pendant la chauffe","Vase d'expansion sanitaire"]],prod:["Réducteur de pression","Vase d'expansion sanitaire"]},
   {t:"Adoucisseur : eau toujours calcaire",tags:["Performance"],ask:["Sel dans le bac ?","Régénérations programmées ?"],
    causes:[["Bac à sel vide ou voûte de sel","Bac","Remettre du sel, casser la voûte"],["By-pass ouvert","Vanne","Fermer le by-pass"],["Réglage de dureté","Test de dureté","Régler la vanne de mélange"]],prod:["Sel","Kit test de dureté"]}
  ]
 },

 /* ---------- OUTILLAGE ---------- */
 mesure:{
  name:"Mesure & contrôle électrique",
  questions:[
   {id:"besoin",q:"Que veut faire le client ?",opts:[["vat","Vérifier l'absence de tension avant d'intervenir"],["depan","Dépanner (tension, continuité, résistance)"],["courant","Mesurer un courant sans couper"],["isol","Chercher un défaut d'isolement / tester une installation"],["terre","Mesurer la prise de terre"]]},
   {id:"usage",q:"Utilisateur ?",opts:[["pro","Électricien / pro"],["part","Particulier"]]},
   {id:"site",q:"Où ?",opts:[["log","Logement, tableau divisionnaire"],["tete","Tête d'installation, extérieur, compteur"]]}
  ],
  example:{besoin:"vat",usage:"pro",site:"log"},
  rec(a){
   const T={vat:["Vérificateur d'absence de tension (VAT)","Seul appareil reconnu pour la vérification d'absence de tension avant intervention (consignation)."],
    depan:["Multimètre numérique","Tension, continuité, résistance : tester une résistance de chauffe-eau, un fusible, un câble."],
    courant:["Pince ampèremétrique","Mesure le courant consommé sans couper le circuit."],
    isol:["Contrôleur d'isolement (et testeur d'installation)","Trouve le défaut qui fait sauter un différentiel ; un testeur multifonction contrôle aussi différentiels et terre."],
    terre:["Telluromètre / testeur de boucle","Mesure la résistance de la prise de terre."]}[a.besoin];
   const cat=a.site==="tete"?"CAT IV":"CAT III";
   const prod=[], notes=[], warns=[];
   if(a.besoin==="vat") {prod.push("VAT bipolaire conforme EN 61243-3");notes.push("Vérifier le VAT sur une source connue avant et après la mesure.");}
   if(a.besoin!=="vat") warns.push("Un multimètre ou un testeur sans contact ne remplace pas un VAT pour la consignation.");
   if(a.usage==="part"&&a.besoin==="isol") notes.push("Le contrôle d'isolement s'adresse surtout aux professionnels (mise hors tension obligatoire).");
   prod.push("Cordons de mesure et pointes de touche de même catégorie");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Catégorie de mesure",cat+" mini"],["Norme",a.besoin==="vat"?"EN 61243-3":"IEC / EN 61010"],["Utilisateur",a.usage==="pro"?"Professionnel":"Particulier"]],
    prod,
    elec:["VAT basse tension : EN 61243-3","Catégorie de mesure : CAT III dans le logement, CAT IV en tête d'installation et à l'extérieur","Consignation : séparer, condamner, identifier, vérifier l'absence de tension (VAT)","Les interventions nécessitent l'habilitation électrique adaptée"],
    notes,warns};
  },
  problems:[
   {t:"Le VAT ne s'allume pas / auto-test en défaut",tags:["Ne fonctionne pas","Sécurité"],safety:true,ask:["Piles changées ?","Chute récente ?"],
    causes:[["Piles faibles","Auto-test","Piles neuves, refaire l'auto-test"],["Appareil endommagé","Boîtier fissuré, cordon abîmé","Ne plus l'utiliser, le remplacer"]],prod:["Piles","VAT neuf"]},
   {t:"Mesures incohérentes au multimètre",tags:["Performance"],ask:["Calibre et position des cordons ?"],
    causes:[["Cordon dans la borne A (courant)","Mesure de tension impossible / fusible grillé","Cordon en borne V, changer le fusible interne"],["Piles faibles","Indicateur","Piles neuves"],["Cordons abîmés","Continuité des cordons","Cordons neufs"]],prod:["Cordons","Fusible de multimètre"]},
   {t:"La pince affiche zéro",tags:["Performance"],ask:["La pince entoure-t-elle un seul conducteur ?"],
    causes:[["Pince autour du câble complet (phase + neutre)","Les courants s'annulent","Entourer un seul conducteur"],["Calibre inadapté","Petit courant","Pince à petit calibre / position mA"]],prod:["Séparateur de ligne"]}
  ]
 },

 outils:{
  name:"Outillage électricien",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["main","Outillage à main (tournevis, pinces)"],["elecport","Électroportatif (perceuse, perforateur, rainureuse)"],["tirage","Tirage et préparation des câbles"],["caisse","Composer une caisse complète"]]},
   {id:"tension",q:"Travail à proximité de pièces sous tension ?",opts:[["oui","Oui / possible"],["non","Non, toujours consigné"]]},
   {id:"support",q:"Supports percés le plus souvent ?",opts:[["placo","Placo"],["beton","Béton, brique, pierre"]]}
  ],
  example:{besoin:"caisse",tension:"oui",support:"beton"},
  rec(a){
   const prod=[], notes=[], warns=[]; let title,why;
   if(a.besoin==="main"||a.besoin==="caisse"){prod.push("Tournevis isolés 1 000 V (plats, cruciformes, Pozidriv)","Pince universelle, coupante, à dénuder (isolées 1 000 V)","Tournevis de serrage dynamométrique pour les bornes du tableau");}
   if(a.besoin==="tirage"||a.besoin==="caisse"){prod.push("Tire-fils + lubrifiant","Dénudeur automatique, coupe-câble","Pince à sertir (embouts)");}
   if(a.besoin==="elecport"||a.besoin==="caisse"){prod.push(a.support==="beton"?"Perforateur SDS-plus + forets béton":"Perceuse-visseuse + forets","Scie cloche Ø 67 (boîtes) "+(a.support==="placo"?"placo":"béton / brique"),"Rainureuse ou saignée (avec aspiration)");}
   if(a.besoin==="caisse"){prod.push("VAT EN 61243-3","Niveau, mètre, cordeau / laser","Lampe frontale");}
   title={main:"Outillage à main isolé 1 000 V",elecport:"Électroportatif adapté au support",tirage:"Outillage de tirage et préparation",caisse:"Caisse complète d'électricien"}[a.besoin];
   why=a.tension==="oui"?"À proximité de pièces nues sous tension, seuls les outils isolés NF EN IEC 60900 protègent l'utilisateur.":"Même hors tension, les outils isolés sont la référence du métier.";
   if(a.support==="beton"&&a.besoin!=="main") warns.push("Saignées et perçages dans le béton : poussière de silice — aspiration + masque FFP2/FFP3.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Outils isolés","1 000 V AC / 1 500 V DC"],["Norme","NF EN IEC 60900"],["Support","" + (a.support==="beton"?"Béton / brique":"Placo")]],
    prod,
    elec:["Outils isolés pour travaux au voisinage de la tension : NF EN IEC 60900 (1 000 V AC, 1 500 V DC), double triangle","Vérifier l'isolant avant chaque usage : un outil fendu ou abîmé est retiré","Serrage des bornes au couple indiqué par le fabricant","L'outillage ne remplace pas la consignation"],
    notes,warns};
  },
  problems:[
   {t:"Isolant d'un outil abîmé",tags:["Sécurité"],safety:true,ask:["Fissure, coupure, isolant décollé ?"],
    causes:[["Usure, chute, chaleur","Inspection visuelle","Retirer l'outil, le remplacer par un modèle 1 000 V"]],prod:["Outil isolé neuf"]},
   {t:"Le perforateur ne frappe plus",tags:["Ne fonctionne pas"],ask:["Mode perçage seul sélectionné ?","Foret SDS adapté ?"],
    causes:[["Mauvais mode","Sélecteur","Mode percussion"],["Charbons usés","Étincelles, perte de puissance","Charbons de remplacement"],["Graisse de foret absente","Emmanchement sec","Graisser l'emmanchement SDS"]],prod:["Charbons","Graisse SDS","Forets"]},
   {t:"Batterie d'outil qui ne tient plus",tags:["Performance"],ask:["Âge de la batterie ?"],
    causes:[["Batterie usée","Autonomie en baisse","Batterie neuve de même tension"],["Chargeur défectueux","Voyant de charge","Chargeur de remplacement"]],prod:["Batterie","Chargeur"]}
  ]
 },

 /* ---------- DROGUERIE, FIXATION ET CARRELAGE ---------- */
 fixation:{
  name:"Fixation & chevilles",
  questions:[
   {id:"support",q:"Support ?",opts:[["placo","Placo / cloison creuse"],["brique","Brique creuse"],["plein","Béton / brique pleine / pierre"],["bois","Bois"]]},
   {id:"charge",q:"Charge à fixer ?",opts:[["legere","Légère (cadre, applique, boîte)"],["moyenne","Moyenne (radiateur, étagère, meuble haut)"],["lourde","Lourde (chauffe-eau, bâti, unité de clim)"]]},
   {id:"ext",q:"Intérieur ou extérieur ?",opts:[["int","Intérieur"],["ext","Extérieur / humide"]]}
  ],
  example:{support:"placo",charge:"moyenne",ext:"int"},
  rec(a){
   const M={
    placo:{legere:"Cheville à expansion pour plaque de plâtre (type Molly) ou autoforeuse",moyenne:"Cheville métallique à expansion (type Molly) — ou fixation dans les montants / renfort",lourde:"Ne pas fixer sur le seul parement : renfort bois dans la cloison, bâti autoportant ou fixation au sol"},
    brique:{legere:"Cheville nylon universelle longue",moyenne:"Cheville longue pour corps creux ou scellement chimique avec tamis",lourde:"Scellement chimique avec tamis + tige filetée"},
    plein:{legere:"Cheville nylon à expansion",moyenne:"Cheville nylon à expansion ou cheville métallique",lourde:"Goujon d'ancrage ou scellement chimique"},
    bois:{legere:"Vis à bois directe",moyenne:"Vis à bois de diamètre adapté (avant-trou)",lourde:"Tire-fond ou boulons traversants"}
   }[a.support][a.charge];
   const warns=[],notes=[];
   if(a.support==="placo"&&a.charge!=="legere") warns.push("Respecter la charge admissible indiquée par le fabricant de chevilles (et l'ETE pour les ancrages).");
   if(a.charge==="lourde") notes.push("Charges lourdes (chauffe-eau, bâti) : suivre la notice de l'appareil et utiliser des ancrages avec Évaluation Technique Européenne (ETE).");
   if(a.ext==="ext") notes.push("Extérieur : visserie inox ou zinguée résistante à la corrosion.");
   return {title:M,why:"Le choix dépend d'abord du support, puis de la charge.",normTitle:"Règles et normes",
    kv:[["Support",{placo:"Plaque de plâtre",brique:"Brique creuse",plein:"Support plein",bois:"Bois"}[a.support]],["Charge",{legere:"Légère",moyenne:"Moyenne",lourde:"Lourde"}[a.charge]],["Visserie",a.ext==="ext"?"Inox / zinguée":"Acier zingué"]],
    prod:[a.support==="placo"?"Pince à expansion pour chevilles Molly":"Foret adapté au support (béton, brique, bois)","Vis de longueur adaptée (épaisseur à fixer + cheville)"],
    elec:["Ancrages structurels : choisir des chevilles avec Évaluation Technique Européenne (ETE)","Charge admissible : celle du fabricant, selon le support","Brique creuse : perçage sans percussion","Chauffe-eau, bâti, unité de clim : fixation selon la notice de l'appareil"],
    notes,warns};
  },
  problems:[
   {t:"La cheville tourne dans le trou",tags:["Performance"],ask:["Diamètre de foret ?","Perçage en percussion dans de la brique creuse ?"],
    causes:[["Trou trop large","Foret trop gros, percussion","Cheville plus grosse ou scellement chimique"],["Mauvaise cheville pour le support","Support creux","Cheville pour corps creux"]],prod:["Chevilles adaptées","Scellement chimique"]},
   {t:"Fixation qui s'arrache du placo",tags:["Sécurité"],safety:true,ask:["Poids de l'objet ?"],
    causes:[["Charge trop lourde pour la plaque","Poids > charge admissible","Renfort ou fixation au montant"]],prod:["Chevilles métalliques","Renfort bois"]}
  ]
 },

 carrelage:{
  name:"Colle, joint & étanchéité",
  questions:[
   {id:"lieu",q:"Où ?",opts:[["mursec","Mur intérieur sec"],["sdb","Salle de bain / douche"],["sol","Sol intérieur"],["ext","Extérieur / terrasse"]]},
   {id:"format",q:"Format des carreaux ?",opts:[["petit","Petit / moyen (< 60 cm)"],["grand","Grand format (≥ 60 cm)"]]},
   {id:"support",q:"Support ?",opts:[["neuf","Neuf (enduit, chape, plaque)"],["ancien","Ancien carrelage (rénovation)"],["chauffant","Plancher chauffant"]]}
  ],
  example:{lieu:"sdb",format:"grand",support:"ancien"},
  rec(a){
   const c2=a.format==="grand"||a.support!=="neuf"||a.lieu==="ext"||a.lieu==="sol";
   const prod=[], notes=[], warns=[];
   const title=c2?"Mortier-colle amélioré C2":"Mortier-colle C1";
   const why=c2?"Adhérence renforcée : nécessaire en rénovation sur ancien carrelage, en grand format, au sol chauffant ou en extérieur.":"Colle standard suffisante pour un mur intérieur sec en petit format.";
   if(a.lieu==="sdb") {prod.push("Système de protection à l'eau sous carrelage (SPEC) en zone douche","Bandes d'angle et manchettes d'étanchéité","Mastic sanitaire silicone anti-moisissure");warns.push("Le carreau, la colle et le joint ne sont pas étanches : SPEC obligatoire sur les zones exposées à l'eau.");}
   if(a.support==="ancien") prod.push("Primaire d'accrochage pour ancien carrelage");
   if(a.format==="grand") notes.push("Grand format : double encollage et peigne adapté.");
   prod.push(a.lieu==="ext"||a.lieu==="sdb"?"Joint hydrofuge (ou époxy en zone très exposée)":"Joint ciment standard","Croisillons / système de nivellement","Peigne cranté adapté au format");
   return {title,why,normTitle:"Règles et normes (DTU 52.2)",
    kv:[["Colle",c2?"C2 (améliorée)":"C1"],["Norme colle","NF EN 12004"],["Étanchéité",a.lieu==="sdb"?"SPEC requis":"Selon support"]],
    prod,
    elec:["Pose collée : NF DTU 52.2 (adéquation support / colle / carrelage)","Colles : NF EN 12004, classes C1 et C2 (améliorée)","Zones exposées à l'eau : SPEC (résine certifiée ou natte sous Avis Technique)","Douche zéro ressaut : pente ≥ 1 % et étanchéité dans l'espace douche"],
    notes,warns};
  },
  problems:[
   {t:"Carreaux qui sonnent creux ou se décollent",tags:["Performance"],ask:["Colle C1 ou C2 ?","Support ancien carrelage ?"],
    causes:[["Colle inadaptée (C1 sur support difficile)","Type de colle","Repose en C2 avec primaire"],["Encollage insuffisant","Peu de colle au dos","Double encollage"],["Pas de joint de fractionnement","Grandes surfaces","Prévoir les joints de fractionnement"]],prod:["Colle C2","Primaire"]},
   {t:"Joint silicone noirci",tags:["Eau / fuite"],ask:["Âge du joint ?"],
    causes:[["Moisissures","Taches noires","Retirer, nettoyer, refaire au mastic sanitaire anti-moisissure"]],prod:["Mastic sanitaire","Décolleur de silicone"]},
   {t:"Joints de carrelage qui se creusent",tags:["Performance"],ask:["Zone humide ?"],
    causes:[["Joint ciment poreux","Zone de douche","Joint hydrofuge ou époxy"]],prod:["Joint époxy","Grattoir à joints"]}
  ]
 },

 /* ---------- PROTECTION INDIVIDUELLE ---------- */
 epielec:{
  name:"EPI électricien",
  questions:[
   {id:"travail",q:"Type d'intervention ?",opts:[["consigne","Hors tension (après consignation)"],["voisinage","Au voisinage de pièces sous tension"],["manoeuvre","Manœuvres, remplacement de fusibles"]]},
   {id:"tension",q:"Tension ?",opts:[["bt","Basse tension (logement, ≤ 1 000 V)"],["tbt","Très basse tension seulement"]]},
   {id:"pv",q:"Photovoltaïque (courant continu) ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{travail:"voisinage",tension:"bt",pv:"non"},
  rec(a){
   const prod=[],notes=[],warns=[];
   prod.push("Gants isolants classe 0 (1 000 V AC) + sous-gants coton + surgants cuir","Écran facial anti-UV / arc (EN 166)","VAT EN 61243-3","Outils isolés 1 000 V (NF EN IEC 60900)");
   if(a.travail==="consigne") prod.push("Kit de consignation : cadenas, condamnateur de disjoncteur, pancarte");
   if(a.travail!=="consigne") prod.push("Nappe isolante, tapis isolant");
   prod.push("Chaussures de sécurité EN ISO 20345 (isolantes EN 50321 en option)","Casque isolant EN 50365 si risque de contact tête");
   if(a.pv==="oui") notes.push("Photovoltaïque : les panneaux produisent dès qu'il y a de la lumière ; matériel et gants valables en courant continu (classe 0 : 1 500 V DC).");
   warns.push("Gants isolants : test à l'air et contrôle visuel avant chaque utilisation ; contrôle diélectrique périodique (6 ou 12 mois selon usage).");
   return {title:a.tension==="tbt"?"Kit de base (outils isolés + VAT)":"Kit EPI électricien basse tension",why:"Ce kit protège contre le contact direct et l'arc électrique ; il complète la consignation, il ne la remplace pas.",normTitle:"Règles et normes",
    kv:[["Gants isolants","Classe 0 · EN 60903"],["Écran facial","EN 166"],["VAT","EN 61243-3"]],
    prod,
    elec:["Gants isolants EN 60903 : classe 00 = 500 V AC, classe 0 = 1 000 V AC (1 500 V DC)","Outils isolés NF EN IEC 60900","Casque isolant EN 50365 ; chaussures isolantes EN 50321","Travaux électriques : habilitation électrique (NF C 18-510)"],
    notes,warns};
  },
  problems:[
   {t:"Gants isolants : comment les vérifier ?",tags:["Sécurité"],safety:true,ask:["Date du dernier contrôle diélectrique ?","Stockage à l'abri de la lumière et de la chaleur ?"],
    causes:[["Trou, coupure, gonflement","Test à l'air (gonfler et rouler le gant)","Gant percé : le jeter"],["Contrôle périodique dépassé","Date sur le gant / registre","Faire contrôler ou remplacer"]],prod:["Gants classe 0","Housse de rangement","Talc"]},
   {t:"Écran facial rayé ou fissuré",tags:["Sécurité"],ask:["Vision gênée ?"],
    causes:[["Usure","Rayures","Visière de remplacement"]],prod:["Visière de remplacement"]}
  ]
 },

 epichantier:{
  name:"EPI chantier",
  questions:[
   {id:"risque",q:"Risque principal ?",opts:[["general","Chantier général"],["poussiere","Poussière (saignées, ponçage, découpe)"],["bruit","Bruit (perforateur, meuleuse)"],["hauteur","Travail en hauteur"],["chimique","Produits chimiques (décapant, colle)"]]},
   {id:"sol",q:"Sol / conditions ?",opts:[["sec","Intérieur sec"],["humide","Extérieur, humide"]]}
  ],
  example:{risque:"poussiere",sol:"sec"},
  rec(a){
   const prod=["Chaussures de sécurité "+(a.sol==="humide"?"S3 (imperméables, anti-perforation)":"S1P (anti-perforation)")+" — EN ISO 20345","Lunettes de protection EN 166","Gants de manutention EN 388"];
   const notes=[],warns=[]; let title="Pack EPI chantier",why="Protection de base des pieds, des yeux et des mains.";
   if(a.risque==="poussiere"){title="Protection respiratoire + EPI de base";why="Les saignées et découpes dans le béton dégagent de la silice : masque filtrant et aspiration.";prod.unshift("Masque FFP2 (FFP3 pour silice / poussières fines) — EN 149");}
   if(a.risque==="bruit"){title="Protection auditive + EPI de base";why="Perforateur et meuleuse dépassent vite les seuils de bruit.";prod.unshift("Bouchons (EN 352-2) ou casque antibruit (EN 352-1)");}
   if(a.risque==="hauteur"){title="Protection antichute + EPI de base";why="Au-delà de la protection collective (garde-corps, PIRL), le harnais est relié à un point d'ancrage.";prod.unshift("Casque de chantier EN 397","Harnais antichute EN 361 + longe / antichute");warns.push("Le harnais suppose une formation et un point d'ancrage adapté.");}
   if(a.risque==="chimique"){title="Protection chimique + EPI de base";why="Gants et lunettes adaptés aux produits (voir la fiche de données de sécurité).";prod.unshift("Gants de protection chimique EN 374");}
   if(a.sol==="humide") prod.push("Vêtement haute visibilité EN ISO 20471 si circulation");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Chaussures",a.sol==="humide"?"S3":"S1P"],["Yeux","EN 166"],["Mains","EN 388"]],
    prod,
    elec:["Chaussures de sécurité EN ISO 20345 (embout 200 J ; révision 2022 des marquages)","Casque de chantier EN 397 (chute d'objets) ≠ casquette anti-heurt EN 812","Masques filtrants EN 149 : FFP1, FFP2, FFP3","Protections auditives EN 352 ; gants EN 388 / EN 374 / EN 407"],
    notes,warns};
  },
  problems:[
   {t:"Masque FFP qui laisse passer l'air",tags:["Sécurité"],ask:["Barbe ?","Pince-nez ajusté ?"],
    causes:[["Mauvais ajustement","Test d'étanchéité à l'inspiration","Ajuster le pince-nez, autre taille"],["Masque saturé ou usage unique (NR) réutilisé","Respiration difficile","Masque neuf"]],prod:["Masques FFP2 / FFP3"]},
   {t:"Chaussures inconfortables",tags:["Performance"],ask:["Pointure et largeur ?"],
    causes:[["Embout trop étroit","Douleurs aux orteils","Modèle largeur adaptée, embout composite"]],prod:["Semelles de confort","Chaussures S1P / S3"]}
  ]
 },

 /* ---------- PIÈCES DÉTACHÉES ---------- */
 pdce:{
  name:"Pièces chauffe-eau & chauffage",
  questions:[
   {id:"appareil",q:"Appareil ?",opts:[["ce","Chauffe-eau électrique"],["chaud","Chaudière gaz"],["pac","Pompe à chaleur"],["rad","Radiateur électrique"]]},
   {id:"symptome",q:"Panne constatée ?",opts:[["pas","Ne chauffe plus"],["fuite","Fuit"],["disj","Fait disjoncter"],["code","Affiche un code erreur"]]},
   {id:"plaque",q:"Plaque signalétique relevée ?",opts:[["oui","Oui (marque, modèle, n° de série)"],["non","Non"]]}
  ],
  example:{appareil:"ce",symptome:"disj",plaque:"oui"},
  rec(a){
   const P={
    ce:{pas:["Thermostat + sécurité thermique","Résistance (blindée ou stéatite, même puissance)"],fuite:["Joint de résistance / de trappe","Groupe de sécurité"],disj:["Résistance (en fuite à la masse) + joint"],code:["Carte / thermostat électronique (modèles électroniques)"]},
    chaud:{pas:["Électrode d'allumage / d'ionisation","Carte électronique (après diagnostic)"],fuite:["Soupape de sécurité 3 bar","Joints, vase d'expansion"],disj:["Circulateur, carte (après diagnostic)"],code:["Pièce selon le code de la notice (sonde, pressostat, ventilateur)"]},
    pac:{pas:["Sonde, carte ou résistance d'appoint selon diagnostic"],fuite:["Joints hydrauliques, soupape"],disj:["Résistance d'appoint, condensateur"],code:["Pièce selon le code (sonde, capteur de pression, carte)"]},
    rad:{pas:["Thermostat / carte (souvent remplacement de l'appareil)"],fuite:["—"],disj:["Résistance / élément chauffant"],code:["Carte électronique"]}
   }[a.appareil][a.symptome];
   const warns=[],notes=[];
   if(a.plaque==="non") warns.push("Sans plaque signalétique (marque, modèle, n° de série), impossible de garantir la bonne pièce : la faire relever ou photographier.");
   if(a.appareil==="chaud"||a.appareil==="pac") warns.push("Gaz et fluide frigorigène : intervention réservée à un professionnel qualifié.");
   notes.push("Toujours vérifier la référence d'origine (code fabricant) ou l'équivalence universelle validée.");
   return {title:P[0],why:"Pièce la plus probable pour cette panne ; à confirmer par un diagnostic.",normTitle:"Règles et normes",
    kv:[["Appareil",{ce:"Chauffe-eau",chaud:"Chaudière gaz",pac:"PAC",rad:"Radiateur"}[a.appareil]],["Panne",{pas:"Ne chauffe plus",fuite:"Fuite",disj:"Disjoncte",code:"Code erreur"}[a.symptome]],["Référence",a.plaque==="oui"?"Plaque relevée":"À relever"]],
    prod:P,
    elec:["Identifier la pièce par la plaque signalétique et la vue éclatée du fabricant","Résistance : même puissance, même type, même tension","Joints toujours neufs au remontage","Chauffe-eau : groupe de sécurité NF EN 1487 ; chaudière : disconnecteur NF EN 1717"],
    notes,warns};
  },
  problems:[
   {t:"Le client n'a pas la référence",tags:["Performance"],ask:["Photo de la plaque signalétique ?","Photo de la pièce démontée ?"],
    causes:[["Plaque illisible","Photo","Chercher par numéro de série chez le fabricant, ou mesurer la pièce (diamètre, puissance)"]],prod:[]},
   {t:"La pièce neuve ne règle pas la panne",tags:["Ne fonctionne pas"],ask:["Diagnostic fait avant achat ?"],
    causes:[["Mauvais diagnostic","Autre composant en cause","Diagnostic méthodique (voir la fiche dépannage de l'appareil)"]],prod:[]}
  ]
 },

 pdsan:{
  name:"Pièces sanitaire & robinetterie",
  questions:[
   {id:"piece",q:"Que cherche le client ?",opts:[["cartouche","Cartouche de mitigeur"],["chasse","Mécanisme de chasse / flotteur"],["joint","Joints"],["flexible","Flexible / douchette"],["bonde","Bonde / siphon"]]},
   {id:"marque",q:"Marque connue ?",opts:[["oui","Oui"],["non","Non"]]}
  ],
  example:{piece:"cartouche",marque:"non"},
  rec(a){
   const T={cartouche:["Cartouche céramique","Mesurer le diamètre (souvent 35 ou 40 mm), la hauteur et compter les cannelures de la tige ; idéalement apporter l'ancienne."],
    chasse:["Mécanisme de chasse / robinet flotteur","Repérer la marque du réservoir et le type de commande (poussoir, tirette, double touche)."],
    joint:["Assortiment de joints","Apporter l'ancien joint ou mesurer diamètre intérieur, extérieur et épaisseur."],
    flexible:["Flexible de douche / d'alimentation","Longueur et raccords (15/21, 12/17, M10) ; anti-torsion conseillé."],
    bonde:["Bonde / siphon","Diamètre de la bonde (Ø 60, 90…) et de l'évacuation (Ø 32 / 40)."]}[a.piece];
   const warns=a.marque==="non"?["Sans marque, demander l'ancienne pièce : les cotes doivent être identiques."]:[];
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Pièce",T[0]],["Marque",a.marque==="oui"?"Connue":"Inconnue"],["Conseil","Apporter l'ancienne pièce"]],
    prod:[a.piece==="cartouche"?"Graisse silicone alimentaire":"Pâte à joint / ruban PTFE",a.piece==="chasse"?"Joint de mécanisme":"Joints de rechange"],
    elec:["Couper l'eau et vider la conduite avant démontage","Graisse silicone alimentaire pour les joints en contact avec l'eau potable","Rinçage après intervention"],
    notes:[],warns};
  },
  problems:[
   {t:"La cartouche neuve ne rentre pas",tags:["Performance"],ask:["Diamètre et hauteur comparés ?"],
    causes:[["Cotes différentes","Comparaison avec l'ancienne","Cartouche aux mêmes cotes, ou adaptateur"]],prod:["Cartouche aux bonnes cotes"]},
   {t:"Fuite après remplacement d'un joint",tags:["Eau / fuite"],ask:["Joint graissé, bien positionné ?"],
    causes:[["Joint pincé ou mauvaise dimension","Démontage","Joint aux bonnes cotes, graisse silicone"]],prod:["Joints","Graisse silicone"]}
  ]
 }
});
Object.assign(KITS,{
 robinet:a=>({kit:{t:"Mitigeur livré avec ses flexibles et raccords",inc:["Mitigeur","Flexibles (monotrou) ou raccords excentrés (mural)","Fixations"]},groups:[
  ["Raccordement",[["Robinets d'arrêt (sous lavabo / évier)","2","C"],["Flexibles inox (si non fournis)","2","N"],["Raccords excentrés + rosaces",a.pose==="mural"?"2":"—",a.pose==="mural"?"N":"O"],["Ruban PTFE / pâte d'étanchéité","1","C"]]],
  ["Selon le poste",[["Ensemble de douche (barre, flexible, douchette)",a.poste==="douche"||a.poste==="bain"?"1":"—",a.poste==="douche"||a.poste==="bain"?"C":"O"],["Bonde / vidage clic-clac",a.poste==="lavabo"?"1":"—",a.poste==="lavabo"?"C":"O"],["Réducteur de pression",a.pression==="forte"?"1":"—",a.pression==="forte"?"N":"O"]]]]}),
 wc:a=>({kit:{t:a.type==="suspendu"?"Pack bâti-support + cuvette suspendue + plaque de commande":"Pack WC complet (cuvette + réservoir + mécanisme + abattant)",inc:["Cuvette","Réservoir / bâti","Mécanisme","Abattant"]},groups:[
  ["Raccordement",[["Pipe ou manchon WC Ø 100","1","N"],["Robinet d'arrêt WC","1","N"],["Flexible d'alimentation WC","1","N"],["Kit de fixation au sol / au mur","1","N"],["Mastic sanitaire","1","C"]]],
  ["Selon l'installation",[["Plaques de plâtre hydrofuges (habillage du bâti)",a.type==="suspendu"?"selon surface":"—",a.type==="suspendu"?"N":"O"],["Broyeur + alimentation électrique avec terre",a.type==="broyeur"||a.evac==="loin"?"1":"—",a.type==="broyeur"||a.evac==="loin"?"N":"O"],["Barre d'appui",a.pmr==="oui"?"1":"—",a.pmr==="oui"?"C":"O"]]]]}),
 douche:a=>({kit:{t:a.type==="italienne"?"Kit receveur à carreler + siphon + étanchéité":a.type==="receveur"?"Receveur + bonde + paroi":"Baignoire + vidage + tablier",inc:a.type==="italienne"?["Receveur à carreler ou forme de pente","Siphon / caniveau","Kit d'étanchéité"]:["Receveur ou baignoire","Bonde / vidage"]},groups:[
  ["Étanchéité",[["SPEC (résine ou natte) + bandes d'angle",a.type==="baignoire"?"pourtour":"zone douche","N"],["Mastic sanitaire silicone anti-moisissure","1","N"]]],
  ["Évacuation",[["Tube PVC Ø 40 + raccords + colle","longueur","N"],["Siphon / bonde extra-plate (si peu de hauteur)",a.evac==="mur"?"1":"—",a.evac==="mur"?"C":"O"]]],
  ["Finition",[["Mitigeur ou colonne de douche","1","C"],["Colle carrelage C2 + joint hydrofuge",a.type==="italienne"?"selon surface":"—",a.type==="italienne"?"N":"O"]]]]}),
 raccords:a=>({kit:{t:"Lot raccords + accessoires de pose",inc:["Raccords","Bagues / olives","Outillage de préparation"]},groups:[
  ["Raccords",[["Raccord ou passerelle adapté aux deux tubes","selon besoin","N"],["Joints, olives ou bagues de rechange","1 lot","C"]]],
  ["Préparation",[["Coupe-tube","1","C"],["Ébavureur / calibreur",a.neuf==="cuivre"?"—":"1",a.neuf==="cuivre"?"O":"C"],["Filasse + pâte ou fil d'étanchéité (filetages)","1","C"]]]]}),
 vannes:a=>({kit:{t:a.besoin==="nourrice"?"Nourrice équipée (vannes + supports)":"Vanne + raccords d'adaptation",inc:["Vanne / collecteur","Raccords","Étanchéité"]},groups:[
  ["Matériel",[[a.besoin==="nourrice"?"Collecteur "+a.nb+" départs (1 eau froide + 1 eau chaude)":"Vanne / robinet choisi",a.besoin==="nourrice"?"2":"1","N"],["Raccords mâle-femelle / mamelons","selon besoin","C"],["Clapet anti-retour",a.besoin==="exterieur"||a.besoin==="compteur"?"1":"—",a.besoin==="exterieur"||a.besoin==="compteur"?"N":"O"]]],
  ["Pose",[["Filasse + pâte ou fil d'étanchéité","1","C"],["Joints plats neufs","1 lot","C"],["Calorifuge / robinet de purge",a.gel==="oui"?"1":"—",a.gel==="oui"?"C":"O"]]]]}),
 traitement:a=>({kit:{t:a.pb==="calcaire"?"Adoucisseur prêt à poser":"Filtre + cartouches",inc:["Appareil","Raccordement","Consommables"]},groups:[
  ["Appareil",[[a.pb==="calcaire"?"Adoucisseur (volume selon dureté)":a.pb==="particules"?"Filtre à tamis / cartouche":a.pb==="gout"?"Filtre charbon actif":"Osmoseur sous évier","1","N"],["Vannes d'isolement + by-pass","1 lot","N"]]],
  ["Consommables",[[a.pb==="calcaire"?"Sel en pastilles (sac 25 kg)":"Cartouches de rechange",a.pb==="calcaire"?"2":"2","C"],["Kit de mesure de dureté","1",a.pb==="calcaire"?"C":"O"],["Filtre à tamis en amont",a.pb==="calcaire"?"1":"—",a.pb==="calcaire"?"C":"O"]]]]}),
 gaz:a=>({kit:{t:"Raccordement d'appareil prêt à poser",inc:["Flexible / détendeur","Joints","Contrôle de fuite"]},groups:[
  ["Raccordement",[[a.type==="naturel"?"Flexible inox gaz naturel NF":"Flexible inox butane-propane NF","1","N"],[a.type==="naturel"?"—":"Détendeur "+a.type+(a.type==="butane"?" 28 mbar":" 37 mbar"),a.type==="naturel"?"—":"1",a.type==="naturel"?"O":"C"],["Joints gaz neufs","1 lot","N"]]],
  ["Sécurité",[["Bombe de détection de fuite","1","C"],["Robinet de commande à obturation automatique","1","C"],["Inverseur automatique",a.type==="propane"?"1":"—","O"]]]]}),
 exterieur:a=>({kit:{t:{pluie:"Kit récupération d'eau de pluie",videcave:"Pompe de relevage équipée",arrosage:"Kit arrosage",gouttiere:"Lot gouttière",puisage:"Robinet extérieur équipé"}[a.besoin],inc:["Matériel principal","Raccords","Protection"]},groups:[
  ["Matériel",[[{pluie:a.usage==="maison"?"Cuve enterrée + pompe":"Récupérateur aérien",videcave:"Pompe vide-cave avec flotteur",arrosage:"Tuyau + raccords rapides",gouttiere:"Gouttière + descente",puisage:"Robinet de puisage"}[a.besoin],"1","N"],[{pluie:"Collecteur filtrant",videcave:"Clapet anti-retour",arrosage:"Programmateur",gouttiere:"Crapaudine",puisage:"Clapet anti-retour HA"}[a.besoin],"1","C"]]],
  ["Compléments",[["Plaques « Eau non potable »",a.besoin==="pluie"&&a.usage==="maison"?"lot":"—",a.besoin==="pluie"&&a.usage==="maison"?"N":"O"],["Vanne de purge intérieure",a.gel==="oui"?"1":"—",a.gel==="oui"?"C":"O"],["Colliers / supports","selon besoin","C"]]]]}),
 etancheite:a=>({kit:{t:"Lot étanchéité",inc:["Produit d'étanchéité","Joints","Nettoyant"]},groups:[
  ["Étanchéité",[[a.raccord==="plat"?"Joints neufs au bon diamètre":a.raccord==="fini"?"Silicone sanitaire":a.fluide==="gaz"?"Fil / ruban certifié gaz":"Filasse + pâte ou fil téflonné","1","N"],["Brosse métallique / nettoyant","1","C"],["Lissoir",a.raccord==="fini"?"1":"—","O"]]]]}),
 alim:a=>({kit:{t:a.projet==="neuf"?"Kit nourrice + tubes + raccords":"Couronne de tube + raccords",inc:["Tube","Raccords","Fixations"]},groups:[
  ["Tube et raccords",[[{per:"PER sous gaine (bleue / rouge)",multi:"Multicouche",cuivre:"Cuivre"}[a.mat],"longueur + 10 %","N"],[{per:"Raccords à glissement ou à sertir PER",multi:"Raccords à sertir ou à glissement multicouche",cuivre:"Raccords à souder / à compression"}[a.mat],"selon plan","N"],["Colliers / clips de fixation","selon longueur","N"]]],
  ["Outillage",[[{per:"Pince à glissement ou sertisseuse",multi:"Sertisseuse + mâchoires au bon profil",cuivre:"Chalumeau, brasure, décapant"}[a.mat],"1","C"],["Coupe-tube / ébavureur","1","C"],["Cintreuse (multicouche, cuivre)",a.mat==="per"?"—":"1",a.mat==="per"?"O":"C"]]],
  ["Protection",[["Vanne d'arrêt par départ / nourrice",a.projet==="neuf"?"1 lot":"1","N"],["Manchon isolant (eau chaude, local froid)","longueur","C"]]]]}),
 evac:a=>({kit:{t:"Lot évacuation PVC (tube + raccords + colle)",inc:["Tube PVC","Coudes, tés","Colle + décapant"]},groups:[
  ["Évacuation",[["Tube PVC Ø "+{lavabo:32,evier:40,bain:40,wc:100,groupe:50}[a.app],"longueur + 10 %","N"],["Coudes 45° / 87°30, tés, manchons","selon tracé","N"],["Décapant PVC","1","N"],["Colle PVC","1","N"],["Colliers de fixation","selon longueur","N"]]],
  ["Accessoires",[["Siphon",a.app==="lavabo"||a.app==="evier"?"1":"—",a.app==="lavabo"||a.app==="evier"?"N":"O"],["Clapet aérateur",a.vent==="non"?"1":"—",a.vent==="non"?"C":"O"],["Bouchon de dégorgement / tampon de visite","1","C"]]]]}),
 protec:a=>({kit:{t:"Ensemble prêt à poser (organe + vannes)",inc:["Organe de protection","Vannes d'isolement"]},groups:[
  ["Installation",[["Vannes d'isolement amont / aval","2","N"],["Filtre à tamis en amont","1","C"],["Manomètre","1","C"],["Entonnoir de vidange raccordé à l'égout",a.besoin==="remplissage"?"1":"—",a.besoin==="remplissage"?"N":"O"],["By-pass (adoucisseur)",a.besoin==="calcaire"?"1":"—",a.besoin==="calcaire"?"N":"O"]]]]}),
 mesure:a=>({kit:{t:"Kit de mesure (appareil + cordons + housse)",inc:["Appareil","Cordons","Housse"]},groups:[
  ["Accessoires",[["Cordons et pointes de touche (CAT III / IV)","1 jeu","N"],["Piles de rechange","1","C"],["Housse de protection","1","C"],["Kit de consignation (cadenas, condamnateur)",a.besoin==="vat"?"1":"—",a.besoin==="vat"?"C":"O"]]]]}),
 outils:a=>({kit:{t:"Caisse d'électricien pré-composée (outils isolés 1 000 V)",inc:["Tournevis isolés","Pinces isolées","Dénudeur","Caisse"]},groups:[
  ["Sécurité",[["VAT EN 61243-3","1","N"],["Gants isolants classe 0",a.tension==="oui"?"1 paire":"—",a.tension==="oui"?"N":"O"],["Masque FFP2/FFP3 + lunettes (perçage, saignées)",a.support==="beton"?"1":"—",a.support==="beton"?"N":"O"]]],
  ["Consommables",[["Forets / scies cloches Ø 67",a.support==="beton"?"béton":"placo","C"],["Embouts de câblage","1 lot","C"],["Bornes à levier","1 lot","C"]]]]}),
 fixation:a=>({kit:{t:"Coffret de chevilles assorties + vis",inc:["Chevilles","Vis"]},groups:[
  ["Pose",[["Foret adapté ("+{placo:"métal / bois",brique:"brique, sans percussion",plein:"béton",bois:"bois"}[a.support]+")","1","N"],["Pince à expansion (chevilles Molly)",a.support==="placo"?"1":"—",a.support==="placo"?"N":"O"],["Scellement chimique + tamis + tige filetée",a.charge==="lourde"&&a.support!=="bois"&&a.support!=="placo"?"1":"—",a.charge==="lourde"&&a.support!=="bois"&&a.support!=="placo"?"N":"O"],["Renfort bois / bâti",a.charge==="lourde"&&a.support==="placo"?"1":"—",a.charge==="lourde"&&a.support==="placo"?"N":"O"]]]]}),
 carrelage:a=>({kit:{t:"Kit douche étanche (SPEC + bandes + colle)",inc:["Résine ou natte d'étanchéité","Bandes d'angle","Manchettes"]},groups:[
  ["Pose",[["Mortier-colle "+(a.format==="grand"||a.support!=="neuf"||a.lieu==="ext"||a.lieu==="sol"?"C2":"C1"),"selon surface","N"],["Primaire d'accrochage",a.support==="ancien"?"selon surface":"—",a.support==="ancien"?"N":"O"],["Peigne cranté adapté au format","1","C"],["Croisillons / nivellement","1 lot","C"]]],
  ["Joints et étanchéité",[["SPEC + bandes d'angle",a.lieu==="sdb"?"zone douche":"—",a.lieu==="sdb"?"N":"O"],["Joint "+(a.lieu==="sdb"||a.lieu==="ext"?"hydrofuge / époxy":"ciment"),"selon surface","N"],["Mastic sanitaire silicone",a.lieu==="sdb"?"1":"—",a.lieu==="sdb"?"N":"O"]]]]}),
 epielec:a=>({kit:{t:"Kit électricien BT (gants classe 0 + écran + VAT + outils isolés)",inc:["Gants isolants classe 0","Sous-gants","Écran facial","VAT","Mallette"]},groups:[
  ["Compléments",[["Surgants cuir (protection mécanique des gants isolants)","1 paire","N"],["Housse / boîte de rangement des gants","1","C"],["Kit de consignation (cadenas, condamnateur, pancarte)","1",a.travail==="consigne"?"N":"C"],["Nappe isolante",a.travail!=="consigne"?"1":"—",a.travail!=="consigne"?"C":"O"]]]]}),
 epichantier:a=>({kit:{t:"Pack EPI chantier (chaussures + lunettes + gants + masque)",inc:["Chaussures","Lunettes","Gants","Masques"]},groups:[
  ["Compléments",[["Masques FFP2 / FFP3 (boîte)",a.risque==="poussiere"?"1":"—",a.risque==="poussiere"?"N":"O"],["Bouchons / casque antibruit",a.risque==="bruit"?"1":"—",a.risque==="bruit"?"N":"O"],["Harnais + longe + casque",a.risque==="hauteur"?"1":"—",a.risque==="hauteur"?"N":"O"],["Gants chimiques EN 374",a.risque==="chimique"?"1":"—",a.risque==="chimique"?"N":"O"],["Gilet haute visibilité",a.sol==="humide"?"1":"—","O"]]]]}),
 pdce:a=>({kit:{t:"Kit de réparation fabricant (pièce + joints)",inc:["Pièce d'origine","Joints neufs"]},groups:[
  ["À prévoir",[["Joint neuf (trappe, résistance, raccords)","1","N"],["Graisse silicone / pâte à joint","1","C"],["Groupe de sécurité (si ancien ou entartré)",a.appareil==="ce"?"1":"—",a.appareil==="ce"?"C":"O"],["Anode de remplacement",a.appareil==="ce"?"1":"—","O"]]]]}),
 pdsan:a=>({kit:{t:"Kit de réparation (pièce + joints + graisse)",inc:["Pièce","Joints","Graisse silicone"]},groups:[
  ["À prévoir",[["Joints de rechange","1 lot","C"],["Graisse silicone alimentaire","1","C"],["Ruban PTFE","1","O"]]]]})
});
const ALLTAGS=["Ne fonctionne pas","Disjoncte","Performance","Bruit","Eau / fuite","Code erreur","Programmation","Sécurité"];
const P={
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
 fan:'<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2 0 3 2 1 4l-3 3"/><path d="M14 12c4 0 7 1 7 4 0 2-2 3-4 1l-3-3"/><path d="M12 14c0 4-1 7-4 7-2 0-3-2-1-4l3-3"/><path d="M10 12c-4 0-7-1-7-4 0-2 2-3 4-1l3 3"/>',
 snow:'<path d="M12 2v20"/><path d="m4.9 6.5 14.2 11"/><path d="m19.1 6.5-14.2 11"/><path d="m9 4 3 2 3-2"/><path d="m9 20 3-2 3 2"/>',
 rad:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14"/><path d="M11 5v14"/><path d="M15 5v14"/><path d="M5 22v-3"/><path d="M19 22v-3"/>',
 waves:'<path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 18h18"/>',
 drop:'<path d="M12 2.7c3 4 6 7.3 6 11.3a6 6 0 0 1-12 0c0-4 3-7.3 6-11.3z"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 plug:'<path d="M9 2v6"/><path d="M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
 shield:'<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
 socket:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 10v4"/><path d="M14 10v4"/>',
 cable:'<path d="M4 3v6a3 3 0 0 0 3 3h10a3 3 0 0 1 3 3v6"/><path d="M2 3h4"/><path d="M18 21h4"/>',
 bulb:'<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
 sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
 chev:'<path d="m6 9 6 6 6-6"/>', chevr:'<path d="m9 6 6 6-6 6"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
 box:'<path d="m21 8-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
 alert:'<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
 check:'<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
 dot:'<circle cx="12" cy="12" r="3"/>',
 vplay:'<path d="M7 4.5v15l12-7.5z"/>',vrec:'<circle cx="12" cy="12" r="6" fill="currentColor"/>',vdl:'<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
 valve:'<path d="M2 12h5M17 12h5"/><path d="M7 8v8l10-8v8z"/><path d="M12 12V6"/><path d="M9 6h6"/>',
 flame:'<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-3 3 0-3-2-5-3-7-1 4-4 6-4 13 0 4 3 7 7 7z"/>',
 rain:'<path d="M7 15a5 5 0 1 1 1-9.9A6 6 0 0 1 19 9a4 4 0 0 1-1 6"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
 pipe:'<path d="M4 20v-5a5 5 0 0 1 5-5h5V4"/><path d="M11 4h6"/><path d="M14 10h6v4"/>',
 rss:'<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
 helmet:'<path d="M2 18h20"/><path d="M4 18v-2a8 8 0 0 1 16 0v2"/><path d="M10 8V5h4v3"/>',
 spray:'<path d="M7 9h6v12H7z"/><path d="M8 9V6h4v3"/><path d="M16 4h.01M19 4h.01M19 7h.01M16 7h.01"/>',
 puzzle:'<path d="M9 4h3a2 2 0 1 1 4 0h3v5a2 2 0 1 0 0 4v5h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 1 0-4V4z"/>',
 back:'<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
 faucet:'<path d="M4 10h9a3 3 0 0 1 3 3v2"/><path d="M9 10V6"/><path d="M6 6h6"/><path d="M16 18v2"/>',
 toilet:'<path d="M6 3h6v7H6z"/><path d="M4 10h14a5 5 0 0 1-5 5H9l1 6h5l-1-6"/>',
 shower:'<path d="M4 21V8a4 4 0 0 1 8 0"/><path d="M9 8h6"/><path d="M10 12v.01M13 12v.01M16 12v.01M11.5 15v.01M14.5 15v.01M13 18v.01"/>',
 drain:'<path d="M4 3v8a4 4 0 0 0 4 4h12"/><path d="M8 3H2"/><path d="M20 12v6"/>',
 filter:'<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
 meter:'<rect x="6" y="2" width="12" height="20" rx="2"/><rect x="9" y="5" width="6" height="4"/><circle cx="12" cy="15" r="2.5"/>',
 screw:'<path d="M14 3l7 7-3 3-7-7z"/><path d="M11 6 3 14v7h7l8-8"/>',
 anchor:'<path d="M12 2v13"/><path d="M9 5l6 2M9 9l6 2M9 13l6 2"/><path d="M10 17h4l-2 5z"/>',
 trowel:'<path d="M3 21l7-7"/><path d="M10 14l8-8 3 3-8 8z"/>',
 glove:'<path d="M7 21v-8l-3-4 2-1 3 3V5a1.5 1.5 0 0 1 3 0v5V3.5a1.5 1.5 0 0 1 3 0V10V5a1.5 1.5 0 0 1 3 0v10a6 6 0 0 1-6 6z"/>',
 cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 grip:'<path d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01" stroke-width="3"/>',
 chevl:'<path d="m15 6-6 6 6 6"/>',
 first:'<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>',
 blinds:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 7h16M4 11h16M4 15h16"/>',
 home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
 gate:'<path d="M3 21V5M21 21V5M3 9h18M3 15h18M8 9v6M13 9v6M18 9v6"/>',
 move:'<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>'
};
const I=(n,cls="")=>`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||P.dot}</svg>`;
const CATALOG=[
 {id:"sanitaire",name:"Sanitaire",c:"#3b9be0",i:"drop",subs:["robinet","wc","douche"]},
 {id:"plomberie",name:"Plomberie",c:"#43a047",i:"pipe",subs:["alim","raccords","vannes","evac","protec","traitement","gaz","exterieur","etancheite"]},
 {id:"ccv",name:"Chauffage, Climatisation, Ventilation",c:"#e0245e",i:"snow",subs:["pac","pacaa","clim","chauffage","plancher","plancheau","ecs","vmc"]},
 {id:"pv",name:"Photovoltaïque",c:"#f57c00",i:"sun",subs:["pv","onduleur"]},
 {id:"elec",name:"Électricité",c:"#a87a00",i:"zap",subs:["prot","appareillage","cables","eclairage","irve"]},
 {id:"connect",name:"Maison connectée",c:"#e64980",i:"rss",subs:["eclco","priseco","voletco","domobox","portailco","regul"]},
 {id:"outillage",name:"Outillage",c:"#8a8f98",i:"wrench",subs:["mesure","outils"]},
 {id:"droguerie",name:"Droguerie, Fixation et Carrelage",c:"#8d6e63",i:"spray",subs:["fixation","carrelage"]},
 {id:"epi",name:"Protection individuelle",c:"#9c8b7a",i:"helmet",subs:["epielec","epichantier"]},
 {id:"pieces",name:"Pièces détachées",c:"#ab47bc",i:"puzzle",subs:["pdce","pdsan"]}
];
const catOf=k=>(CATALOG.find(c=>c.subs.includes(k))||CATALOG[0]).id;
const META={
 pac:{i:"fan",sub:"Air/eau · Hybride · Géothermie",key:"Différentiel type F",specs:[["Différentiel 30 mA","Type F recommandé"],["Disjoncteur","Selon notice (C ou D)"],["Alimentation","U1000 R2V"],["Coupure","Sectionneur extérieur"]]},
 pacaa:{i:"fan",sub:"Mono-split · Multi-split · Gainable",key:"Différentiel type F",specs:[["Différentiel 30 mA","Type F recommandé"],["Alimentation","U1000 R2V 3G / 5G"],["Liaison unités","4G1,5 (selon notice)"],["Eau chaude","Chauffe-eau à part"]]},
 clim:{i:"snow",sub:"Split · Multi-split · Gainable",key:"Différentiel type F",specs:[["Différentiel 30 mA","Type F recommandé"],["Liaison unités","Câble selon notice"],["Fluide","Attestation de capacité"],["Condensats","Évacuation ou pompe"]]},
 chauffage:{i:"rad",sub:"Rayonnant · Inertie · Sèche-serviettes",key:"≤ 3 500 W : 1,5 mm² / 16 A",specs:[["≤ 3 500 W","1,5 mm² · 16 A"],["≤ 4 500 W","2,5 mm² · 20 A"],["≤ 5 750 W","4 mm² · 25 A"],["Raccordement","Sortie de câble"],["Pilotage","Fil pilote 6 ordres"]]},
 plancheau:{i:"waves",sub:"Tube PER-BAO · Collecteur · Régulation",key:"Sol : 28 °C maxi en surface",norm:"NF DTU 65.14",specs:[["Pas de pose","10 à 20 cm"],["Tube","PER-BAO Ø 16"],["Boucle","≈ 100 m maxi"],["Eau au départ","30 à 45 °C"]]},
 plancher:{i:"waves",sub:"Sous chape · Natte · Film",key:"≤ 1 700 W : 1,5 mm² / 16 A",specs:[["≤ 1 700 W","1,5 mm² · 16 A"],["≤ 3 400 W","2,5 mm² · 20 A"],["≤ 4 200 W","4 mm² · 25 A"],["≤ 5 400 W","6 mm² · 32 A"],["Thermostat","Sonde de sol"]]},
 ecs:{i:"drop",sub:"Électrique · Thermodynamique",key:"2,5 mm² / 20 A",specs:[["Circuit","2,5 mm² · 20 A"],["Commande HC","1,5 mm² · 2 A"],["Plomberie","Groupe de sécurité"],["Raccords","Diélectriques"]]},
 vmc:{i:"wind",sub:"Autoréglable · Hygro · Double flux",key:"1,5 mm² / 2 A",specs:[["Circuit","1,5 mm² · 2 A"],["Débits","Arrêté 24/03/1982"],["Hotte","Jamais sur la VMC"],["Fonctionnement","Permanent"],["Parafoudre","Recommandé"],["Gaines","Isolées Ø 80 / 125"]]},
 pv:{i:"sun",sub:"Autoconsommation · Revente",key:"Guide UTE C 15-712",specs:[["Câble DC","Solaire 6 mm²"],["Connecteurs","MC4 même marque"],["Guide","UTE C 15-712"],["Mise en service","Consuel"]]},
 onduleur:{i:"zap",sub:"String · Hybride · Micro · Site isolé",key:"Guide UTE C 15-712-1",specs:[["Ombre / plusieurs pans","Micro-onduleurs"],["Batterie","Hybride ou couplage AC"],["Différentiel","Type selon notice (A, B)"],["Site isolé","Onduleur-chargeur + batterie"]]},
 irve:{i:"plug",sub:"Prise renforcée · Borne 7–22 kW",key:"Diff. B, ou A/F si détection 6 mA DC",specs:[["Prise renforcée","2,5 mm² · 20 A"],["Borne avec détection 6 mA DC","Diff. type A ou F"],["Borne sans détection","Diff. type B"],["Au-delà de 3,7 kW","Installateur IRVE"]]},
 eclco:{i:"bulb",sub:"Micromodule · Va-et-vient sans fil · Variation",key:"Neutre ou compensateur LED",specs:[["Circuit","1,5 mm² · 16 A"],["Points lumineux","8 maxi par circuit"],["Sans neutre","Compensateur LED"],["Variation","LED dimmable"]]},
 priseco:{i:"socket",sub:"Prise 16 A · Sortie fil pilote · Mesure",key:"16 A · 3 680 W maxi",specs:[["Prise connectée","16 A · 3 680 W"],["1,5 mm² · 16 A","8 prises maxi"],["2,5 mm² · 20 A","12 prises maxi"],["Radiateur","Sortie de câble fil pilote"]]},
 voletco:{i:"blinds",sub:"Récepteur · Centralisation · Box",key:"Courant moteur ≤ récepteur",specs:[["Circuit","1,5 mm² · 16 A dédié"],["Tyxia 5630","1 A · 30 Nm"],["Tyxia 5730","2 A · 80 Nm"],["Moteur radio","Rester dans la marque"]]},
 domobox:{i:"home",sub:"Tydom · Home + Control · Wiser · Scénarios",key:"Un protocole par box",specs:[["Liaison","RJ45 conseillé"],["Neuf","Coffret de communication"],["Tableau","20 % de réserve"],["Protocoles","X3D · Zigbee · io"]]},
 portailco:{i:"gate",sub:"Contact sec · Came Connect Line",key:"Contact sec libre de potentiel",specs:[["Pilotage","Contact sec / passerelle"],["Liaison","Fourreau TPC rouge"],["Sécurité","Photocellules + clignotant"],["Télécommande","Code tournant"]]},
 regul:{i:"sliders",sub:"Fil pilote · Thermostat · Gestionnaire",key:"Pilotage 1,5 mm² / 2 A",specs:[["Circuit de pilotage","1,5 mm² · 2 A"],["Fil pilote","6 ordres"],["Délestage","Délesteur / gestionnaire"],["Compteur","Sortie TIC"]]},
 prot:{i:"shield",sub:"Disjoncteurs · Différentiels · Parafoudre",key:"≥ 2 différentiels dont 1 type A",specs:[["Différentiels","≥ 2 dont 1 type A"],["Par différentiel","8 circuits max"],["Sensibilité","30 mA"],["Rangée","13 modules"]]},
 appareillage:{i:"socket",sub:"Prises · Interrupteurs · Télérupteur",key:"8 prises en 1,5 mm²",specs:[["1,5 mm² · 16 A","8 prises max"],["2,5 mm² · 20 A","12 prises max"],["Cuisine","6 prises dédiées"],["Prise","2P+T à éclips"]]},
 cables:{i:"cable",sub:"R2V · H07V · RNF · RJ45 · Gaines",key:"Chute de tension 3 % / 5 %",specs:[["Terre / neutre","Vert-jaune / bleu"],["Enterré","TPC rouge + grillage"],["Chute de tension","3 % éclairage · 5 %"],["Gaine ICTA","Ø 16 : 3 × 1,5 · Ø 20 : 3 × 2,5 · Ø 25 : 3 × 6"]]},
 eclairage:{i:"bulb",sub:"Spots · Ruban LED · Prise commandée · Extérieur",key:"8 points par circuit",specs:[["Circuit","1,5 mm² · 16 A"],["Points max","8 par circuit"],["Point lumineux","Boîte DCL"],["Extérieur","1 point par accès"]]}
};
Object.assign(META,{
 robinet:{i:"faucet",sub:"Mitigeurs · Thermostatiques · Mélangeurs",key:"Pression repère 3 bar",norm:"DTU 60.1 · NF EN 1717",specs:[["Thermostatique","Butée 38 °C"],["Pression au robinet","Repère 3 bar"],["Cartouches","Ø 35 / 40 mm courants"],["ECS + bouclage","Clapet EA"]]},
 wc:{i:"toilet",sub:"À poser · Suspendu · Broyeur",key:"Évacuation PVC Ø 100",norm:"DTU 60.1 / 60.11",specs:[["Évacuation","PVC Ø 100"],["Pente","1 à 3 %"],["Chasse","Double 3 / 6 L"],["Broyeur","Alim. avec terre, hors volumes"]]},
 douche:{i:"shower",sub:"Receveur · Italienne · Baignoire",key:"SPEC sous carrelage",norm:"DTU 52.2 · DTU 60.11",specs:[["Évacuation","PVC Ø 40"],["Pente (zéro ressaut)","≥ 1 %"],["Zone douche accessible","1,20 × 0,90 m"],["Étanchéité","SPEC"]]},
 raccords:{i:"pipe",sub:"Sertir · Compression · Passerelles",key:"Démontable = accessible",norm:"NF DTU 60.1",specs:[["15×21","1/2\""],["20×27","3/4\""],["26×34","1\""],["Encastré","Sertir / glissement agréé"]]},
 vannes:{i:"valve",sub:"Vannes · Nourrices · Compteurs",key:"1 vanne par appareil",norm:"NF DTU 60.1 · NF EN 1717",specs:[["Vanne générale","Après compteur"],["Nourrice","1 tube par point"],["Extérieur","Anti-retour HA"],["Gel","Incongelable"]]},
 traitement:{i:"filter",sub:"Adoucisseur · Filtre · Osmoseur",key:"Sortie 8-15 °f",norm:"ACS · NF EN 1717",specs:[["1 °f","10 mg/L CaCO₃"],["Eau dure","> 30 °f"],["Sortie adoucisseur","8 à 15 °f"],["Eau de boisson","Non adoucie"]]},
 gaz:{i:"flame",sub:"Flexibles · Détendeurs · Inverseurs",key:"Butane 28 / propane 37 mbar",norm:"NF Gaz · XP D 36-110",specs:[["Butane","28 mbar"],["Propane","37 mbar"],["Gaz naturel","20 mbar"],["Flexible inox","Sans date limite"]]},
 exterieur:{i:"rain",sub:"Eau de pluie · Relevage · Gouttières",key:"Réseau eau de pluie séparé",norm:"NF EN 1717 · DTU 40.5",specs:[["Eau de pluie","Non potable"],["Robinet ext.","Anti-retour"],["Pompe","Flotteur + clapet"],["Gouttière","Pente ≈ 5 mm/m"]]},
 etancheite:{i:"drop",sub:"Filasse · Téflon · Joints · Résine",key:"Joint plat = pas de filasse",norm:"ACS · NF EN 751 (gaz)",specs:[["Filetage conique","Filasse / fil / résine"],["Joint plat","Joint seul"],["Gaz","Certifié NF EN 751"],["Silicone","Finition seulement"]]},
 alim:{i:"pipe",sub:"PER · Multicouche · Cuivre",key:"Ø mini DTU 60.1",norm:"NF DTU 60.1",specs:[["Lavabo / WC","Ø int. 10 mm"],["Évier / douche","Ø int. 12 mm"],["Baignoire","Ø int. 13 mm"],["Raccords mécaniques","Jamais noyés"]]},
 evac:{i:"drain",sub:"Tubes · Raccords · Siphons",key:"Pente 1 à 3 %",norm:"NF DTU 60.11",specs:[["Lavabo","Ø 32"],["Douche / évier / LL","Ø 40"],["WC","Ø 100"],["Pente","1 à 3 cm/m"]]},
 protec:{i:"filter",sub:"Réducteur · Disconnecteur · Adoucisseur",key:"Anti-pollution NF EN 1717",norm:"NF EN 1717 · DTU 60.1",specs:[["Remplissage chauffage","Disconnecteur CA"],["Après compteur","Clapet anti-retour"],["Chauffe-eau","Groupe sécu. EN 1487"],["Pression","Réducteur > 3 bar"]]},
 mesure:{i:"meter",sub:"VAT · Multimètre · Pince · Isolement",key:"VAT EN 61243-3",norm:"EN 61243-3 · IEC 61010",specs:[["VAT","EN 61243-3"],["Logement","CAT III"],["Tête d'installation","CAT IV"],["Consignation","VAT obligatoire"]]},
 outils:{i:"screw",sub:"Isolé 1 000 V · Électroportatif",key:"NF EN IEC 60900",norm:"NF EN IEC 60900",specs:[["Outils isolés","1 000 V AC / 1 500 V DC"],["Marquage","Double triangle"],["Poussière béton","FFP2 / FFP3"],["Bornes","Serrage au couple"]]},
 fixation:{i:"anchor",sub:"Chevilles · Vis · Scellement",key:"Support d'abord, charge ensuite",norm:"ETE (ancrages)",specs:[["Placo","Cheville métallique"],["Brique creuse","Sans percussion"],["Charge lourde","Scellement chimique"],["Extérieur","Visserie inox"]]},
 carrelage:{i:"trowel",sub:"Colles · Joints · Étanchéité",key:"Colle C2 en rénovation",norm:"NF DTU 52.2 · EN 12004",specs:[["Colles","C1 / C2 (EN 12004)"],["Zone douche","SPEC"],["Rénovation","C2 + primaire"],["Joint SdB","Hydrofuge / époxy"]]},
 epielec:{i:"glove",sub:"Gants · Écran · VAT · Outils isolés",key:"Gants isolants classe 0",norm:"EN 60903 · EN 166",specs:[["Gants","Classe 0 · 1 000 V AC"],["Écran facial","EN 166"],["Casque isolant","EN 50365"],["Habilitation","NF C 18-510"]]},
 epichantier:{i:"helmet",sub:"Pieds · Yeux · Mains · Respiration",key:"Chaussures EN ISO 20345",norm:"EN ISO 20345 · EN 149",specs:[["Chaussures","S1P / S3"],["Yeux","EN 166"],["Respiratoire","FFP2 / FFP3"],["Casque","EN 397"]]},
 pdce:{i:"cog",sub:"Chauffe-eau · Chaudière · PAC",key:"Relever la plaque signalétique",norm:"Référence fabricant",specs:[["Identifier","Plaque signalétique"],["Résistance","Même puissance / type"],["Joints","Toujours neufs"],["Gaz / fluide","Professionnel qualifié"]]},
 pdsan:{i:"puzzle",sub:"Cartouches · Chasses · Joints",key:"Apporter l'ancienne pièce",norm:"Cotes d'origine",specs:[["Cartouche","Ø 35 / 40 mm"],["Flexible","15/21 · 12/17 · M10"],["Bonde","Ø 60 / 90"],["Joints","Graisse silicone alim."]]}
});
Object.assign(CATS,{com:{
 name:"Coffret de communication",
 questions:[
  {id:"projet",q:"Projet ?",opts:[["neuf","Neuf / rénovation totale"],["renov","Ajout dans l'existant"]]},
  {id:"surf",q:"Surface du logement ?",opts:[["s35","< 35 m²"],["s100","35 à 100 m²"],["s200","≥ 100 m²"]]},
  {id:"tv",q:"Distribution de la TV ?",opts:[["rj","Par les prises RJ45"],["coax","Par prises TV coaxiales"],["box","Box seulement (pas d'antenne)"]]},
  {id:"debit",q:"Usage réseau ?",opts:[["std","Standard (box, TV, PC)"],["fort","Très haut débit, télétravail, NAS (10 Gbit/s)"]]},
  {id:"plus",q:"Prises RJ45 en plus du minimum ?",opts:[["0","Aucune"],["2","+ 2"],["4","+ 4"],["6","+ 6"]]}
 ],
 example:{projet:"neuf",surf:"s100",tv:"rj",debit:"std",plus:"2"},
 rec(a){
  const min={s35:2,s100:3,s200:4}[a.surf], n=min+(+a.plus||0), g3=a.debit==="fort"||a.tv==="rj";
  const grade=g3?"Grade 3TV":"Grade 2TV", sorties=Math.max(4,Math.ceil((n+2)/2)*2);
  const prod=[`Coffret de communication ${grade}, ${sorties} sorties RJ45 minimum`,`${n} prises RJ45 catégorie 6 blindées`,"Câble du grade du coffret (en étoile, une ligne par prise)"];
  if(a.tv==="coax") prod.push("Prises TV coaxiales + répartiteur TV dans le coffret");
  if(a.tv==="rj") prod.push("Module TV / brassage TV sur RJ45 dans le coffret");
  const warns=a.projet==="neuf"?[]:["Ajout dans l'existant : le coffret n'est imposé qu'en neuf ou en rénovation totale, mais c'est la bonne base pour un réseau fiable."];
  return {title:`${grade} · ${n} prises RJ45`,why:`Minimum de la norme : ${min} prise${min>1?"s":""} RJ45 (dont 2 juxtaposées dans le séjour)${n>min?`, plus ${n-min} demandées`:""}. ${g3?"Le Grade 3TV distribue aussi la TV et va jusqu'à 10 Gbit/s.":"Le Grade 2TV suffit pour téléphone, internet et réseau 1 Gbit/s."}`,normTitle:"Règles NF C 15-100 (réseau de communication)",
   kv:[["Grade",grade],["Prises RJ45",`${n} (minimum ${min})`],["Coffret","dans la GTL"]],
   prod,
   elec:["Neuf (permis après le 01/09/2016) : coffret avec au moins 4 RJ45, Grade 2TV ou 3TV","RJ45 : 2 juxtaposées dans le séjour ; 3 au total de 35 à 100 m², 4 au-delà","Chaque prise RJ45 à côté d'une prise de courant, à 1,30 m du sol au plus","Câblage en étoile depuis le coffret placé dans la GTL","Câble : catégorie 6 pour le Grade 2TV (1 Gbit/s), catégorie 6a pour le Grade 3TV (10 Gbit/s) ; 100 m maximum par lien","Bornier de terre et prise de courant 2P+T dans le coffret"],
   notes:["Courants faibles dans leurs propres gaines, séparés des câbles électriques."],warns};
 },
 problems:[
  {t:"Une prise RJ45 ne marche pas",tags:["Ne fonctionne pas"],ask:["Le cordon de brassage est-il branché dans le coffret ?","Les autres prises fonctionnent-elles ?"],
   causes:[["Prise non brassée dans le coffret","Port du coffret vide","Brancher un cordon RJ45 entre la sortie et la box / le switch"],["Raccordement de la prise inversé ou mal serti","Testeur RJ45","Refaire le raccordement (même norme de câblage aux deux bouts)"],["Câble abîmé","Testeur de continuité","Tirer un nouveau câble"]],prod:["Cordons RJ45","Testeur RJ45","Prise RJ45 cat. 6"]},
  {t:"Débit faible sur une prise",tags:["Performance"],ask:["Switch ou box en 100 Mbit/s ?","Cordon ancien ?"],
   causes:[["Switch ou port limité à 100 Mbit/s","Fiche de l'appareil","Switch Gigabit"],["Cordon de mauvaise catégorie","Inscription sur le cordon","Cordon cat. 6"],["Une paire mal raccordée","Testeur","Refaire la prise"]],prod:["Switch Gigabit","Cordons cat. 6"]},
  {t:"Pas de TV sur la prise RJ45",tags:["Ne fonctionne pas"],ask:["Coffret Grade 3TV ?","Adaptateur TV branché sur la prise ?"],
   causes:[["Pas de module TV dans le coffret","Composition du coffret","Module / répartiteur TV"],["Adaptateur RJ45 / coaxial manquant","Côté téléviseur","Cordon adaptateur TV"]],prod:["Module TV","Cordon adaptateur RJ45 / TV"]}
 ]
}});
Object.assign(KITS,{com:(a,r,Q)=>{
  const min={s35:2,s100:3,s200:4}[a.surf], n=min+(+a.plus||0), g3=a.debit==="fort"||a.tv==="rj";
  return {kit:{t:`Coffret de communication ${g3?"Grade 3TV":"Grade 2TV"} pré-équipé`,inc:["Coffret avec brassage RJ45","Prise de courant 2P+T et bornier de terre","Cordons de brassage"]},groups:[
   ["Coffret",[[`Coffret de communication ${g3?"Grade 3TV":"Grade 2TV"}`,"1","N"],["Cordons de brassage RJ45",n,"N"],["Switch Gigabit (si plus de prises que de ports sur la box)","1","O"]]],
   ["Prises",[["Prise RJ45 catégorie 6 blindée",n,"N"],["Boîte d'encastrement 2 postes (2 RJ45 juxtaposées du séjour)","1","N"],["Boîte d'encastrement 1 poste (autres pièces)",Math.max(0,n-2),"N"],["Prise TV coaxiale",a.tv==="coax"?Math.max(1,n-2):"—",a.tv==="coax"?"N":"O"]]],
   ["Câblage courants faibles",[[g3?"Câble Grade 3TV, catégorie 6a, F/FTP (une ligne par prise)":"Câble Grade 2TV, catégorie 6, F/UTP (une ligne par prise)","longueur","N"],["Câble coaxial TV (si TV par coaxial)",a.tv==="coax"?"longueur":"—",a.tv==="coax"?"N":"O"],["Gaine ICTA Ø 20 dédiée aux courants faibles","longueur","N"],["Testeur RJ45","1","O"]]]
  ]};
}});
Object.assign(META,{com:{i:"rss",sub:"Grade 2TV · Grade 3TV · RJ45",key:"Grade 2TV minimum en neuf",norm:"NF C 15-100 (communication)",specs:[["Neuf","Coffret 4 RJ45 mini"],["Grade","2TV ou 3TV"],["Séjour","2 RJ45 juxtaposées"],["Hauteur prises","≤ 1,30 m"],["Câblage","En étoile depuis la GTL"]]}});
CATALOG.find(c=>c.id==="elec").subs.push("com");
Object.assign(CATS,{
 chaudiere:{
  name:"Chaudière",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["remplace","Remplacement dans l'existant"],["neuf","Construction neuve"]]},
   {id:"energie",q:"Énergie actuelle ou souhaitée ?",opts:[["gaz","Gaz naturel / propane"],["fioul","Fioul"],["bois","Bois / granulés"],["elec","Électrique"]]},
   {id:"ecs",q:"Eau chaude sanitaire ?",opts:[["micro","Instantanée (micro-accumulation)"],["ballon","Avec ballon intégré ou séparé"],["non","Production séparée"]]},
   {id:"evac",q:"Évacuation des fumées ?",show:a=>a.energie!=="elec",opts:[["ventouse","Ventouse (mur ou toit)"],["cheminee","Conduit de cheminée existant"]]},
   {id:"surf",q:"Surface chauffée ?",opts:[["s80","< 80 m²"],["s150","80 à 150 m²"],["s250","> 150 m²"]]}
  ],
  example:{projet:"remplace",energie:"gaz",ecs:"micro",evac:"ventouse",surf:"s150"},
  rec(a){
   const kw={s80:"12 à 18 kW",s150:"20 à 25 kW",s250:"25 à 35 kW"}[a.surf],notes=[],warns=[];let title,why,prod=[];
   if(a.projet==="neuf"&&(a.energie==="gaz"||a.energie==="fioul")){warns.push("Construction neuve : la RE2020 exclut la chaudière gaz ou fioul en chauffage principal. Orienter vers une pompe à chaleur ou une chaudière bois.");}
   if(a.energie==="fioul"){title=a.projet==="remplace"?"Remplacement fioul : chaudière bois, PAC ou gaz":"Chaudière fioul : non autorisée";why="Depuis le 1er juillet 2022, une chaudière fonctionnant uniquement au fioul ne peut plus être installée, même en remplacement. Une chaudière existante peut être entretenue et réparée.";prod=["Pompe à chaleur air/eau (voir fiche PAC)","Chaudière granulés","Chaudière gaz à condensation (si le gaz arrive au logement)"];}
   else if(a.energie==="bois"){title=`Chaudière granulés à condensation ou haut rendement · ${kw}`;why="Énergie renouvelable, alimentation automatique par silo ou trémie ; label Flamme Verte.";prod=["Chaudière granulés","Silo ou trémie à granulés","Conduit de fumée adapté (tubage)","Ballon tampon (selon modèle)"];notes.push("Prévoir la place du stockage et le ramonage 2 fois par an pour le bois.");}
   else if(a.energie==="elec"){title=`Chaudière électrique · ${kw}`;why="Pas de conduit ni de combustible ; utile quand la PAC est impossible. Consommation élevée : à réserver aux logements bien isolés.";prod=["Chaudière électrique","Circuit dédié et protection au tableau","Délesteur conseillé"];}
   else{title=`Chaudière gaz à condensation · ${kw}${a.ecs==="ballon"?" avec ballon":a.ecs==="micro"?" mixte":""}`;why="La condensation récupère la chaleur des fumées : meilleur rendement, mais condensats acides à évacuer (siphon, neutraliseur selon le cas).";prod=["Chaudière gaz condensation","Kit ventouse ou tubage du conduit",a.ecs==="ballon"?"Ballon ECS (intégré ou séparé)":"Mitigeur thermostatique de sortie ECS","Évacuation des condensats + siphon","Thermostat d'ambiance programmable"];
    if(a.evac==="cheminee")notes.push("Conduit existant : tubage obligatoire pour une condensation (fumées humides et froides).");}
   if(a.energie!=="elec")warns.push("Raccordement gaz et fumisterie : professionnel qualifié ; entretien annuel obligatoire.");
   notes.push("Profiter du remplacement pour désembouer le circuit et poser un pot à boues magnétique (voir fiche Équipements de chaufferie).");
   return {title,why,normTitle:"Règles et repères",kv:[["Puissance indicative",kw],["Énergie",{gaz:"Gaz",fioul:"Fioul",bois:"Bois / granulés",elec:"Électrique"}[a.energie]],["Eau chaude",{micro:"Instantanée",ballon:"Ballon",non:"Séparée"}[a.ecs]]],prod,
    elec:["Neuf : chaudière gaz ou fioul exclue en chauffage principal (RE2020)","Existant : remplacement gaz par gaz autorisé ; fioul seul interdit depuis le 01/07/2022","Entretien annuel obligatoire des chaudières (gaz, fioul, bois)","Le dimensionnement réel se fait par une étude thermique"],notes,warns};
  },
  problems:[
   {t:"Chaudière en sécurité (défaut d'allumage)",tags:["Ne fonctionne pas"],ask:["Code erreur affiché ?","Gaz ouvert au compteur ?"],causes:[["Pression d'eau trop basse","Manomètre < 1 bar","Remettre en pression à 1,2–1,5 bar à froid"],["Électrode encrassée ou mal réglée","Pas d'étincelle","Nettoyage / remplacement de l'électrode"],["Siphon de condensats bouché","Chaudière à condensation","Nettoyer le siphon"]],prod:["Électrode d'allumage","Kit de remplissage"]},
   {t:"Pression qui chute",tags:["Eau / fuite"],ask:["Fuite visible ?","Soupape qui coule ?"],causes:[["Vase d'expansion dégonflé","Pression qui monte puis chute","Regonfler ou remplacer le vase"],["Fuite sur le réseau","Traces au sol","Rechercher la fuite"],["Soupape 3 bar qui coule","Écoulement à l'évacuation","Remplacer la soupape"]],prod:["Vase d'expansion","Soupape 3 bar"]},
   {t:"Radiateurs tièdes",tags:["Performance"],ask:["Haut chaud, bas froid ?"],causes:[["Circuit embourbé","Bas des radiateurs froid","Désembouage + pot à boues"],["Air dans les radiateurs","Haut froid","Purger"],["Circulateur faible","Bruit, échauffement","Vérifier ou remplacer le circulateur"]],prod:["Produit de désembouage","Pot à boues magnétique"]}
  ]
 },
 radeau:{
  name:"Radiateurs à eau",
  questions:[
   {id:"gen",q:"Générateur ?",opts:[["chaud","Chaudière (haute température)"],["pac","Pompe à chaleur (basse température)"]]},
   {id:"type",q:"Type de radiateur ?",opts:[["acier","Panneau acier"],["alu","Aluminium"],["fonte","Fonte"],["ssv","Sèche-serviettes eau"]]},
   {id:"piece",q:"Pièce ?",opts:[["sejour","Séjour"],["chambre","Chambre"],["sdb","Salle de bain"]]},
   {id:"surf",q:"Surface de la pièce ?",opts:[["s10","≈ 10 m²"],["s15","≈ 15 m²"],["s25","≈ 25 m²"],["s35","≈ 35 m²"]]}
  ],
  example:{gen:"chaud",type:"acier",piece:"sejour",surf:"s25"},
  rec(a){
   const S={s10:10,s15:15,s25:25,s35:35}[a.surf],bt=a.gen==="pac",w=Math.round(S*(bt?100:80)/50)*50,notes=[],warns=[];
   if(bt)notes.push("Basse température (PAC) : à puissance égale, il faut un radiateur plus grand (régime 45/35 °C) ; vérifier la puissance au bon régime dans la fiche technique.");
   if(a.type==="fonte")notes.push("Fonte : forte inertie, chauffe lentement et restitue longtemps ; très lourde, fixations adaptées.");
   return {title:`${{acier:"Radiateur panneau acier",alu:"Radiateur aluminium",fonte:"Radiateur fonte",ssv:"Sèche-serviettes à eau"}[a.type]} ≈ ${w} W${bt?" (régime basse température)":""}`,why:`Repère ≈ ${bt?100:80} W/m² pour une pièce de ${S} m² correctement isolée, ${bt?"au régime d'une PAC":"au régime d'une chaudière"}.`,normTitle:"Repères",
    kv:[["Puissance",`≈ ${w} W`],["Régime",bt?"45/35 °C (basse température)":"70/50 °C environ"],["Réglage","Robinet thermostatique + té de réglage"]],
    prod:[`Radiateur ≈ ${w} W`,"Robinet thermostatique (corps + tête)","Té de réglage (retour)","Consoles de fixation","Purgeur"],
    elec:["Puissance à lire au régime de température réel de l'installation","Robinet thermostatique pour réguler pièce par pièce","Équilibrage par les tés de réglage","Repères indicatifs : une étude thermique fait foi"],notes,warns};
  },
  problems:[
   {t:"Radiateur froid en haut",tags:["Performance"],ask:["Bruit d'eau ?"],causes:[["Air","Glouglou","Purger, puis remettre en pression"]],prod:["Clé de purge","Purgeur automatique"]},
   {t:"Radiateur froid en bas",tags:["Performance"],ask:["Installation ancienne ?"],causes:[["Boues","Bas froid","Désembouage + pot à boues"]],prod:["Produit de désembouage"]},
   {t:"Tête thermostatique bloquée",tags:["Ne fonctionne pas"],ask:["Radiateur toujours froid ?"],causes:[["Pointeau grippé","Après l'été","Débloquer le pointeau ou changer la tête"]],prod:["Tête thermostatique"]}
  ]
 },
 chaufferie:{
  name:"Équipements de chaufferie",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["vase","Vase d'expansion"],["tampon","Ballon tampon"],["boues","Désembouage / pot à boues"],["circ","Circulateur"],["secu","Soupape, purgeur, disconnecteur"]]},
   {id:"vol",q:"Volume d'eau de l'installation ?",hint:"Environ 10 à 15 L par kW de chaudière pour des radiateurs.",opts:[["v100","≈ 100 L"],["v200","≈ 200 L"],["v300","≈ 300 L"]]},
   {id:"gen",q:"Générateur ?",opts:[["chaud","Chaudière"],["pac","Pompe à chaleur"]]}
  ],
  example:{besoin:"vase",vol:"v200",gen:"chaud"},
  rec(a){
   const V={v100:100,v200:200,v300:300}[a.vol],ee=a.gen==="pac"?0.017:0.029,vc=V*ee/(1-(1+1)/(2.5+1)),vv=[8,12,18,25,35,50].find(x=>x>=vc)||50,notes=[],warns=[];
   const T={
    vase:[`Vase d'expansion chauffage ≈ ${vv} L`,"Absorbe la dilatation de l'eau qui chauffe ; sans lui, la soupape 3 bar s'ouvre et la pression chute.",[`Vase d'expansion ${vv} L (gonflage à l'azote)`,"Flexible et support de vase","Manomètre"]],
    tampon:[`Ballon tampon ≈ ${a.gen==="pac"?Math.round(V*0.4/10)*10:Math.round(V*0.5/10)*10} L`,"Augmente le volume d'eau : évite les cycles courts de la PAC ou stocke la chaleur d'une chaudière bois.",["Ballon tampon isolé","Vannes d'isolement","Purgeur en point haut"]],
    boues:["Désembouage + pot à boues magnétique","Les boues (oxydes) réduisent la circulation et usent le circulateur ; on nettoie, puis on protège.",["Produit de désembouage","Pot à boues magnétique (sur le retour)","Inhibiteur de corrosion","Kit de remplissage avec disconnecteur"]],
    circ:["Circulateur à haute efficacité","Fait circuler l'eau ; le remplacer par un modèle électronique de même entraxe et de même hauteur manométrique.",["Circulateur électronique (entraxe 130 ou 180 mm)","Raccords union + joints"]],
    secu:["Organes de sécurité du circuit","Soupape 3 bar, purgeurs automatiques et disconnecteur de remplissage protègent l'installation et le réseau d'eau potable.",["Soupape de sécurité 3 bar","Purgeur automatique","Disconnecteur CA (BA si additifs)","Manomètre"]]
   }[a.besoin];
   if(a.besoin==="vase")notes.push("Pression de gonflage du vase ≈ hauteur statique + 0,3 bar, réglée vase vide d'eau.");
   if(a.besoin==="boues")notes.push("Pot à boues sur le retour, avant le générateur ; vidanger le pot à chaque entretien.");
   return {title:T[0],why:T[1],normTitle:"Repères",kv:[["Volume installation",`≈ ${V} L`],["Générateur",a.gen==="pac"?"PAC":"Chaudière"],["Pression de service","1 à 1,5 bar à froid (maison)"]],prod:T[2],
    elec:["Remplissage : disconnecteur obligatoire (NF EN 1717)","Soupape tarée à 3 bar sur le circuit de chauffage","Vase dimensionné sur le volume et la hauteur d'eau (repère : ≈ 10 % du volume)","Repères indicatifs : la notice du générateur fait foi"],notes,warns};
  },
  problems:[
   {t:"La soupape 3 bar coule",tags:["Eau / fuite"],ask:["Pression qui monte à la chauffe ?"],causes:[["Vase dégonflé ou crevé","Pression > 2,5 bar à chaud","Regonfler ou remplacer le vase"],["Soupape encrassée","Goutte permanente","Remplacer la soupape"]],prod:["Vase d'expansion","Soupape 3 bar"]},
   {t:"Circulateur bruyant",tags:["Bruit"],ask:["Air dans le circuit ?"],causes:[["Air","Bruit de gargouillis","Purger"],["Vitesse trop élevée","Sifflement","Baisser la vitesse"]],prod:["Purgeur automatique"]}
  ]
 },
 piscine:{
  name:"Piscine et accessoires",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["filtration","Pompe et filtration"],["traitement","Traitement de l'eau"],["chauffage","Chauffage de piscine"],["robot","Robot de nettoyage"]]},
   {id:"vol",q:"Volume du bassin ?",opts:[["v30","≈ 30 m³"],["v50","≈ 50 m³"],["v80","≈ 80 m³"]]},
   {id:"filtre",q:"Filtre ?",show:a=>a.besoin==="filtration",opts:[["sable","Sable / verre"],["cartouche","Cartouche"]]},
   {id:"trait",q:"Traitement souhaité ?",show:a=>a.besoin==="traitement",opts:[["chlore","Chlore (galets)"],["sel","Électrolyse au sel"],["brome","Brome"]]}
  ],
  example:{besoin:"filtration",vol:"v50",filtre:"sable",trait:"sel"},
  rec(a){
   const V={v30:30,v50:50,v80:80}[a.vol],q=Math.ceil(V/4),notes=[],warns=[];
   const T={
    filtration:[`Pompe ≈ ${q} m³/h + filtre ${a.filtre==="cartouche"?"à cartouche":"à sable"}`,`Le volume du bassin doit passer dans le filtre en environ 4 h : ${V} m³ ÷ 4 ≈ ${q} m³/h.`,[`Pompe de filtration ≈ ${q} m³/h`,a.filtre==="cartouche"?"Filtre à cartouche + cartouche de rechange":"Filtre à sable (ou verre) + vanne 6 voies","Coffret électrique de filtration (horloge + protection)","Raccords et tube PVC pression + colle"]],
    traitement:[{chlore:"Traitement au chlore (galets + pH)",sel:"Électrolyseur au sel",brome:"Traitement au brome"}[a.trait],"Désinfecter et garder le pH entre 7,0 et 7,4 : sans bon pH, le désinfectant agit mal.",[{chlore:"Galets de chlore lent + doseur flottant ou chlorinateur",sel:`Électrolyseur dimensionné ≥ ${V} m³ + sel piscine`,brome:"Brominateur + pastilles de brome"}[a.trait],"Régulateur ou produit pH moins / pH plus","Trousse d'analyse (pH, chlore / brome, TAC)"]],
    chauffage:["Pompe à chaleur de piscine","Le chauffage le plus courant : 3 à 5 kWh de chaleur pour 1 kWh électrique ; une bâche limite les pertes.",["Pompe à chaleur piscine (puissance selon volume et saison)","By-pass sur le circuit de filtration","Bâche à bulles"]],
    robot:["Robot électrique de fond et parois","Autonome, avec son propre filtre ; ne passe pas par la filtration.",["Robot électrique","Chariot","Filtres de rechange"]]
   }[a.besoin];
   notes.push(`Durée de filtration : repère ≈ température de l'eau ÷ 2 (en heures par jour).`);
   warns.push("Électricité : circuits protégés par différentiel 30 mA, éclairage du bassin en très basse tension de sécurité, liaison équipotentielle (NF C 15-100, partie 7-702).");
   return {title:T[0],why:T[1],normTitle:"Repères",kv:[["Volume",`${V} m³`],["Débit de filtration",`≈ ${q} m³/h`],["pH cible","7,0 à 7,4"]],prod:T[2],
    elec:["Recyclage complet du bassin en ≈ 4 h","pH entre 7,0 et 7,4","Électricité : volumes de la piscine (NF C 15-100 7-702), 30 mA, TBTS dans le bassin","Piscine enterrée privée : dispositif de sécurité obligatoire (barrière, abri, couverture ou alarme)"],notes,warns};
  },
  problems:[
   {t:"Eau verte",tags:["Performance"],ask:["pH mesuré ?","Filtration assez longue ?"],causes:[["Désinfectant insuffisant","Chlore à 0","Traitement choc + brosser"],["pH trop haut","pH > 7,6","Baisser le pH"],["Filtration trop courte","Moins de T°/2 heures","Allonger la filtration"]],prod:["Chlore choc","pH moins"]},
   {t:"Pression du filtre qui monte",tags:["Performance"],ask:["Dernier lavage ?"],causes:[["Filtre colmaté","Manomètre haut","Contre-lavage (sable) ou nettoyage de la cartouche"]],prod:["Cartouche de rechange"]}
  ]
 },
 supportage:{
  name:"Supportage",
  questions:[
   {id:"reseau",q:"Que supporter ?",opts:[["cuivre","Tube cuivre / acier"],["multi","Multicouche / PER"],["pvc","Évacuation PVC"],["gaine","Gaines de ventilation / chemins de câbles"]]},
   {id:"support",q:"Support ?",opts:[["mur","Mur / dalle béton"],["placo","Cloison placo"],["bois","Bois / charpente"]]},
   {id:"bruit",q:"Contrainte de bruit (logement, chambre) ?",opts:[["oui","Oui"],["non","Non"]]}
  ],
  example:{reseau:"cuivre",support:"mur",bruit:"oui"},
  rec(a){
   const E={cuivre:"≈ 1,2 à 1,5 m (Ø 12–22)",multi:"≈ 0,8 à 1 m",pvc:"≈ 0,5 à 0,8 m (Ø 32–50), ≈ 1 m (Ø 100)",gaine:"≈ 1 à 1,5 m selon poids"}[a.reseau],notes=[],warns=[];
   if(a.support==="placo")warns.push("Placo : fixation légère uniquement (chevilles métalliques) ; pour plusieurs tubes, fixer sur l'ossature ou poser un rail.");
   if(a.reseau==="pvc")notes.push("PVC : un collier fixe par tronçon et des colliers coulissants pour laisser la dilatation.");
   if(a.reseau==="multi")notes.push("PER nu : très souple, supports plus rapprochés ou goulotte.");
   return {title:`${a.bruit==="oui"?"Colliers isophoniques":"Colliers"} ${a.reseau==="pvc"?"PVC à charnière":"à vis"}${a.reseau==="gaine"?" + rail et suspentes":""}`,why:`Écartement indicatif entre deux supports : ${E}.${a.bruit==="oui"?" Le caoutchouc des colliers isophoniques coupe la transmission des bruits d'eau.":""}`,normTitle:"Repères",
    kv:[["Écartement indicatif",E],["Support",{mur:"Béton / brique",placo:"Placo",bois:"Bois"}[a.support]],["Isolation phonique",a.bruit==="oui"?"Oui":"Non"]],
    prod:[`Colliers ${a.bruit==="oui"?"isophoniques ":""}au bon diamètre`,"Tiges filetées + chevilles adaptées au support","Rail de montage + écrous à ressort (plusieurs tubes)","Points fixes / coulissants"],
    elec:["Points fixes et coulissants pour reprendre la dilatation","Écartements indicatifs : la notice du fabricant de tube fait foi","Tubes d'eau chaude : prévoir la dilatation","Familles Téréva : rails et éléments de supportage"],notes,warns};
  },
  problems:[
   {t:"Bruit de tuyau qui claque",tags:["Bruit"],ask:["Eau chaude ?","Colliers serrés au contact ?"],causes:[["Dilatation bloquée","Claquement à la chauffe","Colliers coulissants"],["Colliers sans caoutchouc","Bruit d'écoulement","Colliers isophoniques"]],prod:["Colliers isophoniques"]}
  ]
 },
 baignoire:{
  name:"Baignoire",
  questions:[
   {id:"type",q:"Type ?",opts:[["droite","Droite (170 × 70 / 180 × 80)"],["angle","D'angle / asymétrique"],["ilot","Îlot"],["douche","Bain-douche (avec pare-bain)"]]},
   {id:"mat",q:"Matériau ?",opts:[["acryl","Acrylique"],["acier","Acier émaillé"],["fonte","Fonte"]]},
   {id:"robinet",q:"Robinetterie ?",opts:[["mural","Mitigeur mural (thermostatique)"],["gorge","Sur gorge"],["sol","Colonne au sol (îlot)"]]}
  ],
  example:{type:"droite",mat:"acryl",robinet:"mural"},
  rec(a){
   const notes=[],warns=[];
   if(a.mat==="fonte")warns.push("Fonte : 100 à 150 kg à vide ; vérifier le plancher.");
   if(a.mat==="acier")notes.push("Acier émaillé : relier à la liaison équipotentielle si la salle de bain l'exige.");
   if(a.type==="ilot")notes.push("Îlot : évacuation et alimentations au sol à prévoir avant la chape.");
   return {title:`Baignoire ${{droite:"droite",angle:"d'angle",ilot:"îlot",douche:"bain-douche"}[a.type]} ${{acryl:"acrylique",acier:"acier émaillé",fonte:"fonte"}[a.mat]}`,why:"Choix selon la place, le poids et l'entretien ; l'acrylique est léger et garde la chaleur.",normTitle:"Repères",
    kv:[["Évacuation","Ø 40 + vidage"],["Robinetterie",{mural:"Mitigeur mural",gorge:"Sur gorge",sol:"Colonne au sol"}[a.robinet]],["Volumes électriques","Volumes 0 / 1 / 2 (NF C 15-100)"]],
    prod:["Baignoire","Pieds réglables ou tablier","Vidage (manuel ou automatique) + trop-plein",a.robinet==="mural"?"Mitigeur thermostatique bain-douche":a.robinet==="sol"?"Colonne bain-douche au sol":"Mitigeur sur gorge","Siphon Ø 40","Silicone sanitaire",...(a.type==="douche"?["Pare-bain"]:[])],
    elec:["Volumes électriques de la salle de bain (NF C 15-100, partie 7-701)","Évacuation Ø 40 avec pente 1 à 3 %","Joint silicone entre baignoire et mur, sur baignoire remplie"],notes,warns};
  },
  problems:[{t:"Baignoire qui se vide lentement",tags:["Eau / fuite"],ask:["Vidage automatique ?"],causes:[["Cheveux dans le vidage","Bonde","Nettoyer la bonde, le siphon"],["Câble de vidage déréglé","Clapet qui s'ouvre peu","Régler ou changer le vidage"]],prod:["Vidage de baignoire"]}]
 },
 vasque:{
  name:"Meubles et vasques",
  questions:[
   {id:"type",q:"Type ?",opts:[["meuble","Meuble + plan vasque"],["poser","Vasque à poser"],["suspendu","Lavabo suspendu"]]},
   {id:"larg",q:"Largeur ?",opts:[["l60","60 cm"],["l80","80 cm"],["l120","120 cm (double vasque)"]]},
   {id:"robinet",q:"Robinetterie ?",opts:[["court","Mitigeur bec court"],["haut","Mitigeur rehaussé (vasque à poser)"],["mural","Mitigeur mural encastré"]]}
  ],
  example:{type:"meuble",larg:"l80",robinet:"court"},
  rec(a){
   const notes=[],warns=[];
   if(a.type==="poser"&&a.robinet==="court")warns.push("Vasque à poser : un mitigeur bec court ne passe pas au-dessus du rebord ; prendre un mitigeur rehaussé ou mural.");
   if(a.larg==="l120")notes.push("Double vasque : 2 robinetteries, 2 siphons ou un siphon double, 2 alimentations EF / EC.");
   return {title:`${{meuble:"Meuble sous vasque + plan vasque",poser:"Vasque à poser + plan",suspendu:"Lavabo suspendu"}[a.type]} ${a.larg.slice(1)} cm`,why:"Hauteur de plan ≈ 85 à 90 cm ; vérifier la place des siphons et des robinets d'arrêt dans le meuble.",normTitle:"Repères",
    kv:[["Hauteur de plan","≈ 85 à 90 cm"],["Évacuation","Ø 32 (siphon gain de place dans un meuble)"],["Robinetterie",{court:"Bec court",haut:"Rehaussé",mural:"Mural"}[a.robinet]]],
    prod:[a.type==="suspendu"?"Lavabo + fixations":"Meuble + plan vasque",a.robinet==="haut"?"Mitigeur rehaussé":a.robinet==="mural"?"Mitigeur mural + corps encastré":"Mitigeur bec court","Bonde (clic-clac ou à grille)","Siphon gain de place","Flexibles + robinets d'arrêt","Silicone sanitaire"],
    elec:["Volumes électriques : le miroir lumineux est en volume 2 ou hors volume","Évacuation Ø 32 avec siphon","Fixations adaptées au poids (meuble suspendu)"],notes,warns};
  },
  problems:[{t:"Bonde clic-clac bloquée",tags:["Ne fonctionne pas"],ask:["Vasque avec ou sans trop-plein ?"],causes:[["Mécanisme encrassé","Ne remonte plus","Nettoyer ou changer la bonde"]],prod:["Bonde clic-clac"]}]
 },
 broyeur:{
  name:"WC broyeur / sanibroyeur",
  questions:[
   {id:"usage",q:"Que raccorder ?",opts:[["wc","WC seul"],["wcl","WC + lavabo"],["sdb","Salle d'eau complète (douche, lavabo, WC)"],["cuisine","Cuisine / buanderie (eaux grises seulement)"]]},
   {id:"lieu",q:"Situation ?",opts:[["maison","Maison individuelle"],["copro","Appartement en copropriété"]]},
   {id:"deniv",q:"Refoulement ?",opts:[["d2","Jusqu'à 2 m de hauteur"],["d4","2 à 4 m"],["d5","Plus de 4 m"]]}
  ],
  example:{usage:"wcl",lieu:"maison",deniv:"d2"},
  rec(a){
   const ev=a.usage==="cuisine",notes=[],warns=[];
   if(!ev){warns.push("WC broyeur : autorisé seulement en cas d'impossibilité technique de raccorder un WC classique, selon le règlement sanitaire départemental ; certaines collectivités le refusent si le logement a déjà un WC.");if(a.lieu==="copro")warns.push("Copropriété : autorisation de l'assemblée générale avant le raccordement, sur une canalisation d'eaux-vannes ventilée.");}
   notes.push("Brancher l'électricité après l'arrivée d'eau, et sur une prise ou un circuit protégé 30 mA hors volume des projections.");
   return {title:ev?`Pompe de relevage eaux grises (sans broyage)`:`Broyeur ${a.usage==="sdb"?"multi-entrées salle d'eau":a.usage==="wcl"?"WC + lavabo":"WC"}${a.deniv==="d5"?" à forte hauteur de refoulement":""}`,why:ev?"Pour les eaux sans matières (évier, lave-linge) : une pompe de relevage suffit, sans broyeur.":"Broie et refoule les eaux-vannes quand l'évacuation gravitaire est impossible.",normTitle:"Règles",
    kv:[["Refoulement",{d2:"≤ 2 m",d4:"2 à 4 m",d5:"> 4 m"}[a.deniv]],["Évacuation","Ø 22 à 40 selon modèle, sans contre-pente"],["Autorisation",ev?"Non (eaux grises)":"Règlement sanitaire départemental"]],
    prod:[ev?"Pompe de relevage eaux grises":"Broyeur adapté (entrées et hauteur)",...(ev?[]:["Cuvette adaptée au broyeur"]),"Tube PVC Ø 32 / 40 + colle","Clapet anti-retour (souvent intégré)","Produit détartrant pour broyeur"],
    elec:["Utiliser uniquement si l'écoulement par gravité est impossible","Raccordement sur canalisation d'eaux-vannes de diamètre suffisant et ventilée (jamais sur les eaux pluviales)","Refoulement : d'abord vertical, puis horizontal avec pente","Copropriété : autorisation de l'assemblée générale"],notes,warns};
  },
  problems:[{t:"Broyeur qui tourne sans arrêt",tags:["Ne fonctionne pas","Bruit"],ask:["Fuite de chasse d'eau ?"],causes:[["Chasse qui fuit","L'eau coule dans la cuvette","Changer le joint de chasse"],["Membrane / pressostat entartré","Calcaire","Détartrer, changer le pressostat"]],prod:["Détartrant broyeur","Kit pressostat"]},
   {t:"Odeurs",tags:["Performance"],ask:["Ventilation présente ?"],causes:[["Pas d'évent","Odeurs à l'arrêt","Raccorder l'évent / filtre à charbon"]],prod:["Filtre à charbon"]}]
 },
 detection:{
  name:"Robinetterie à détection",
  questions:[
   {id:"lieu",q:"Lieu ?",opts:[["prive","Logement"],["public","ERP / sanitaires publics"]]},
   {id:"alim",q:"Alimentation ?",opts:[["pile","Pile"],["secteur","Secteur (transformateur)"]]},
   {id:"eau",q:"Eau ?",opts:[["ef","Eau froide seule"],["mitige","Eau mitigée"]]}
  ],
  example:{lieu:"public",alim:"secteur",eau:"mitige"},
  rec(a){
   const notes=[];if(a.lieu==="public")notes.push("ERP : programme de rinçage anti-légionelle (chasse hygiénique) conseillé sur les points peu utilisés.");
   return {title:`Robinet électronique à détection infrarouge ${a.alim==="pile"?"sur pile":"sur secteur"}`,why:"Sans contact : hygiène et économies d'eau (arrêt automatique).",normTitle:"Repères",
    kv:[["Alimentation",a.alim==="pile"?"Pile lithium (plusieurs années)":"Transformateur 230 V / TBTS"],["Eau",a.eau==="ef"?"Froide":"Mitigée (mitigeur thermostatique en amont)"],["Usage",a.lieu==="public"?"ERP":"Logement"]],
    prod:["Robinet électronique infrarouge",a.eau==="mitige"?"Mitigeur thermostatique sous lavabo":"Flexible eau froide",a.alim==="pile"?"Pile de rechange":"Transformateur + boîte de connexion","Filtre / électrovanne de rechange"],
    elec:["Électrovanne protégée par un filtre en amont","Transformateur hors volume des projections","Réglage de la portée du capteur à la pose"],notes,warns:[]};
  },
  problems:[{t:"Ne coule plus",tags:["Ne fonctionne pas"],ask:["Voyant clignote ?"],causes:[["Pile usée","Voyant rouge","Changer la pile"],["Filtre d'électrovanne bouché","Calcaire","Nettoyer le filtre"]],prod:["Pile","Électrovanne"]}]
 },
 pmr:{
  name:"Salle de bain accessible (PMR)",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["douche","Remplacer la baignoire par une douche de plain-pied"],["wc","Rendre le WC accessible"],["complet","Salle de bain complète"]]},
   {id:"pers",q:"Personne concernée ?",opts:[["senior","Personne âgée autonome"],["fauteuil","Personne en fauteuil roulant"]]},
   {id:"aide",q:"Aide envisagée ?",opts:[["mpa","MaPrimeAdapt'"],["aucune","Aucune / autre"]]}
  ],
  example:{projet:"douche",pers:"senior",aide:"mpa"},
  rec(a){
   const f=a.pers==="fauteuil",notes=[],warns=[];
   if(a.aide==="mpa"){notes.push("MaPrimeAdapt' (Anah) : 50 % ou 70 % des travaux selon les revenus, plafond 22 000 € HT de travaux ; pour les personnes de 70 ans et plus, ou de 60 à 69 ans en perte d'autonomie, ou en situation de handicap, sous conditions de ressources.");warns.push("MaPrimeAdapt' : dossier à déposer avant de commencer les travaux, avec accompagnement (AMO) obligatoire ; faire réaliser par un professionnel.");}
   const P={douche:["Receveur extra-plat ou douche à l'italienne","Siège de douche rabattable","Barre d'appui (horizontale + verticale)","Mitigeur thermostatique (butée 38 °C)","Barre de douche / douchette à portée","Revêtement antidérapant"],wc:["Cuvette rehaussée ou suspendue à 46–50 cm","Barre d'appui relevable","Abattant adapté","Plaque de commande accessible"],complet:["Douche de plain-pied","Lavabo PMR (dégagement sous la vasque)","WC rehaussé + barres d'appui","Mitigeurs à levier long / thermostatique","Siège de douche + barres"]}[a.projet];
   return {title:{douche:"Douche de plain-pied sécurisée",wc:"WC accessible",complet:"Salle de bain adaptée"}[a.projet]+(f?" (fauteuil roulant)":""),why:f?"En fauteuil : prévoir un espace de manœuvre (cercle de 1,50 m) et un passage de porte large.":"Supprimer les ressauts, ajouter des appuis et limiter la température : les trois clés contre la chute et la brûlure.",normTitle:"Repères",
    kv:[["Ressaut de douche","Aucun (plain-pied)"],["Hauteur WC","≈ 46 à 50 cm"],["Eau chaude","Thermostatique, butée 38 °C"],["Aide",a.aide==="mpa"?"MaPrimeAdapt' (50 / 70 %)":"—"]],prod:P,
    elec:["Barres d'appui fixées dans un support porteur (pas dans du placo seul)","Sol antidérapant","Mitigeur thermostatique contre les brûlures","Espace de manœuvre Ø 1,50 m en fauteuil"],notes,warns};
  },
  problems:[{t:"Barre d'appui qui bouge",tags:["Performance"],ask:["Fixée dans du placo ?"],causes:[["Support trop faible","Cloison creuse","Renfort ou chevilles à bascule adaptées"]],prod:["Chevilles à bascule","Barre d'appui"]}]
 },
 exapiece:{
  name:"Identifier une pièce (Exapièce)",
  questions:[
   {id:"app",q:"Appareil ?",opts:[["chauff","Chaudière, brûleur, PAC, aérotherme"],["clim","Climatisation"],["sani","Robinet, WC, douche, mécanisme"]]},
   {id:"info",q:"Ce que le client a ?",opts:[["plaque","La plaque signalétique / référence"],["photo","Une photo de la pièce"],["rien","Rien de précis"]]}
  ],
  example:{app:"chauff",info:"plaque"},
  rec(a){
   const rien=a.info==="rien";
   return {title:rien?"Collecter les informations avant de chercher":"Identifier la pièce avec Exapièce",why:"Exapièce est le service gratuit de Téréva pour trouver, identifier et commander les pièces détachées de chauffage, de climatisation et de sanitaire.",normTitle:"Méthode",
    kv:[["Contact","Téléphone (touche 3), WhatsApp, e-mail ou formulaire"],["Réponse","Sous 24 h ouvrées (e-mail / formulaire)"],["Couverture",{chauff:"Chaudières, brûleurs, PAC, aérothermes",clim:"Climatiseurs, PAC, composants, cartes",sani:"Robinets, WC, douches, mécanismes"}[a.app]]],
    prod:["Relever marque, modèle et numéro de série (plaque signalétique)","Photo de la pièce et de son emplacement","Vue éclatée de la notice si disponible","Ancienne pièce apportée au comptoir"],
    elec:["Ne jamais commander une carte électronique sans la référence exacte","Joints neufs à chaque remplacement","Fluide frigorigène et gaz : intervention d'un professionnel habilité"],notes:[rien?"Sans référence : demander une photo de la plaque signalétique (souvent derrière la façade ou sur le côté) avant toute recherche.":"Envoyer plaque et photos ensemble : c'est ce qui permet l'identification la plus rapide."],warns:[]};
  },
  problems:[{t:"Pièce introuvable",tags:["Ne fonctionne pas"],ask:["Appareil ancien ?"],causes:[["Référence obsolète","Plus fabriquée","Exapièce : pièce de remplacement équivalente"]],prod:[]}]
 }
});
Object.assign(KITS,{
 chaudiere:a=>({kit:{t:"Remplacement de chaudière",inc:["Générateur","Fumisterie","Hydraulique","Régulation"]},groups:[["Générateur",[["Chaudière choisie","1","N"],["Kit ventouse / tubage",a.energie==="elec"?"—":"1",a.energie==="elec"?"O":"N"],["Évacuation des condensats + siphon",a.energie==="gaz"?"1":"—",a.energie==="gaz"?"N":"O"]]],["Hydraulique",[["Pot à boues magnétique","1","C"],["Produit de désembouage + inhibiteur","1","C"],["Vase d'expansion (si non intégré)","1","O"],["Disconnecteur de remplissage","1","N"]]],["Régulation",[["Thermostat d'ambiance programmable","1","C"],["Sonde extérieure","1","O"]]]]}),
 radeau:a=>({kit:{t:"Radiateur prêt à poser",inc:["Radiateur","Robinetterie","Fixation"]},groups:[["Radiateur",[["Radiateur","1","N"],["Consoles de fixation","1 jeu","N"]]],["Robinetterie",[["Robinet thermostatique","1","N"],["Té de réglage","1","N"],["Purgeur","1","C"]]]]}),
 chaufferie:a=>({kit:{t:"Lot chaufferie",inc:["Organe principal","Sécurité","Raccords"]},groups:[["Matériel",[["Équipement choisi","1","N"],["Raccords union + joints","1 lot","N"]]],["Sécurité",[["Soupape 3 bar","1","C"],["Purgeur automatique","1","C"],["Manomètre","1","O"]]]]}),
 piscine:a=>({kit:{t:"Lot piscine",inc:["Équipement","Raccordement","Contrôle"]},groups:[["Équipement",[["Équipement choisi","1","N"],["Tube PVC pression + raccords + colle","1 lot","N"]]],["Contrôle",[["Trousse d'analyse","1","C"],["Coffret électrique piscine 30 mA","1",a.besoin==="filtration"?"N":"O"]]]]}),
 supportage:a=>({kit:{t:"Lot supportage",inc:["Colliers","Fixations"]},groups:[["Supports",[["Colliers au bon diamètre","selon longueur","N"],["Rail + écrous à ressort","selon besoin","O"]]],["Fixation",[["Tiges filetées + chevilles","selon besoin","N"]]]]}),
 baignoire:a=>({kit:{t:"Baignoire équipée",inc:["Baignoire","Vidage","Robinetterie"]},groups:[["Baignoire",[["Baignoire","1","N"],["Vidage + trop-plein","1","N"],["Siphon Ø 40","1","N"]]],["Finition",[["Robinetterie","1","N"],["Silicone sanitaire","1","N"],["Tablier",a.type==="ilot"?"—":"1","O"]]]]}),
 vasque:a=>({kit:{t:"Ensemble vasque équipé",inc:["Meuble / vasque","Robinetterie","Raccordement"]},groups:[["Ensemble",[["Meuble / vasque","1","N"],["Mitigeur","1","N"],["Bonde","1","N"]]],["Raccordement",[["Siphon gain de place","1","N"],["Flexibles + robinets d'arrêt","2","N"],["Silicone","1","C"]]]]}),
 broyeur:a=>({kit:{t:"Broyeur prêt à raccorder",inc:["Broyeur","Évacuation","Entretien"]},groups:[["Broyeur",[["Broyeur / pompe","1","N"],["Tube PVC + colle","1 lot","N"]]],["Entretien",[["Détartrant broyeur","1","C"]]]]}),
 detection:a=>({kit:{t:"Robinet à détection équipé",inc:["Robinet","Alimentation","Eau"]},groups:[["Robinet",[["Robinet électronique","1","N"],[a.alim==="pile"?"Pile":"Transformateur","1","N"],["Mitigeur thermostatique sous lavabo",a.eau==="mitige"?"1":"—",a.eau==="mitige"?"N":"O"]]]]}),
 pmr:a=>({kit:{t:"Pack salle de bain accessible",inc:["Appuis","Sécurité","Équipement"]},groups:[["Appuis",[["Barres d'appui","2 à 3","N"],["Siège de douche rabattable",a.projet==="wc"?"—":"1",a.projet==="wc"?"O":"C"]]],["Sécurité",[["Mitigeur thermostatique","1","N"],["Revêtement antidérapant","selon surface","C"]]]]}),
 exapiece:a=>({kit:{t:"Remplacement de pièce",inc:["Pièce","Joints"]},groups:[["Pièce",[["Pièce identifiée","1","N"],["Joints neufs","1 lot","N"]]]]})
});
Object.assign(META,{
 chaudiere:{i:"flame",sub:"Gaz condensation · Granulés · Électrique",key:"Fioul seul interdit depuis 07/2022",norm:"RE2020 · décret 2022-8",specs:[["Neuf","Gaz / fioul exclus (RE2020)"],["Existant","Gaz → gaz autorisé"],["Fioul seul","Interdit depuis 07/2022"],["Entretien","Annuel obligatoire"]]},
 radeau:{i:"rad",sub:"Acier · Alu · Fonte · Sèche-serviettes",key:"Puissance au bon régime",norm:"NF EN 442",specs:[["Chaudière","≈ 80 W/m²"],["PAC (45/35)","≈ 100 W/m²"],["Réglage","Robinet thermostatique"],["Équilibrage","Té de réglage"]]},
 chaufferie:{i:"cog",sub:"Vase · Tampon · Pot à boues · Circulateur",key:"Vase ≈ 10 % du volume",norm:"NF EN 1717 (remplissage)",specs:[["Soupape","3 bar"],["Pression à froid","1 à 1,5 bar"],["Remplissage","Disconnecteur"],["Boues","Pot magnétique au retour"]]},
 piscine:{i:"waves",sub:"Filtration · Traitement · Chauffage · Robot",key:"Recyclage en ≈ 4 h",norm:"NF C 15-100 7-702",specs:[["pH","7,0 à 7,4"],["Filtration","T° ÷ 2 h / jour"],["Électricité","30 mA · TBTS"],["Sécurité","Dispositif obligatoire"]]},
 supportage:{i:"anchor",sub:"Colliers · Rails · Tiges filetées",key:"Points fixes et coulissants",norm:"NF DTU 60.1 · notices",specs:[["Cuivre","≈ 1,2–1,5 m"],["Multicouche","≈ 0,8–1 m"],["PVC Ø 32–50","≈ 0,5–0,8 m"],["Bruit","Colliers isophoniques"]]},
 baignoire:{i:"drop",sub:"Droite · Angle · Îlot · Bain-douche",key:"Volumes électriques 0 / 1 / 2",norm:"NF C 15-100 7-701",specs:[["Évacuation","Ø 40"],["Formats","170×70 · 180×80"],["Fonte","100–150 kg"],["Joint","Silicone, bain rempli"]]},
 vasque:{i:"faucet",sub:"Meubles · Vasques · Plans",key:"Plan à 85–90 cm",norm:"NF C 15-100 7-701",specs:[["Hauteur","85 à 90 cm"],["Évacuation","Ø 32"],["Vasque à poser","Mitigeur rehaussé"],["Double vasque","2 alimentations"]]},
 broyeur:{i:"toilet",sub:"WC · Salle d'eau · Relevage",key:"Seulement si gravité impossible",norm:"Règlement sanitaire départemental",specs:[["WC broyeur","Si impossibilité technique"],["Copropriété","Accord de l'AG"],["Raccordement","Eaux-vannes ventilées"],["Eaux grises","Pompe de relevage"]]},
 detection:{i:"spark",sub:"Infrarouge · Pile · Secteur",key:"Filtre avant l'électrovanne",norm:"Notice fabricant",specs:[["Alimentation","Pile ou secteur"],["Économie","Arrêt automatique"],["ERP","Rinçage hygiénique"],["Entretien","Filtre d'électrovanne"]]},
 pmr:{i:"grip",sub:"Plain-pied · Barres · WC rehaussé",key:"MaPrimeAdapt' 50 / 70 %",norm:"Anah · accessibilité",specs:[["Douche","Sans ressaut"],["WC","46 à 50 cm"],["Eau chaude","Butée 38 °C"],["Aide","Plafond 22 000 € HT"]]},
 exapiece:{i:"puzzle",sub:"Chauffage · Clim · Sanitaire",key:"Plaque + photo = pièce trouvée",norm:"Service Téréva",specs:[["Service","Gratuit"],["Réponse","24 h ouvrées"],["Contact","Tél. touche 3 · WhatsApp · e-mail"],["Infos","Référence, photos, vue éclatée"]]}
});
Object.assign(CATS,{portail:{
 name:"Portails et motorisation",
 questions:[
  {id:"type",q:"Type de portail ?",opts:[["coul","Coulissant (crémaillère)"],["bat","Battant (2 vantaux)"]]},
  {id:"poids",q:"Poids du portail (ou d'un vantail) ?",hint:"Alu ≈ 100–250 kg, acier ou bois plein ≈ 300–800 kg.",opts:[["p300","< 300 kg"],["p500","300 à 500 kg"],["p800","500 à 800 kg"],["p1000","> 800 kg"]]},
  {id:"long",q:"Largeur de passage ?",opts:[["l3","≈ 3 m"],["l4","≈ 4 m"],["l5","5 m et plus"]]},
  {id:"pilier",q:"Piliers (battant) ?",show:a=>a.type==="bat",opts:[["large","Larges / gonds décalés (> 15 cm)"],["etroit","Étroits / gonds dans l'axe"],["cache","Moteur invisible souhaité"]]},
  {id:"usage",q:"Usage ?",opts:[["prive","Maison individuelle"],["collectif","Collectif / copropriété / pro"]]},
  {id:"alim",q:"Alimentation ?",opts:[["secteur","Secteur 230 V"],["solaire","Kit solaire (pas de câble possible)"]]},
  {id:"acces",q:"Commandes ?",opts:[["telec","Télécommandes"],["clavier","Télécommandes + clavier à code"],["interphone","Visiophone / interphone"],["appli","Pilotage smartphone"]]}
 ],
 example:{type:"coul",poids:"p300",long:"l4",pilier:"large",usage:"prive",alim:"secteur",acces:"telec"},
 rec(a){
  const P={p300:300,p500:500,p800:800,p1000:1200}[a.poids],Lm={l3:3,l4:4,l5:5}[a.long],coul=a.type==="coul",coll=a.usage==="collectif",notes=[],warns=[];
  let title,why,prod;
  if(coul){
   const mot=[400,600,800,1000,1500,2000].find(x=>x>=P*1.2)||2000,acier=P>400||coll,cr=Math.ceil(Lm+0.5);
   title=`Moteur coulissant ${mot} kg + crémaillère ${acier?"acier galvanisé":"nylon à âme acier"} module 4 (${cr} m)`;
   why=`Moteur choisi avec ≈ 20 % de marge sur le poids ; la crémaillère couvre la largeur de passage + ≈ 0,5 m de débattement.`;
   prod=[`Motorisation coulissante ${mot} kg${coll?" usage intensif":""}`,`Crémaillère ${acier?"acier galvanisé":"nylon renforcé acier"} module 4 — ${cr} m`,"Plaque de fondation + tiges de scellement","Butées de fin de course (fins de course magnétiques ou mécaniques)"];
   notes.push("Jeu de ≈ 2 mm entre le pignon et la crémaillère sur toute la course : la crémaillère ne doit jamais porter le poids du portail.");
   notes.push("Module de la crémaillère = module du pignon du moteur (module 4 en résidentiel, 6 en industriel).");
   if(P>400&&!acier)notes.push("Au-delà de ≈ 400 kg, préférer la crémaillère acier.");
  }else{
   const k=a.pilier==="cache"?"enterrés":a.pilier==="etroit"?"à vérins":"à bras articulés";
   title=`Motorisation battant ${k} — 2 moteurs`;
   why=a.pilier==="cache"?"Moteurs enterrés sous les gonds : invisibles, mais caisson étanche et drainage obligatoires.":a.pilier==="etroit"?"Vérins : poussée dans l'axe, adaptés aux piliers étroits (respecter les cotes A et B de la notice).":"Bras articulés : se fixent sur des piliers larges ou quand les gonds sont décalés.";
   prod=[`Kit 2 moteurs ${k} (vantail ≤ ${P} kg, ≤ ${(Lm/2).toFixed(1)} m)`,"Butées au sol (ouverture et fermeture)","Électroserrure (vantaux > 2 m ou vent)"];
   notes.push("Le vantail doit tourner librement à la main avant motorisation ; pas de point dur.");
  }
  prod.push("Feu clignotant (avec antenne)","Photocellules"+(coll?" (2 jeux : intérieur et extérieur)":""),a.acces==="clavier"?"Clavier à code radio":a.acces==="interphone"?"Visiophone avec commande de portail":a.acces==="appli"?"Passerelle / module connecté":"Télécommandes supplémentaires",a.alim==="solaire"?"Kit solaire (panneau + batterie)":"Batterie de secours (option)");
  if(a.alim==="secteur")prod.push("Câble U-1000 R2V 3G2,5 sous gaine TPC rouge + grillage avertisseur","Circuit dédié protégé par différentiel 30 mA");
  if(a.alim==="solaire")notes.push("Solaire : nombre de cycles par jour limité ; vérifier l'ensoleillement et le moteur 24 V compatible.");
  warns.push("Sécurité (NF EN 12453) : feu clignotant, détection d'obstacle et photocellules ; ne jamais les supprimer, même à la demande du client.");
  if(coll)warns.push("Collectif : réglementation des portes automatiques (décret 90-567) : 2 jeux de photocellules, éclairage de la zone, contrat d'entretien avec au moins 2 visites par an.");
  warns.push("Portail en pente : motorisation déconseillée ou impossible selon la notice.");
  return {title,why,normTitle:"Règles et repères",
   kv:[["Type",coul?"Coulissant à crémaillère":"Battant 2 vantaux"],["Poids",`≈ ${P} kg${coul?"":" par vantail"}`],["Passage",`≈ ${Lm} m`],["Alimentation",a.alim==="solaire"?"Solaire 24 V":"230 V, circuit dédié 30 mA"]],
   prod,elec:["NF EN 12453 / NF EN 13241 : sécurité des portails motorisés","Câble enterré sous gaine rouge, grillage avertisseur au-dessus","Débrayage manuel accessible en cas de coupure","Collectif : décret 90-567, 2 visites d'entretien par an"],notes,warns};
 },
 problems:[
  {t:"Le portail coulissant force ou s'arrête en course",tags:["Ne fonctionne pas","Bruit"],ask:["Bruit au pignon ?","Crémaillère qui frotte ?"],causes:[["Pas de jeu pignon / crémaillère","Crémaillère qui appuie sur le pignon","Régler 2 mm sur toute la course (trous oblongs)"],["Rail encrassé, galets usés","Point dur à la main","Nettoyer le rail, changer les galets"],["Force moteur trop basse","Arrêt sans obstacle","Régler la force / refaire l'apprentissage"]],prod:["Crémaillère","Galets de roulement"]},
  {t:"Le portail ne se ferme plus (s'ouvre seulement)",tags:["Ne fonctionne pas"],ask:["Feu de la cellule allumé ?"],causes:[["Photocellules masquées ou désalignées","Voyant cellule","Nettoyer, réaligner"],["Cellules sans alimentation","Pas de voyant","Vérifier le câblage"]],prod:["Photocellules"]},
  {t:"Télécommande sans effet",tags:["Ne fonctionne pas"],ask:["Voyant de la télécommande ?","Les autres fonctionnent ?"],causes:[["Pile usée","Voyant faible","Changer la pile"],["Télécommande non appairée","Neuve ou réinitialisée","Refaire l'apprentissage"],["Fréquence / protocole incompatible","Autre marque","Télécommande compatible"]],prod:["Télécommande compatible","Pile"]},
  {t:"Coupure de courant : portail bloqué",tags:["Ne fonctionne pas"],ask:["Clé de débrayage disponible ?"],causes:[["Moteur sans batterie","Panne secteur","Débrayer à la clé et manœuvrer à la main ; batterie de secours en option"]],prod:["Batterie de secours"]}
 ]
}});
Object.assign(KITS,{portail:a=>{const coul=a.type==="coul";return {kit:{t:coul?"Kit motorisation coulissante":"Kit motorisation battante",inc:["Moteur","Sécurité","Commandes","Raccordement"]},groups:[
 ["Motorisation",[[coul?"Moteur coulissant":"2 moteurs battants","1","N"],[coul?"Crémaillère module 4":"Butées au sol",coul?"longueur":"1 jeu","N"],[coul?"Plaque de fondation":"Électroserrure","1",coul?"N":"C"]]],
 ["Sécurité",[["Feu clignotant","1","N"],["Photocellules",a.usage==="collectif"?"2 jeux":"1 jeu","N"],["Éclairage de zone",a.usage==="collectif"?"1":"—",a.usage==="collectif"?"N":"O"]]],
 ["Commandes",[["Télécommandes","2 et plus","N"],["Clavier à code / visiophone","1","O"],["Module connecté","1","O"]]],
 ["Raccordement",[[a.alim==="solaire"?"Kit solaire":"Câble U-1000 R2V 3G2,5 + gaine TPC rouge",a.alim==="solaire"?"1":"longueur","N"],["Grillage avertisseur",a.alim==="solaire"?"—":"longueur",a.alim==="solaire"?"O":"N"],["Batterie de secours","1","C"]]]]};}});
Object.assign(META,{portail:{i:"move",sub:"Coulissant crémaillère · Battant · Sécurité",key:"Jeu pignon / crémaillère ≈ 2 mm",norm:"NF EN 12453 · NF EN 13241",specs:[["Crémaillère","Module 4 (résidentiel)"],["Nylon âme acier","≈ ≤ 400 kg"],["Acier galvanisé","Portails lourds"],["Sécurité","Feu + cellules"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="connect");if(s&&!s.subs.includes("portail"))s.subs.push("portail");})();
EP_CATS();
(()=>{const add=(fam,after,keys)=>{const s=CATALOG.find(c=>c.id===fam).subs;let i=after?s.indexOf(after):-1;i=i<0?s.length:i+1;s.splice(i,0,...keys);};
 add("ccv","plancher",["chaudiere","radeau","chaufferie"]);add("plomberie","etancheite",["supportage","piscine"]);add("sanitaire","douche",["baignoire","vasque","broyeur","detection","pmr"]);add("pieces",null,["exapiece"]);})();
Object.assign(CATS,{vdi:{
 name:"Câbles VDI (RJ45 et coaxial)",
 questions:[
  {id:"usage",q:"Pour transporter quoi ?",opts:[["rj","Internet / réseau (prises RJ45)"],["tvrj","Réseau + TV sur les prises RJ45"],["coax","TV antenne ou satellite (prise coaxiale)"]]},
  {id:"logement",q:"Logement ?",opts:[["neuf","Neuf / rénovation totale"],["renov","Ajout ou remplacement dans l'existant"]]},
  {id:"debit",q:"Débit souhaité ?",show:a=>a.usage!=="coax",opts:[["g1","1 Gbit/s (box, TV, PC)"],["g10","10 Gbit/s (NAS, télétravail, fibre multi-gigabit)"]]},
  {id:"tvsrc",q:"Source TV ?",show:a=>a.usage!=="rj",opts:[["tnt","TNT (antenne râteau)"],["sat","Satellite (parabole)"]]},
  {id:"long",q:"Longueur de la plus grande liaison ?",opts:[["l20","< 20 m"],["l50","20 à 50 m"],["l90","50 à 90 m"],["l100","> 90 m"]]},
  {id:"pose",q:"Pose ?",opts:[["gaine","Sous gaine dans les murs"],["moulure","En goulotte / moulure apparente"],["ext","Extérieur / enterré (dépendance)"]]}
 ],
 example:{usage:"tvrj",logement:"neuf",debit:"g1",tvsrc:"tnt",long:"l20",pose:"gaine"},
 rec(a){
  const notes=[],warns=[];
  if(a.usage==="coax"){
   const sat=a.tvsrc==="sat";
   if(a.long==="l90"||a.long==="l100")warns.push("Au-delà de 50 m en coaxial, les pertes sont fortes : amplificateur ou câble à faibles pertes.");
   if(a.pose==="ext")notes.push("Extérieur : gaine anti-UV ou câble à gaine PE noire, connecteurs étanches avec capuchon.");
   notes.push("Connecteurs F à visser ou à compression, tresse repliée sans toucher l'âme centrale.");
   return {title:`Câble coaxial 75 Ω ${sat?"classe A, 17 VATC":"17 VATC (ou 19 VATC)"} + prises TV`,why:`${sat?"Le satellite monte jusqu'à 2,15 GHz : il faut un coaxial double blindage de classe A.":"La TNT passe sur un coaxial 75 Ω standard ; un câble classe A double blindage résiste mieux aux parasites (4G / 5G)."}`,normTitle:"Repères",
    kv:[["Impédance","75 Ω (TV)"],["Référence courante","17 VATC · Ø ≈ 6,8 mm"],["Blindage","Feuillard + tresse (double)"],["Connecteurs","F (à visser / compression)"]],
    prod:["Câble coaxial 75 Ω 17 VATC classe A","Connecteurs F + capuchons","Prise TV / SAT (R-TV-SAT)",sat?"Multiswitch ou LNB multi-sorties (plusieurs postes)":"Répartiteur TV (plusieurs postes)",a.long==="l90"||a.long==="l100"?"Amplificateur TV":"Pince à dénuder coaxial"],
    elec:["Coaxial : 75 Ω, à ne pas confondre avec le 50 Ω (radio, Wi-Fi)","Rayon de courbure ≥ 10 fois le diamètre, pas d'écrasement par les colliers","Courants faibles dans des gaines séparées des câbles 230 V","En neuf, le coffret de communication est obligatoire (Grade 2TV ou 3TV)"],notes,warns};
  }
  const g3=a.debit==="g10"||(a.usage==="tvrj"&&a.tvsrc==="sat");
  const cat=g3?"6a":"6",grade=g3?"Grade 3TV":"Grade 2TV",shield=g3?"F/FTP ou S/FTP":"F/UTP";
  if(a.long==="l100")warns.push("Au-delà de 90 m de câble fixe (+ 10 m de cordons), l'Ethernet ne garantit plus le débit : switch intermédiaire ou fibre.");
  if(a.logement==="renov")notes.push("En rénovation, un câble cat. 6 se passe souvent dans les anciennes gaines téléphone ; garder une ligne par prise (pas de dérivation).");
  if(a.usage==="tvrj")notes.push(`TV sur RJ45 : module ou répartiteur TV dans le coffret, et cordon RJ45 / coaxial côté téléviseur.${a.tvsrc==="sat"?" Le satellite impose le Grade 3TV.":""}`);
  if(a.pose==="ext")warns.push("Extérieur : câble spécial extérieur (gaine PE) dans un fourreau ; pour une dépendance éloignée, la fibre évite les problèmes de terre et de foudre.");
  notes.push("Cat. 5e : encore vendu, mais insuffisant pour un Grade 2TV en neuf ; à réserver au dépannage d'un existant.");
  return {title:`Câble catégorie ${cat} ${shield} — ${grade}`,why:`${grade} : ${g3?"10 Gbit/s et TV jusqu'à la bande satellite":"1 Gbit/s et TV TNT sur les prises RJ45"}, avec un câble en étoile (une ligne par prise depuis le coffret).`,normTitle:"Repères",
   kv:[["Grade",grade],["Catégorie",`Cat. ${cat}`],["Blindage",shield],["Longueur max",a.long==="l100"?"Dépassée : > 90 m":"90 m + 10 m de cordons"]],
   prod:[`Câble cat. ${cat} ${shield} (${grade})`,`Prises RJ45 cat. ${cat} blindées`,`Cordons de brassage cat. ${cat}`,"Testeur de câble RJ45",a.usage==="tvrj"?"Module TV pour coffret + cordons adaptateurs RJ45 / TV":"Switch Gigabit si plus de prises que de ports sur la box"],
   elec:["Grade 2TV : câble cat. 6, 1 Gbit/s, TV TNT sur RJ45","Grade 3TV : câble cat. 6a, 10 Gbit/s, TV TNT et satellite sur RJ45","Câblage en étoile depuis le coffret, une ligne par prise","Même code couleur aux deux bouts (T568A ou T568B), blindage relié de bout en bout","Gaines séparées des câbles 230 V"],notes,warns};
 },
 problems:[
  {t:"Débit limité à 100 Mbit/s",tags:["Performance"],ask:["Câble cat. 5 ou 5e ancien ?","Toutes les paires raccordées ?"],causes:[["Une paire coupée ou mal sertie","Testeur : paires 4-5 / 7-8 absentes","Refaire la prise ou le connecteur"],["Ancien câble téléphone ou cat. 5","Inscription sur la gaine","Remplacer par du cat. 6"],["Switch ou port limité","Voyants du switch","Switch Gigabit"]],prod:["Testeur RJ45","Prises RJ45 cat. 6"]},
  {t:"Image TV qui pixelise",tags:["Performance"],ask:["Coaxial ancien ou simple blindage ?","Connecteurs serrés ?"],causes:[["Connecteur F mal monté (tresse sur l'âme)","Démonter le connecteur","Refaire avec un connecteur à compression"],["Câble non blindé perturbé par la 4G / 5G","Câble ancien","Coaxial classe A + filtre LTE"],["Trop de répartiteurs, signal trop faible","Nombre de sorties","Amplificateur ou multiswitch"]],prod:["Connecteurs F","Coaxial 17 VATC classe A","Filtre LTE / 5G"]},
  {t:"Prise RJ45 morte",tags:["Ne fonctionne pas"],ask:["Brassée dans le coffret ?","Les deux bouts dans le même code couleur ?"],causes:[["Pas de cordon de brassage","Port du coffret vide","Cordon RJ45 entre la sortie et la box"],["T568A d'un côté, T568B de l'autre","Testeur : paires croisées","Refaire un côté dans le même code"]],prod:["Cordons de brassage","Testeur RJ45"]}
 ]
}});
Object.assign(KITS,{vdi:a=>{const coax=a.usage==="coax",g3=a.debit==="g10"||(a.usage==="tvrj"&&a.tvsrc==="sat");
 return {kit:{t:coax?"Lot câblage TV coaxial":`Lot câblage ${g3?"Grade 3TV":"Grade 2TV"}`,inc:["Câble","Prises","Connectique"]},groups:coax?[
  ["Câble et connecteurs",[["Câble coaxial 17 VATC classe A","longueur","N"],["Connecteurs F + capuchons","2 par liaison","N"],["Prise TV / SAT","1 par poste","N"]]],
  ["Distribution",[["Répartiteur ou multiswitch","1","C"],["Amplificateur TV",a.long==="l90"||a.long==="l100"?"1":"—",a.long==="l90"||a.long==="l100"?"C":"O"],["Pince à dénuder coaxial","1","C"]]]]:[
  ["Câble et prises",[[`Câble cat. ${g3?"6a F/FTP":"6 F/UTP"}`,"longueur","N"],[`Prises RJ45 cat. ${g3?"6a":"6"} blindées`,"1 par point","N"],["Cordons de brassage","1 par prise","N"]]],
  ["Outillage et compléments",[["Testeur de câble RJ45","1","C"],["Gaine ICTA dédiée courants faibles","longueur","C"],["Module TV pour coffret",a.usage==="tvrj"?"1":"—",a.usage==="tvrj"?"N":"O"]]]]};}});
Object.assign(META,{vdi:{i:"cable",sub:"Cat. 5e · 6 · 6a · Coaxial · Grade 2 / 3",key:"Grade 2TV = cat. 6 minimum",norm:"NF C 15-100 · NF EN 50173",specs:[["Cat. 5e","1 Gbit/s · 100 MHz"],["Cat. 6 (Grade 2TV)","1 Gbit/s · 250 MHz"],["Cat. 6a (Grade 3TV)","10 Gbit/s · 500 MHz"],["Coaxial TV","75 Ω · 17 VATC"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="elec").subs,i=s.indexOf("com");s.splice(i<0?s.length:i+1,0,"vdi");})();
Object.assign(CATS,{
sdbelec:{
 name:"Électricité de salle de bain",
 questions:[
  {id:"piece",q:"Équipement de la pièce d'eau ?",opts:[["bain","Baignoire"],["receveur","Douche avec receveur"],["italienne","Douche à l'italienne (sans receveur)"]]},
  {id:"app",q:"Que faut-il installer ?",opts:[["ecl","Éclairage (plafonnier, spots, miroir)"],["prise","Prise de courant"],["ssv","Sèche-serviettes / chauffage"],["ce","Chauffe-eau"],["vmc","Extracteur / bouche VMC"]]},
  {id:"vol",q:"Où, par rapport à la douche ou à la baignoire ?",opts:[["v0","Dans le bac (volume 0)"],["v1","Au-dessus du bac, jusqu'à 2,25 m (volume 1)"],["v2","À moins de 0,60 m du bac (volume 2)"],["hv","Plus loin (hors volumes)"]]},
  {id:"projet",q:"Projet ?",opts:[["neuf","Neuf / rénovation complète"],["renov","Ajout dans l'existant"]]}
 ],
 example:{piece:"receveur",app:"ecl",vol:"v2",projet:"renov"},
 rec(a){
  const notes=[],warns=[],prod=[];let title,why,ok=true,ip,classe;
  const V={v0:"volume 0",v1:"volume 1",v2:"volume 2",hv:"hors volumes"}[a.vol];
  if(a.piece==="italienne")notes.push("Douche sans receveur : le volume 1 s'étend sur 1,20 m autour de la sortie d'eau fixe (pomme ou tête de douche) ; au-delà, on applique les règles du volume suivant.");
  const T={
   ecl:{v0:[0,"TBTS 12 V CA / 30 V CC, IPX7","Luminaire TBTS 12 V IPX7, transformateur de sécurité hors volumes"],v1:[1,"TBTS 12 V, IPX4 mini","Spot TBTS 12 V IPX4 (ou IPX5 si jet), transformateur de sécurité hors volumes 0, 1 et 2"],v2:[1,"Classe II, IPX4 mini","Luminaire ou spot classe II IPX4 (ou TBTS 12 V)"],hv:[1,"Classe I ou II, IP selon local","Luminaire courant ; IPX1 conseillé"]},
   prise:{v0:[0,"Interdit",""],v1:[0,"Interdit",""],v2:[0,"Prise rasoir à transformateur de séparation uniquement","Prise rasoir avec transformateur de séparation (20 à 50 VA)"],hv:[1,"Prise 2P+T 16 A, protégée 30 mA","Prise 2P+T 16 A (à éclips), IP conseillé IPX4 près des points d'eau"]},
   ssv:{v0:[0,"Interdit",""],v1:[0,"Interdit (sauf appareil TBTS 12 V)",""],v2:[1,"Classe II, IPX4 mini","Sèche-serviettes classe II IPX4 sur sortie de câble"],hv:[1,"Classe I ou II","Sèche-serviettes ou radiateur sur sortie de câble"]},
   ce:{v0:[0,"Interdit",""],v1:[1,"Toléré si impossible ailleurs : chauffe-eau à accumulation, protégé 30 mA","Chauffe-eau électrique à accumulation (horizontal si faible hauteur)"],v2:[1,"Autorisé, protégé 30 mA","Chauffe-eau électrique (classe I relié à la terre)"],hv:[1,"Autorisé","Chauffe-eau électrique"]},
   vmc:{v0:[0,"Interdit",""],v1:[1,"Extracteur TBTS 12 V ou classe II IPX4 selon la notice","Extracteur IPX4 (TBTS 12 V en volume 1 selon la notice)"],v2:[1,"Classe II, IPX4","Extracteur / bouche classe II IPX4"],hv:[1,"Autorisé","Extracteur ou bouche VMC"]}
  }[a.app][a.vol];
  ok=!!T[0];
  const nom={ecl:"Éclairage",prise:"Prise",ssv:"Sèche-serviettes",ce:"Chauffe-eau",vmc:"Extracteur"}[a.app];
  title=ok?`${nom} en ${V} : ${T[1]}`:`${nom} interdit en ${V}`;
  why=ok?"Ce qui est admis dans ce volume selon la NF C 15-100 (partie 7-701, locaux contenant une baignoire ou une douche).":"La norme interdit cet appareil à cet endroit : le déplacer dans un volume où il est admis.";
  if(ok&&T[2])prod.push(T[2]);
  if(!ok){warns.push(`Interdit en ${V} : proposer ${a.app==="prise"?"une prise hors volumes (au-delà de 0,60 m du bac)":a.app==="ssv"?"un sèche-serviettes classe II en volume 2 ou hors volumes":"un emplacement plus éloigné du bac"}.`);}
  if(a.app==="ecl"&&(a.vol==="v0"||a.vol==="v1"))prod.push("Transformateur de sécurité TBTS (hors volumes 0, 1 et 2)");
  if(a.app==="ssv"&&ok)prod.push("Boîtier de sortie de câble (fil pilote si programmation)");
  prod.push("Interrupteur différentiel 30 mA (tous les circuits de la salle de bain)");
  if(a.projet==="neuf")notes.push("Équipement minimal (NF C 15-100) : 1 point d'éclairage et 1 prise 16 A hors volumes ; commande à l'extérieur des volumes ou interrupteur à tirette isolante.");
  notes.push("Interrupteurs et prises : jamais dans les volumes 0, 1 et 2 (sauf prise rasoir en volume 2).");
  warns.push("Couper le circuit au tableau et vérifier l'absence de tension avant toute intervention.");
  return {title,why,normTitle:"NF C 15-100 · partie 7-701",
   kv:[["Volume",V],["Ce qui est admis",T[1]],["Protection","30 mA sur tous les circuits de la pièce"],["Hauteur volume 1","2,25 m au-dessus du fond du bac"]],
   prod,
   elec:["Volume 0 : intérieur de la baignoire ou du receveur — TBTS 12 V CA (30 V CC) IPX7 uniquement","Volume 1 : au-dessus du volume 0 jusqu'à 2,25 m — TBTS 12 V, chauffe-eau à accumulation si impossible ailleurs","Volume 2 : 0,60 m autour du volume 1 (jusqu'à 3 m de hauteur) — classe II IPX4, prise rasoir à transformateur de séparation","Hors volumes : prises 16 A et interrupteurs","Liaison équipotentielle supplémentaire : canalisations métalliques, huisseries et bâti métallique reliés à la terre (2,5 mm² sous conduit ou 4 mm²)","Tous les circuits de la salle de bain protégés par un différentiel 30 mA"],notes,warns};
 },
 problems:[
  {t:"Le différentiel saute quand on utilise la salle de bain",tags:["Disjoncte","Sécurité"],safety:1,ask:["Quel appareil était allumé ?","Humidité, condensation sur un luminaire ?"],causes:[["Eau dans un luminaire ou un boîtier","Traces d'eau, IP insuffisant","Remplacer par un appareil IPX4 / IPX5 adapté au volume"],["Sèche-serviettes ou chauffe-eau en défaut d'isolement","Déclenche à la mise en chauffe","Contrôle d'isolement, remplacement de la résistance"],["Prise mal placée (dans un volume)","Prise à moins de 0,60 m du bac","Déplacer hors volumes"]],prod:["Luminaire IPX4 / IPX5","Prise 2P+T IP44"]},
  {t:"Picotements en touchant le robinet ou la baignoire",tags:["Sécurité"],safety:1,ask:["Baignoire ou tuyaux métalliques ?","Terre présente au tableau ?"],causes:[["Liaison équipotentielle absente ou coupée","Pas de conducteur vert / jaune sur les canalisations","Faire contrôler par un électricien : refaire la liaison équipotentielle"],["Appareil en défaut sans terre","Chauffe-eau ou sèche-serviettes","Couper le circuit, contrôle par un professionnel"]],prod:["Collier de liaison équipotentielle","Conducteur vert / jaune 4 mm²"]}
 ]
},
terre:{
 name:"Mise à la terre",
 questions:[
  {id:"projet",q:"Projet ?",opts:[["neuf","Construction neuve"],["renov","Logement existant (création ou amélioration)"],["controle","Contrôle / mesure"]]},
  {id:"sol",q:"Terrain ?",opts:[["terre","Terre végétale, argile"],["sable","Sable, remblai"],["roche","Rocheux / sol sec"]]},
  {id:"diff",q:"Différentiel de tête (disjoncteur de branchement) ?",opts:[["500","500 mA (cas courant)"],["300","300 mA"],["30","30 mA"]]}
 ],
 example:{projet:"renov",sol:"terre",diff:"500"},
 rec(a){
  const notes=[],warns=[],prod=[];const Rmax=Math.round(50/(+a.diff/1000));
  let title,why;
  if(a.projet==="neuf"){title="Boucle à fond de fouille + conducteur de terre";why="En construction neuve, la prise de terre se fait par une boucle de cuivre nu posée en fond de fouille, sous le béton de propreté, avant les fondations.";prod.push("Câble cuivre nu 25 mm² (boucle à fond de fouille)","Raccords de liaison / connecteurs à serrage","Barrette de coupure (mesure)","Conducteur de terre 16 mm² isolé vert / jaune");}
  else if(a.projet==="controle"){title="Mesurer la résistance de terre";why=`Avec un différentiel de tête de ${a.diff} mA, la résistance de la prise de terre doit être au plus de ${Rmax} Ω (50 V ÷ ${+a.diff/1000} A) ; viser bien moins.`;prod.push("Contrôleur de terre / multifonction (méthode de boucle ou piquets)","Barrette de coupure accessible");}
  else {title="Piquet de terre + barrette de coupure";why="Dans l'existant, un ou plusieurs piquets enfoncés verticalement relient l'installation à la terre ; on mesure ensuite la résistance obtenue.";prod.push("Piquet de terre ≥ 2 m (acier cuivré ou galvanisé)","Regard de visite de piquet","Câble cuivre nu 25 mm² ou conducteur de terre 16 mm² isolé","Barrette de coupure (mesure)","Collier ou borne de raccordement au piquet");
   if(a.sol!=="terre")notes.push("Sol sec, sableux ou rocheux : la résistance sera élevée ; prévoir plusieurs piquets espacés d'au moins leur longueur, reliés entre eux.");}
  notes.push("La barrette de coupure permet d'isoler la prise de terre pour la mesurer : elle doit rester accessible.");
  if(a.diff==="500")notes.push(`Repère : ${Rmax} Ω maximum avec un différentiel de 500 mA ; une valeur basse (< 30 Ω) donne de la marge.`);
  warns.push("Une terre seule ne protège pas : elle fonctionne avec les différentiels 30 mA de l'installation.");
  return {title,why,normTitle:"NF C 15-100 · prise de terre",
   kv:[["Résistance maxi",`${Rmax} Ω avec ${a.diff} mA`],["Conducteur de terre","Cuivre 16 mm² isolé (25 mm² si nu enterré)"],["Liaison équipotentielle principale","6 mm² mini (canalisations à l'entrée du bâtiment)"],["Mesure","Barrette de coupure"]],
   prod,
   elec:["Neuf : boucle à fond de fouille en cuivre nu 25 mm² obligatoire","Conducteur de terre (prise de terre → borne principale) : cuivre 16 mm² isolé, 25 mm² s'il est nu et enterré","Borne principale de terre au tableau, barrette de coupure démontable à l'outil","Liaison équipotentielle principale (eau, gaz, chauffage, structures métalliques) : 6 mm² minimum","Conducteur de protection (vert / jaune) dans chaque circuit, de même section que les phases","Résistance : R ≤ 50 V ÷ IΔn du différentiel de tête (100 Ω avec 500 mA)"],notes,warns};
 },
 problems:[
  {t:"Le différentiel de tête déclenche souvent",tags:["Disjoncte"],ask:["Par temps humide ?","Après travaux ?"],causes:[["Défaut d'isolement d'un appareil","Test circuit par circuit","Débrancher les appareils un par un"],["Terre partagée ou neutre relié à la terre","Mesure","Contrôle par un électricien"]],prod:["Contrôleur d'isolement"]},
  {t:"Mesure de terre trop élevée",tags:["Performance","Sécurité"],ask:["Type de sol ?","Combien de piquets ?"],causes:[["Sol sec ou rocheux","Valeur > 100 Ω","Ajouter des piquets espacés, reliés en cuivre nu 25 mm²"],["Raccord oxydé au piquet","Regard humide, connexion verte","Refaire la connexion"]],prod:["Piquet de terre","Câble cuivre nu 25 mm²","Collier de piquet"]}
 ]
},
incendie:{
 name:"Détecteurs de fumée et de CO",
 questions:[
  {id:"log",q:"Logement ?",opts:[["app","Appartement"],["maison1","Maison de plain-pied"],["maison2","Maison à étage(s)"]]},
  {id:"comb",q:"Appareil à combustion (chaudière, poêle, cheminée) ?",opts:[["non","Non"],["oui","Oui"]]},
  {id:"inter",q:"Interconnexion souhaitée ?",opts:[["non","Non, détecteurs autonomes"],["oui","Oui, tous sonnent ensemble (radio)"]]}
 ],
 example:{log:"maison2",comb:"oui",inter:"non"},
 rec(a){
  const n=a.log==="maison2"?2:1,notes=[],warns=[];
  const prod=[`Détecteur de fumée (DAAF) NF EN 14604, pile lithium 10 ans × ${n}`];
  if(a.inter==="oui")prod[0]=`DAAF interconnectables radio NF EN 14604 × ${n+1}`;
  if(a.comb==="oui")prod.push("Détecteur de monoxyde de carbone NF EN 50291 (près de l'appareil à combustion, et dans les chambres si possible)");
  notes.push("Au plafond, le plus près possible du centre, dans la circulation qui dessert les chambres ; à au moins 30 cm des murs et des luminaires.");
  notes.push("Pas dans la cuisine ni la salle de bain (fausses alertes) ni près d'une bouche VMC.");
  if(a.log==="maison2")notes.push("Un détecteur par niveau, en haut de chaque cage d'escalier.");
  warns.push("Obligatoire dans tout logement : au moins un détecteur de fumée normalisé NF EN 14604 (loi du 9 mars 2010). L'installation est à la charge du propriétaire ; le locataire vérifie le fonctionnement.");
  return {title:`${a.inter==="oui"?n+1:n} détecteur${(a.inter==="oui"?n+1:n)>1?"s":""} de fumée${a.comb==="oui"?" + détecteur de CO":""}`,why:"Le détecteur de fumée réveille les occupants en cas d'incendie la nuit ; le détecteur de CO alerte d'une intoxication par un appareil à combustion.",normTitle:"Réglementation",
   kv:[["Norme DAAF","NF EN 14604 (marquage CE)"],["Nombre",a.log==="maison2"?"1 par niveau minimum":"1 minimum"],["Détecteur de CO","NF EN 50291 (conseillé, non obligatoire)"],["Pile","Lithium 10 ans conseillée"]],
   prod,
   elec:["Détecteur autonome à pile : aucun raccordement électrique","Version 230 V avec pile de secours possible (raccordement selon notice)","Tester une fois par mois avec le bouton test, dépoussiérer","Remplacer le détecteur à la date indiquée (environ 10 ans)"],notes,warns};
 },
 problems:[
  {t:"Le détecteur émet un bip toutes les minutes",tags:["Ne fonctionne pas"],ask:["Âge du détecteur ?","Pile remplaçable ?"],causes:[["Pile faible","Bip court régulier","Changer la pile ou le détecteur (pile 10 ans scellée)"],["Fin de vie","Date dépassée au dos","Remplacer le détecteur"]],prod:["Détecteur de fumée NF EN 14604","Pile lithium"]},
  {t:"Fausses alertes",tags:["Performance"],ask:["Près de la cuisine ou de la salle de bain ?","Travaux, poussière ?"],causes:[["Vapeur ou fumée de cuisson","Placé trop près","Déplacer dans le couloir"],["Poussière dans la chambre de détection","Après travaux","Aspirer les ouïes ou remplacer"]],prod:["Détecteur de fumée NF EN 14604"]}
 ]
},
alarme:{
 name:"Alarme intrusion",
 questions:[
  {id:"log",q:"Logement ?",opts:[["app","Appartement"],["maison","Maison"],["pro","Local professionnel / commerce"]]},
  {id:"tech",q:"Technologie ?",opts:[["radio","Sans fil (radio)"],["filaire","Filaire"]]},
  {id:"suivi",q:"Qui est prévenu ?",opts:[["local","Sirène seulement"],["appli","Notification sur téléphone"],["tele","Télésurveillance"]]},
  {id:"animaux",q:"Animaux dans le logement ?",opts:[["non","Non"],["oui","Oui"]]}
 ],
 example:{log:"maison",tech:"radio",suivi:"appli",animaux:"non"},
 rec(a){
  const notes=[],warns=[];const ir=a.log==="app"?2:3;
  const prod=["Centrale d'alarme "+(a.tech==="radio"?"radio":"filaire")+(a.suivi!=="local"?" avec transmetteur IP / GSM":""),`Détecteurs de mouvement infrarouge × ${ir}${a.animaux==="oui"?" (immunité animaux)":""}`,"Détecteurs d'ouverture (porte d'entrée, baies accessibles)","Sirène intérieure","Clavier ou badges"];
  if(a.log!=="app")prod.push("Sirène extérieure avec flash");
  if(a.suivi==="tele")notes.push("Télésurveillance : contrat avec un télésurveilleur ; matériel souvent exigé certifié NF&A2P.");
  if(a.log==="pro")warns.push("Local professionnel : l'assureur impose souvent un niveau NF&A2P (1, 2 ou 3 boucliers) ; vérifier le contrat avant de vendre.");
  notes.push("Détecteurs de mouvement à 2,10–2,30 m, en angle, jamais face à une fenêtre ou une source de chaleur.");
  notes.push("Sirène extérieure : durée de sonnerie limitée (3 minutes) pour éviter les nuisances.");
  return {title:`Alarme ${a.tech==="radio"?"sans fil":"filaire"} ${a.log==="app"?"appartement":a.log==="pro"?"local professionnel":"maison"}`,why:a.tech==="radio"?"Sans fil : pose rapide sans saignées, idéal en rénovation ; piles à changer tous les 2 à 5 ans.":"Filaire : pas de piles, plus fiable dans le temps ; à prévoir pendant les travaux (câbles dans les gaines).",normTitle:"Repères",
   kv:[["Certification","NF&A2P (1 à 3 boucliers) si l'assureur l'exige"],["Détecteurs IR",String(ir)+" minimum"],["Liaison",a.tech==="radio"?"Radio bidirectionnelle conseillée":"Câble alarme blindé (paires 6/10)"],["Alerte",{local:"Sirène",appli:"Application + sirène",tele:"Télésurveillance"}[a.suivi]]],
   prod,
   elec:[a.tech==="filaire"?"Câble alarme blindé (ex. 4 paires 6/10), séparé des câbles 230 V":"Aucun câble pour les détecteurs radio","Centrale : alimentation 230 V sur circuit protégé, avec batterie de secours","Sirène extérieure autoalimentée (batterie) et autoprotégée (arrachement)","Transmetteur : box internet ou carte SIM"],notes,warns};
 },
 problems:[
  {t:"L'alarme se déclenche toute seule",tags:["Performance"],ask:["Quelle zone déclenche ?","Animaux, chauffage, rideaux qui bougent ?"],causes:[["Détecteur face à une source de chaleur ou une fenêtre","Zone identifiée dans l'historique","Déplacer ou orienter le détecteur"],["Pile faible d'un détecteur radio","Défaut pile à la centrale","Changer la pile"],["Animal détecté","Détecteur standard","Détecteur immunité animaux"]],prod:["Détecteur immunité animaux","Piles lithium"]}
 ]
},
interphone:{
 name:"Interphone et visiophone",
 questions:[
  {id:"type",q:"Audio ou vidéo ?",opts:[["video","Visiophone (image)"],["audio","Interphone audio"]]},
  {id:"liaison",q:"Liaison entre la rue et la maison ?",opts:[["2fils","Câble 2 fils (existant ou à poser)"],["radio","Sans fil"],["wifi","Wi-Fi (renvoi sur téléphone)"]]},
  {id:"ouvre",q:"Que commander ?",opts:[["gache","Gâche ou ventouse du portillon"],["portail","Portail motorisé"],["les2","Les deux"],["rien","Rien"]]},
  {id:"dist",q:"Distance platine – combiné ?",opts:[["d50","< 50 m"],["d100","50 à 100 m"],["d150","> 100 m"]]}
 ],
 example:{type:"video",liaison:"2fils",ouvre:"les2",dist:"d50"},
 rec(a){
  const notes=[],warns=[];
  const prod=[`Kit ${a.type==="video"?"visiophone":"interphone"} ${a.liaison==="2fils"?"2 fils":a.liaison==="radio"?"sans fil":"Wi-Fi"} (platine de rue + poste intérieur)`];
  if(a.ouvre==="gache"||a.ouvre==="les2")prod.push("Gâche électrique 12 V (à émission ou à rupture) ou ventouse + alimentation");
  if(a.ouvre==="portail"||a.ouvre==="les2")notes.push("Portail motorisé : le visiophone commande la carte du portail par un contact sec (bornier « ouverture » de l'automatisme).");
  if(a.liaison==="2fils"){prod.push(a.dist==="d150"?"Câble 2 × 1,5 mm² (grande distance, voir notice)":"Câble 2 fils 2 × 0,75 à 1 mm² (ou une paire de câble téléphonique)");if(a.dist!=="d50")notes.push("Au-delà de 50 m, vérifier la distance maxi et la section dans la notice du kit.");}
  if(a.liaison==="wifi")notes.push("Wi-Fi : vérifier que le signal atteint la platine de rue (répéteur si besoin) ; l'alimentation de la platine reste filaire ou sur batterie.");
  if(a.liaison==="radio")notes.push("Sans fil : portée réduite par les murs et le métal ; idéal quand aucun câble n'est possible.");
  prod.push("Fourreau TPC rouge + grillage avertisseur (traversée de jardin)");
  return {title:`${a.type==="video"?"Visiophone":"Interphone"} ${a.liaison==="2fils"?"2 fils":a.liaison==="radio"?"sans fil":"Wi-Fi"}`,why:a.liaison==="2fils"?"La technologie 2 fils fait passer l'alimentation, le son et l'image sur deux conducteurs : un ancien câble de sonnette suffit souvent.":"Sans tranchée : pratique quand le portail est loin ou le câble impossible à passer.",normTitle:"Repères",
   kv:[["Liaison",{["2fils"]:"2 fils non polarisés",radio:"Radio",wifi:"Wi-Fi + application"}[a.liaison]],["Gâche","12 V, à émission ou rupture"],["Portail","Contact sec vers l'automatisme"],["Platine","IP44 mini, à 1,50–1,60 m"]],
   prod,
   elec:["Alimentation du poste intérieur : prise ou alimentation modulaire au tableau selon le kit","Câble de liaison dans une gaine séparée des câbles 230 V","Enterré : fourreau TPC rouge à 0,50 m minimum + grillage avertisseur","Gâche à émission (ouvre sous tension) ou à rupture (fermée sous tension : préférée en issue de secours)"],notes,warns};
 },
 problems:[
  {t:"Pas d'image ou image qui saute",tags:["Ne fonctionne pas","Performance"],ask:["Câble existant réutilisé ?","Distance ?"],causes:[["Section trop faible ou câble abîmé","Grande distance, vieux câble","Câble 2 × 1 mm² ou plus selon notice"],["Câble à côté de câbles 230 V","Parasites","Séparer les gaines"]],prod:["Câble 2 × 1 mm²"]},
  {t:"La gâche ne s'ouvre pas",tags:["Ne fonctionne pas"],ask:["Clic audible ?","Tension aux bornes ?"],causes:[["Alimentation de gâche absente ou trop faible","Pas de clic","Contrôler l'alimentation 12 V"],["Pêne bloqué par la porte","Clic mais porte fermée","Régler la gâche, pêne libre"]],prod:["Gâche électrique 12 V","Alimentation 12 V"]}
 ]
},
cuisine:{
 name:"Évier et cuisine",
 questions:[
  {id:"evier",q:"Évier ?",opts:[["1b","1 bac + égouttoir"],["2b","2 bacs"],["sp","Sous-plan / à fleur de plan"]]},
  {id:"mat",q:"Matière ?",opts:[["inox","Inox"],["granit","Granit / composite"],["cera","Céramique"]]},
  {id:"robi",q:"Robinet ?",opts:[["haut","Mitigeur bec haut"],["douchette","Mitigeur douchette extractible"],["bp","Robinet basse pression (petit chauffe-eau sous évier à écoulement libre)"]]},
  {id:"machines",q:"À raccorder sous l'évier ?",opts:[["lv","Lave-vaisselle"],["lvll","Lave-vaisselle + lave-linge"],["rien","Rien"]]}
 ],
 example:{evier:"1b",mat:"inox",robi:"haut",machines:"lv"},
 rec(a){
  const notes=[],warns=[];const nb=a.evier==="2b"?2:1;
  const prod=[`Évier ${a.evier==="sp"?"sous-plan":nb+" bac"+(nb>1?"s":"")} ${a.mat==="inox"?"inox":a.mat==="granit"?"granit / composite":"céramique"}`,a.robi==="bp"?"Robinet basse pression (compatible chauffe-eau sous évier à écoulement libre)":a.robi==="douchette"?"Mitigeur évier à douchette extractible":"Mitigeur évier bec haut orientable",`Vidage ${nb>1?"2 bacs":"1 bac"} avec bonde à panier Ø 90 + siphon Ø 40`];
  if(a.machines!=="rien")prod.push(a.machines==="lvll"?"Siphon d'évier à 2 piquages machine (lave-vaisselle et lave-linge)":"Siphon d'évier avec piquage lave-vaisselle");
  if(a.machines!=="rien")prod.push(`Robinet de machine à laver avec clapet anti-retour × ${a.machines==="lvll"?2:1}`);
  if(a.robi==="bp")warns.push("Avec un petit chauffe-eau sous évier à écoulement libre, seul un robinet basse pression convient : un mitigeur classique fait monter la pression dans la cuve.");
  if(a.mat==="granit")notes.push("Granit / composite : découpe du plan selon le gabarit fourni, ne pas serrer les pattes de fixation trop fort.");
  if(a.evier==="sp")notes.push("Sous-plan : plan de travail compatible (pierre, quartz, compact), découpe et polissage en atelier.");
  notes.push("Flexibles du mitigeur : vérifier le filetage (M10 ou 15 × 21) et prévoir 2 robinets d'arrêt en équerre.");
  return {title:prod[0],why:"Évier, robinet et vidage se choisissent ensemble : diamètre de bonde, nombre de trous de robinet et raccordement des machines.",normTitle:"Raccordement",
   kv:[["Bonde","Ø 90 (standard évier)"],["Évacuation","PVC Ø 40, pente 1 à 3 cm/m"],["Alimentation","Robinets d'arrêt + flexibles"],["Machines","Robinet avec clapet anti-retour (NF EN 1717)"]],
   prod,
   elec:["Évacuation PVC Ø 40 avec siphon, pente de 1 à 3 cm/m vers la chute","Robinets d'arrêt sur eau froide et eau chaude","Machines : robinet avec clapet anti-retour (protection du réseau, NF EN 1717)","Électricité : prises du plan de travail (6 dont 4 au-dessus du plan), circuits lave-vaisselle et four dédiés 20 A, plaque 32 A","Aucune prise ni boîtier sous l'évier à portée des éclaboussures"],notes,warns};
 },
 problems:[
  {t:"L'évier se vide mal",tags:["Performance"],ask:["Un seul bac ou les deux ?","Odeurs ?"],causes:[["Siphon encrassé (graisses)","Écoulement lent","Démonter et nettoyer le siphon"],["Pente insuffisante ou contre-pente","Eau qui stagne dans le tube","Reprendre la pente (1 à 3 cm/m)"],["Pas de ventilation de chute","Glouglou, siphon qui se vide","Clapet d'aération"]],prod:["Siphon d'évier","Clapet aérateur Ø 40"]},
  {t:"Fuite sous l'évier",tags:["Eau / fuite"],ask:["À la bonde, au siphon ou aux flexibles ?"],causes:[["Joint de bonde écrasé","Fuite au vidage","Changer le joint, remastiquer si besoin"],["Flexible fatigué","Gouttes au raccord","Changer les flexibles"]],prod:["Joints de bonde","Flexibles de mitigeur"]}
 ]
},
cuivre:{
 name:"Cuivre et brasure",
 questions:[
  {id:"usage",q:"Réseau ?",opts:[["san","Eau sanitaire"],["chauf","Chauffage"],["gaz","Gaz"],["frigo","Frigorifique (clim, PAC)"]]},
  {id:"diam",q:"Diamètre ?",opts:[["12","12 mm"],["14","14 mm"],["16","16 mm"],["18","18 mm"],["22","22 mm et plus"]]},
  {id:"assemb",q:"Assemblage ?",opts:[["brasure","Brasure (soudure)"],["sertir","Raccords à sertir"],["compression","Raccords à compression (olive)"]]}
 ],
 example:{usage:"san",diam:"14",assemb:"brasure"},
 rec(a){
  const notes=[],warns=[],prod=[];
  const forte=a.usage==="gaz"||a.usage==="frigo";
  if(a.usage==="frigo"){prod.push("Tube cuivre frigorifique déshydraté et bouchonné (dimensions en pouces : 1/4, 3/8, 1/2, 5/8)","Baguettes de brasure forte cuivre-phosphore (et argent pour laiton)","Azote + détendeur (balayage pendant la brasure)");warns.push("Circuit frigorifique : mise sous vide et charge par un professionnel titulaire de l'attestation de capacité.");}
  else prod.push(`Tube cuivre ${a.diam==="22"?"22 × 1":a.diam+" × 1"} ${a.diam<=16?"en couronne recuit ou en barre écroui":"en barre écroui"} (NF EN 1057)`);
  if(a.assemb==="brasure"&&a.usage!=="frigo"){prod.push(forte?"Brasure forte (cuivre-phosphore ou argent) + flux":"Brasure tendre étain-cuivre ou étain-argent sans plomb + décapant",forte?"Chalumeau oxy-gaz ou air-gaz haute température":"Chalumeau air-gaz (cartouche ou bouteille)","Raccords à braser (coudes, tés, manchons)","Toile émeri / brosse de nettoyage");}
  if(a.assemb==="sertir")prod.push(`Raccords cuivre à sertir Ø ${a.diam} (profil de la marque)`,"Sertisseuse + mâchoires du bon profil");
  if(a.assemb==="compression")prod.push(`Raccords laiton à compression Ø ${a.diam} (écrou + olive)`);
  prod.push("Coupe-tube, ébavureur, cintreuse");
  if(a.usage==="gaz"){warns.push("Gaz : uniquement de la brasure forte (ou des raccords mécaniques certifiés gaz) ; brasure tendre interdite. Essai d'étanchéité obligatoire avant mise en service.");if(a.assemb==="compression")warns.push("Raccords à compression gaz : seulement s'ils sont certifiés gaz et restent visibles et accessibles.");}
  if(a.usage==="san")notes.push("Eau potable : brasure et décapant sans plomb, compatibles eau potable (ACS) ; rincer le réseau après les travaux.");
  if(a.assemb==="compression")notes.push("Raccords à compression : jamais encastrés ni noyés ; ils doivent rester accessibles.");
  notes.push("Ne jamais mettre d'acier galvanisé après du cuivre dans le sens de l'écoulement : le cuivre dissous fait percer le galva.");
  return {title:a.usage==="frigo"?"Cuivre frigorifique + brasure forte sous azote":`Cuivre ${a.diam} mm — ${a.assemb==="brasure"?(forte?"brasure forte":"brasure tendre"):a.assemb==="sertir"?"raccords à sertir":"raccords à compression"}`,why:forte?"Gaz et frigorifique demandent un assemblage qui tient à haute température et sous vibrations : la brasure forte (au-delà de 450 °C).":"En eau et en chauffage, la brasure tendre (moins de 450 °C) suffit ; le sertissage évite la flamme.",normTitle:"Règles de l'art",
   kv:[["Tube","NF EN 1057 (diamètre extérieur × épaisseur)"],["Brasure tendre","< 450 °C : eau, chauffage"],["Brasure forte","> 450 °C : gaz, frigorifique"],["Recuit / écroui","Couronne (se cintre) / barre (rigide)"]],
   prod,
   elec:["Eau sanitaire : NF DTU 60.1, matériaux compatibles eau potable","Gaz : NF DTU 61.1, brasure forte ou raccords certifiés gaz","Liaison équipotentielle : canalisations métalliques reliées à la terre","Dilatation : lyres ou points fixes sur les longues longueurs d'eau chaude"],notes,warns};
 },
 problems:[
  {t:"Fuite sur une soudure",tags:["Eau / fuite"],ask:["Brasure tendre ou forte ?","Neuve ou ancienne ?"],causes:[["Tube mal nettoyé ou mal décapé","Brasure qui n'a pas pris tout autour","Vider, couper, refaire avec un raccord neuf"],["Surchauffe (décapant brûlé)","Raccord noirci","Refaire, chauffer le raccord et non la brasure"]],prod:["Raccords à braser","Décapant","Brasure"]},
  {t:"Tube cuivre qui se perce (piqûres)",tags:["Eau / fuite"],ask:["Eau agressive ou très calcaire ?","Galva dans le réseau ?"],causes:[["Corrosion par l'eau (eau douce, agressive)","Petits trous verts","Traitement d'eau, remplacement du tronçon"],["Courants vagabonds / mauvaise terre","Plusieurs fuites","Vérifier la liaison équipotentielle"]],prod:["Tube cuivre","Raccords"]}
 ]
},
relevage:{
 name:"Pompe et poste de relevage",
 questions:[
  {id:"eau",q:"Quelles eaux ?",opts:[["claires","Eaux claires (pluie, infiltration, cave)"],["grises","Eaux usées sans matières (évier, lave-linge, douche)"],["vannes","Eaux-vannes (WC)"]]},
  {id:"usage",q:"Utilisation ?",opts:[["ponctuel","Ponctuelle (vider une cave inondée)"],["fixe","Installation fixe"]]},
  {id:"haut",q:"Hauteur de refoulement ?",opts:[["h3","Jusqu'à 3 m"],["h6","3 à 6 m"],["h10","Plus de 6 m"]]}
 ],
 example:{eau:"grises",usage:"fixe",haut:"h3"},
 rec(a){
  const notes=[],warns=[],prod=[];let title,why;
  if(a.eau==="claires"){title=a.usage==="ponctuel"?"Pompe vide-cave à flotteur":"Pompe de drainage dans un puisard";why="Pour les eaux sans matières : la pompe démarre seule grâce au flotteur.";prod.push("Pompe vide-cave / drainage à flotteur","Tuyau de refoulement (souple ou PVC pression)","Clapet anti-retour");if(a.usage==="fixe")prod.push("Puisard ou regard avec couvercle");notes.push("Les eaux claires vont au réseau pluvial ou en infiltration, pas au réseau d'eaux usées (réseau séparatif).");}
  else if(a.eau==="grises"){title="Poste de relevage eaux usées (sans broyage)";why="Une cuve reçoit les eaux grises et une pompe les refoule vers l'évacuation située plus haut.";prod.push("Poste de relevage eaux grises (cuve + pompe + flotteur)","Tube PVC pression Ø 32 / 40 + colle","Clapet anti-retour","Vanne d'isolement");}
  else {title="Station de relevage eaux-vannes";why="Les eaux de WC demandent une station adaptée aux matières (roue vortex ou dilacérateur) ; le broyeur derrière WC reste réservé aux cas sans autre solution.";prod.push("Station de relevage eaux-vannes (pompe vortex ou dilacératrice)","Ventilation de la cuve (Ø 50 hors toiture ou clapet selon notice)","Clapet anti-retour + vanne","Tube PVC pression au diamètre de la notice");warns.push("Eaux-vannes : la cuve doit être ventilée et accessible pour l'entretien.");}
  if(a.haut!=="h3")notes.push(`Refoulement ${a.haut==="h6"?"3 à 6 m":"supérieur à 6 m"} : choisir la pompe sur sa courbe (hauteur manométrique totale = hauteur + pertes de charge du tuyau).`);
  if(a.usage==="fixe")prod.push("Alarme de niveau haut (conseillée)");
  return {title,why,normTitle:"Raccordement",
   kv:[["Eaux",{claires:"Claires",grises:"Usées sans matières",vannes:"Eaux-vannes"}[a.eau]],["Démarrage","Flotteur automatique"],["Refoulement",{h3:"≤ 3 m",h6:"3 à 6 m",h10:"> 6 m"}[a.haut]],["Clapet","Anti-retour obligatoire"]],
   prod,
   elec:["Alimentation sur circuit protégé par différentiel 30 mA, prise ou boîtier étanche (IP44 mini) hors zone inondable","Refoulement vertical d'abord, puis horizontal avec pente vers le collecteur","Clapet anti-retour et vanne d'isolement sur le refoulement","Rejet : eaux claires au pluvial, eaux usées au réseau d'assainissement"],notes,warns};
 },
 problems:[
  {t:"La pompe tourne mais ne vide pas",tags:["Ne fonctionne pas","Performance"],ask:["Clapet monté dans le bon sens ?","Hauteur de refoulement ?"],causes:[["Clapet bloqué ou inversé","L'eau redescend","Démonter, nettoyer ou retourner le clapet"],["Hauteur trop grande pour la pompe","Débit nul en haut","Pompe plus puissante (courbe)"],["Crépine bouchée","Débris","Nettoyer la crépine"]],prod:["Clapet anti-retour","Pompe de relevage"]},
  {t:"La pompe démarre sans arrêt",tags:["Bruit","Ne fonctionne pas"],ask:["Flotteur libre ?"],causes:[["Flotteur coincé en position haute","Flotteur contre la paroi","Dégager le flotteur"],["Clapet qui fuit : l'eau revient dans la cuve","Cycles courts","Changer le clapet"]],prod:["Clapet anti-retour","Kit flotteur"]}
 ]
},
solaire:{
 name:"Chauffe-eau solaire",
 questions:[
  {id:"pers",q:"Nombre de personnes ?",opts:[["p2","1 à 2"],["p4","3 à 4"],["p6","5 et plus"]]},
  {id:"zone",q:"Région ?",opts:[["nord","Nord / Est / montagne"],["centre","Centre / Ouest"],["sud","Sud / Méditerranée"]]},
  {id:"toit",q:"Toiture ?",opts:[["sud","Pan sud (sud-est à sud-ouest)"],["estouest","Est ou ouest"],["sol","Pose au sol / terrasse"]]},
  {id:"appoint",q:"Appoint ?",opts:[["elec","Résistance électrique"],["chaud","Chaudière existante"]]}
 ],
 example:{pers:"p4",zone:"centre",toit:"sud",appoint:"elec"},
 rec(a){
  const notes=[],warns=[];
  const V={p2:200,p4:300,p6:400}[a.pers],m2=Math.round(({p2:2,p4:3,p6:4.5}[a.pers])*({nord:1.25,centre:1,sud:0.85}[a.zone])*(a.toit==="estouest"?1.2:1)*2)/2;
  const prod=[`Ballon solaire ${V} L ${a.appoint==="chaud"?"double échangeur (solaire + chaudière)":"avec résistance d'appoint"}`,`Capteurs plans ≈ ${String(m2).replace(".",",")} m²`,"Groupe de transfert (circulateur, régulation différentielle, soupape 6 bar, vase d'expansion solaire)","Liquide caloporteur antigel (propylène glycol)","Tube cuivre ou inox annelé isolé haute température (aller-retour)","Mitigeur thermostatique en sortie de ballon"];
  if(a.toit==="estouest")notes.push("Orientation est / ouest : environ 20 % de surface de capteurs en plus pour la même production.");
  notes.push("Couverture solaire attendue : 50 à 70 % des besoins d'eau chaude sur l'année ; le reste par l'appoint.");
  warns.push("L'eau du ballon peut dépasser 60 °C : mitigeur thermostatique obligatoire en sortie pour limiter à 50 °C aux points de puisage des salles de bain (arrêté du 30 novembre 2005).");
  notes.push("Aides : installateur certifié RGE QualiSol.");
  return {title:`Chauffe-eau solaire individuel ${V} L · ≈ ${String(m2).replace(".",",")} m² de capteurs`,why:"Les capteurs chauffent un liquide antigel qui cède sa chaleur à l'eau du ballon ; l'appoint ne fonctionne que quand le soleil ne suffit pas.",normTitle:"Repères d'installation",
   kv:[["Ballon",`${V} L`],["Capteurs",`≈ ${String(m2).replace(".",",")} m²`],["Orientation","Sud ± 45°, inclinaison 30 à 60°"],["Couverture","50 à 70 % par an"]],
   prod,
   elec:["Régulation différentielle : sonde capteur + sonde ballon, circulateur sur circuit protégé","Appoint électrique : circuit dédié 2,5 mm² / 20 A (heures creuses possibles)","Circuit solaire : soupape 6 bar, vase d'expansion dimensionné pour la vaporisation, purgeur manuel haute température","Côté sanitaire : groupe de sécurité 7 bar, mitigeur thermostatique en sortie"],notes,warns};
 },
 problems:[
  {t:"L'eau ne chauffe plus au soleil",tags:["Performance","Ne fonctionne pas"],ask:["Pression du circuit solaire ?","Le circulateur tourne-t-il par beau temps ?"],causes:[["Perte de pression / fuite du circuit glycolé","Manomètre sous 1,5 bar","Recharger en liquide caloporteur, chercher la fuite"],["Sonde capteur HS","Température incohérente","Remplacer la sonde"],["Liquide dégradé (ancien)","Liquide brun, acide","Vidanger et remplacer le liquide"]],prod:["Liquide caloporteur solaire","Sonde PT1000"]}
 ]
}
});
Object.assign(KITS,{
sdbelec:a=>({kit:{t:"Équipement électrique de salle de bain",inc:["Appareil adapté au volume","Protection 30 mA","Liaison équipotentielle"]},groups:[
 ["Appareil",[[{ecl:"Luminaire adapté au volume (IP et classe)",prise:a.vol==="v2"?"Prise rasoir à transformateur de séparation":"Prise 2P+T 16 A IP44",ssv:"Sèche-serviettes classe II",ce:"Chauffe-eau électrique",vmc:"Extracteur IPX4"}[a.app],"1","N"],["Transformateur de sécurité TBTS 12 V",a.app==="ecl"&&(a.vol==="v0"||a.vol==="v1")?"1":"—",a.app==="ecl"&&(a.vol==="v0"||a.vol==="v1")?"N":"O"],["Boîtier de sortie de câble",a.app==="ssv"||a.app==="ce"?"1":"—",a.app==="ssv"||a.app==="ce"?"N":"O"]]],
 ["Protection et liaison",[["Interrupteur différentiel 30 mA (si circuit non protégé)","1","C"],["Conducteur vert / jaune 4 mm² (liaison équipotentielle)","longueur","C"],["Colliers de liaison équipotentielle","4","C"],["Boîte d'encastrement étanche","1","C"]]]]}),
terre:a=>({kit:{t:a.projet==="neuf"?"Boucle à fond de fouille + terre":"Prise de terre par piquet",inc:["Prise de terre","Conducteur de terre","Barrette de mesure"]},groups:[
 ["Prise de terre",[[a.projet==="neuf"?"Câble cuivre nu 25 mm² (boucle à fond de fouille)":"Piquet de terre 2 m",a.projet==="neuf"?"périmètre + 10 %":a.sol==="terre"?"1":"2 à 3",a.projet==="controle"?"O":"N"],["Regard de piquet",a.projet==="neuf"?"—":"1",a.projet==="renov"?"C":"O"],["Collier / connecteur de piquet","1","N"]]],
 ["Liaison au tableau",[["Conducteur de terre 16 mm² vert / jaune","longueur","N"],["Barrette de coupure","1","N"],["Conducteur de liaison équipotentielle principale 6 mm²","longueur","C"],["Colliers de liaison sur canalisations","3","C"]]],
 ["Contrôle",[["Contrôleur de terre / multifonction","1",a.projet==="controle"?"N":"O"]]]]}),
incendie:a=>{const n=a.log==="maison2"?2:1;return {kit:{t:"Lot détection",inc:["Détecteurs de fumée","Fixations"]},groups:[
 ["Détection",[["Détecteur de fumée NF EN 14604 pile 10 ans",String(a.inter==="oui"?n+1:n),"N"],["Détecteur de monoxyde de carbone NF EN 50291",a.comb==="oui"?"1":"—",a.comb==="oui"?"C":"O"],["Détecteur de chaleur (cuisine, garage)","1","O"]]],
 ["Pose",[["Chevilles et vis (fournies avec le détecteur)","1 lot","O"]]]]};},
alarme:a=>({kit:{t:"Kit alarme",inc:["Centrale","Détecteurs","Sirène","Commandes"]},groups:[
 ["Centrale et commandes",[["Centrale d'alarme"+(a.suivi!=="local"?" + transmetteur IP / GSM":""),"1","N"],["Clavier / lecteur de badges","1","N"],["Badges ou télécommandes","2","C"]]],
 ["Détection",[["Détecteur de mouvement infrarouge"+(a.animaux==="oui"?" immunité animaux":""),a.log==="app"?"2":"3","N"],["Détecteur d'ouverture","2 et plus","N"],["Détecteur de fumée connecté à la centrale","1","O"]]],
 ["Signalisation",[["Sirène intérieure","1","N"],["Sirène extérieure flash",a.log==="app"?"—":"1",a.log==="app"?"O":"C"],[a.tech==="filaire"?"Câble alarme blindé 4 paires 6/10":"Piles de rechange lithium",a.tech==="filaire"?"longueur":"1 lot","C"]]]]}),
interphone:a=>({kit:{t:a.type==="video"?"Kit visiophone":"Kit interphone",inc:["Platine de rue","Poste intérieur","Alimentation"]},groups:[
 ["Kit",[[a.type==="video"?"Kit visiophone":"Kit interphone","1","N"],["Poste intérieur supplémentaire","1","O"],["Visière / protection de platine","1","O"]]],
 ["Ouverture",[["Gâche électrique 12 V",a.ouvre==="gache"||a.ouvre==="les2"?"1":"—",a.ouvre==="gache"||a.ouvre==="les2"?"N":"O"],["Alimentation 12 V modulaire (gâche)",a.ouvre==="gache"||a.ouvre==="les2"?"1":"—",a.ouvre==="gache"||a.ouvre==="les2"?"C":"O"]]],
 ["Liaison",[[a.liaison==="2fils"?"Câble 2 × 1 mm²":"Répéteur Wi-Fi",a.liaison==="2fils"?"longueur":"1",a.liaison==="2fils"?"N":"O"],["Fourreau TPC rouge Ø 40","longueur","C"],["Grillage avertisseur","longueur","C"]]]]}),
cuisine:a=>{const nb=a.evier==="2b"?2:1,m=a.machines==="lvll"?2:a.machines==="lv"?1:0;return {kit:{t:"Évier + robinet + vidage",inc:["Évier","Mitigeur","Vidage"]},groups:[
 ["Évier et robinet",[["Évier","1","N"],[a.robi==="bp"?"Robinet basse pression":"Mitigeur évier","1","N"],["Joint / mastic silicone sanitaire","1","N"]]],
 ["Vidage",[[`Vidage ${nb} bac${nb>1?"s":""} avec bonde à panier Ø 90`,"1","N"],[m?`Siphon Ø 40 à ${m} piquage${m>1?"s":""} machine`:"Siphon d'évier Ø 40","1","N"],["Tube PVC Ø 40","longueur","C"],["Clapet aérateur Ø 40","1","O"]]],
 ["Alimentation",[["Robinet d'arrêt équerre","2","N"],["Flexibles de raccordement","2","C"],["Robinet de machine à laver avec clapet anti-retour",String(m||"—"),m?"N":"O"]]]]};},
cuivre:a=>{const forte=a.usage==="gaz"||a.usage==="frigo";return {kit:{t:"Lot cuivre",inc:["Tube","Raccords","Assemblage"]},groups:[
 ["Tube et raccords",[[a.usage==="frigo"?"Tube cuivre frigorifique déshydraté":`Tube cuivre Ø ${a.diam}`,"longueur","N"],[a.assemb==="sertir"?`Raccords à sertir Ø ${a.diam}`:a.assemb==="compression"?`Raccords à compression Ø ${a.diam}`:"Raccords à braser (coudes, tés, manchons)","selon tracé","N"],["Colliers de fixation","selon longueur","N"]]],
 ["Assemblage",[[forte?"Brasure forte":"Brasure tendre sans plomb",a.assemb==="brasure"||a.usage==="frigo"?"1":"—",a.assemb==="brasure"||a.usage==="frigo"?"N":"O"],[forte?"Flux brasure forte":"Décapant",a.assemb==="brasure"?"1":"—",a.assemb==="brasure"?"N":"O"],["Chalumeau",a.assemb==="brasure"||a.usage==="frigo"?"1":"—","O"],["Azote + détendeur",a.usage==="frigo"?"1":"—",a.usage==="frigo"?"N":"O"],["Sertisseuse + mâchoires",a.assemb==="sertir"?"1":"—","O"]]],
 ["Outillage",[["Coupe-tube","1","O"],["Ébavureur","1","O"],["Cintreuse","1","O"]]]]};},
relevage:a=>({kit:{t:a.eau==="claires"?"Pompe de drainage":"Poste de relevage",inc:["Pompe","Refoulement","Clapet"]},groups:[
 ["Pompe",[[a.eau==="claires"?"Pompe vide-cave à flotteur":a.eau==="grises"?"Poste de relevage eaux grises":"Station de relevage eaux-vannes","1","N"],["Alarme niveau haut",a.usage==="fixe"?"1":"—",a.usage==="fixe"?"C":"O"]]],
 ["Refoulement",[["Clapet anti-retour","1","N"],["Vanne d'isolement","1",a.usage==="fixe"?"N":"O"],[a.usage==="ponctuel"?"Tuyau souple de refoulement":"Tube PVC pression","longueur","N"],["Colle PVC pression",a.usage==="fixe"?"1":"—",a.usage==="fixe"?"N":"O"]]],
 ["Électricité",[["Prise ou boîtier étanche IP44+ protégé 30 mA","1","C"]]]]}),
solaire:a=>({kit:{t:"CESI prêt à poser",inc:["Ballon","Capteurs","Groupe de transfert","Liquide"]},groups:[
 ["Solaire",[["Ballon solaire","1","N"],["Capteurs plans + kit de fixation toiture","1 lot","N"],["Groupe de transfert + régulation","1","N"],["Vase d'expansion solaire","1","N"],["Liquide caloporteur antigel","1 lot","N"]]],
 ["Liaisons",[["Tube inox annelé isolé haute température (aller-retour)","longueur","N"],["Purgeur manuel haute température","1","C"]]],
 ["Sanitaire",[["Groupe de sécurité NF 7 bar","1","N"],["Siphon d'évacuation du groupe de sécurité","1","N"],["Mitigeur thermostatique de sortie","1","N"],["Raccords diélectriques","2","N"]]]]})
});
Object.assign(META,{
 sdbelec:{i:"shower",sub:"Volumes 0 · 1 · 2 · IP · Classe II · 30 mA",key:"Prises hors volumes, 30 mA partout",norm:"NF C 15-100 · 7-701",specs:[["Volume 0","TBTS 12 V IPX7"],["Volume 1","TBTS 12 V · jusqu'à 2,25 m"],["Volume 2","Classe II IPX4 · 0,60 m"],["Prises 16 A","Hors volumes"]]},
 terre:{i:"anchor",sub:"Piquet · Fond de fouille · Barrette · Liaisons",key:"R ≤ 100 Ω avec 500 mA",norm:"NF C 15-100",specs:[["Neuf","Boucle fond de fouille 25 mm²"],["Conducteur de terre","16 mm² Cu isolé"],["LEP","6 mm² mini"],["Résistance","≤ 50 V / IΔn"]]},
 incendie:{i:"alert",sub:"DAAF · Monoxyde de carbone · Interconnexion",key:"1 DAAF NF EN 14604 par logement",norm:"Loi 2010-238 · NF EN 14604",specs:[["Fumée","NF EN 14604"],["CO","NF EN 50291"],["Pose","Plafond, couloir des chambres"],["Durée de vie","≈ 10 ans"]]},
 alarme:{i:"shield",sub:"Radio · Filaire · Télésurveillance · NF&A2P",key:"Détecteurs hors sources de chaleur",norm:"NF&A2P",specs:[["Détecteur IR","2,10–2,30 m en angle"],["Sirène ext.","3 min maxi"],["Liaison","Radio ou câble blindé"],["Assurance","NF&A2P si exigé"]]},
 interphone:{i:"home",sub:"Visiophone 2 fils · Wi-Fi · Gâche · Portail",key:"2 fils = alimentation + son + image",norm:"Notice fabricant",specs:[["Câble","2 × 0,75 à 1,5 mm²"],["Gâche","12 V émission / rupture"],["Portail","Contact sec"],["Enterré","TPC rouge + grillage"]]},
 cuisine:{i:"faucet",sub:"Évier · Mitigeur · Vidage · Machines",key:"Bonde Ø 90, évacuation Ø 40",norm:"NF DTU 60.1 · NF EN 1717",specs:[["Bonde","Ø 90"],["Siphon","Ø 40 + piquages machines"],["Robinet machine","Clapet anti-retour"],["Chauffe-eau sous évier","Robinet basse pression"]]},
 cuivre:{i:"flame",sub:"Tube · Brasure tendre / forte · Sertir · Compression",key:"Gaz et frigo : brasure forte",norm:"NF EN 1057 · DTU 60.1 · DTU 61.1",specs:[["Tendre","< 450 °C : eau, chauffage"],["Forte","> 450 °C : gaz, frigo"],["Compression","Toujours accessible"],["Galva après cuivre","Interdit"]]},
 relevage:{i:"drain",sub:"Vide-cave · Eaux grises · Eaux-vannes",key:"Clapet anti-retour obligatoire",norm:"NF EN 12050",specs:[["Eaux claires","Pompe à flotteur"],["Eaux grises","Poste de relevage"],["Eaux-vannes","Station ventilée"],["Électricité","30 mA, IP44+"]]},
 solaire:{i:"sun",sub:"CESI · Capteurs plans · Ballon solaire",key:"≈ 1 m² de capteur par personne",norm:"Arrêté du 30/11/2005 (ECS) · QualiSol",specs:[["Ballon","200 à 400 L"],["Capteurs","2 à 5 m²"],["Couverture","50 à 70 %"],["Sortie","Mitigeur thermostatique"]]}
});
(()=>{const add=(fam,after,keys)=>{const s=CATALOG.find(c=>c.id===fam).subs;keys=keys.filter(k=>!s.includes(k));let i=after?s.indexOf(after):-1;i=i<0?s.length:i+1;s.splice(i,0,...keys);};
 add("elec","prot",["terre","sdbelec"]);add("elec",null,["incendie","alarme","interphone"]);
 add("sanitaire","vasque",["cuisine"]);add("plomberie","raccords",["cuivre"]);add("plomberie","evac",["relevage"]);
 add("ccv","ecs",["solaire"]);})();
const DEF_CATS=CATALOG.map(c=>c.id), DEF_SUBS=()=>Object.fromEntries(CATALOG.map(c=>[c.id,[...c.subs]]));
const state={cat:"pac",mode:"choisir",answers:{},tags:new Set(),pid:0,kitMode:{},panel:true,dark:false,catOrder:[...DEF_CATS],subOrder:DEF_SUBS(),openCat:"ccv",pane:"subs",edit:false,qty:{},over:{},cart:[],rooms:[],room:"",view:"fiche"};
function fullAnswers(cat){const a=answersFor(cat),ex=CATS[cat].example,f={...a};CATS[cat].questions.forEach(q=>{if(f[q.id]===undefined)f[q.id]=ex[q.id]!==undefined?ex[q.id]:q.opts[0][0];});return f;}
function visQ(cat){const f=fullAnswers(cat);return CATS[cat].questions.filter(q=>!(cat==="chauffage"&&q.id==="surf"&&HMULTI())&&!(q.show&&!q.show(f)));}
function answersFor(cat){let a=state.answers[cat];if(!a||a.__ex)a=state.answers[cat]={};return a;}
const NUMQ={"clim.surf":"m²","plancher.surf":"m²","eclairage.surf":"m²","voletco.nb":"volets","traitement.pers":"personnes","pac.surf":"m²","pac.dist":"m","pacaa.surf":"m²","plancheau.surf":"m²","pacaa.pieces":"pièces"};
const NUMCV={"pac.surf":n=>n<80?"s80":n<130?"s130":n<200?"s200":"s250","pac.dist":n=>n<5?"d5":n<=10?"d10":n<=20?"d20":"d30","pacaa.surf":n=>n<40?"s40":n<70?"s70":n<100?"s100":n<140?"s140":"s180","pacaa.pieces":n=>String(Math.min(5,Math.max(1,Math.round(n))))};
function qDef(cat,q){const ex=CATS[cat].example||{};return ex[q.id]!==undefined?ex[q.id]:q.opts[0][0];}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const FAMDESC={sanitaire:"Robinetterie, WC, douche, baignoire, meubles, broyeurs et salle de bain accessible.",plomberie:"Tubes, raccords, vannes, évacuation, protection du réseau, traitement de l'eau, gaz, extérieur, étanchéité, supportage et piscine.",ccv:"Pompes à chaleur, climatisation, chauffage électrique et à eau, chaudières, chaufferie, eau chaude et ventilation.",pv:"Panneaux, onduleurs, batteries et règles 2026 de l'autoconsommation.",elec:"Protection, appareillage, câbles, éclairage, bornes de recharge et création de tableau.",connect:"Éclairage, prises et volets connectés, box et automatisations, portail, régulation du chauffage.",outillage:"Appareils de mesure et outillage électricien.",droguerie:"Fixations, chevilles et carrelage.",epi:"Protection individuelle pour l'électricien et le chantier.",pieces:"Pièces détachées chauffage, climatisation et sanitaire, et identification avec Exapièce."};
const TV_SEARCH=q=>"https://www.google.com/search?q="+encodeURIComponent("site:tereva.fr "+q);
const tvq=n=>String(n).split(/ \(| : | — | – |, /)[0].replace(/[«»"]/g,"").trim();
const BRANDS={
 appareillage:[["Legrand","Céliane","Déco, nombreuses finitions ; version connectée (with Netatmo)"],["Legrand","dooxie","Moderne, ronde ou carrée"],["Legrand","Mosaic","Blanc épuré, plus de 70 fonctions"],["Legrand","Altège","Style italien, matières"],["Legrand","Neptune","Essentiels, idéal rénovation"],["Legrand","Plexo","Étanche : extérieur, garage, pièces humides"],["Schneider","Odace","Personnalisable"],["Schneider","Unica","Design, compatible domotique"],["Schneider","Ovalis","Essentiel"],["Schneider","Mureva Styl","Étanche IP55"]],
 eclairage:[["Legrand","Boîte DCL / Batibox","Boîtes d'encastrement et points de centre"],["Legrand","Plexo","Détecteurs et appareillage étanche"],["Schneider","Argus","Détecteurs de mouvement et de présence"],["Schneider","Mureva Styl","Appareillage étanche extérieur"]],
 prot:[["Legrand","Drivia","Coffrets, portes, peignes (verticaux 3 rangées…)"],["Legrand","DX3","Disjoncteurs et différentiels (DX3-ID 63 A, type F)"],["Legrand","Drivia with Netatmo","Tableau connecté, mesure"],["Schneider","Resi9 XE","Protection embrochable"],["Schneider","Resi9 XP","Protection peignable"],["Schneider","Resi9","Coffrets de distribution, GTL saillie / encastrée"],["Schneider","Resi9 Connect","Coffret de communication"]],
 cables:[["Legrand","Batibox","Boîtes d'encastrement placo / maçonnerie"],["Legrand","Goulottes, moulures, GTL","Dont Planet Wattohm"]],
 irve:[["Legrand","Green'up","Prise renforcée, Green'up Access prêt-à-poser, Green'up Home"],["Schneider","Mureva EVlink","Prise renforcée + kit protection, pilotable Wiser"],["Schneider","EVlink","Bornes de recharge"]],
 eclco:[["Delta Dore","Tyxia","Récepteurs et émetteurs radio X3D (pack va-et-vient 501, émetteur 2600)"],["Legrand","Céliane / dooxie with Netatmo","Interrupteurs connectés, compensateur LED"],["Hager","Micromodules radio","Émetteurs et récepteurs"],["Somfy","Récepteurs éclairage","Compatibles box Somfy"]],
 priseco:[["Legrand","Céliane / dooxie with Netatmo","Prises 16 A connectées avec mesure, prise mobile"],["Legrand","Sortie de câble connectée","Fil pilote 3 000 W"]],
 voletco:[["Delta Dore","Tyxia 5630 / 5730 / 3730 / 642","Récepteurs radio et filaire, packs volets"],["Legrand","dooxie / Céliane with Netatmo","Commande de volet connectée, prêt-à-poser centralisation"],["Yokis","MVR500ER","Pack prêt-à-poser radio, centralisable par fil pilote"],["Somfy","io / RTS","Moteurs radio d'origine"]],
 domobox:[["Delta Dore","Tydom Home","Sécurité, thermique, ouvrants, éclairage, consommations"],["Legrand","with Netatmo / Home + Control","Pack de démarrage, automatisations à conditions multiples"],["Schneider","Wiser","Chauffage, éclairage, volets, mesure"],["Salus","Box connectée","Chauffage"],["Comelit","Box connectée","Interphonie, sécurité"]],
 portailco:[["Came","Connect Line (BXV400, BXV600, AXI)","Kits 24 V, passerelle CONNECT GW"],["Came","AX030K01, First Line","Kits portail battant"],["Hager","TRM694G","Micromodule radio contact sec"]],
 regul:[["Legrand","Céliane / Mosaic with Netatmo","Appareillage connecté"],["Legrand","Drivia with Netatmo","Tableau connecté"],["Schneider","Wiser","Chauffage, éclairage, volets, mesure, recharge VE"],["Atlantic","Cozytouch / CozyBox","Pilotage des radiateurs et PAC air/air Atlantic"]],
 chauffage:[["Atlantic","Divali","Inertie sèche, connecté"],["Atlantic","Galapagos","Inertie fluide, connecté"],["Atlantic","Nirvana Néo","Inertie sèche (fonte), connecté"],["Atlantic","Irisium / Agilia / Calissia / Tatou","Radiateurs connectés"],["Atlantic","Solius / Accessio / Oniris","Autres gammes radiateurs"]],
 ecs:[["Atlantic","Chauffeo","Chauffe-eau électrique"],["Atlantic","Zeneo","ACI hybride, résistance stéatite"],["Atlantic","Egéo","Thermodynamique sur air ambiant"],["Atlantic","Calypso","Thermodynamique mural / split"],["Atlantic","Aquacosy AV","Thermodynamique + ventilation"],["Aldes","T.Flow Hygro+","Chauffe-eau thermodynamique + VMC hygro"]],
 pac:[["Atlantic","Alféa Extensa A.I.","PAC air/eau"],["Atlantic","Alféa Excellia A.I. / HP A.I.","Air/eau haute performance, remplacement de chaudière"],["Atlantic","Alféa Hybrid / Hybea","Hybride PAC + chaudière gaz"],["Atlantic","Geolia","Géothermie"]],
 pacaa:[["Atlantic","Takao M3 / Takao Line","Mural réversible, mono ou multi-split"],["Atlantic","Zenkeo / Kazendo","Mural réversible"],["Atlantic","Shogun (Zone Control)","Gainable avec zonage"],["Aldes","T.One AquaAIR","PAC air/air triple service : chauffage par l'air, rafraîchissement, eau chaude"],["Atlantic","Explorer / Calypso","Chauffe-eau thermodynamique (complément eau chaude)"]],
 clim:[["Atlantic","Takao","Mural air/air réversible (Takao M3, Takao Line)"],["Atlantic","Zenkeo / Kazendo","Air/air réversible"],["Atlantic","Shogun (Zone Control)","Gainable"],["Aldes","T.One Air","PAC air/air par gaines"]],
 vmc:[["Aldes","EasyHOME Auto","Simple flux autoréglable"],["Aldes","EasyHOME Hygro (Compact, Premium, Microwatt)","Simple flux hygroréglable"],["Aldes","EasyHOME SensAir / PureAir","Simple flux à détection des polluants"],["Aldes","InspirAIR (Side, Top, Home)","Double flux, purification d'air"],["Aldes","T.Flow Hygro+","VMC hygro + chauffe-eau thermodynamique"]]
};
BRANDS.com=[["Legrand","Coffret de communication / Full Media","Coffrets tout RJ45, prises RJ45 cat. 6"],["Schneider","Resi9 Connect","Coffret de communication résidentiel, prises Odace RJ45"]];
const STAT={N:["Obligatoire","st-n"],C:["Conseillé","st-c"],O:["Option","st-o"]};
function qOf(cat,r){const q=state.qty[cat]||(state.qty[cat]={});if(!(q.N>=1))q.N=undefined;const ext=cat==="appareillage"&&(state.answers.appareillage||{}).lieu==="ext",d=ext?{L:10,S:1,D:0,T:0}:{L:10,S:3,D:4,T:1},o={...q};for(const k in d)if(!(q[k]>=0))o[k]=d[k];return {...o,N:q.N>=1?q.N:(r&&r.n)||1};}
function lineQty(q,Q){
  if(typeof q==="number") return {v:q,u:"u"};
  if(q&&typeof q==="object") return {v:q.v,u:q.u}; // quantité déjà calculée par le kit : {v, u}
  if(/longueur/.test(q)){let v=Q.L*(/3 ×/.test(q)?3:1);if(/10 %/.test(q))v*=1.1;return {v:Math.ceil(v),u:"m"};}
  if(/m²|surface/.test(q)) return {v:"",u:"m²"};
  const m=q.match(/^(\d+)/);
  if(m){let v=+m[1];if(/ par /.test(q)||/^1 par/.test(q))v*=Q.N;else if(/\+ (\d+)/.test(q))v+=+q.match(/\+ (\d+)/)[1];return {v,u:/lot/.test(q)?"lot":/paire/.test(q)?"paire":"u"};}
  if(/lot/.test(q)) return {v:1,u:"lot"};
  return {v:1,u:"u"};
}
const SRANK={N:0,C:1,O:2};
const PRINC_ADD=new Set(["pac","chauffage","ecs","vmc","irve","pacaa","clim","plancher","robinet","wc","regul","mesure","protec","fixation","pdsan"]);
const PRINC_REN={chaudiere:"Chaudière choisie",chaufferie:"Équipement choisi",piscine:"Équipement choisi",vannes:"Vanne / robinet choisi",radeau:"Radiateur",traitement:"Adoucisseur (volume selon dureté)",domobox:"Box domotique de la marque choisie",raccords:"Raccord ou passerelle adapté aux deux tubes",exterieur:"Récupérateur aérien",baignoire:"Baignoire",vasque:"Meuble / vasque",broyeur:"Broyeur / pompe",detection:"Robinet électronique",portail:"Moteur coulissant",cuisine:"Évier",ampoule:"Ampoule LED au bon culot",conduits:"Gaine ICTA"};
function princGroups(cat,r,groups){
  const t=r&&r.title; if(!t) return groups;
  const ren=PRINC_REN[cat];
  if(ren) return groups.map(([g,it])=>[g,it.map(l=>l[0]===ren?[t,...l.slice(1)]:l)]);
  if(PRINC_ADD.has(cat)&&!groups.some(([,it])=>it.some(l=>l[0]===t))) return [["Produit recommandé",[[t,"1 par appareil","N"]]],...groups];
  return groups;
}
function kitLines(a,r){
  const K=KITS[state.cat], Q=qOf(state.cat,r), k0=K(a,r,Q), k={...k0,groups:princGroups(state.cat,r,k0.groups)}, ov=state.over[state.cat]||{};
  return {k,groups:k.groups.map(([g,items])=>[g,items.filter(([,q])=>q!=="—"&&q!==0).map(([name,q,s])=>{const lq=lineQty(q,Q);return {name,q,s,u:lq.u,v:(name in ov)?ov[name]:lq.v};}).map((x,i)=>({x,i})).sort((p,q)=>(SRANK[p.x.s]-SRANK[q.x.s])||(p.i-q.i)).map(o=>o.x)]).filter(([,it])=>it.length).map((g,i)=>({g,i,r:Math.min(...g[1].map(x=>SRANK[x.s]))})).sort((p,q)=>(p.r-q.r)||(p.i-q.i)).map(o=>o.g)};
}
const SECTIONS=[1.5,2.5,4,6,10,16,25,35];
const fr=(n,d=1)=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:d});
const CALC={
 pui:v=>{const U=v.ph==="tri"?400:230,k=v.ph==="tri"?Math.sqrt(3):1,cos=+v.cos||1;
   const I=(+v.p)/(k*U*cos), P=k*U*(+v.i)*cos;
   return `<div class="res"><span>Intensité pour ${fr(+v.p,0)} W</span><b>${fr(I)} A</b></div><div class="res"><span>Puissance pour ${fr(+v.i)} A</span><b>${fr(P,0)} W</b></div><p class="qhint">${v.ph==="tri"?"Tri : P = √3 × 400 V × I × cos φ":"Mono : P = 230 V × I × cos φ"} · cos φ ≈ 1 résistif, 0,8 moteur.</p>`;},
 cdt:v=>{const tri=v.ph==="tri",U=tri?400:230,b=tri?Math.sqrt(3):2,rho=0.023,L=+v.l,I=+v.i,S=+v.s,lim=v.us==="ecl"?3:5;
   const du=b*rho*L*I/S, pct=du/U*100, ok=pct<=lim;
   const sth=I<=16?1.5:I<=20?2.5:I<=25?4:I<=32?6:I<=40?10:I<=63?16:25, smin=SECTIONS.find(x=>x>=sth&&b*rho*L*I/x/U*100<=lim);
   return `<div class="res"><span>Chute de tension</span><b class="${ok?"okc":"badc"}">${fr(du,2)} V · ${fr(pct,2)} %</b></div><div class="res"><span>Limite ${v.us==="ecl"?"éclairage":"autres usages"}</span><b>${lim} %</b></div><div class="${ok?"good":"alert"}">${ok?"Conforme.":"Trop de chute :"} Section conseillée : <b>${smin?fr(smin)+" mm²":"> 35 mm²"}</b> (au moins ${fr(sth)} mm² pour ${fr(I,0)} A, et ${lim} % de chute maximum ; le calibre du disjoncteur ne change pas).</div><p class="qhint">ΔU = ${tri?"√3":"2"} × 0,023 × L × I / S (cuivre, cos φ = 1). L = longueur du câble, pas des deux fils.</p>`;},
 chauf:v=>{const coef={bonne:25,moyenne:35,faible:45}[v.iso],vol=(+v.s)*(+v.h),P=vol*coef,n=Math.max(1,Math.ceil(P/2000)),each=[500,750,1000,1250,1500,1750,2000].find(x=>x>=P/n)||2000;
   return `<div class="res"><span>Volume</span><b>${fr(vol)} m³</b></div><div class="res"><span>Besoin estimé (${coef} W/m³)</span><b>${fr(P,0)} W</b></div><div class="res"><span>Conseil</span><b>${n} × ${each} W</b></div><p class="qhint">Repère de comptoir ; l'étude thermique fait foi.</p>`;},
 clim:v=>{const coef=v.ex==="chaude"?130:100,kw=(+v.s)*coef/1000,size=[2,2.5,3.5,5,7].find(x=>x>=kw)||7;
   return `<div class="res"><span>Puissance froid estimée</span><b>${fr(kw,2)} kW</b></div><div class="res"><span>En BTU/h</span><b>${fr(kw*3412,0)}</b></div><div class="res"><span>Taille conseillée</span><b>${fr(size)} kW</b></div><p class="qhint">1 kW ≈ 3 412 BTU/h · ${coef} W/m² (${v.ex==="chaude"?"exposition chaude":"exposition normale"}).</p>`;},
 ecs:v=>{const p=+v.p,cap=p<=1?"50 à 75 L":p<=2?"75 à 100 L (100 à 150 L avec baignoire)":p<=3?"100 à 150 L":p<=4?"150 à 200 L":"200 à 300 L";
   return `<div class="res"><span>Capacité conseillée (${p} pers.)</span><b>${cap}</b></div><div class="res"><span>Électrique</span><b>2,5 mm² · 20 A</b></div><p class="qhint">Repères Atlantic / ADEME : environ 56 L d'eau à 40 °C par personne et par jour ; bain ≈ 120 L, douche 40 à 80 L. Groupe de sécurité obligatoire.</p>`;},
 equip:v=>{
   const se=+v.sej||0,nc=+v.ch||0,cu=+v.cui||0,au=+v.aut||0,wc=+v.wc||0,acc=+v.acc||0,surf=+v.surf||0;
   const pSej=se<28?Math.max(5,Math.ceil(se/4)):7, pRj=2, pCh=3*nc, pCu=cu>4?6:3, pAu=au, prises=pSej+pRj+pCh+pAu;
   const pts=1+nc+1+au+wc+acc, rj=surf<35?2:surf<100?3:4;
   const enc=`prS:${prises+(cu>4?0:pCu)};prD:0;prT:0;cuisine:${cu>4?6:0};ecl:${pts};surface:${surf}`;
   return `<div class="res"><span>Prises séjour (+2 près des RJ45)</span><b>${pSej} + ${pRj}</b></div><div class="res"><span>Prises chambres (3 chacune)</span><b>${pCh}</b></div><div class="res"><span>Prises cuisine</span><b>${pCu}${cu>4?" (circuit dédié, 4 en plan de travail)":""}</b></div><div class="res"><span>Autres pièces > 4 m² (1 chacune)</span><b>${pAu}</b></div><div class="res"><span>Total prises (hors cuisine)</span><b class="okc">${prises}</b></div><div class="res"><span>Points lumineux (1 par pièce + accès extérieurs)</span><b class="okc">${pts}</b></div><div class="res"><span>Prises RJ45</span><b class="okc">${rj}</b></div><button type="button" class="btn sm" data-eqapply="${enc}">${I("shield")}Utiliser dans « Créer un tableau »</button><p class="qhint">Minimums de la norme (neuf ou rénovation totale) ; le client peut en prévoir plus.</p>`;},
 gaine:v=>{const A={"1.5":8.55,"2.5":11.9,"4":15.5,"6":22.9,"10":36.3,"16":50.3},T=[[16,30],[20,52],[25,88],[32,155]];
   const tot=Object.keys(A).reduce((s,k)=>s+(+v["n"+k.replace(".","")]||0)*A[k],0), d=T.find(([,t])=>t>=tot);
   return `<div class="res"><span>Section occupée par les fils</span><b>${fr(tot,1)} mm²</b></div><div class="res"><span>Gaine ICTA conseillée</span><b class="okc">${tot===0?"—":d?"Ø "+d[0]:"Ø 40 ou plus (ou 2 gaines)"}</b></div><p class="qhint">Règle du tiers : les fils ne doivent pas occuper plus d'un tiers de la section de la gaine (Ø 16 : 30 mm² · Ø 20 : 52 · Ø 25 : 88 · Ø 32 : 155).</p>`;},
 lum:v=>{const lux={sejour:200,cuisine:400,sdb:300,bureau:500,couloir:100,garage:300}[v.pi],lm=lux*(+v.s),sp=Math.ceil(lm/450);
   return `<div class="res"><span>Flux nécessaire (${lux} lux)</span><b>${fr(lm,0)} lm</b></div><div class="res"><span>Spots LED ≈ 450 lm</span><b>${sp}</b></div><div class="res"><span>Circuits (8 points max)</span><b>${Math.ceil(sp/8)}</b></div>`;}
};
const CALC_UI=[
 ["pui","Puissance ↔ intensité","zap",[["sel","ph","Réseau",[["mono","Mono 230 V"],["tri","Tri 400 V"]]],["num","p","Puissance (W)",3500],["num","i","Intensité (A)",16],["num","cos","cos φ",1,0.05]]],
 ["cdt","Chute de tension","cable",[["sel","ph","Réseau",[["mono","Mono 230 V"],["tri","Tri 400 V"]]],["sel","us","Usage",[["autre","Autres usages (5 %)"],["ecl","Éclairage (3 %)"]]],["num","l","Longueur du câble (m)",30],["num","i","Courant (A)",20],["sel","s","Section (mm²)",SECTIONS.map(x=>[String(x),fr(x)])]]],
 ["chauf","Chauffage d'une pièce","rad",[["num","s","Surface (m²)",16],["num","h","Hauteur (m)",2.5,0.1],["sel","iso","Isolation",[["moyenne","Moyenne"],["bonne","Bonne"],["faible","Faible"]]]]],
 ["clim","Climatisation","snow",[["num","s","Surface (m²)",25],["sel","ex","Exposition",[["normale","Normale"],["chaude","Plein sud / sous toiture"]]]]],
 ["ecs","Chauffe-eau","drop",[["num","p","Personnes",4]]],
 ["equip","Équipement minimal d'un logement","list",[["num","surf","Surface du logement (m²)",90],["num","sej","Séjour (m²)",30],["num","ch","Chambres",3],["num","cui","Cuisine (m²)",10],["num","aut","Autres pièces > 4 m² (SdB, entrée…)",2],["num","wc","WC séparés",1],["num","acc","Accès extérieurs",2]]],
 ["gaine","Quelle gaine pour mes fils ?","cable",[["num","n15","Fils 1,5 mm²",3],["num","n25","Fils 2,5 mm²",0],["num","n4","Fils 4 mm²",0],["num","n6","Fils 6 mm²",0],["num","n10","Fils 10 mm²",0],["num","n16","Fils 16 mm²",0]]],
 ["lum","Éclairage","bulb",[["sel","pi","Pièce",[["sejour","Séjour / chambre"],["cuisine","Cuisine"],["sdb","Salle de bain"],["bureau","Bureau / atelier"],["couloir","Couloir"],["garage","Garage"]]],["num","s","Surface (m²)",12]]]
];
EP_CALC();
const GLOSS=[["AGCP","Appareil général de commande et de protection : le disjoncteur de branchement (abonné)."],["ID / IDR","Interrupteur différentiel : protège les personnes (30 mA en logement)."],["DDR","Dispositif différentiel résiduel : terme général (interrupteur ou disjoncteur différentiel)."],["Type AC / A / F / B","Type de différentiel selon les courants de fuite détectés."],["GTL","Gaine technique logement : regroupe tableau, AGCP et communication."],["ETEL","Espace technique électrique du logement."],["DCL","Dispositif de connexion pour luminaire (boîte + douille / fiche)."],["TBTS","Très basse tension de sécurité (12 V), seule autorisée en volume 0."],["Courbe B / C / D","Sensibilité magnétique du disjoncteur aux courants d'appel."],["Socle","Une prise ; une double = 2 socles, une triple = 3."],["Fil pilote","6e fil de commande des radiateurs (6 ordres)."],["HC / J/N","Heures creuses / contacteur jour-nuit du chauffe-eau."],["IRVE","Infrastructure de recharge de véhicule électrique."],["CET","Chauffe-eau thermodynamique."],["ACI","Anode à courant imposé (protection de cuve)."],["COP / SCOP","Coefficient de performance d'une PAC (instantané / saisonnier)."],["RGE","Reconnu garant de l'environnement : qualification requise pour les aides."],["Consuel","Attestation de conformité électrique avant mise en service."],["VAT","Vérificateur d'absence de tension."],["EPI","Équipement de protection individuelle."],["SPEC","Système de protection à l'eau sous carrelage."],["3G / 3X","Câble à 3 conducteurs avec (G) ou sans (X) conducteur vert-jaune de terre."],["R2V / RNF","U-1000 R2V : câble rigide d'installation ; H07RN-F : câble souple caoutchouc."],["UTP / FTP / STP","Blindage des câbles réseau : aucun / feuillard global / écran par paire."],["Grade 2TV / 3TV","Niveau de performance du coffret de communication (2TV : 1 Gbit/s ; 3TV : 10 Gbit/s + TV)."],["RJ45","Prise réseau (internet, téléphone, TV selon le grade)."],["VDI","Voix, données, images : le réseau de communication."],["DTU","Document technique unifié (règles de mise en œuvre)."],["ICTA / IRL / TPC","Gaine annelée encastrée / tube rigide apparent / fourreau rouge enterré."],["H07V-U / R2V","Fil unifilaire sous conduit / câble rigide multiconducteur."],["kVA","Puissance de l'abonnement (≈ kW)."]];
function hPlan(a){
 const rooms=(state.rooms||[]).filter(R=>+R.s>0), rows=rooms.map(R=>({R,q:Math.max(1,Math.round(+R.q||1)),...hRoom(R,a)}));
 const dev=[]; rows.forEach(x=>{for(let k=0;k<x.n*x.q;k++) dev.push({w:x.each,room:(HPIECES.find(p=>p[0]===x.R.p)||["",""])[1],type:x.type});});
 dev.sort((u,v)=>v.w-u.w);
 const circ=[]; dev.forEach(d=>{let c=circ.find(c=>c.w+d.w<=4500); if(!c){c={w:0,rooms:[],n:0};circ.push(c);} c.w+=d.w;c.n++;if(!c.rooms.includes(d.room))c.rooms.push(d.room);});
 const agg={}; dev.forEach(d=>{const k=d.type+"|"+d.w; agg[k]=(agg[k]||0)+1;});
 const tot=dev.reduce((k,d)=>k+d.w,0), neuf=a.projet==="neuf";
 const cal=w=>w<=3500?["16 A","1,5"]:w<=4500?["20 A","2,5"]:w<=5750?["25 A","4"]:["32 A","6"];
 const lines=[];
 Object.entries(agg).sort().forEach(([k,q])=>{const [t,w]=k.split("|");lines.push({name:`${HT[t].t} ${w} W`,qty:q,u:"u"});});
 lines.push({name:"Boîtier de sortie de câble + couvercle",qty:dev.length,u:"u"});
 if(neuf){
  lines.push({name:"Boîte d'encastrement pour sortie de câble",qty:dev.length,u:"u"});
  const byCal={}; circ.forEach(c=>{const [A,S]=cal(c.w);byCal[A+"|"+S]=(byCal[A+"|"+S]||0)+1;});
  Object.entries(byCal).forEach(([k,q])=>{const [A,S]=k.split("|");lines.push({name:`Disjoncteur divisionnaire ${A} courbe C (circuit chauffage ${S} mm²)`,qty:q,u:"u"});lines.push({name:`Câble R2V 4G${S} (phase, neutre, terre, fil pilote) — longueur à mesurer`,qty:"",u:"m"});});
  lines.push({name:"Gaine ICTA Ø 20 — longueur à mesurer",qty:"",u:"m"});
 }
 if(a.pilot==="fp") lines.push({name:"Centrale de programmation fil pilote (6 ordres)",qty:1,u:"u"});
 if(a.pilot==="connect") lines.push({name:"Module fil pilote connecté (si radiateurs non connectés)",qty:dev.length,u:"u"});
 if(dev.some(d=>d.type==="accu")) lines.push({name:"Contacteur jour / nuit pour l'accumulation (selon notice)",qty:1,u:"u"});
 const nb=rows.reduce((k,x)=>k+x.q,0);
 return {rows,dev,circ,tot,lines,cal,neuf,nb};
}
function hMultiRec(a){
 const pl=hPlan(a), nm=x=>(HPIECES.find(p=>p[0]===x.R.p)||["",""])[1];
 const notes=[],warns=[];
 if(pl.neuf){notes.push("Création : fil pilote dans chaque circuit, sortie de câble par appareil, circuits répartis sur les interrupteurs différentiels (voir « Créer un tableau »).");warns.push("Construction neuve soumise à la RE2020 : le système de chauffage est fixé par l'étude thermique. Vérifier qu'elle prévoit des émetteurs électriques directs avant de vendre.");}
 else notes.push("Remplacement : réutiliser les sorties de câble. Vérifier que chaque circuit existant supporte la nouvelle puissance (section et calibre) ; sinon le reprendre. Vérifier la présence du fil pilote avant de vendre une programmation centralisée.");
 if(pl.rows.some(x=>x.R.p==="sdb")) warns.push("Salle de bain : appareil classe II en volume 2, rien en volumes 0 et 1, raccordement sur sortie de câble.");
 if(pl.dev.some(d=>d.type==="convecteur")) notes.push("Convecteur : à réserver aux locaux peu occupés ; pour une pièce de vie, un panneau rayonnant coûte à peine plus cher.");
 if(pl.dev.some(d=>d.type==="accu")) notes.push("Accumulation : appareils lourds, charge en heures creuses par contacteur jour / nuit (voir notice).");
 notes.push("Estimation rapide (volume × 25 à 45 W/m³ selon l'isolation) : ce n'est pas un bilan thermique.");
 return {title:`Chauffage de ${pl.nb} pièce${pl.nb>1?"s":""} — ${pl.dev.length} appareil${pl.dev.length>1?"s":""}`,
  why:"Calcul pièce par pièce à partir du quantitatif : type d'appareil, puissance et nombre, puis regroupement en circuits.",n:pl.dev.length,
  kv:[["Pièces",String(pl.nb)],["Appareils",String(pl.dev.length)],["Puissance totale",pl.tot.toLocaleString("fr-FR")+" W"],["Circuits chauffage",String(pl.circ.length)],["Projet",pl.neuf?"Création":"Remplacement"]],
  prod:[...pl.rows.map(x=>`${x.q>1?x.q+" × ":""}${nm(x)} ${x.R.s} m² : ${x.q>1?"chacune ":""}${x.n} × ${x.each} W — ${HT[x.type].t}`),...(a.pilot==="fp"?["Centrale de programmation fil pilote (6 ordres)"]:[]),...(a.pilot==="connect"?["Radiateurs connectés ou modules fil pilote connectés"]:[])],
  elec:[...pl.circ.map((c,i)=>`Circuit ${i+1} (${c.rooms.join(", ")}) : ${c.n} appareil${c.n>1?"s":""}, ${c.w.toLocaleString("fr-FR")} W → ${chauffSection(c.w)}`),"Raccordement sur sortie de câble, jamais sur une prise","Fil pilote sur le même disjoncteur et le même différentiel que l'alimentation","Différentiel 30 mA type AC ou A"],
  notes,warns};
}
function hMultiKit(a){
 const pl=hPlan(a), N=pl.neuf?"N":"O";
 const byCal={}; pl.circ.forEach(c=>{const [A,S]=pl.cal(c.w);byCal[A+"|"+S]=(byCal[A+"|"+S]||0)+1;});
 const agg={}; pl.dev.forEach(d=>{const k=d.type+"|"+d.w;agg[k]=(agg[k]||0)+1;});
 return {kit:{t:`${pl.dev.length} radiateurs avec supports muraux`,inc:["Radiateurs","Supports / gabarits de fixation","Câble d'alimentation intégré (3 fils + fil pilote)"]},
  groups:[
   ["Appareils",Object.entries(agg).sort().map(([k,q])=>{const [t,w]=k.split("|");return [`${HT[t].t} ${w} W`,q,"N"];})],
   ["Raccordement",[["Boîtier de sortie de câble + couvercle",pl.dev.length,"N"],...(pl.neuf?[["Boîte d'encastrement pour sortie de câble",pl.dev.length,"N"]]:[]),["Bornes de connexion (à levier)","1 lot","C"],["Chevilles adaptées au support",pl.dev.length+" lots","N"]]],
   [pl.neuf?"Circuits (création)":"Circuits (seulement si les existants ne conviennent pas)",[...Object.entries(byCal).flatMap(([k,q])=>{const [A,S]=k.split("|");return [[`Disjoncteur divisionnaire ${A} courbe C (circuit chauffage ${S} mm²)`,q,N],[`Câble R2V 4G${S} (phase, neutre, terre, fil pilote)`,"longueur",N]];}),["Gaine ICTA Ø 20","longueur",N],["Interrupteur différentiel 30 mA (si plus de place sur les différentiels existants)","1",pl.neuf?"C":"O"],["Étiquettes de repérage des circuits",String(pl.circ.length),N]]],
   ["Pilotage",[["Centrale de programmation fil pilote",a.pilot==="fp"?"1":"—",a.pilot==="fp"?"C":"O"],["Module fil pilote connecté",a.pilot==="connect"?pl.dev.length:"—",a.pilot==="connect"?"C":"O"],["Contacteur jour / nuit (accumulation)",pl.dev.some(d=>d.type==="accu")?"1":"—","N"],["Délesteur","1","O"]]]
  ]};
}
const PROJ={
 eclairage:{q:["Remplacement d'un luminaire existant","Création d'un point lumineux (neuf, extension)"],
  neuf:{notes:["Création : circuit éclairage depuis le tableau (8 points maximum par circuit), boîte DCL au plafond obligatoire en neuf, fils sous gaine ICTA Ø 16 encastrée."]},
  renov:{notes:["Remplacement : réutiliser la boîte et les fils existants. Couper le disjoncteur et vérifier l'absence de tension (VAT) avant de démonter. Fils et circuit seulement si on déplace ou ajoute un point.","Ancien point sans boîte DCL : la poser est conseillé (fixation et raccordement plus sûrs)."],
   optional:/Fils \(fil par fil\)|si nouveau circuit|si création/}},
 appareillage:{q:["Remplacement d'un appareil existant","Création (neuf, extension, ajout)"],
  neuf:{notes:["Création : appareillage fixé par vis dans des boîtes d'encastrement (griffes interdites en neuf), circuit depuis le tableau, fils sous gaine ICTA.","Hauteurs en logement neuf : au moins une prise et l'interrupteur d'entrée de chaque pièce entre 0,90 et 1,30 m du sol ; axe des prises 16 A à 5 cm minimum du sol (à confirmer selon le local)."]},
  renov:{notes:["Remplacement poste pour poste : garder la boîte si elle est saine et réutiliser les fils. Couper le disjoncteur et vérifier l'absence de tension (VAT).","Une prise sans terre ne se remplace pas par une 2P+T sans raccorder la terre : vérifier la présence du fil vert-jaune."],
   optional:/si nouveau circuit|si création/}},
 robinet:{q:["Remplacement d'un robinet","Création d'un point d'eau (neuf, ajout)"],
  neuf:{notes:["Création : arrivées d'eau froide et d'eau chaude, robinets d'arrêt et évacuation avec siphon à prévoir."],
   groups:[["Création du point d'eau",[["Alimentations eau froide / eau chaude (PER ou multicouche) + raccords","longueur","N"],["Évacuation PVC Ø 32 (lavabo) ou Ø 40 (évier, douche) + siphon","longueur","N"],["Robinets d'arrêt","2","N"]]]]},
  renov:{notes:["Remplacement : vérifier le perçage (monotrou, entraxe 150 mm en mural), l'état des robinets d'arrêt et prévoir flexibles et joints neufs."]}},
 wc:{q:["Remplacement d'un WC","Création de WC (neuf, ajout)"],
  neuf:{notes:["Création : évacuation Ø 100 raccordée à la chute avec une pente régulière (DTU 60.11), arrivée d'eau froide avec robinet d'arrêt, ventilation de la pièce."],
   groups:[["Création",[["Tube PVC Ø 100 + raccords + colle (vers la chute)","longueur","N"],["Alimentation eau froide (PER ou multicouche) + raccords","longueur","N"],["Colliers de fixation","selon longueur","N"]]]]},
  renov:{notes:["Remplacement : relever la sortie de l'ancienne cuvette (horizontale ou verticale) et la distance au mur pour choisir la cuvette et la pipe."]}},
 douche:{q:["Remplacement (baignoire ou douche existante)","Création d'une salle d'eau (neuf, ajout)"],
  neuf:{notes:["Création : alimentations eau froide / eau chaude, évacuation Ø 40 avec pente, étanchéité sous carrelage et ventilation de la pièce à prévoir."],
   groups:[["Création",[["Alimentations eau froide / eau chaude (PER ou multicouche) + raccords","longueur","N"],["Nourrice ou té de dérivation","1","C"]]]]},
  renov:{notes:["Remplacement d'une baignoire par une douche : la hauteur disponible sous le receveur et la pente de l'évacuation existante décident du type de receveur et de siphon."]}}
};
for(const [cat,P] of Object.entries(PROJ)){
 const C=CATS[cat]; if(!C||C.questions.some(q=>q.id==="projet")) continue;
 C.questions.unshift({id:"projet",q:"Projet ?",opts:[["renov",P.q[0]],["neuf",P.q[1]]]});
 if(C.example) C.example={projet:"renov",...C.example};
 const rec0=C.rec; C.rec=function(a){const r=rec0.call(this,a),S=a.projet==="neuf"?P.neuf:P.renov;r.notes=[...(S.notes||[]),...r.notes];r.kv=[...r.kv,["Projet",a.projet==="neuf"?"Création":"Remplacement"]];return r;};
 const K0=KITS[cat]; if(K0) KITS[cat]=function(a,...x){const k=K0(a,...x),S=a.projet==="neuf"?P.neuf:P.renov;let g=k.groups.slice();
  if(a.projet!=="neuf"&&S.optional) g=g.map(([t,it])=>S.optional.test(t)?[t.replace(/\s*\((si nouveau circuit|si création[^)]*)\)/,"")+" (seulement si création ou déplacement)",it.map(([n,q,s])=>[n,q,s==="—"?s:"O"])]:[t,it]);
  if(a.projet==="neuf") g=g.map(([t,it])=>[t.replace(/\s*\(si nouveau circuit\)|\s*\(si création([^)]*)\)/,m=>m.includes("8 points")?" (création, 8 points maximum)":" (création)"),it]);
  if(a.projet==="neuf"&&S.groups) g=[...S.groups,...g];
  return {...k,groups:g};};
}
const CODES_CLIM={
 "Atlantic / Fujitsu":{
  src:["Notice d'installation Atlantic Takao M1 (ASYG 18-24 KL), chapitre Codes erreur","https://res.cloudinary.com/sonepar-fr/raw/upload/s--OOHrv-cM--/v1/documents/15/ni-923311-asyg-18-24-kl-atlantic.pdf"],
  read:"Sans écran : le voyant ECONOMY clignote vite, puis compter les clignotements. OPERATION (vert) = 1er caractère, TIMER (orange) = 2e caractère. Ex. 1 + 1 = code 11 ; 3 + 9 = 39 ; 10 clignotements = A (ex. 9 + 10 = 9A). Filmer avec le téléphone pour recompter. Les couleurs des voyants peuvent changer selon les modèles : voir la notice.",
  list:[
   ["11","Erreur de communication série (unité intérieure ↔ extérieure)","I","Couper au disjoncteur quelques minutes. Contrôler le câble de liaison 1-2-3 + terre (serrage, repères, humidité, câble abîmé)."],
   ["12","Erreur de communication avec la télécommande filaire","I","Contrôler le câble et les bornes de la télécommande filaire."],
   ["16","Erreur de connexion de la carte de transmission de l'unité intérieure","T","Technicien (carte, connecteurs)."],
   ["18","Erreur de communication externe (passerelle, Wi-Fi, GTB)","I","Contrôler le module ou la passerelle et son câblage."],
   ["21","Erreur de réglage d'adresse ou de numéro d'unité (multi-split)","I","Reprendre l'adressage selon la notice d'installation."],
   ["22","Erreur de puissance de l'unité intérieure","I","Unités pas compatibles en puissance : voir l'installateur ou le SAV."],
   ["23","Erreur de combinaison entre unités","I","Combinaison intérieure / extérieure non prévue : vérifier les références avec le SAV."],
   ["24","Erreur de nombre d'unités raccordées (multi-split)","I","Vérifier le nombre d'unités et leur raccordement sur les sorties."],
   ["27","Erreur de réglage maître / esclave (multi-split)","I","Reprendre le réglage maître / esclave selon la notice."],
   ["31","Erreur de coupure d'alimentation","C","Microcoupure : couper puis remettre au disjoncteur ; si répété, contrôler l'alimentation (serrage, section, tension)."],
   ["32","Erreur d'information modèle de la carte intérieure","T","Technicien (carte électronique)."],
   ["33","Erreur de détection de consommation du moteur de l'unité intérieure","T","Technicien."],
   ["39","Erreur d'alimentation du moteur de ventilateur intérieur","T","Couper, vérifier que rien ne bloque la turbine ; si le code revient : moteur ou carte (technicien)."],
   ["41","Erreur de sonde de température ambiante","T","Sonde ou connecteur à remplacer (technicien)."],
   ["42","Erreur de sonde de température d'échangeur","T","Sonde à remplacer (technicien)."],
   ["44","Erreur du détecteur de présence","T","Nettoyer la lentille ; sinon technicien."],
   ["51","Erreur du moteur de ventilateur intérieur","T","Nettoyer filtres et turbine, vérifier qu'elle tourne librement ; sinon moteur (technicien)."],
   ["53","Erreur de la pompe de vidange (condensats)","C","Vérifier le bac, le flotteur et le tuyau de condensats ; déboucher. Pompe bloquée ou bruyante : la remplacer."],
   ["59","Erreur du moteur de ventilateur 2","T","Technicien."],
   ["61","Erreur de câblage de l'unité intérieure : phases inversées ou manquantes","I","Contrôler le câblage d'alimentation et de liaison (inversion, borne non serrée)."],
   ["62","Erreur d'information modèle ou de communication de la carte principale extérieure","T","Technicien (carte de l'unité extérieure)."],
   ["63","Erreur de l'onduleur (inverter)","T","Couper 10 min puis relancer une fois ; si le code revient : technicien."],
   ["64","Erreur du filtre actif / PFC","T","Contrôler la tension d'alimentation ; sinon technicien."],
   ["65","Erreur de déclenchement du terminal L","T","Technicien (carte, compresseur)."],
   ["71","Erreur de sonde de température de refoulement","T","Sonde à remplacer (technicien)."],
   ["72","Erreur de sonde de température du compresseur","T","Sonde à remplacer (technicien)."],
   ["73","Erreur de sonde de température liquide de l'échangeur intérieur","T","Sonde à remplacer (technicien)."],
   ["74","Erreur de sonde de température extérieure","T","Sonde à remplacer (technicien)."],
   ["75","Erreur de sonde de température d'aspiration","T","Sonde à remplacer (technicien)."],
   ["76","Erreur de sonde de température des vannes 2 voies / 3 voies","T","Sonde à remplacer (technicien)."],
   ["83","Erreur de sonde de température de la tuyauterie liquide","T","Sonde à remplacer (technicien)."],
   ["84","Erreur du capteur de courant","T","Technicien (carte)."],
   ["86","Erreur de capteur de pression ou de pressostat haute pression","T","Frigoriste."],
   ["94","Détection de déclenchement (surintensité)","T","Ne pas relancer en boucle : technicien (compresseur, carte)."],
   ["95","Erreur de détection de position du rotor du compresseur","T","Technicien (compresseur, carte inverter)."],
   ["97","Erreur du moteur de ventilateur de l'unité extérieure","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : moteur ou carte (technicien)."],
   ["99","Erreur de la vanne 4 voies","T","Ne passe plus du froid au chaud : technicien."],
   ["9A","Erreur de bobine du détendeur électronique","T","Technicien (bobine du détendeur)."],
   ["A1","Erreur de température de refoulement","T","Souvent un manque de fluide : frigoriste (attestation de capacité)."],
   ["A3","Erreur de température du compresseur","T","Dégager l'unité extérieure ; si le code revient : frigoriste."],
   ["A4","Erreur haute pression","C","Dégager et nettoyer l'unité extérieure (batterie sale, soleil, obstacle) et les filtres intérieurs en chaud. Si le code revient : frigoriste."],
   ["A5","Erreur basse pression","T","Manque de fluide ou givrage : frigoriste."]
  ]},
 "Daikin":{
  src:["Daikin, guide de référence utilisateur FTXF-A (codes d'erreur) et liste des codes des télécommandes Daikin","https://www.daikin.be/content/dam/document-library/user%20reference%20guide/ac/Split/ftxf-a/FTXF-A_4PFR513685-3_User%20Reference%20Guide_French.pdf"],
  read:"Télécommande infrarouge : maintenir la touche d'annulation de minuterie (TIMER CANCEL selon modèle) environ 5 s jusqu'à ce que l'affichage clignote, puis appuyer plusieurs fois jusqu'à un bip continu : le code en cours s'affiche (« 00 » = pas d'erreur). Un bip court suivi de deux bips = code non concerné. Télécommande filaire : le code s'affiche directement (ex. U4-00).",
  list:[
   ["U0","Manque de réfrigérant","T","Recherche de fuite et recharge par un frigoriste."],
   ["U2","Tension d'alimentation anormale (surtension ou chute de tension)","I","Contrôler la tension, le serrage et la section du câble d'alimentation (chute de tension si câble long)."],
   ["U4","Erreur de transmission entre unité intérieure et extérieure","I","Couper au disjoncteur 1 min. Contrôler la liaison 1-2-3 + terre (serrage, repères identiques, humidité, câble abîmé)."],
   ["UA","Combinaison unité intérieure / extérieure incompatible","I","Vérifier les références avec l'installateur ou le SAV (souvent après un remplacement)."],
   ["A1","Défaut de la carte électronique intérieure","T","Technicien."],
   ["A5","Protection antigel (froid) ou contrôle haute pression (chaud)","C","Nettoyer les filtres, dégager l'aspiration et le soufflage, laisser dégeler. Si le code revient : débit d'air ou fluide (technicien)."],
   ["A6","Défaut du moteur de ventilateur intérieur","T","Vérifier que rien ne bloque la turbine ; sinon moteur ou carte (technicien)."],
   ["C4","Défaut de la sonde de l'échangeur intérieur","T","Sonde à remplacer (technicien)."],
   ["C9","Défaut de la sonde de température ambiante","T","Sonde à remplacer (technicien)."],
   ["EA","Défaut de la vanne 4 voies (inversion froid / chaud)","T","Technicien."],
   ["E1","Défaut de la carte électronique extérieure","T","Technicien."],
   ["E5","Déclenchement de la protection de surcharge du compresseur","T","Dégager l'unité extérieure. Si le code revient : frigoriste (souvent manque de fluide)."],
   ["E6","Compresseur bloqué","T","Ne pas relancer en boucle : frigoriste."],
   ["E7","Ventilateur extérieur (moteur DC) bloqué","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : technicien."],
   ["E8","Surintensité à l'entrée (alimentation)","T","Contrôler l'alimentation ; sinon technicien."],
   ["F3","Température du tuyau de refoulement trop élevée","T","Souvent un manque de fluide : frigoriste."],
   ["F6","Contrôle haute pression (en froid)","C","Unité extérieure encrassée, en plein soleil ou encerclée : nettoyer la batterie, dégager. Si le code revient : frigoriste."],
   ["H0","Défaut du capteur du système compresseur","T","Technicien."],
   ["H6","Défaut du capteur de position (compresseur)","T","Technicien."],
   ["H8","Défaut du capteur de tension / courant DC","T","Technicien."],
   ["H9","Défaut de la sonde de température extérieure","T","Sonde à remplacer (technicien)."],
   ["J3","Défaut de la sonde du tuyau de refoulement","T","Sonde à remplacer (technicien)."],
   ["J6","Défaut de la sonde de l'échangeur extérieur","T","Sonde à remplacer (technicien)."],
   ["L3","Surchauffe des composants électriques","C","Unité extérieure en plein soleil ou mal ventilée : dégager. Si le code revient : technicien."],
   ["L4","Hausse de température de l'ailette (dissipateur)","C","Dégager et ventiler l'unité extérieure. Si le code revient : technicien."],
   ["L5","Surintensité instantanée de l'onduleur (DC)","T","Technicien (compresseur, carte inverter)."],
   ["P4","Défaut de la sonde de l'ailette (dissipateur)","T","Technicien."]
  ]},
 "Mitsubishi Electric":{
  src:["Mitsubishi Electric, modes d'emploi des télécommandes PAR-SL101A-E et des unités Mr. Slim (codes de contrôle)","https://manualslib.fr/manual/406192/Mitsubishi-Electric-Par-Sl101A-E-Serie.html?page=32"],
  read:"Télécommande filaire : le code s'affiche (ex. E6). Télécommande infrarouge et murales : le nombre de bips ou de clignotements du voyant OPERATION indique le code (tableau de correspondance dans la notice du modèle). Les codes ci-dessous sont ceux des télécommandes filaires et des gammes Mr. Slim ; vérifier la notice pour les murales MSZ.",
  list:[
   ["E6","Erreur de communication entre unité intérieure et extérieure","I","Couper au disjoncteur. Contrôler la liaison (serrage, repères S1-S2-S3, humidité, câble abîmé)."],
   ["E7","Erreur de communication entre unité intérieure et extérieure","I","Même démarche que E6."],
   ["EE","Erreur d'assemblage (système) : combinaison ou communication","I","Vérifier la combinaison des unités et la liaison avec l'installateur."],
   ["E4","Erreur de réception du signal de la télécommande","I","Contrôler le câble de la télécommande filaire."],
   ["E0","Erreur de transmission de la télécommande","I","Contrôler le câble et le réglage de la télécommande."],
   ["E3","Erreur de transmission de la télécommande","I","Contrôler le câble et le réglage de la télécommande."],
   ["Fb","Erreur du système de contrôle de l'unité intérieure (mémoire…)","T","Technicien (carte)."],
   ["P1","Défaut de la sonde d'aspiration (air)","T","Sonde à remplacer (technicien)."],
   ["P2","Défaut de la sonde de tuyauterie (liquide ou biphasique)","T","Sonde à remplacer (technicien)."],
   ["P9","Défaut de la sonde de tuyauterie (liquide ou biphasique)","T","Sonde à remplacer (technicien)."],
   ["P4","Défaut de la sonde de vidange / connecteur du flotteur ouvert","C","Vérifier le flotteur et l'évacuation des condensats ; sinon technicien."],
   ["P5","Protection de débordement des condensats (pompe de vidange)","C","Déboucher le bac et le tuyau, nettoyer le flotteur ; pompe HS : la remplacer."],
   ["P6","Protection antigel (froid) ou surchauffe (chaud)","C","Nettoyer les filtres, dégager l'aspiration et le soufflage. Si le code revient : technicien."],
   ["P8","Température de tuyauterie anormale","C","Nettoyer les filtres, vérifier le débit d'air. Si le code revient : fluide ou sondes (frigoriste)."],
   ["PA","Erreur de compresseur forcé","T","Technicien."],
   ["U1","Haute pression anormale / protection de surchauffe","C","Dégager et nettoyer l'unité extérieure (et les filtres intérieurs en chaud). Si le code revient : frigoriste."],
   ["Ud","Haute pression anormale / protection de surchauffe","C","Même démarche que U1."],
   ["U2","Température de refoulement trop haute / manque de fluide","T","Frigoriste (recherche de fuite)."],
   ["U3","Sonde de l'unité extérieure ouverte ou en court-circuit","T","Sonde à remplacer (technicien)."],
   ["U4","Sonde de l'unité extérieure ouverte ou en court-circuit","T","Sonde à remplacer (technicien)."],
   ["U5","Température anormale du dissipateur","C","Dégager et ventiler l'unité extérieure. Si le code revient : technicien."],
   ["U8","Arrêt de protection du ventilateur extérieur","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : technicien."],
   ["UF","Coupure surintensité compresseur (compresseur bloqué)","T","Ne pas relancer en boucle : frigoriste."],
   ["UP","Coupure surintensité compresseur","T","Technicien."]
  ]}
};
const CODES_PAC={
 "Atlantic Alféa (A.I.)":{
  src:["Notice d'installation Atlantic Alféa Excellia A.I., chapitre Diagnostic de pannes","https://files.izi-by-edf-renov.fr/files/catalogue/produits/notice-installation-pompe-a-chaleur-alfea-excellia-ai-atlantic.pdf"],
  read:"Le numéro s'affiche sur l'écran d'accueil (« Erreur XXX ») ; le sélectionner avec la molette pour voir sa désignation. Historique : État du système > Historique des erreurs. Erreur 370 = défaut de l'unité extérieure : l'interface affiche alors aussi le code de l'unité extérieure (noté « UE … » ci-dessous). En attendant le technicien, le « Mode secours » chauffe avec l'appoint électrique.",
  list:[
   ["10","Sonde de température extérieure","T","Vérifier le câblage de la sonde (coupée, débranchée, court-circuit) ; remplacer la sonde."],
   ["32","Sonde de départ 2 (2e circuit)","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["33","Sonde de départ PAC","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["44","Sonde de retour PAC","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["50","Sonde ECS (ballon)","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["60","Sonde d'ambiance 1","I","Vérifier le câblage ou les piles de la sonde / du thermostat d'ambiance ; remplacer."],
   ["65","Sonde d'ambiance 2","I","Vérifier le câblage ou les piles de la sonde d'ambiance ; remplacer."],
   ["83","Court-circuit sur le bus BSB","I","Problème de câblage entre sonde ou centrale d'ambiance, afficheur et régulateur : vérifier le câblage."],
   ["127","Température anti-légionelles non atteinte","I","Vérifier le câblage de l'appoint ECS ou de la relève chaudière."],
   ["212","Erreur interne de communication","T","Sonde débranchée ou coupée : vérifier le câblage."],
   ["369","Défaut externe (arrêt PAC)","I","Une sécurité raccordée sur l'entrée EX3 a coupé la PAC (sécurité plancher chauffant, thermostat, pressostat) : contrôler cet organe."],
   ["370","Générateur thermodynamique : défaut de l'unité extérieure","T","Lire le code UE affiché en plus. Activer le Mode secours (appoint électrique) et appeler le technicien."],
   ["516","PAC absente","I","Perte de connexion entre le régulateur et la PAC : vérifier le câblage entre X60 et la carte interface."],
   ["UE 11","Erreur de communication avec l'unité extérieure","I","Contrôler la liaison entre module hydraulique et unité extérieure (serrage, repères, humidité)."],
   ["UE 32","Erreur de communication UART","T","Technicien (cartes)."],
   ["UE 42","Sonde de condensation","T","Sonde à remplacer (technicien)."],
   ["UE 63","Erreur Inverter","T","Couper 10 min, relancer une fois ; si le code revient : technicien."],
   ["UE 64","Erreur filtre actif / PFC","T","Contrôler la tension d'alimentation ; sinon technicien."],
   ["UE 71","Sonde de refoulement","T","Sonde à remplacer (technicien)."],
   ["UE 72","Sonde compresseur","T","Sonde à remplacer (technicien)."],
   ["UE 73","Sonde d'échangeur (centre ou sortie)","T","Sonde à remplacer (technicien)."],
   ["UE 74","Sonde extérieure","T","Sonde à remplacer (technicien)."],
   ["UE 77","Sonde radiateur (Inverter ou PFC)","T","Technicien."],
   ["UE 78","Sonde détendeur","T","Sonde à remplacer (technicien)."],
   ["UE 84","Capteur de courant","T","Technicien (carte)."],
   ["UE 86","Pressostat","T","Frigoriste."],
   ["UE 94","Protection surintensité","T","Ne pas relancer en boucle : technicien."],
   ["UE 95","Erreur de démarrage du compresseur","T","Technicien (compresseur, carte inverter)."],
   ["UE 97","Moteur du ventilateur","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : technicien."],
   ["UE A1","Protection température de refoulement","T","Souvent un manque de fluide : frigoriste."],
   ["UE A3","Protection température compresseur","T","Dégager l'unité extérieure ; si le code revient : frigoriste."],
   ["UE A5","Basse pression anormale","T","Manque de fluide ou givrage : frigoriste."]
  ]},
 "Daikin Altherma 3":{
  src:["Daikin Altherma 3, guides de référence installateur (Dépannage : codes d'erreur)","https://manualshive.com/en/manual/daikin/erga06dav3/4087644?page=80"],
  read:"Le code s'affiche sur l'interface utilisateur sous la forme « 7H-01 » (code principal + code détaillé). Appuyer sur la touche d'information de l'écran d'erreur pour la description longue. La réinitialisation et l'historique se font depuis l'interface.",
  list:[
   ["7H-01","Problème de débit d'eau","C","Vérifier la pression d'eau au manomètre (valeur de la notice), les vannes ouvertes, filtre / pot à boue, purge d'air. Si tout est bon : circulateur (technicien)."],
   ["7H-04","Problème de débit d'eau en production d'eau chaude sanitaire","I","Vanne 3 voies, filtre, vannes : contrôle par l'installateur."],
   ["7H-05","Problème de débit d'eau en chauffage","C","Vannes thermostatiques ou circuits fermés, filtre encrassé, air : ouvrir les émetteurs, nettoyer le filtre, purger."],
   ["7H-06","Problème de débit d'eau en rafraîchissement / dégivrage","I","Débit minimal non assuré : installateur."],
   ["7H-07","Problème de débit d'eau : déblocage de la pompe actif","T","Circulateur grippé : technicien."],
   ["80-00","Problème de sonde de température d'eau de retour","T","Sonde à remplacer (technicien)."],
   ["81-00","Problème de sonde de température d'eau de départ","T","Sonde à remplacer (technicien)."],
   ["89-01","Échangeur gelé (pendant le dégivrage)","I","Débit d'eau insuffisant ou manque de fluide : vérifier débit, filtre, purge ; sinon frigoriste."],
   ["89-02","Échangeur gelé (hors dégivrage)","I","Même démarche que 89-01."],
   ["89-03","Échangeur gelé (pendant le dégivrage)","I","Même démarche que 89-01."],
   ["A1-00","Problème de détection du passage par zéro (alimentation)","T","Contrôler l'alimentation ; sinon carte (technicien)."],
   ["A5-00","Unité extérieure : limitation haute pression / protection antigel","C","Dégager l'unité extérieure ; vérifier débit d'eau et filtre. Si le code revient : technicien."],
   ["AA-01","Surchauffe du chauffage d'appoint (backup heater)","I","Débit d'eau insuffisant ou air dans l'appoint : purger, vérifier débit ; réarmer la sécurité selon notice."],
   ["AC-00","Surchauffe de l'appoint du ballon (booster heater)","I","Réarmer selon notice ; si répété : thermostat de sécurité (technicien)."],
   ["AH","Désinfection du ballon ECS non terminée","C","Puisage pendant la désinfection ou ballon trop sollicité : relancer ; si répété, vérifier l'appoint ECS."],
   ["C0-00","Erreur du capteur de débit","T","Technicien."],
   ["C4-00","Thermistance liquide réfrigérant (R3T)","T","Sonde à remplacer (technicien)."],
   ["CJ-02","Erreur de température ambiante sur l'interface utilisateur","T","Capteur de l'interface : technicien."],
   ["EC-00","Erreur de température d'eau chaude sanitaire","I","Vérifier sonde et appoint ECS (installateur)."],
   ["E1-00","Anomalie de la carte électronique de l'unité extérieure","T","Technicien."],
   ["U0-00","Unité extérieure : manque de réfrigérant","T","Frigoriste (recherche de fuite)."],
   ["U2-00","Unité extérieure : tension d'alimentation anormale","I","Contrôler tension, serrage et section du câble d'alimentation."],
   ["U4-00","Transmission intérieur ↔ extérieur défectueuse","I","Couper au disjoncteur 1 min ; contrôler la liaison entre unités (serrage, humidité, câble abîmé)."],
   ["U5-00","Transmission interface utilisateur ↔ carte hydro","I","Contrôler le câble de l'interface utilisateur."],
   ["U7-00","Unité extérieure : transmission CPU principal ↔ CPU inverter","T","Technicien (cartes)."]
  ]}
};
const CODES_ECS={
 "Atlantic Calypso Connecté":{
  src:["Notice d'utilisation et d'installation Atlantic Calypso Connecté 200-240 L (édition 11/2024), Diagnostic de panne","https://images.selectra.info/fr-reno/notices/notice-atlantic-calypso.pdf"],
  read:"Le code s'affiche sur l'écran du chauffe-eau ; l'alarme se suspend ou se réarme avec OK. Les 10 dernières erreurs sont dans le menu Expert. Codes P : la pompe à chaleur s'arrête mais l'appoint électrique continue de chauffer l'eau. Les autres modèles Atlantic (Explorer, Egéo, Aquacosy…) ont leurs propres codes : voir leur notice.",
  list:[
   ["W.3","Sonde de température d'eau (doigt de gant) défectueuse : pas de chauffe","T","Vérifier la connexion de la sonde et sa position ; mesurer sa valeur ohmique ; remplacer."],
   ["W.7","Pas d'eau dans la cuve ou circuit ACI ouvert : pas de chauffe","I","Remplir la cuve (purger l'air). Vérifier le circuit ACI : connecteurs, câblage, conductivité de l'eau."],
   ["W.10","Pas de communication entre l'écran et la carte de puissance","T","Mode dégradé (chauffe jusqu'à 62 °C). Vérifier les connexions entre afficheur et carte."],
   ["W11","Signal heures creuses non détecté","I","Vérifier le câblage du signal HC et les réglages d'autorisation de chauffe."],
   ["H.15","Date et heure non réglées (programmation ignorée)","C","Régler la date et l'heure (souvent après une longue coupure)."],
   ["W.19","Raccordement HC/HP détecté : la cuve n'est plus protégée contre la corrosion","I","Le chauffe-eau doit être alimenté en permanence : supprimer le contacteur jour/nuit sur l'alimentation, utiliser l'entrée signal HC."],
   ["P.21","Sonde de température d'air défectueuse : PAC arrêtée","T","Appoint électrique actif. Vérifier connexion et position de la sonde, valeur ohmique ; remplacer."],
   ["P.22","Sondes d'évaporateur défectueuses : PAC arrêtée","T","Appoint actif. Vérifier connexions et sondes ; remplacer."],
   ["P.25","Pressostat haute pression ou Klixon compresseur ouvert, ou condensateur de démarrage HS","T","Appoint actif. Vérifier pressostat, condensateur, vanne gaz chauds, bobinages du compresseur (technicien)."],
   ["P.27","Sonde de refoulement défectueuse : PAC arrêtée","T","Appoint actif. Sonde à vérifier / remplacer."],
   ["P.29","Défaut de température de refoulement","T","Appoint actif. Appeler un professionnel."],
   ["P.30.1","Chauffe inefficace : PAC arrêtée","C","Vérifier que l'entrée et la sortie d'air sont libres (gaines, grilles), évaporateur propre. Puis test PAC / ventilateur dans le menu Expert (professionnel)."],
   ["P.30.2","Manque de fluide frigorigène : PAC arrêtée","T","Frigoriste. Appoint actif en attendant."],
   ["P.30.3","Manque de fluide, composant PAC défaillant ou pas de ventilation","C","Vérifier la ventilation (gaines écrasées ou bouchées, grilles), propreté de l'évaporateur ; sinon technicien."],
   ["P.40","PAC hors de sa plage de fonctionnement (température d'air et / ou d'eau)","C","Pas une panne : air trop froid ou trop chaud. L'appoint électrique prend le relais ; la PAC repart quand la température revient dans la plage."]
  ]},
 "Thermor Aéromax":{
  src:["FAQ dépannage Thermor (chauffe-eau thermodynamiques Aéromax)","https://www.thermor.fr/faq/chauffe-eau/depanner/mon-chauffe-eau-affiche-une-erreur-que-faire"],
  read:"Selon la génération : « W » + numéro sur écran (Aéromax 5, 6, VMC 4, Split 2 et 3 Inverter) ou « Err » + numéro (Aéromax 2 à 6, VMC 2-3, Split 1). Thermor et Atlantic font partie du même groupe : les codes suivent la même logique que le Calypso.",
  list:[
   ["W3 / W23","Défaut d'une sonde (eau)","T","Vérifier l'état et la valeur de la sonde ; remplacer."],
   ["W7 / Err7","Défaut de chauffe : cuve sans eau ou circuit ACI (selon la logique du groupe)","I","Vérifier le remplissage et le circuit ACI ; voir la notice du modèle."],
   ["W11","Signal heures creuses non détecté","I","Vérifier le câblage du signal HC."],
   ["W15","Coupure d'alimentation prolongée (date et paramètres perdus)","C","Régler l'heure et les paramètres : le code disparaît."],
   ["W21 / W22 / W23","Sondes (air, évaporateur haut / bas selon modèle)","T","Vérifier ou remplacer la sonde (technicien)."],
   ["Info 24","Température hors plage : PAC arrêtée pour la protéger","C","Pas une panne : l'appoint électrique prend le relais, la PAC repart seule."],
   ["W25 / Err25","Défaut pompe à chaleur (pressostat, compresseur)","T","Appoint actif en attendant ; technicien."],
   ["W30.1 à W30.5","Pompe à chaleur qui manque d'efficacité dans la chauffe","C","Vérifier entrée / sortie d'air et gaines, propreté de l'évaporateur ; sinon technicien (fluide)."]
  ]}
};
const CODES_PV={
 "Huawei SUN2000":{
  src:["Huawei SUN2000, manuels d'utilisation (Alarm Reference / dépannage)","https://manualslib.com/manual/1599035/Huawei-Sun2000-2ktl-L0.html?page=70"],
  read:"Les alarmes s'affichent dans l'application FusionSolar (ou SUN2000 / SmartLogger) avec leur numéro (Alarm ID). Sur l'onduleur, des voyants rouges signalent le défaut.",
  list:[
   ["2011","String inversé (polarité)","I","Vérifier la polarité des connecteurs MC4 du string concerné."],
   ["2012","Courant de retour sur un string","I","Vérifier la configuration des strings (nombre de panneaux, raccordement)."],
   ["2015","Perte d'un string","I","Connecteur MC4 débranché, fusible, câble coupé : contrôler le string."],
   ["2031","Phase court-circuitée à la terre (PE)","T","Contrôler le câble de sortie AC (isolement)."],
   ["2032","Perte du réseau","C","Coupure réseau, disjoncteur AC ouvert ou câble AC débranché : réenclencher, vérifier le coffret AC. L'onduleur repart seul au retour du réseau."],
   ["2033","Sous-tension réseau","C","Si occasionnel : réseau momentanément anormal, reprise automatique. Si fréquent : vérifier la tension et la section du câble AC."],
   ["2034","Surtension réseau","I","Si fréquent : câble AC trop long ou trop fin (chute de tension), tension réseau haute : vérifier ; contacter le gestionnaire de réseau si besoin."],
   ["2035","Déséquilibre de tension réseau (triphasé)","I","Vérifier les phases et la tension du réseau."],
   ["2036","Surfréquence réseau","C","Réseau anormal ; reprise automatique. Si répété : gestionnaire de réseau."],
   ["2061","Mise à la terre anormale","I","Neutre ou terre non raccordé : vérifier le câblage AC et la PE."],
   ["2062","Résistance d'isolement faible","I","Court-circuit entre panneaux et terre ou humidité : contrôler l'isolement des strings et la PE de l'onduleur. Peut apparaître par temps humide."],
   ["2063","Surchauffe de l'onduleur","C","Onduleur mal ventilé ou au soleil : dégager, ventiler le local."],
   ["2064","Défaut interne de l'appareil","T","Défaut non récupérable : SAV Huawei."],
   ["2065","Échec de mise à jour","I","Relancer la mise à jour depuis l'application."]
  ]},
 "Enphase (micro-onduleurs IQ8)":{
  src:["Enphase IQ8 Series, manuel d'installation et d'utilisation (voyants d'état)","https://www.manualslib.com/manual/2631531/Enphase-Iq8.html?page=24"],
  read:"Chaque micro-onduleur a un voyant côté connecteur. Le détail des événements se lit dans l'application Enphase (Installer App / Enlighten) via la passerelle IQ Gateway.",
  list:[
   ["Vert clignotant","Fonctionnement normal : réseau AC correct et communication avec la passerelle","C","Rien à faire."],
   ["Orange clignotant","Réseau AC correct mais pas de communication avec l'IQ Gateway","I","Vérifier la passerelle (alimentation, Wi-Fi / Ethernet, appairage)."],
   ["Rouge clignotant","Réseau AC absent ou hors tolérances","C","Vérifier le disjoncteur et le coffret AC, la tension du réseau."],
   ["Rouge fixe","« DC Resistance Low – Power Off » : défaut d'isolement côté DC","T","Défaut d'isolement panneau / câble : technicien ; réinitialisation via l'application après correction."]
  ]}
};
const CODES_IRVE={
 "Legrand Green'up":{
  src:["Legrand, voyants des bornes Green'up Home / Premium et notice TIC","https://www.legrand.fr/questions-frequentes/comment-fonctionne-une-borne-de-recharge-pour-vehicule-electrique"],
  read:"Le voyant en façade donne l'état de la borne. Le détail des erreurs est dans l'application (Home + Control ou EV Charge) et dans le tableau des erreurs de la notice.",
  list:[
   ["Vert","Borne prête pour la charge","C","Rien à faire."],
   ["Bleu","En charge, ou en attente d'autorisation (horaires, programmation)","C","Vérifier la programmation dans l'application si la charge ne démarre pas."],
   ["Rouge fixe","Défaut, par exemple mauvaise connexion de la fiche","C","Débrancher et rebrancher la fiche ; vérifier le cordon ou un défaut côté véhicule. Puis arrêt / réarmement (bouton STOP 5 s ou application), couper et remettre l'alimentation."],
   ["Rouge clignotant","Défaut ; sur borne avec gestion TIC : perte de communication avec la TIC du compteur","I","Vérifier le câble TIC (sortie téléinformation Linky vers l'entrée TIC de la borne, 30 m max)."],
   ["Blanc","Appairage du smartphone en cours","C","Terminer l'appairage dans l'application."],
   ["Éteint","Borne non alimentée ou en veille","I","Vérifier le disjoncteur et le différentiel dédiés."]
  ]},
 "Schneider EVlink Home":{
  src:["Schneider Electric, EVlink Home Smart – Guide d'utilisation (dépannage)","https://productinfo.se.com/wiser_home/evlink-home-smart_device-user-guide_wiser_home/French/EVlink%20Home%20Smart_Wiser%20Home_Device%20user%20guide_fr_0001083868.pdf"],
  read:"Une seule LED en façade : couleur et rythme donnent l'état. L'application Wiser Home / eSetup donne le détail.",
  list:[
   ["Vert fixe","Prête à charger (ou charge terminée)","C","Rien à faire."],
   ["Vert respiration lente","Pas connectée à Internet (version Smart)","C","Redémarrer et attendre 10 s ; Wi-Fi 2,4 GHz WPA2, vérifier SSID et mot de passe ; câble Ethernet ou répéteur si signal faible."],
   ["Bleu respiration lente","Charge en cours","C","Rien à faire."],
   ["Bleu impulsion lente","Charge suspendue","C","Programmation ou véhicule : vérifier dans l'application."],
   ["Rouge fixe","Arrêt ou erreur","C","Vérifier que le bouton Arrêt n'est pas verrouillé (tourner de 90°). Sinon couper l'alimentation, débrancher le véhicule, remettre l'alimentation, attendre le vert, rebrancher. Vérifier la terre (PE) de la borne."],
   ["Rouge clignotant","Câble TIC mal raccordé (France)","I","Vérifier le raccordement du câble TIC."],
   ["Éteinte","Pas d'alimentation, borne possiblement endommagée","T","Couper l'alimentation et contacter le service client Schneider."],
   ["Branchée sans charge","Connecteur mal inséré ou mauvaise séquence","C","Débrancher et rebrancher le connecteur côté véhicule ; respecter la séquence de connexion."]
  ]}
};
const CODES_CHAUD={
 "Saunier Duval / Vaillant":{
  src:["Notice d'installation et de maintenance Saunier Duval ThemaPlus Condens (annexe : codes de défaut)","https://izi-by-edf.fr/api/media/file/notice-installation-saunier-duval-themaplus-condens.pdf"],
  read:"Le code s'affiche en F.xxx (F.022) sur les modèles récents, F22 ou F.22 sur les anciens : c'est le même défaut. Réarmer avec la touche reset, 3 fois au plus ; si le code revient, appeler un chauffagiste. Pression d'eau normale : 1 à 2 bar, arrêt sous 0,8 bar.",
  list:[
   ["F.022 / F22","Manque d'eau ou pression trop basse","C","Remettre de l'eau jusqu'à 1,5 bar environ (robinet de remplissage), puis reset. Si ça redescend : fuite ou vase d'expansion, appeler un pro."],
   ["F.028 / F28","Pas de flamme à l'allumage","I","Vérifier que le robinet gaz est ouvert (et le compteur), reset une fois. Ensuite : pression gaz, électrodes, conduit de fumée, évacuation des condensats."],
   ["F.029 / F29","Flamme perdue en fonctionnement","I","Gaz coupé ou instable, conduit ou siphon de condensats bouché. Vérifier le gaz, reset ; sinon chauffagiste."],
   ["F.075 / F75","Pas de montée de pression au démarrage de la pompe","I","Air dans le circuit, pression basse ou pompe : purger, remettre en pression ; capteur ou pompe à contrôler par un pro."],
   ["F.020 / F20","Sécurité de surchauffe : la vanne gaz s'est fermée","T","Ne pas réarmer en boucle. Contrôle des sondes départ / retour, de la circulation et de la mise à la terre."],
   ["F.035","Conduit de fumée obstrué","T","Arrêter l'appareil : contrôle du conduit, de l'arrivée d'air et de l'évacuation des condensats par un pro."],
   ["F.000 / F.001","Sonde départ / retour coupée","T","Connecteur, câblage ou sonde à remplacer."],
   ["F.027","Flamme détectée brûleur éteint","T","Carte ou électrovanne gaz : intervention d'un pro."],
   ["F.049","Défaut de bus eBUS (thermostat)","I","Vérifier le câblage du thermostat eBUS (court-circuit, inversion)."]
  ]},
 "elm.leblanc / Bosch":{
  src:["Livre des codes de défaut Bosch / Junkers (chaudières à condensation)","https://www.bosch-homecomfort.com/be/media/country_pool/professionals/toolbox/bosch_codeboek_fr_lr.pdf"],
  read:"Code à 2 caractères sur l'écran ; réarmer en appuyant sur la touche reset (ou la touche « attention ») jusqu'à l'affichage de « - - ». Si le code revient, appeler un chauffagiste.",
  list:[
   ["EA","Pas de flamme détectée à l'allumage (verrouillage après 4 essais)","I","Robinet gaz ouvert ? Reset une fois. Ensuite : pression gaz, électrodes, conduit, réglage air/gaz par un pro."],
   ["E9","Limiteur de surchauffe ou de fumées déclenché","T","Pression d'eau, circulateur, conduit : contrôle par un pro, ne pas réarmer en boucle."],
   ["E2","Sonde de départ en défaut","T","Sonde ou câble à contrôler."],
   ["C6","Ventilateur trop lent ou trop rapide","T","Conduit de fumée, câble ou encrassement du ventilateur."],
   ["C7","Ventilateur à l'arrêt","T","Câble, connecteurs ou ventilateur bloqué."],
   ["D3","Thermostat externe ou pont ouvert, pompe de relevage en défaut","I","Vérifier le pont ou le thermostat de sécurité (plancher chauffant) et la pompe de relevage."],
   ["FA","Flamme détectée après la coupure du gaz","T","Bloc gaz, siphon des condensats, électrodes : intervention d'un pro."],
   ["Fd","Coupure de la tension secteur","C","Vérifier l'alimentation électrique (disjoncteur, prise)."],
   ["A8","Communication bus interrompue","I","Câble du thermostat ou du module."]
  ]}
};
const CODESETS={pacaa:CODES_CLIM,clim:CODES_CLIM,pac:CODES_PAC,ecs:CODES_ECS,pv:CODES_PV,irve:CODES_IRVE,gaz:CODES_CHAUD,chaudiere:CODES_CHAUD,plancheau:CODES_CHAUD};
const CQ={C:["Geste client","ok"],I:["Installateur","warn"],T:["Technicien / frigoriste","danger"]};
const FONC={
 pac:a=>({s:["L'unité extérieure capte les calories de l'air extérieur, même par temps froid, grâce au fluide frigorigène qui s'évapore à très basse température.","Le compresseur comprime ce fluide : sa température monte fortement.","Dans le module hydraulique, le fluide chaud cède sa chaleur à l'eau du chauffage dans un échangeur à plaques, puis repart vers l'unité extérieure.","Le circulateur envoie l'eau chaude vers les radiateurs ou le plancher chauffant. La régulation (sonde extérieure + loi d'eau) ajuste la température de départ selon la météo.","Par grand froid, l'appoint électrique ou la chaudière (version hybride) prend le relais. En version Duo, une vanne 3 voies bascule l'eau chaude vers le ballon sanitaire."],
  k:["COP : pour 1 kWh d'électricité consommé, la PAC restitue environ 3 à 4 kWh de chaleur (moins par grand froid).","Plus l'eau de départ est basse (plancher chauffant, radiateurs BT), meilleur est le rendement.","Dégivrage : l'unité extérieure inverse le cycle quelques minutes pour faire fondre le givre ; vapeur et ruissellement sont normaux."]}),
 pacaa:a=>({s:["L'unité extérieure capte les calories de l'air extérieur grâce au fluide frigorigène.","Le compresseur (inverter) comprime le fluide et règle sa vitesse selon le besoin : pas d'arrêts-démarrages permanents.","Le fluide chaud circule dans les liaisons frigorifiques jusqu'à l'unité intérieure : le ventilateur souffle l'air de la pièce à travers l'échangeur chaud.","En été, la vanne 4 voies inverse le cycle : l'unité intérieure absorbe la chaleur de la pièce et l'unité extérieure la rejette dehors (climatisation).","En multi-split, une seule unité extérieure alimente plusieurs unités intérieures, chacune avec sa liaison et sa consigne."],
  k:["Elle chauffe l'air, pas l'eau : l'eau chaude sanitaire se fait à part.","L'air chaud ne passe pas d'une pièce fermée à l'autre : une unité par pièce à chauffer.","Condensats : en froid, l'humidité de l'air se condense sur l'unité intérieure et doit être évacuée (tuyau ou pompe de relevage)."]}),
 clim:a=>FONC.pacaa(a),
 chauffage:a=>{const t=HMULTI()?null:HT[hRoom({p:a.piece,s:+a.surf,t:a.type||"auto"},a).type];
  const T={
   "Panneau rayonnant":["Une résistance chauffe une plaque en façade.","La plaque émet un rayonnement qui chauffe directement les personnes et les parois, comme le soleil.","Le thermostat électronique coupe et relance la résistance pour tenir la consigne."],
   "Inertie fluide":["Une résistance plongée dans un fluide caloporteur (huile ou eau glycolée) le chauffe.","Le fluide circule dans le corps du radiateur et répartit la chaleur sur toute la surface.","Le fluide garde la chaleur après l'arrêt de la résistance : chaleur douce et régulière."],
   "Inertie sèche (céramique, fonte)":["Une résistance chauffe un cœur massif (céramique, fonte, pierre).","Ce cœur stocke la chaleur et la restitue lentement, par rayonnement et convection.","La régulation anticipe : elle chauffe le cœur avant que la pièce ne refroidisse, pour un confort sans à-coups."],
   "Sèche-serviettes":["Une résistance chauffe le fluide des tubes (ou des tubes secs).","Les tubes chauffent la pièce et sèchent le linge posé dessus.","La soufflerie (si présente) envoie de l'air chaud pour une montée en température rapide le matin."],
   "Convecteur":["L'air froid entre par le bas de l'appareil.","Il se réchauffe au contact d'une résistance nue et ressort par le haut.","L'air chaud monte au plafond : chaleur peu homogène et air plus sec."],
   "Plinthe chauffante":["Une résistance chauffe un profilé bas posé au pied du mur.","L'air chaud monte le long du mur ou de la baie vitrée et crée un rideau de chaleur.","Utile là où un radiateur classique ne rentre pas."],
   "Soufflant d'appoint":["Un ventilateur pousse l'air à travers une résistance (souvent céramique).","La pièce chauffe en quelques minutes.","À utiliser en appoint : il ne stocke pas de chaleur."],
   "À accumulation":["La nuit, en heures creuses, des résistances chauffent un bloc de briques réfractaires.","Le bloc stocke la chaleur derrière une isolation.","Le jour, un volet ou un ventilateur libère cette chaleur selon le besoin de la pièce."],
   "Plafond rayonnant / infrarouge":["Un film ou un panneau chauffant est posé au plafond (ou au mur).","Il émet un rayonnement infrarouge qui chauffe les personnes et les objets, pas l'air.","Un thermostat par pièce pilote chaque zone."]};
  return {s:t?T[t.s]:["Chaque radiateur a sa résistance et son thermostat : il chauffe sa pièce indépendamment.","Le fil pilote (noir ou gris) transmet les ordres de la centrale de programmation : confort, éco, hors-gel, arrêt, confort -1 / -2 °C.","Les circuits regroupent les radiateurs selon la puissance (section du câble et calibre du disjoncteur)."],
   k:["Fil pilote : sans signal, le radiateur reste en confort. Le signal passe par le même disjoncteur que l'alimentation.","Le rendement électrique est de 100 % pour tous les types : le confort et la régulation font la différence de consommation.","Raccordement par sortie de câble, jamais sur une prise."]};},
 ecs:a=>a.type==="thermo"?{s:["Une petite pompe à chaleur au-dessus du ballon aspire l'air (local non chauffé ou extérieur par gaines).","Le fluide frigorigène capte les calories de cet air, le compresseur le chauffe.","Le fluide chaud passe dans un serpentin (condenseur) autour ou dans la cuve et chauffe l'eau.","L'air refroidi est rejeté ; une résistance d'appoint prend le relais si l'air est trop froid ou en cas de besoin rapide."],k:["Consomme 2 à 3 fois moins qu'un électrique classique.","Doit rester alimenté en permanence (la programmation gère les heures creuses).","Produit des condensats à évacuer."]}
  :{s:["L'eau froide entre en bas de la cuve par le groupe de sécurité.","Une résistance (blindée dans l'eau, ou stéatite dans un fourreau) chauffe l'eau ; le thermostat coupe à la température réglée (souvent 55 à 60 °C).","L'eau chaude, plus légère, monte et sort par le haut quand on ouvre un robinet ; l'eau froide la remplace par le bas.","Le contacteur jour / nuit autorise la chauffe en heures creuses sur signal du compteur."],k:["Le groupe de sécurité laisse s'échapper un peu d'eau pendant la chauffe : l'eau se dilate en chauffant, c'est normal.","L'anode (magnésium ou ACI) protège la cuve de la corrosion.","Un thermostat de sécurité coupe si la température s'emballe."]},
 vmc:a=>({s:["Le groupe (moteur) installé dans les combles aspire l'air en continu.","L'air vicié est extrait par les bouches des pièces humides : cuisine, salle de bain, WC.","L'air neuf entre par les entrées d'air des menuiseries des pièces sèches (séjour, chambres) et traverse le logement sous les portes.","En hygroréglable, les bouches s'ouvrent plus quand l'humidité monte ; en double flux, l'air neuf est insufflé et préchauffé par l'air extrait dans un échangeur."],
  k:["Elle ne doit jamais être coupée : circuit dédié 2 A.","Ne pas boucher les entrées d'air et garder un passage sous les portes.","Grande vitesse en cuisine pendant la cuisson (commande ou bouche temporisée)."]}),
 pv:a=>({s:["Les cellules des panneaux transforment la lumière en courant continu (DC).","L'onduleur (ou un micro-onduleur sous chaque panneau) le convertit en courant alternatif 230 V synchronisé avec le réseau.","Le courant produit alimente d'abord les appareils en marche dans la maison (autoconsommation).","Le surplus part sur le réseau (revendu) ou dans une batterie ; la nuit, la maison reprend le courant du réseau."],
  k:["L'onduleur se coupe automatiquement si le réseau disparaît (sécurité des techniciens).","Production maximale plein sud, sans ombre ; une ombre sur un panneau peut réduire toute la chaîne (sauf micro-onduleurs ou optimiseurs).","Côté DC, le courant ne se coupe pas en ouvrant un connecteur sous le soleil : sectionneur DC obligatoire.","Depuis juin 2026, le surplus est racheté 1,1 c€/kWh : on dimensionne pour consommer sur place (routeur, EMS, batterie), pas pour revendre."]}),
 onduleur:a=>false?{s:["Le secteur alimente les appareils et charge la batterie de l'onduleur.","Pendant une coupure ou une baisse de tension, l'onduleur bascule sur sa batterie et recrée du 230 V.","Off-line : bascule en quelques millisecondes ; line-interactive : corrige aussi les variations ; on-line : convertit en permanence, sans aucune coupure.","En fin d'autonomie, le logiciel arrête proprement l'ordinateur ou le serveur."],k:["Puissance en VA = W ÷ 0,6 à 0,9, plus 30 % de marge.","Sortie sinusoïdale pure pour les chaudières, moteurs et alimentations exigeantes.","Batterie au plomb : 3 à 5 ans de durée de vie."]}
  :{s:["Les panneaux produisent du courant continu (DC), dont la tension varie avec le soleil et la température.","Le suiveur MPPT de l'onduleur cherche en permanence le point de puissance maximale de chaque chaîne.","L'onduleur transforme le DC en courant alternatif 230 V (ou 400 V) synchronisé avec le réseau.","Hybride : il oriente l'énergie vers la maison, la batterie ou le réseau ; micro-onduleur : la même chose, panneau par panneau."],k:["L'onduleur se coupe tout seul si le réseau disparaît (découplage, sécurité des agents).","Un onduleur chauffe : local ventilé, jamais en plein soleil ni dans des combles fermés.","Garantie souvent 10 à 12 ans pour un string, 20 à 25 ans pour un micro-onduleur : c'est l'élément qu'on remplace dans la vie d'une installation."]},
 prot:a=>({s:["Le disjoncteur de branchement (abonnement) coupe tout le logement en cas de dépassement de puissance.","Les interrupteurs différentiels 30 mA comparent le courant qui part (phase) et celui qui revient (neutre) : une différence = fuite vers la terre, donc coupure pour protéger les personnes.","Les disjoncteurs divisionnaires protègent chaque circuit contre les surcharges (thermique) et les courts-circuits (magnétique) : leur calibre dépend de la section du câble.","Le parafoudre dérive vers la terre les surtensions d'orage."],
  k:["Un différentiel ne protège pas le câble : il faut toujours un disjoncteur en aval.","Type AC, A, F, B : selon les appareils (électronique, variateurs, recharge VE).","La terre est indispensable : sans elle, le différentiel ne déclenche qu'au contact."]}),
 irve:a=>({s:["La borne reçoit le 230 V (ou 400 V) de son circuit dédié protégé par son propre différentiel.","Elle dialogue avec la voiture par le câble (fil pilote de charge) : elle vérifie la connexion et la terre, puis annonce le courant disponible.","Le chargeur embarqué dans la voiture transforme l'alternatif en continu pour la batterie.","La gestion de puissance (TIC du compteur, délestage) baisse la charge si la maison consomme beaucoup, pour éviter de disjoncter."],
  k:["La puissance réelle dépend aussi du chargeur de la voiture (beaucoup de voitures sont limitées à 7,4 kW en monophasé).","Prise renforcée 3,7 kW : solution simple pour de petits trajets.","Au-delà de 3,7 kW : installateur qualifié IRVE."]}),
 plancheau:a=>({s:["Le générateur (PAC, chaudière) chauffe l'eau à basse température, 30 à 45 °C.","Le collecteur répartit l'eau dans des boucles de tube noyées dans la chape ; un débitmètre par boucle règle le débit.","Le thermostat de chaque pièce ouvre ou ferme sa tête électrothermique sur le collecteur.","Le sol rayonne une chaleur douce ; sa surface ne dépasse pas 28 °C."],k:["Très économe avec une PAC : basse température = meilleur rendement.","Inertie forte : programmer à l'avance, éviter les grosses baisses de consigne.","Équilibrer les débits boucle par boucle selon les longueurs."]}),
 plancher:a=>({s:["Des câbles, une trame ou un film chauffant sont posés sous le revêtement (dans la chape en neuf, sous carrelage ou parquet en rénovation).","Le courant chauffe ces éléments par effet Joule ; la chaleur monte par le sol.","Le thermostat mesure la température de la pièce et celle du sol (sonde) et limite la température de surface.","La liaison froide relie l'élément chauffant au thermostat par une boîte de raccordement."],
  k:["Chaleur très homogène, pieds au chaud, pas d'appareil visible.","Montée en température lente en neuf (chape) : programmer à l'avance.","Mesurer la résistance et l'isolement avant et après la pose."]}),
 eclairage:a=>({s:["L'interrupteur (ou le détecteur) coupe la phase vers le point lumineux.","Le fil de retour amène la phase au luminaire quand l'interrupteur est fermé ; le neutre et la terre vont directement au luminaire.","La LED transforme le courant en lumière via un driver (alimentation électronique), avec très peu de chaleur.","Le variateur modifie l'énergie envoyée au driver : la LED doit être « dimmable »."],
  k:["Flux en lumens (lm), couleur en kelvins (K), rendu des couleurs en IRC.","Ruban LED : alimentation 12/24 V entre le 230 V et le ruban.","Boîte DCL : raccordement normalisé et décrochage facile du luminaire."]}),
 appareillage:a=>({s:["Prise : la phase, le neutre et la terre arrivent sur les bornes ; la terre est reliée à la broche de la prise.","Interrupteur simple : il coupe la phase vers la lampe.","Va-et-vient : deux interrupteurs reliés par deux navettes ; chacun bascule la phase d'une navette à l'autre.","Télérupteur : chaque appui sur un bouton-poussoir envoie une impulsion à la bobine, qui change l'état du contact (allumé / éteint).","Volet roulant : l'inter envoie la phase sur le fil montée ou descente du moteur ; les fins de course arrêtent le moteur."],
  k:["Éclips de protection obligatoires sur les prises (protection enfants).","Une prise double compte pour 2 socles, une triple pour 3.","La prise commandée compte comme un point d'éclairage."]}),
 eclco:a=>({s:["L'émetteur (interrupteur connecté, commande sans fil, appli ou voix) envoie un ordre.","Le récepteur (micromodule) placé derrière l'interrupteur ou au point lumineux coupe ou alimente la lampe en 230 V.","Avec une box, l'ordre peut venir du smartphone, d'un horaire ou d'un capteur ; le récepteur renvoie son état."],
  k:["Avec neutre : le module est alimenté en permanence. Sans neutre : il s'alimente à travers la lampe, d'où le compensateur pour les petites LED.","Variation : récepteur variateur + ampoule dimmable.","Un protocole par box : X3D (Delta Dore), Zigbee (Legrand with Netatmo), io / RTS (Somfy)."]}),
 priseco:a=>({s:["La prise connectée contient un relais commandé par radio.","Elle coupe ou alimente l'appareil branché selon l'appli, un horaire ou un scénario.","Les modèles avec mesure renvoient la consommation de l'appareil."],
  k:["Limite d'une prise 16 A : 3 680 W.","Radiateur : sortie de câble fil pilote connectée, pas une prise.","Chauffe-eau : jamais sur une prise."]}),
 voletco:a=>({s:["Le moteur filaire a deux phases : une pour monter, une pour descendre.","Le récepteur envoie la phase sur l'une ou l'autre selon l'ordre reçu.","La box ou la télécommande multicanal commande un volet, un groupe ou tous les volets."],
  k:["Récepteur choisi selon le courant du moteur (1 A ≈ 30 Nm, 2 A ≈ 80 Nm sur Tyxia).","Moteur radio d'origine (RTS, io) : rester dans la marque.","io et X3D renvoient la position du volet, RTS non."]}),
 domobox:a=>({s:["La box relie les produits radio de la maison à Internet et à l'appli.","Une automatisation associe un déclencheur, une condition facultative et des actions.","Exemple : au coucher du soleil (déclencheur), si personne n'est là (condition), fermer les volets et allumer l'entrée (actions)."],
  k:["Déclencheurs : heure, soleil, capteur, géolocalisation, bouton, voix.","Une seule marque de box pour toute la maison.","Liaison RJ45 à la box Internet : plus fiable que le Wi-Fi."]}),
 portailco:a=>({s:["L'armoire de commande de l'automatisme attend une impulsion pour ouvrir ou fermer.","Le micromodule à contact sec ferme brièvement ce contact, comme un bouton-poussoir.","La box ou la passerelle envoie l'ordre depuis le smartphone."],
  k:["Contact sec = libre de potentiel : pas de 230 V sur l'entrée de commande.","Photocellules et clignotant assurent la sécurité.","Came Connect Line : pilotage cloud par la passerelle CONNECT GW."]}),
 regul:a=>({s:["La centrale (ou le gestionnaire d'énergie) envoie des ordres aux appareils : par fil pilote, radio ou Wi-Fi.","Les radiateurs passent en confort, éco ou hors-gel selon les plages horaires et les pièces.","Le délesteur mesure la consommation (tore ou TIC du compteur) et coupe un instant les circuits non prioritaires quand on approche de la puissance de l'abonnement.","Les capteurs et l'application affichent les consommations par usage."],
  k:["Fil pilote : ordres par demi-alternances du 230 V sur un fil supplémentaire.","Le délestage évite de prendre un abonnement plus puissant.","Le routeur solaire envoie le surplus photovoltaïque vers le chauffe-eau."]}),
 cables:a=>({s:["La section (mm²) fixe le courant que le câble supporte sans chauffer ; le disjoncteur est calibré pour la protéger.","La désignation donne l'usage : H07V-U = fil seul sous conduit ; U1000 R2V = câble rigide pour encastré, apparent ou enterré sous fourreau ; H07RN-F = souple pour appareil mobile.","G = avec un conducteur vert-jaune (terre), X = sans.","Le conduit (ICTA, IRL, TPC) protège les fils et permet de les remplacer."],
  k:["Câble long : la chute de tension peut imposer une section supérieure.","Enterré : TPC rouge + grillage avertisseur.","Courants faibles (RJ45) : jamais dans la même gaine que le 230 V."]}),
 robinet:a=>({s:["Mitigeur : une cartouche céramique mélange l'eau chaude et l'eau froide ; le levier règle le débit (haut / bas) et la température (gauche / droite).","Thermostatique : une cartouche à cire ou bilame ajuste seule le mélange pour garder la température choisie, même si la pression varie.","Butée à 38 °C : sécurité anti-brûlure, à dépasser volontairement.","Mélangeur : deux robinets séparés, réglage manuel."],
  k:["Fuite au bec ou dur à manœuvrer : souvent la cartouche (relever son diamètre).","Pression trop forte : réducteur de pression.","Calcaire : nettoyer filtres et brise-jet."]}),
 wc:a=>({s:["Le réservoir se remplit par le robinet flotteur, qui coupe l'eau quand le niveau est atteint.","Appuyer sur la commande soulève le mécanisme de chasse (simple ou double débit) : l'eau du réservoir vide la cuvette.","Le siphon intégré à la cuvette garde une garde d'eau contre les odeurs.","Suspendu : le réservoir est caché dans le bâti-support, fixé au sol et au mur. Broyeur : une pompe broie et refoule les eaux usées dans un petit tube."],
  k:["Fuite permanente dans la cuvette : joint de clapet ou robinet flotteur.","Évacuation Ø 100 avec pente.","Broyeur : réservé aux cas où l'évacuation gravitaire est impossible."]}),
 douche:a=>({s:["L'eau tombe sur le receveur (ou la chape en pente de la douche à l'italienne) et s'écoule vers la bonde ou le caniveau.","Le siphon garde une garde d'eau contre les odeurs, puis l'eau rejoint l'évacuation Ø 40 avec une pente.","Sous carrelage, le SPEC (système de protection à l'eau) empêche l'eau de traverser vers le support.","Les joints silicone ferment les angles et les jonctions."],
  k:["Douche à l'italienne : pente de 1 à 2 % vers l'écoulement.","Hauteur disponible sous le receveur = choix du siphon.","Joint noirci : le refaire avant que l'eau ne s'infiltre."]}),
 raccords:a=>({s:["Un raccord assure la continuité étanche entre deux tubes ou entre un tube et un appareil.","Compression : un écrou serre une olive (ou une bague) sur le tube ; démontable.","Sertissage : une mâchoire écrase la douille du raccord sur le tube ; définitif.","Glissement : une bague glisse sur le tube évasé ; brasure : l'alliage fondu remplit l'espace entre tube et raccord par capillarité.","Passerelle : un raccord conçu pour relier deux matériaux différents (cuivre / PER, multicouche / fileté)."],k:["Filetages : 15×21 = 1/2\", 20×27 = 3/4\", 26×34 = 1\".","Un raccord démontable doit rester accessible.","Couper d'équerre, ébavurer, insérer à fond."]}),
 vannes:a=>({s:["La vanne 1/4 de tour contient une sphère percée : ouverte, le trou est dans l'axe ; fermée, la sphère tourne et bloque le passage.","La nourrice (collecteur) répartit l'eau vers chaque pièce par un tube dédié, avec une vanne par départ.","Le compteur divisionnaire mesure le volume d'eau consommé sur un réseau secondaire.","Le robinet incongelable ferme à l'intérieur du mur, au chaud : l'eau du corps se vide à la fermeture."],k:["Vanne générale accessible après le compteur.","Une vanne par appareil.","Manœuvrer les vannes au moins une fois par an."]}),
 traitement:a=>({s:["Adoucisseur : la résine retient le calcium et le magnésium et libère du sodium ; quand elle est saturée, elle se régénère avec la saumure (sel + eau).","Filtre à tamis : arrête les particules ; on le lave par purge.","Charbon actif : retient le chlore, les goûts et certaines molécules.","Osmose inverse : une membrane très fine ne laisse passer presque que l'eau."],k:["TH en °f : 1 °f = 10 mg/L de carbonate de calcium.","Sortie d'adoucisseur réglée à 8-15 °f.","Garder un robinet d'eau non adoucie pour la boisson."]}),
 gaz:a=>({s:["La bouteille contient du gaz liquéfié sous pression ; le détendeur abaisse cette pression à celle de l'appareil.","Butane : 28 mbar, propane : 37 mbar, gaz naturel : environ 20 mbar au réseau.","Le flexible relie le détendeur ou le robinet de commande à l'appareil.","L'inverseur passe d'une bouteille vide à une pleine sans coupure."],k:["Butane à l'intérieur, propane à l'extérieur.","Joints neufs à chaque démontage.","Recherche de fuite à l'eau savonneuse, jamais à la flamme."]}),
 exterieur:a=>({s:["Récupération : la pluie descend par la gouttière, passe un filtre et remplit une cuve ; le trop-plein part à l'exutoire.","Pompe de relevage : un flotteur la démarre quand l'eau atteint le niveau haut, un clapet empêche le retour.","Gouttière : collecte la pluie du toit et l'envoie dans les descentes.","Robinet extérieur : le clapet anti-retour empêche l'eau du tuyau de revenir dans le réseau."],k:["Eau de pluie : réseau séparé, jamais relié à l'eau potable.","Purger les points extérieurs avant l'hiver.","Pompe : choisir sur la courbe débit / hauteur."]}),
 etancheite:a=>({s:["Filetage conique (R) : l'étanchéité se fait dans le filet, avec filasse + pâte, fil téflonné ou résine.","Filetage cylindrique (G) + écrou : c'est le joint plat qui étanche.","Résine anaérobie : elle durcit dans le filetage, à l'abri de l'air.","Silicone : joint de finition, souple, imperméable ; il ne tient pas la pression."],k:["Jamais de filasse sur un raccord à joint plat.","Gaz : produits certifiés NF EN 751.","Enrouler dans le sens du vissage."]}),
 alim:a=>({s:["L'eau arrive du compteur sous pression (souvent 3 à 4 bar).","Un réducteur de pression la ramène vers 3 bar si besoin ; une nourrice (collecteur) la distribue vers chaque point d'eau.","Le chauffe-eau produit l'eau chaude, distribuée par un second réseau.","Les tubes (PER, multicouche, cuivre) et leurs raccords (glissement, sertissage, compression, brasure) relient le tout."],
  k:["Repérer eau froide (bleu) et eau chaude (rouge).","Une vanne d'arrêt par point d'eau facilite les réparations.","Multicouche : sertir avec les bonnes mâchoires."]}),
 evac:a=>({s:["Les eaux usées s'écoulent par gravité dans des tubes PVC.","Chaque appareil a un siphon qui garde une garde d'eau contre les odeurs.","Les branchements rejoignent la chute (descente verticale) puis le réseau ou la fosse.","La ventilation primaire (en toiture) évite le désiphonage et les glouglous."],
  k:["Pente régulière (environ 1 à 3 cm/m).","Diamètres : Ø 32 lavabo, Ø 40 évier / douche / baignoire, Ø 100 WC.","Collage : décaper, encoller, emboîter sans tourner."]}),
 protec:a=>({s:["Réducteur de pression : un ressort et une membrane abaissent la pression d'entrée à la valeur réglée.","Adoucisseur : la résine échange le calcaire contre du sodium ; elle se régénère avec du sel.","Filtre : une cartouche ou un tamis retient sable et particules.","Disconnecteur / clapet : empêche l'eau d'une installation (chauffage, arrosage) de revenir dans le réseau d'eau potable."],
  k:["Repère de pression au robinet : environ 3 bar.","Changer les cartouches de filtre régulièrement.","Remplissage du chauffage : disconnecteur obligatoire."]}),
 mesure:a=>({s:["VAT (vérificateur d'absence de tension) : il confirme qu'un circuit est hors tension avant d'intervenir, avec auto-test.","Multimètre : mesure tension, continuité, résistance ; la pince ampèremétrique mesure le courant sans couper le fil.","Contrôleur d'isolement : envoie une tension (500 V) et mesure la résistance entre conducteurs et terre.","Telluromètre / boucle de terre : mesure la résistance de la prise de terre."],
  k:["Catégorie CAT III / CAT IV : selon l'endroit où l'on mesure (tableau, branchement).","VAT : tester avant et après la mesure.","Un multimètre ne remplace pas un VAT."]}),
 outils:a=>({s:["Outillage isolé 1000 V (VDE) : manches isolés testés pour travailler près des pièces sous tension.","Pince à dénuder et pince à sertir : préparent les conducteurs et posent les embouts.","Perforateur et rainureuse : saignées et percements dans la maçonnerie.","Aiguille tire-fil : fait passer les fils dans les gaines."],
  k:["Logo double triangle 1000 V sur l'outillage isolé.","Embout de câblage sur les fils souples.","Aspiration de la poussière à la rainureuse."]}),
 fixation:a=>({s:["Une cheville s'expanse ou se noue dans le support pour transmettre la charge.","Plein (béton, brique pleine) : cheville à expansion ou nylon.","Creux (placo, brique creuse) : cheville métallique à expansion ou à bascule qui se déploie derrière la paroi.","Charges lourdes : scellement chimique (résine) qui colle la tige au support."],
  k:["Le support décide de la cheville, la charge de sa taille.","Diamètre de perçage = diamètre de la cheville.","Ancrages structurels : chevilles avec évaluation technique européenne (ETE)."]}),
 carrelage:a=>({s:["La colle (mortier-colle C1, C2…) fixe le carreau au support ; C2 = adhérence renforcée.","Le joint ferme l'espace entre les carreaux ; hydrofuge en zone humide.","Le SPEC (résine ou natte) rend le support étanche sous le carrelage des douches.","Le mastic silicone traite les angles et jonctions qui bougent."],
  k:["Double encollage pour grands formats.","Respecter le temps de séchage avant les joints.","Silicone sanitaire anti-moisissure en salle de bain."]}),
 epielec:a=>({s:["Gants isolants classés selon la tension (classe 00 : 500 V, classe 0 : 1000 V) : ils isolent la main.","Écran facial anti-arc : protège le visage d'un arc électrique (court-circuit).","Vêtements et chaussures isolants complètent la protection.","Tapis et nappes isolantes isolent l'opérateur du sol ou des pièces voisines."],
  k:["Vérifier les gants (gonflage) avant chaque usage.","EPI adaptés à l'habilitation et à la tâche.","Les EPI ne remplacent pas la consignation."]}),
 epichantier:a=>({s:["Casque : protège des chocs et chutes d'objets.","Lunettes et masque : protègent des projections et des poussières (FFP2 / FFP3).","Gants de manutention, chaussures de sécurité (S1P, S3) et protections auditives complètent l'équipement.","Gilet haute visibilité sur les zones de circulation."],
  k:["Masque FFP3 pour les poussières fines (perçage béton, plâtre).","Changer les protections usées.","Bouchons ou casque antibruit au-delà de 80 dB."]}),
 pdce:a=>({s:["Résistance : chauffe l'eau ou le fluide ; mesurer sa valeur ohmique pour savoir si elle est HS.","Thermostat : coupe la chauffe à la température réglée ; un thermostat de sécurité coupe en cas d'emballement.","Anode : se dissout à la place de la cuve pour la protéger de la corrosion.","Groupe de sécurité : limite la pression (7 bar) et évacue l'eau de dilatation."],
  k:["Relever la marque, le modèle et la référence avant de commander.","Couper le courant et vidanger avant de changer une résistance.","Joint de bride neuf à chaque ouverture."]}),
 com:a=>({s:["Le coffret de communication (GTL) centralise l'arrivée opérateur : fibre (PTO) ou cuivre (DTIo).","La box internet se branche dans le coffret ; ses sorties RJ45 alimentent le brassage.","Chaque prise RJ45 des pièces est reliée au coffret par son propre câble (câblage en étoile).","Des cordons de brassage relient chaque prise à la box ou au switch ; le module TV distribue l'antenne sur les prises désignées."],
  k:["Grade 2TV minimum en logement neuf (catégorie 6, 2 TV).","100 m maximum entre le coffret et une prise RJ45.","Pas de courant fort dans les mêmes gaines que le réseau."]}),
 pdsan:a=>({s:["Cartouche : cœur du mitigeur, elle règle débit et température ; elle se change sans changer le robinet.","Joints et clapets : assurent l'étanchéité des robinets et mécanismes de chasse.","Robinet flotteur et mécanisme de chasse : remplissent et vident le réservoir de WC.","Flexibles : relient le robinet aux arrivées d'eau."],
  k:["Apporter l'ancienne pièce au comptoir ou relever ses cotes.","Diamètres de cartouche courants : 35 et 40 mm.","Couper l'eau avant le démontage."]})
};
EP_FONC();
Object.assign(FONC,{portail:a=>({s:["Coulissant : le moteur, fixé au sol, entraîne un pignon qui engrène dans la crémaillère vissée en bas du portail ; le portail roule sur son rail.","Le jeu de ≈ 2 mm entre pignon et crémaillère évite que le poids du portail porte sur le moteur.","Les fins de course (aimants ou cames) indiquent au moteur où s'arrêter ; l'électronique détecte les obstacles par la surintensité.","Battant : deux moteurs (bras, vérins ou enterrés) poussent chaque vantail ; la carte décale les vantaux pour qu'ils se croisent bien.","Sécurité : le feu prévient du mouvement, les photocellules arrêtent ou inversent la fermeture si le faisceau est coupé."],k:["Module crémaillère = module pignon.","Jamais de suppression des sécurités.","Débrayage manuel en cas de coupure."]})});
Object.assign(FONC,{vdi:a=>({s:["Câble RJ45 : 4 paires de fils torsadées ; la torsade annule les perturbations, et le Gigabit utilise les 4 paires en même temps.","La catégorie fixe la fréquence maxi : cat. 5e 100 MHz (1 Gbit/s), cat. 6 250 MHz (1 Gbit/s, TV TNT), cat. 6a 500 MHz (10 Gbit/s).","Le blindage (F = feuillard, S = tresse) protège des parasites ; U/UTP = sans blindage, F/UTP = écran global, F/FTP = écran global + écran par paire.","Coaxial : une âme en cuivre au centre, un isolant, un blindage (feuillard + tresse) et une gaine ; impédance 75 Ω pour la TV.","Le grade de la norme NF C 15-100 décrit tout le système (coffret + câble + prises) : Grade 2TV = réseau 1 Gbit/s + TV TNT, Grade 3TV = 10 Gbit/s + TV satellite."],k:["Grade 2TV minimum en neuf, câble cat. 6.","90 m de câble fixe maximum par liaison RJ45.","Coaxial TV : 75 Ω, connecteurs F."]})});
Object.assign(FONC,{
 chaudiere:a=>({s:["Le brûleur chauffe l'eau du circuit dans un échangeur ; le circulateur l'envoie vers les radiateurs ou le plancher.","Condensation : les fumées refroidies sous ≈ 55 °C condensent et rendent leur chaleur ; d'où des condensats acides à évacuer.","Une vanne 3 voies bascule la chaleur entre le chauffage et l'eau chaude sanitaire.","La sécurité : soupape 3 bar, vase d'expansion, contrôle de flamme et de pression."],k:["Neuf : gaz et fioul exclus en chauffage principal.","Fioul seul interdit en remplacement depuis 07/2022.","Entretien annuel obligatoire."]}),
 radeau:a=>({s:["L'eau chaude traverse le radiateur et cède sa chaleur par convection et rayonnement.","Le robinet thermostatique ferme progressivement quand la pièce atteint la consigne.","Le té de réglage, au retour, équilibre les débits entre radiateurs.","La puissance dépend de l'écart entre la température de l'eau et celle de la pièce : en basse température, il faut plus de surface."],k:["Puissance au régime réel.","Purger en début de saison.","Désembouer une installation ancienne."]}),
 chaufferie:a=>({s:["Vase d'expansion : une membrane sépare l'eau d'un coussin d'azote qui absorbe la dilatation.","Ballon tampon : réserve d'eau qui stabilise le fonctionnement du générateur.","Pot à boues magnétique : piège les particules et la magnétite au retour.","Disconnecteur : empêche l'eau de chauffage de revenir dans le réseau d'eau potable au remplissage."],k:["Soupape 3 bar.","Pression à froid 1 à 1,5 bar en maison.","Gonflage du vase vide d'eau."]}),
 piscine:a=>({s:["La pompe aspire l'eau (skimmers, bonde de fond), la pousse dans le filtre puis la renvoie par les refoulements.","Le filtre retient les impuretés ; on le nettoie par contre-lavage (sable) ou à l'eau (cartouche).","Le désinfectant (chlore, sel par électrolyse, brome) tue bactéries et algues ; le pH conditionne son efficacité.","La pompe à chaleur de piscine se branche en by-pass sur le refoulement."],k:["Recycler le volume en ≈ 4 h.","pH 7,0 à 7,4.","Électricité : 30 mA, TBTS, liaison équipotentielle."]}),
 supportage:a=>({s:["Les colliers tiennent les tubes à intervalles réguliers pour éviter flèche et vibrations.","Point fixe : bloque le tube ; colliers coulissants : laissent la dilatation se faire.","Les colliers isophoniques intègrent un caoutchouc qui coupe la transmission des bruits.","Rails et tiges filetées : supportent plusieurs réseaux sur une même ligne."],k:["Écartement selon matériau et diamètre.","Dilatation libre entre deux points fixes.","Fixation adaptée au support."]}),
 baignoire:a=>({s:["Le vidage associe la bonde, le trop-plein et la commande d'ouverture.","Le trop-plein évite le débordement en renvoyant l'eau vers l'évacuation.","Le mitigeur thermostatique bain-douche bascule entre bec et douchette avec un inverseur."],k:["Évacuation Ø 40.","Volumes électriques autour de la baignoire.","Silicone sur baignoire remplie."]}),
 vasque:a=>({s:["Le meuble cache siphon, flexibles et robinets d'arrêt.","Une vasque à poser surélève le bassin : le mitigeur doit être plus haut ou mural.","La bonde clic-clac s'ouvre et se ferme par simple pression."],k:["Plan à 85–90 cm.","Siphon gain de place.","Mitigeur adapté à la vasque."]}),
 broyeur:a=>({s:["Un pressostat détecte la montée de l'eau dans la cuve et démarre le moteur.","Des lames broient les matières, puis la pompe refoule par un petit diamètre.","Un clapet anti-retour empêche l'eau de redescendre ; un évent avec filtre laisse sortir l'air."],k:["Seulement si la gravité est impossible.","Autorisation selon le règlement sanitaire.","Détartrer régulièrement."]}),
 detection:a=>({s:["Un capteur infrarouge détecte les mains et ouvre une électrovanne.","L'eau s'arrête dès que les mains s'éloignent, ou après une durée maximale.","Le module fonctionne sur pile ou sur transformateur en très basse tension."],k:["Filtre avant l'électrovanne.","Portée réglable.","Eau mitigée en amont."]}),
 pmr:a=>({s:["Supprimer les ressauts (douche de plain-pied) évite de lever le pied.","Les barres d'appui donnent un point d'appui pour s'asseoir, se relever et se déplacer.","Le mitigeur thermostatique limite la température et évite les brûlures."],k:["Barres fixées dans un support porteur.","Sol antidérapant.","MaPrimeAdapt' : dossier avant travaux."]}),
 exapiece:a=>({s:["Le client donne la référence de l'appareil, des photos ou une vue éclatée.","L'équipe technique identifie la pièce, si besoin avec la documentation du fabricant.","La commande et le suivi passent par un seul interlocuteur."],k:["Plaque signalétique d'abord.","Réponse sous 24 h ouvrées.","Service gratuit."]})
});
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const SR_STOP=new Set("le la les l de du des d un une uns au aux a en et ou pour par sur sous avec sans qui que quoi qu ne pas plus est sont j je ai il elle on y ma mon mes ta ton ses son sa ce cet cette ces se s c n m t comment quel quelle quels faut fait faire mettre peut veux voudrais besoin cherche chez".split(" "));
const SR_SYN={cumulus:["chauffe-eau","ballon"],ballon:["chauffe-eau"],plombs:["disjoncteur","fusible"],plomb:["plomb","disjoncteur","fusible"],fusible:["fusible","disjoncteur"],dehors:["exterieur","etanche"],jardin:["exterieur"],terrasse:["exterieur"],garage:["exterieur","garage"],exterieure:["exterieur"],"machine":["lave-linge","lave-vaisselle"],laver:["lave-linge","lave-vaisselle"],linge:["lave-linge","seche-linge"],suspension:["luminaire","eclairage","dcl"],lustre:["luminaire","eclairage"],lampe:["ampoule","eclairage","luminaire"],fuit:["fuite"],fuite:["fuite","goutte"],goutte:["fuite","goutte"],gs:["groupe de securite"],atr:["thermostatique","mitigeur"],borne:["recharge","irve"],voiture:["recharge","irve"],vehicule:["recharge","irve"],recharge:["recharge","irve"],clim:["climatisation","pac air/air","clim"],climatiseur:["climatisation","clim"],condensats:["condensat"],condensat:["condensat"],nourrice:["nourrice","collecteur"],collecteur:["collecteur","nourrice"],saute:["saute","sautent","declenche","disjoncter"],sautent:["saute","declenche","disjoncter"],declenche:["saute","declenche"],chauffe:["chauffe-eau","chauffage","chauffe"],radiateur:["radiateur","chauffage"],wc:["wc","toilette","bati"],toilettes:["wc","toilette"],chiotte:["wc"],evier:["evier","evacuation"],bouche:["bouche","bouchon","engorge"],bouchee:["bouche","bouchon","engorge"],odeur:["odeur","siphon"],prise:["prise"],prises:["prise"],inter:["interrupteur"],tableau:["tableau","differentiel","disjoncteur"],differentiel:["differentiel","id "],pv:["photovoltaique","panneau","onduleur"],solaire:["photovoltaique","solaire","panneau"],portail:["portail","motorisation"],volet:["volet"],gaz:["gaz"],chaudiere:["chaudiere"],pression:["pression"],eau:["eau"],chaude:["chaude"],froide:["froide","froid"],froid:["froid","froide"],bruit:["bruit","claque","siffle"],fibre:["fibre","rj45","box"],internet:["rj45","box","fibre"],tv:["tv","antenne","coaxial"],thermostat:["thermostat"],vmc:["vmc","ventilation"]};
function srTerms(w){if(SR_SYN[w])return SR_SYN[w];return w.length>=6?[w,w.slice(0,w.length>=8?6:5)]:[w];}
const SR_KW={appareillage:"exterieur etanche ip44 ip55 jardin terrasse",eclairage:"suspension lustre plafonnier applique",ecs:"cumulus ballon",prot:"plombs fusible disjoncteur",irve:"voiture vehicule electrique",clim:"climatiseur",pacaa:"clim climatiseur"};
Object.assign(FONC,{
 sdbelec:a=>({s:["La salle de bain est découpée en volumes autour de la baignoire ou de la douche : plus on est près de l'eau, plus les appareils autorisés sont protégés.","Volume 0 : dans le bac ; volume 1 : au-dessus, jusqu'à 2,25 m ; volume 2 : une bande de 0,60 m autour.","La TBTS (12 V) est fournie par un transformateur de sécurité placé hors volumes : même en cas de défaut, la tension reste sans danger.","La classe II (double isolation) se passe de terre ; l'indice IP (IPX4, IPX5, IPX7) indique la résistance aux projections ou à l'immersion.","Le différentiel 30 mA coupe le courant dès qu'une fuite passe par le corps ; la liaison équipotentielle met toutes les parties métalliques au même potentiel."],k:["Prises 16 A et interrupteurs : hors volumes.","Volume 2 : classe II IPX4.","30 mA sur tous les circuits."]}),
 terre:a=>({s:["La prise de terre (piquet ou boucle en fond de fouille) relie l'installation au sol.","Le conducteur de terre amène cette terre à la borne principale du tableau, en passant par la barrette de coupure.","Chaque circuit porte un conducteur vert / jaune jusqu'aux prises et appareils de classe I.","En cas de défaut, le courant de fuite part à la terre : le différentiel le détecte et coupe.","La résistance de terre doit être assez basse pour que la tension de contact reste sous 50 V."],k:["R ≤ 50 V ÷ IΔn.","Barrette de coupure accessible.","Liaison équipotentielle principale 6 mm²."]}),
 incendie:a=>({s:["Le détecteur optique contient une chambre sombre traversée par un faisceau lumineux.","La fumée qui entre diffuse la lumière vers une cellule : l'alarme sonne à 85 dB.","Les détecteurs interconnectés se préviennent par radio : tous sonnent en même temps.","Le détecteur de CO mesure le gaz par une cellule électrochimique : le CO est inodore et mortel."],k:["NF EN 14604 obligatoire.","Au plafond, dans le couloir.","Test mensuel."]}),
 alarme:a=>({s:["La centrale surveille les détecteurs (mouvement, ouverture) quand le système est armé.","Le détecteur infrarouge voit la chaleur d'un corps qui se déplace ; le détecteur d'ouverture est un aimant et un contact.","À l'intrusion, la centrale déclenche les sirènes et prévient (application, télésurveillance).","L'autoprotection déclenche aussi l'alarme si on ouvre ou arrache un appareil."],k:["Détecteurs loin des sources de chaleur.","Sirène extérieure : 3 minutes maxi.","NF&A2P si l'assureur l'exige."]}),
 interphone:a=>({s:["La platine de rue capte le son (et l'image) et appelle le poste intérieur.","En 2 fils, l'alimentation, le son et l'image passent sur la même paire de conducteurs.","Depuis le poste, un bouton alimente la gâche (12 V) ou ferme un contact sec qui ouvre le portail motorisé.","En Wi-Fi, l'appel est renvoyé sur le téléphone par la box."],k:["2 fils non polarisés.","Gaine séparée du 230 V.","Contact sec pour le portail."]}),
 cuisine:a=>({s:["L'évier se vide par la bonde à panier (Ø 90), puis le siphon garde une garde d'eau contre les odeurs.","Le siphon à piquage reçoit aussi le tuyau de vidange du lave-vaisselle.","Le mitigeur reçoit l'eau froide et l'eau chaude par deux flexibles, après deux robinets d'arrêt.","Le robinet de machine à laver a un clapet qui empêche l'eau de la machine de revenir dans le réseau."],k:["Évacuation Ø 40.","Clapet anti-retour pour les machines.","Robinet basse pression avec un chauffe-eau sous évier ouvert."]}),
 cuivre:a=>({s:["La brasure est un métal d'apport qui fond à plus basse température que le cuivre et remplit le jeu entre le tube et le raccord par capillarité.","Brasure tendre (moins de 450 °C) : étain ; brasure forte (plus de 450 °C) : cuivre-phosphore ou argent.","Le décapant (ou le flux) nettoie le métal pendant la chauffe pour que la brasure accroche.","Le sertissage écrase le raccord sur le tube avec une pince : pas de flamme, joint torique intégré."],k:["Gaz et frigo : brasure forte.","Compression : toujours accessible.","Pas de galva après du cuivre."]}),
 relevage:a=>({s:["L'eau arrive dans une cuve ou un puisard.","Quand le niveau monte, le flotteur démarre la pompe.","La pompe refoule l'eau plus haut, vers le réseau d'évacuation.","Le clapet anti-retour empêche l'eau du tuyau de redescendre à l'arrêt."],k:["Clapet anti-retour.","30 mA et prise étanche.","Eaux-vannes : station ventilée."]}),
 solaire:a=>({s:["Les capteurs chauffent un liquide antigel qui circule en circuit fermé.","La régulation compare la température des capteurs et du ballon : elle lance le circulateur quand les capteurs sont plus chauds.","Le liquide cède sa chaleur à l'eau du ballon par un serpentin.","Quand le soleil ne suffit pas, l'appoint (résistance ou chaudière) chauffe le haut du ballon."],k:["≈ 1 m² de capteur par personne.","Mitigeur thermostatique en sortie.","Installateur QualiSol."]})
});
Object.assign(SR_KW,{sdbelec:"salle de bain sdb volume ip44 ipx4 classe 2 spot rasoir electricite douche",terre:"piquet terre barrette coupure fond de fouille equipotentielle lep cuivre nu",incendie:"daaf detecteur fumee co monoxyde incendie",alarme:"alarme intrusion detecteur mouvement sirene telesurveillance",interphone:"visiophone interphone portier gache sonnette carillon",cuisine:"evier bonde vidage mitigeur evier siphon lave vaisselle",cuivre:"cuivre brasure soudure brasage chalumeau etain sertir olive",relevage:"pompe relevage vide cave puisard poste relevage",solaire:"solaire thermique cesi capteur ballon solaire"});
Object.assign(SR_KW,{prot:(SR_KW.prot||"")+" diff inter diff id interdiff differentiel disj disjoncteur tableau electrique coffret peigne",irve:(SR_KW.irve||"")+" wallbox borne ve recharge",wc:"geberit bati suspendu cuvette",evac:"nicoll pvc evacuation",alim:"per multicouche alimentation eau",douche:"receveur paroi italienne"});
const TVR=(id,n)=>[n,`https://www.tereva.fr/${id}-${n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}`];
const TV_RAYON={
 robinet:[TVR("C-150474","Robinetterie")],wc:[TVR("C-150475","WC")],douche:[TVR("C-150550","Receveur de douche"),TVR("C-150547","Paroi de douche")],baignoire:[TVR("C-150443","Bain")],vasque:[TVR("C-150471","Meuble de salle de bains et céramique")],broyeur:[TVR("C-150711","Broyeur WC")],pmr:[TVR("C-442364","PMR")],cuisine:[TVR("C-150477","Cuisine"),TVR("C-150818","Vidage évier")],
 alim:[TVR("C-150526","Tubes et couronnes")],raccords:[TVR("C-150444","Raccords de plomberie")],cuivre:[TVR("C-150540","Tube et couronne cuivre"),TVR("C-150446","Raccord cuivre"),TVR("C-151379","Brasure et décapant")],vannes:[TVR("C-150529","Vannes plomberie et accessoires"),TVR("C-150673","Collecteur")],evac:[TVR("C-150577","Tube PVC évacuation"),TVR("C-454424","Raccord PVC évacuation")],relevage:[TVR("C-150724","Pompe de relevage eau froide")],protec:[TVR("C-150532","Protection des installations")],traitement:[TVR("C-361014","Traitement de l'eau")],gaz:[TVR("C-150776","Gaz")],exterieur:[TVR("C-371407","Plomberie extérieure")],etancheite:[TVR("C-554187","Etanchéité")],piscine:[TVR("C-371044","Piscine et accessoires")],supportage:[TVR("R-541922","Supportage")],
 pac:[TVR("C-150481","PAC air eau")],pacaa:[TVR("C-150574","Climatisation")],clim:[TVR("C-150574","Climatisation")],chaudiere:[TVR("C-150449","Chaudière")],ecs:[TVR("C-150462","Eau chaude sanitaire")],solaire:[TVR("C-798595","Chauffe-eau solaire thermique")],chauffage:[TVR("C-150539","Radiateur et sèche-serviettes")],radeau:[TVR("C-454607","Radiateur eau chaude"),TVR("C-150546","Robinetterie de radiateur")],regul:[TVR("C-361358","Régulation de chauffage")],vmc:[TVR("C-150552","Ventilation individuelle et collective")],plancher:[TVR("C-150535","Plancher chauffant")],plancheau:[TVR("C-485591","Plancher chauffant hydraulique")],chaufferie:[TVR("C-150533","Equipement de chaufferie")],
 irve:[TVR("C-549932","Borne de recharge")],cables:[TVR("C-151233","Fil et câble électrique")],conduits:[TVR("C-151234","Conduit et canalisation")],prot:[TVR("C-151244","Tableau électrique")],boites:[TVR("C-151242","Boite d'encastrement et de dérivation")],appareillage:[TVR("C-151246","Appareillage, prise et interrupteur")],eclairage:[TVR("C-361380","Eclairage")],ampoule:[TVR("C-395033","Lampe et source")],sdbelec:[TVR("C-442444","Eclairage de salle de bain")],terre:[TVR("C-151241","Raccordement au réseau électrique")],incendie:[TVR("C-395855","Sécurité incendie")],alarme:[TVR("C-395854","Sécurité intrusion")],interphone:[TVR("C-151305","Interphone, visiophone, sonnerie et carillon")],com:[TVR("C-671123","Coffret communication")],vdi:[TVR("C-402737","Multimédia")],
 pv:[TVR("C-402628","Photovoltaïque")],onduleur:[TVR("C-402628","Photovoltaïque")],eclco:[TVR("C-454373","Maison connectée")],priseco:[TVR("C-454373","Maison connectée")],voletco:[TVR("C-454373","Maison connectée")],domobox:[TVR("C-454381","Box connectée")],portailco:[TVR("C-454373","Maison connectée")],
 outils:[TVR("C-151215","Outillage du plombier chauffagiste"),TVR("C-151207","Outillage à main")],mesure:[TVR("C-378551","Instrument de mesure et de traçage")],fixation:[TVR("C-150860","Droguerie, Fixation et Carrelage")],carrelage:[TVR("C-150860","Droguerie, Fixation et Carrelage")],epielec:[TVR("C-394316","Protection individuelle")],epichantier:[TVR("C-394316","Protection individuelle")],pdce:[TVR("C-366438","Pièces détachées")],pdsan:[TVR("C-579340","Pièces détachées sanitaire")],exapiece:[TVR("C-366438","Pièces détachées")],detection:[TVR("C-150474","Robinetterie")],portail:[TVR("C-151303","Automatismes des ouvrants")]
};
function srWords(raw,loose){return rpWords(raw,loose).filter(w=>w&&!SR_STOP.has(w));}
function srScore(ws,title,body){let n=0,sc=0;ws.forEach(w=>{const T=srTerms(w);if(title.includes(w)){n++;sc+=4;}else if(T.some(x=>title.includes(x))){n++;sc+=3;}else if(T.some(x=>body.includes(x))){n++;sc+=1;}});return {n,sc};}
const srCode=x=>norm(String(x)).replace(/[\s\-_.\/]/g,"");
const GL_DOM={"CET":"ccv","ACI":"ccv","COP / SCOP":"ccv","Fil pilote":"ccv","HC / J/N":"ccv","SPEC":"plomb","DTU":"plomb"};
const GLX=[
 {id:"elec",n:"Électricité",src:"Fiche de révision électricité · assistant comptoir",it:[
  ["Disjoncteur divisionnaire","Protège les câbles d'un circuit contre les surcharges et les courts-circuits ; son calibre dépend de la section du câble, pas de l'appareil."],
  ["Interrupteur différentiel 30 mA","Protège les personnes : coupe dès 30 mA de fuite à la terre. Ne protège pas contre les surcharges : toujours des disjoncteurs en aval."],
  ["Disjoncteur différentiel","Protège les personnes et les câbles : fuites, surcharges et courts-circuits. Pratique pour un circuit isolé (ajout, extension, PAC)."],
  ["Parafoudre","Protège les appareils électroniques des surtensions de la foudre. Type 1 (paratonnerre), type 2 (tableau, le plus courant), type 3 (près des appareils)."],
  ["Délesteur","Coupe un instant le chauffage quand un gros appareil tourne, pour ne pas dépasser l'abonnement (évite d'augmenter les kVA)."],
  ["Contacteur jour / nuit","Pilote le chauffe-eau sur les heures creuses ; 3 positions : Auto, Marche forcée, Arrêt."],
  ["Télérupteur / minuterie","Commande d'éclairage depuis plusieurs points (boutons-poussoirs) ou extinction automatique."],
  ["Interrupteur-sectionneur","Coupe et isole en sécurité ; obligatoire près d'une PAC et côté DC du photovoltaïque."],
  ["Fusible","Protège un circuit ou un appareil contre les courts-circuits ; courant en industriel et sur le PV (fusibles de string)."],
  ["cos φ","Facteur de puissance : en triphasé, P = √3 × U × I × cos φ."],
  ["Chute de tension","Baisse de tension le long d'un câble : 3 % maxi en éclairage, 5 % pour les autres usages. Câble long → section supérieure."],
  ["Indice IP","Étanchéité : 1er chiffre = poussières, 2e = liquides. IP44 extérieur abrité, IP55/65 extérieur exposé, IP67 immersion temporaire."],
  ["Indice IK","Résistance aux chocs, de IK00 à IK10 ; IK08 à IK10 pour les lieux exposés au vandalisme."],
  ["Classe I / II / III","I : masse reliée à la terre · II : double isolation (double carré), pas de terre · III : très basse tension de sécurité (12 V)."],
  ["Volumes de salle de bain","0 : dans la baignoire (TBTS 12 V) · 1 : au-dessus jusqu'à 2,25 m · 2 : 60 cm autour (classe II) · hors volume : prises et classe I."],
  ["Lumen (lm)","Quantité de lumière ; avec la LED, les watts ne disent plus rien."],
  ["Température de couleur (K)","2 700 K blanc chaud (salon, chambre), 4 000 K neutre (cuisine, bureau), 6 500 K froid (atelier)."],
  ["IRC","Indice de rendu des couleurs : 80 minimum, 90 et plus en cuisine, salle de bain ou commerce."],
  ["Culot","Type de fixation de l'ampoule : E27, E14, GU10, G9, GU5.3 (12 V)."],
  ["Multimètre","Mesure tension, continuité, résistance (par exemple une résistance de chauffe-eau)."],
  ["Pince ampèremétrique","Mesure le courant consommé sans couper le circuit."],
  ["Contrôleur d'isolement (mégohmmètre)","Trouve un défaut d'isolement, par exemple quand un différentiel saute."],
  ["Telluromètre","Mesure la résistance de la prise de terre."],
  ["H07V-K","Fil souple : tableau, raccordements, liaisons équipotentielles."],
  ["AR2V","Comme le R2V, mais âme aluminium : branchements, fortes sections."],
  ["H05VV-F / H07RN-F","Câbles souples : léger pour cordons d'appareils (H05VV-F), caoutchouc robuste pour extérieur et chantier (H07RN-F)."],
  ["Couleurs des conducteurs","Vert-jaune = terre, bleu = neutre, phase = toute autre couleur ; fil pilote souvent noir ou gris."]]},
 {id:"ccv",n:"Chauffage, PAC, eau chaude, VMC",src:"Formation chauffage · fiche électricité",it:[
  ["PAC air/eau","Remplace la chaudière : chauffe l'eau des radiateurs ou du plancher, souvent avec l'eau chaude sanitaire."],
  ["PAC air/air","Climatisation réversible : mono-split, multi-split ou gainable."],
  ["Géothermie","PAC sol/eau ou eau/eau : capteurs enterrés ou forage."],
  ["PAC hybride","PAC et chaudière gaz pilotées ensemble."],
  ["Inverter","Compresseur à vitesse variable ; demande un différentiel type A ou F (F recommandé)."],
  ["SG Ready","Entrée de la PAC qui permet de la piloter avec la production photovoltaïque."],
  ["Fluide frigorigène","R32, R410A (en recul), R290 (propane) ; sa manipulation exige une attestation de capacité (installateur)."],
  ["Appoint électrique","Résistance de secours de la PAC : circuit et protection séparés."],
  ["Dégivrage","L'unité extérieure inverse le cycle quelques minutes pour faire fondre le givre ; vapeur et ruissellement sont normaux."],
  ["Convecteur","Chauffe l'air ; pas cher mais inconfortable et énergivore."],
  ["Panneau rayonnant","Chaleur rayonnée + convection ; meilleur confort que le convecteur, prix modéré."],
  ["Inertie sèche","Cœur en fonte, stéatite ou céramique qui accumule puis restitue : chaleur douce et stable."],
  ["Inertie fluide","Fluide caloporteur dans le corps du radiateur : chaleur homogène, montée en température plus lente."],
  ["Les 6 ordres du fil pilote","Confort (aucun signal), Éco (alternance complète), Hors-gel (demi-alternance négative), Arrêt (demi-alternance positive), Confort −1 et −2 °C (impulsions de 3 et 7 s)."],
  ["Sortie de câble","Raccordement d'un radiateur ou d'un chauffe-eau : jamais sur une prise."],
  ["Résistance blindée / stéatite","Blindée : au contact de l'eau, pas chère, s'entartre vite. Stéatite : sous fourreau, se change sans vidanger, dure plus longtemps."],
  ["Groupe de sécurité","Soupape tarée à 7 bar + clapet + robinet sur l'arrivée d'un chauffe-eau ; obligatoire."],
  ["VMC autoréglable","Simple flux à débit constant : la plus simple, la moins chère."],
  ["VMC hygroréglable A / B","Bouches qui s'adaptent à l'humidité (A) ; bouches + entrées d'air hygro (B), meilleures économies."],
  ["VMC double flux","Insufflation + extraction avec échangeur : récupère la chaleur ; filtres à changer, by-pass pour l'été."],
  ["Circuit VMC","1,5 mm² protégé en 2 A, jamais coupé (pas d'interrupteur)."]]},
 {id:"plomb",n:"Plomberie",src:"Formation plomberie",it:[]},
 {id:"pv",n:"Photovoltaïque",src:"Formation photovoltaïque",it:[]},
 {id:"connect",n:"Maison connectée",src:"Formation maison connectée",it:[
  ["Actionneur / récepteur","Produit qui exécute l'ordre sur la charge 230 V"],["Appairage","Association d'un émetteur et d'un récepteur (ou d'un produit à la box)"],["Bidirectionnel","Le produit renvoie son état (X3D, io-homecontrol)"],["Box / passerelle","Relie les produits à Internet et à l'appli ; traduit les protocoles"],["Compensateur","Petit module qui ajoute de la charge pour les LED faibles sur un produit sans neutre"],["Contact sec","Sortie qui envoie une impulsion sans tension, pour piloter un automatisme existant"],["Dimmable","Ampoule compatible avec la variation"],["io-homecontrol","Radio 868 MHz bidirectionnelle (Somfy io)"],["KNX","Standard pro ouvert, filaire ou radio (Hager)"],["Maillé","Réseau où chaque produit secteur relaie le signal (Zigbee)"],["Matter","Standard multimarque sur Wi-Fi ou Thread ; compatibilité à vérifier produit par produit"],["Micromodule","Récepteur compact logé derrière l'interrupteur ou au point lumineux"],["Neutre","Conducteur bleu ; nécessaire à beaucoup de produits connectés"],["RTS","Radio 433 MHz unidirectionnelle (Somfy RTS) : pas de retour d'état"],["Scénario / automatisation","Déclencheur + condition facultative + une ou plusieurs actions"],["X3D","Radio 868 MHz bidirectionnelle de Delta Dore"],["Zigbee","Radio 2,4 GHz maillée (Legrand with Netatmo, Schneider Wiser)"],["Rolling code","Code tournant anti-copie des télécommandes de portail (Came, 433,92 MHz)"]]}
];
GLX[2].it=[["ACS","Attestation de conformité sanitaire des matériaux au contact de l'eau potable"],["BA / CA","Disconnecteurs : à zone de pression réduite contrôlable / à zones différentes non contrôlable"],["Bouclage","Circulation permanente de l'eau chaude pour la maintenir en température"],["Chute","Canalisation verticale qui collecte les évacuations"],["DTU 60.1 / 60.11","Mise en œuvre / dimensionnement de la plomberie sanitaire"],["EA","Clapet anti-retour contrôlable"],["Écroui / recuit","Cuivre rigide en barre / cuivre souple en couronne"],["Garde d'eau","Hauteur d'eau d'un siphon qui bloque les odeurs"],["Groupe de sécurité","Soupape 7 bar + clapet + robinet sur l'arrivée d'un chauffe-eau"],["Multicouche","Tube PE-RT / aluminium / PE-RT"],["NF EN 1717","Norme de protection de l'eau potable contre les retours"],["Nourrice","Collecteur qui distribue un tube par point d'eau"],["PEHD","Polyéthylène haute densité (branchements enterrés)"],["PER","Polyéthylène réticulé"],["Passerelle","Raccord entre deux matériaux différents"],["TH","Titre hydrotimétrique : dureté de l'eau en °f"],["Ventilation primaire","Prolongement de la chute au-dessus du toit"]];
GLX[3].it=[["AGCP","Disjoncteur de branchement (abonné)"],["CACSI","Convention d'autoconsommation sans injection (Enedis)"],["Consuel","Organisme qui vise l'attestation de conformité électrique"],["DP","Déclaration préalable de travaux en mairie"],["EDF OA","EDF Obligation d'Achat : achète le surplus"],["EMS","Gestionnaire d'énergie qui pilote les usages"],["H1Z2Z2-K","Câble solaire DC double isolation (NF EN 50618)"],["IAB / ISB","Intégration (simplifiée) au bâti"],["kWc","Puissance crête aux conditions de test"],["LFP","Lithium fer phosphate : chimie de batterie la plus sûre"],["MC4","Connecteur DC standard ; accoupler le même fabricant"],["MPPT","Suiveur du point de puissance maximale"],["Productible","kWh produits par kWc et par an à un endroit"],["S21","Arrêté tarifaire de l'obligation d'achat"],["String","Chaîne de panneaux en série"],["Ucpv","Tension maximale de service d'un parafoudre DC"],["Voc / Isc","Tension à vide / courant de court-circuit"],["Vmp / Imp","Tension / courant au point de puissance max"]];
[["Appoint électrique","Résistance de secours de la PAC, sur circuit séparé"],["Attestation de capacité","Habilitation obligatoire pour manipuler un fluide frigorigène"],["Bi-bloc / monobloc","PAC avec liaisons frigorifiques entre deux unités / tout le fluide dans l'unité extérieure"],["CET","Chauffe-eau thermodynamique : PAC sur ballon"],["COP / SCOP","Chaleur restituée / électricité consommée ; SCOP = moyenne saisonnière"],["Condensats","Eau de condensation d'une unité de climatisation, à évacuer"],["Contacteur jour / nuit","Lance le chauffe-eau en heures creuses (Auto / Marche / Arrêt)"],["Dégivrage","Inversion du cycle pour faire fondre le givre sur l'unité extérieure"],["Délesteur","Coupe un instant les circuits non prioritaires pour ne pas dépasser l'abonnement"],["F-gas","Règlement européen 2024/573 sur les gaz fluorés"],["Fil pilote","Fil qui transmet 6 ordres de chauffage aux radiateurs"],["Gainable","Climatisation cachée dans les combles, distribuée par gaines"],["Hybride","PAC + chaudière gaz pilotées ensemble"],["Hygroréglable","VMC dont les bouches (A) ou aussi les entrées d'air (B) suivent l'humidité"],["Inertie","Capacité d'un radiateur à stocker puis restituer la chaleur"],["Inverter","Compresseur à vitesse variable"],["PRG","Potentiel de réchauffement global d'un fluide (R32 : 675, R290 : 3)"],["R290","Propane : fluide naturel des PAC récentes"],["RE2020","Réglementation environnementale des constructions neuves"],["RGE","Reconnu garant de l'environnement : label requis pour les aides"],["SG Ready","Entrée qui permet de piloter la PAC avec le photovoltaïque"],["Sortie de câble","Raccordement fixe d'un radiateur ou d'un chauffe-eau"]].forEach(([k,d])=>{if(!GLX[1].it.some(([x])=>x.toLowerCase()===k.toLowerCase()))GLX[1].it.push([k,d]);});
GLOSS.forEach(([k,d])=>{const dom=GL_DOM[k]||"elec";const g=GLX.find(x=>x.id===dom);if(!g.it.some(([a])=>a===k))g.it.push([k,d]);});
GLX.forEach(g=>g.it.sort((a,b)=>a[0].localeCompare(b[0],"fr")));
const XT=(b,l,c="")=>`<div class="xk-t ${c}"><b>${b}</b><span>${l}</span></div>`;
const XF=n=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:2});
const XF0=n=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:0});
const XF1=n=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:1,minimumFractionDigits:1});
const XAPP=[["lav","Lavabo",0.20,1],["evier","Évier",0.20,1],["douche","Douche",0.20,1],["bain","Baignoire",0.33,0],["wc","WC",0.12,1],["ll","Lave-linge",0.20,1],["lv","Lave-vaisselle",0.10,1],["ext","Robinet extérieur",0.20,0]];
const XTUBES=[["Cuivre 14×1",12],["Cuivre 16×1",14],["Cuivre 18×1",16],["Cuivre 22×1",20],["Cuivre 28×1",26],["PER 16×1,5",13],["PER 20×1,9",16.2],["PER 25×2,3",20.4],["Multicouche 16×2",12],["Multicouche 20×2",16],["Multicouche 26×3",20],["Multicouche 32×3",26]];
const XS=(...o)=>o.map(x=>Array.isArray(x)?x:[x,x]);
const XK=[
 ["cc3","Puissance de chauffage d'une pièce","rad",[["s","Surface (m²)",14],["h","Hauteur sous plafond (m)",2.5,0.1],["i","Isolation",XS(["25","Bonne (≈ 25 W/m³)"],["35","Moyenne (≈ 35 W/m³)"],["45","Faible (≈ 45 W/m³)"]),"35"],["b","Salle de bain",XS(["0","Non"],["1","Oui"]),"0"]],(n,s)=>{
  const vol=n("s")*n("h"),sdb=s("b")==="1",P=vol*(+s("i"))*(sdb?1.15:1),k=Math.max(1,Math.ceil(P/2000)),each=[500,750,1000,1250,1500,1750,2000].find(x=>x>=P/k)||2000,tot=k*each;
  const circ=tot<=3500?"1,5 mm² / 16 A":tot<=4500?"2,5 mm² / 20 A":"4 mm² / 25 A";
  return `<div class="xk-res">${XT(XF1(vol)+" m³","volume")+XT(XF0(P)+" W","besoin estimé")+XT(k+" × "+XF0(each)+" W","appareil(s) conseillé(s)","ok")+XT(circ,"circuit pour "+XF0(tot)+" W")}</div><p class="xk-p">${sdb?"<b>Salle de bain :</b> sèche-serviettes classe II en volume 2, sortie de câble, rien en volumes 0 et 1.":"<b>Raccordement :</b> sortie de câble avec fil pilote ; plusieurs appareils de préférence sous les fenêtres."}</p>`;},
  "Repère W/m³ de la fiche électricité (formation chauffage)."],
 ["cc4","Climatisation réversible","snow",[["s","Surface de la pièce (m²)",25],["e","Exposition",XS(["100","Normale (≈ 100 W/m²)"],["130","Plein sud / sous toiture (≈ 130 W/m²)"]),"100"],["np","Pièces à équiper",1]],(n,s)=>{
  const kw=n("s")*(+s("e"))/1000,m=[2,2.5,3.5,5,7].find(x=>x>=kw)||7,np=Math.max(1,Math.round(n("np")));
  return `<div class="xk-res">${XT(XF1(kw)+" kW","besoin de la pièce")+XT(XF0(kw*3412)+" BTU/h","équivalent")+XT(XF1(m)+" kW","modèle conseillé","ok")+XT(np===1?"Mono-split":np<=4?"Multi-split "+np+" sorties":"Gainable","système")+XT("Type F","différentiel 30 mA")}</div>`;},
  "1 kW ≈ 3 412 BTU/h ; une unité intérieure par pièce fermée."],
 ["cc5","Chauffe-eau : capacité","drop",[["p","Personnes",4],["t","Type",XS(["elec","Électrique"],["cet","Thermodynamique"]),"elec"]],(n,s)=>{
  const p=Math.max(1,Math.round(n("p"))),L=p<=1?50:p===2?125:p===3?175:p===4?225:250+(p-5)*50,cet=s("t")==="cet";
  return `<div class="xk-res">${XT(XF0(L)+" L","capacité repère (40 °C)","ok")+XT(cet?"Air ambiant, extérieur ou air extrait":"Blindée ou stéatite",cet?"source d'air à prévoir":"résistance")+XT("2,5 mm² / 20 A","circuit + contacteur heures creuses")+XT("7 bar","groupe de sécurité obligatoire")}</div>`;},
  "Repères Atlantic (T1 50 L … T5 + 250 L) ; bain ≈ 120 L, douche 40 à 80 L."],
 ["cc1","PAC air/eau : puissance et émetteurs","fan",[["s","Surface chauffée (m²)",110],["i","Isolation",XS(["50","Bonne (≈ 50 W/m²)"],["70","Moyenne (≈ 70 W/m²)"],["100","Faible (≈ 100 W/m²)"]),"70"],["e","Émetteurs",XS(["pl","Plancher chauffant eau"],["bt","Radiateurs basse température"],["ht","Radiateurs fonte / acier anciens"],["no","Aucun réseau d'eau"]),"ht"],["c","Compteur",XS(["mono","Monophasé"],["tri","Triphasé"]),"mono"]],(n,s)=>{
  const kw=n("s")*(+s("i"))/1000,lo=Math.max(3,Math.round(kw*0.9*2)/2),hi=Math.round(kw*1.15*2)/2,tri=s("c")==="tri",big=kw>12&&!tri;
  const T={pl:["30–35 °C","PAC basse température"],bt:["≈ 45 °C","PAC basse température"],ht:["65–70 °C","PAC haute température ou hybride"],no:["—","PAC air/air"]}[s("e")];
  return `<div class="xk-res">${XT(XF1(lo)+" à "+XF1(hi)+" kW","puissance repère")+XT(T[0],"température d'eau")+XT(T[1],"solution","ok")+XT(big?"Attention":"OK",big?"au-delà de 12–14 kW, triphasé souvent préférable":"alimentation",big?"ko":"ok")}</div><p class="xk-p"><b>À vendre avec :</b> différentiel 30 mA type F, interrupteur-sectionneur, câble R2V ${tri?"5G":"3G"} (section de la notice), plots anti-vibratiles.${s("e")!=="no"&&kw<=12?" <b>F-gas :</b> à partir du 1er janvier 2027, PAC air/eau ≤ 12 kW mises sur le marché (monobloc <b>et</b> bi-bloc) seulement avec un fluide de PRG < 150 (R290…) ; une PAC au R32 mise sur le marché avant reste installable.":""}</p>`;},
  "Repère de comptoir (formation chauffage) ; la puissance exacte se fixe par l'étude thermique."],
 // Économies PAC : chaleur utile = consommation × kWh par unité × rendement ; la PAC en consomme chaleur ÷ SCOP en électricité
 ["cc6","PAC : économies sur la facture de chauffage","meter",[["e","Énergie actuelle",XS(["fioul","Fioul (L)"],["gaz","Gaz naturel (kWh)"],["propane","Propane (kg)"],["elec","Radiateurs électriques (kWh)"]),"fioul"],
   ["q","Consommation de chauffage par an (litres, kWh ou kg)",2000],["p","Prix payé : € par litre, kWh ou kg (0 = prix repère)",0,0.01],
   ["r","Chaudière actuelle : rendement (sans effet pour l'électricité)",XS(["70","Ancienne (≈ 70 %)"],["80","Standard (≈ 80 %)"],["90","Condensation (≈ 90 %)"]),"70"],
   ["scop","SCOP de la PAC (≈ 2,5 radiateurs anciens · 3 radiateurs à 55 °C · 3,5 à 4 plancher)",3,0.1],["pe","Prix du kWh d'électricité en € (0 = prix repère)",0,0.001],
   ["part","Part du chauffage faite par la PAC en % (100, sauf hybride ou relève)",100],["inv","Coût de la pompe à chaleur posée, aides déduites (€, facultatif)",0,100]],(n,s)=>{
  const e=s("e"),U={fioul:[10,"L","litre"],gaz:[1,"kWh","kWh"],propane:[12.8,"kg","kg"],elec:[1,"kWh","kWh"]}[e]||[10,"L","litre"];
  const q=Math.max(0,n("q")),pRep=!(n("p")>0),prix=pRep?PRIX_REPERE[e]:n("p"),eRep=!(n("pe")>0),pe=eRep?PRIX_REPERE.elec:n("pe");
  const rend=e==="elec"?1:(+s("r")||70)/100,scop=Math.max(1,n("scop")||3),part=Math.min(100,Math.max(0,n("part")))/100,inv=Math.max(0,n("inv"));
  const kwh=q*U[0],chaleur=kwh*rend,avant=q*prix,elecPac=chaleur*part/scop,apres=elecPac*pe+avant*(1-part),eco=avant-apres,ans=inv>0&&eco>0?inv/eco:null;
  const eur=v=>XF0(v)+" €",prixTxt=(v,u)=>Number(v).toLocaleString("fr-FR",{maximumFractionDigits:3})+" €/"+u;
  return `<div class="xk-res">${XT(eur(avant),"chauffage actuel / an")+XT(eur(apres),"avec la PAC / an")+XT(eur(Math.abs(eco)),eco>=0?"d'économie par an":"de surcoût par an",eco>0?"ok":"ko")+(inv>0?XT(ans?"≈ "+XF1(ans)+" ans":"—",ans?"retour sur investissement":"pas de retour avec ces valeurs",ans&&ans<=15?"ok":"ko"):"")}</div>`
   +`<p class="xk-p"><b>Détail :</b> ${XF0(q)} ${U[1]}${e==="fioul"||e==="propane"?` × ${XF(U[0])} kWh = ${XF0(kwh)} kWh`:""} × rendement ${XF0(rend*100)} % = <b>${XF0(chaleur)} kWh de chaleur utile</b>. La PAC (SCOP ${XF(scop)}) consomme ${XF0(elecPac)} kWh d'électricité${part<1?` pour ${XF0(part*100)} % de la chaleur ; ${e==="elec"?"les radiateurs gardent":"la chaudière garde"} le reste`:""}.<br>`
   +`<b>Prix :</b> ${prixTxt(prix,U[2])}${pRep?" (repère)":""} ; électricité ${prixTxt(pe,"kWh")}${eRep?" (repère)":""}. La PAC ajoute ≈ ${XF0(elecPac)} kWh par an sur le compteur : vérifier la puissance de l'abonnement (kVA).</p>`;},
  `Prix repères (${PRIX_REPERE.mois.split("-").reverse().join("/")}, TTC, hors abonnement) : fioul ${String(PRIX_REPERE.fioul).replace(".",",")} €/L, gaz ${String(PRIX_REPERE.gaz).replace(".",",")} €/kWh, propane ${String(PRIX_REPERE.propane).replace(".",",")} €/kg (très variable), électricité ${String(PRIX_REPERE.elec).replace(".",",")} €/kWh : à remplacer par ceux de la facture du client. Hors abonnements et entretien (l'abonnement gaz disparaît si le gaz est supprimé). Ordre de grandeur des économies et de la rentabilité, pas un engagement.`],
 ["cc2","VMC : débits minimaux","wind",[["n","Pièces principales (séjour + chambres)",4]],(n)=>{
  const i=Math.min(7,Math.max(1,Math.round(n("n"))))-1;
  return `<div class="xk-res">${XT([35,60,75,90,105,120,135][i]+" m³/h","débit total mini","ok")+XT([20,30,45,45,45,45,45][i]+" m³/h","cuisine mini")+XT([75,90,105,120,135,135,135][i]+" m³/h","cuisine pointe")+XT([15,15,30,30,30,30,30][i]+" m³/h","salle de bains")+XT([15,15,15,30,30,30,30][i]+" m³/h","WC unique")+XT("1,5 mm² / 2 A","circuit dédié")}</div>`;},
  "Arrêté du 24 mars 1982 ; les VMC hygroréglables sous Avis Technique peuvent descendre sous ces débits."],
 ["pl1","Débit probable et diamètre (DTU 60.11)","drop",[...XAPP.map(([k,l,,d])=>[k,l,d]),["vm","Vitesse maxi (m/s)",2,0.1]],(n)=>{
  let x=0,q=0;XAPP.forEach(([k,,qb])=>{const c=Math.max(0,Math.round(n(k)));x+=c;q+=c*qb;});
  const y=x>=2?Math.min(1,0.8/Math.sqrt(x-1)):1,qp=q*y,vm=n("vm")||2,d=Math.sqrt(4*qp/1000/(Math.PI*vm))*1000;
  const by={};XTUBES.filter(t=>t[1]>=d).forEach(t=>{const m=t[0].split(" ")[0];if(!by[m])by[m]=t;});
  return `<div class="xk-res">${XT(x,"appareils")+XT(XF(q)+" l/s","somme des débits de base")+XT(XF(y),"simultanéité y")+XT(XF(qp)+" l/s","débit probable ("+XF0(qp*60)+" l/min)")+XT(XF1(d)+" mm","Ø intérieur minimal","ok")}</div><p class="xk-p"><b>Tubes qui conviennent :</b> ${Object.values(by).map(t=>`${t[0]} (Ø int. ${XF1(t[1])} mm)`).join(" · ")||"au-delà des tubes courants : étude"}</p>`;},
  "Qp = ΣQb × y, y = 0,8 / √(x − 1) ; Ø = √(4 Qp / π v). Repère, pas une note de calcul."],
 ["pl2","Dimensionner un adoucisseur","filter",[["p","Personnes",4],["c","Consommation (L / jour / pers.)",150,10],["th","Dureté de l'eau (°f)",35],["ts","Dureté visée en sortie (°f)",12],["j","Jours entre deux régénérations",4]],(n)=>{
  const vol=n("p")*n("c")*n("j")/1000,res=vol*Math.max(0,n("th")-n("ts"))/5,com=[10,15,20,25,30,40,50].find(s=>s>=res)||Math.ceil(res/5)*5,sel=365/Math.max(1,n("j"))*com*0.15;
  return `<div class="xk-res">${XT(XF(vol)+" m³","eau entre deux régénérations")+XT(XF1(res)+" L","résine théorique")+XT(com+" L","volume conseillé","ok")+XT(XF0(sel)+" kg","sel par an (≈ "+XF0(sel/25)+" sacs de 25 kg)")}</div>`;},
  "1 L de résine ≈ 5 °f·m³ ; sel ≈ 150 g par litre de résine et par régénération."],
 ["pl3","Pente d'évacuation","drain",[["l","Longueur horizontale (m)",4,0.1],["p","Pente (cm/m)",2,0.5],["a","Appareil",XS(["32","Lavabo (Ø 32)"],["40","Douche / évier / baignoire (Ø 40)"],["50","Plusieurs appareils (Ø 50)"],["100","WC (Ø 100)"]),"40"]],(n,s)=>{
  const L=n("l"),p=n("p"),ok=p>=1&&p<=3,lg=L>4&&+s("a")<=40;
  return `<div class="xk-res">${XT(XF1(L*p)+" cm","dénivelé départ → arrivée")+XT(XF1(p)+" cm/m",ok?"pente conforme (1 à 3 cm/m)":"hors de la plage 1 à 3 cm/m",ok?"ok":"ko")+XT("Ø "+s("a"),"diamètre PVC")+XT(lg?"Attention":"OK",lg?"long trajet en Ø 32/40 : ventilation ou diamètre supérieur":"longueur raisonnable",lg?"ko":"ok")}</div>`;}],
 ["pl4","Pression et hauteur","meter",[["b","Pression au compteur (bar)",4.5,0.1],["h","Hauteur du point d'eau (m)",5,0.5]],(n)=>{
  const pb=n("b"),pr=pb-n("h")/10;
  return `<div class="xk-res">${XT(XF1(pr)+" bar","pression au point d'eau",pr>=1?"ok":"ko")+XT(pb>3.5?"Oui":"Non","réducteur de pression conseillé",pb>3.5?"ko":"ok")+XT(pr<1?"Insuffisant":"Suffisant",pr<1?"surpresseur à étudier":"usage courant",pr<1?"ko":"ok")}</div>`;},
  "1 bar ≈ 10 m de colonne d'eau ; confort au robinet ≈ 3 bar."],
 ["pv1","Dimensionnement et rentabilité","sun",[["conso","Consommation annuelle (kWh)",6000,100],["jour","Part consommée en journée (%)",35],["kwc","Puissance installée (kWc)",4.5,0.1],["prod","Productible (kWh/kWc/an)",1200,10],["pil","Pilotage",XS(["0","Aucun"],["1","Routeur ou EMS"],["2","Batterie + routeur"]),"1"],["prix","Prix du kWh acheté (€ TTC)",0.20,0.01],["cout","Coût de l'installation (€ TTC)",9000,100]],(n,s)=>{
  const conso=n("conso"),prod=n("kwc")*n("prod"),cap=conso*(n("jour")/100+[0,0.15,0.25][+s("pil")]),auto=Math.min(prod*0.95,cap),sur=Math.max(0,prod-auto),gain=auto*n("prix")+sur*0.011,ret=gain>0?n("cout")/gain:0;
  return `<div class="xk-res">${XT(XF0(prod)+" kWh","production annuelle")+XT(XF0(auto)+" kWh","autoconsommés ("+XF0(prod?auto/prod*100:0)+" %)")+XT(XF0(conso?auto/conso*100:0)+" %","de la consommation couverte")+XT(XF0(sur)+" kWh","injectés (≈ "+XF0(sur*0.011)+" €/an)")+XT(XF0(gain)+" €","gain annuel estimé")+XT(ret?XF1(ret)+" ans":"—","retour sur investissement",ret&&ret<=15?"ok":"ko")}</div>`;},
  "Surplus valorisé à 0,011 €/kWh ; routeur/EMS ≈ +15 % d'autoconsommation, batterie ≈ +25 %. Repère, pas une étude."],
 ["pv2","Tension d'une chaîne au froid","sun",[["voc","Voc d'un panneau (V)",38.9,0.1],["vmp","Vmp d'un panneau (V)",32.4,0.1],["k","Coefficient Voc (%/°C)",-0.25,0.01],["t","Température mini (°C)",-10],["tc","Température cellule en été (°C)",70],["n","Panneaux en série",12],["vmax","Tension max onduleur (V)",600],["mmin","Plage MPPT min (V)",90],["mmax","Plage MPPT max (V)",560]],(n)=>{
  const k=n("k")/100,N=n("n"),vc=N*n("voc")*(1+k*(n("t")-25)),vh=N*n("vmp")*(1+k*(n("tc")-25)),vm=n("vmax"),ok=vc<vm;
  return `<div class="xk-res">${XT(XF0(vc)+" V","Voc de la chaîne à "+XF0(n("t"))+" °C",ok?"ok":"ko")+XT(ok?"Conforme":"Trop de panneaux","face aux "+XF0(vm)+" V de l'onduleur",ok?"ok":"ko")+XT(XF0(vh)+" V","Vmp de la chaîne en été",vh>=n("mmin")&&N*n("vmp")<=n("mmax")?"ok":"ko")+XT(XF0(Math.floor(vm/(n("voc")*(1+k*(n("t")-25)))))+" max","panneaux en série possibles")}</div>`;}],
 ["pv3","Chute de tension du câble AC","cable",[["p","Puissance de l'onduleur (W)",4600,100],["ph","Réseau",XS(["mono","Monophasé 230 V"],["tri","Triphasé 400 V"]),"mono"],["l","Longueur aller simple (m)",25],["s","Section (mm²)",XS("2.5","4","6","10","16"),"4"]],(n,s)=>{
  const tri=s("ph")==="tri",U=tri?400:230,I=tri?n("p")/(Math.sqrt(3)*U):n("p")/U,du=(tri?Math.sqrt(3):2)*0.0225*n("l")*I/(+s("s")),pc=du/U*100;
  return `<div class="xk-res">${XT(XF1(I)+" A","courant de sortie")+XT(XF(du)+" V","chute de tension")+XT(XF(pc)+" %",pc<=1?"conforme au repère de 1 %":"trop élevé : section supérieure",pc<=1?"ok":"ko")}</div>`;},
  "ΔU = b × ρ × L × I / S, ρ ≈ 0,0225 Ω·mm²/m ; b = 2 en mono, √3 en tri. Viser 1 % entre onduleur et tableau."],
 ["mc1","Choisir l'éclairage connecté","bulb",[["box","Box ou appli existante",XS(["none","Aucune"],["dd","Delta Dore (Tydom)"],["lg","Legrand with Netatmo"],["se","Schneider Wiser"]),"none"],["trav","Travaux",XS(["reno","Rénovation"],["neuf","Neuf / grosse rénovation"]),"reno"],["n","Neutre à l'interrupteur",XS(["1","Oui"],["0","Non"]),"1"],["v","Variation souhaitée",XS(["0","Non"],["1","Oui"]),"0"],["w","Puissance de la LED (W)",6]],(n,s)=>{
  const box=s("box"),neuf=s("trav")==="neuf",ne=s("n")==="1",vr=s("v")==="1",w=n("w"),comp=!ne&&w<=10;
  const brand=box==="dd"?"Delta Dore (X3D)":box==="lg"?"Legrand with Netatmo (Zigbee)":box==="se"?"Schneider Wiser (Zigbee)":(neuf?"Gamme encastrée Céliane / dooxie":"Radio : Tyxia ou Yokis");
  const prod=box==="dd"||(box==="none"&&!neuf)?(ne?"Pack va-et-vient Tyxia 501 avec neutre":"Récepteur Tyxia version sans neutre"):box==="lg"||(box==="none"&&neuf)?"Interrupteur connecté Céliane / dooxie with Netatmo":"Interrupteur / micromodule Wiser";
  return `<div class="xk-res">${XT(brand,"marque / protocole","ok")+XT(ne?"Avec neutre":"Sans neutre","type de produit")+XT(vr?"Variateur":"Marche / arrêt","récepteur")+XT(comp?"Oui":"Non","compensateur LED",comp?"ko":"ok")}</div><p class="xk-p"><b>Proposition :</b> ${esc(prod)}${vr?" en version variation":""}.<br><b>À ajouter :</b> boîte d'encastrement profonde, bornes de connexion${comp?", compensateur LED":""}${vr?", ampoule dimmable":""}${box==="none"?", box domotique si le client veut l'appli":""}.</p>`;}],
 ["mc2","Choisir le récepteur de volet","blinds",[["m","Type de moteur",XS(["fil","Filaire 3 ou 4 fils"],["rts","Radio Somfy RTS"],["io","Radio Somfy io"]),"fil"],["nm","Couple du moteur (Nm)",20],["nv","Nombre de volets",4],["c","Commande",XS(["ind","Individuelle"],["cen","Centralisée"]),"ind"],["l","Interrupteur local filaire",XS(["0","Non"],["1","Oui"]),"0"]],(n,s)=>{
  if(s("m")!=="fil") return `<div class="xk-res">${XT("Rester Somfy","moteur déjà radio ("+(s("m")==="rts"?"RTS, sans retour d'état":"io, bidirectionnel")+")","ko")+XT("Non","récepteur Tyxia / dooxie compatible","ko")}</div><p class="xk-p">Commandes et box de la marque du moteur, ou remplacement par un moteur filaire pour changer de gamme.</p>`;
  const nm=n("nm"),nv=Math.max(1,Math.round(n("nv"))),cen=s("c")==="cen",loc=s("l")==="1",tel=Math.ceil(nv/5);
  const rec=loc?(nm<=80?"Tyxia 3730 (filaire, jusqu'à 2 A)":null):nm<=30?"Tyxia 5630 (1 A, 30 Nm)":nm<=80?"Tyxia 5730 (2 A, 80 Nm)":null;
  return `<div class="xk-res">${XT(rec||"Étude","récepteur conseillé",rec?"ok":"ko")+XT(nv+" ×","récepteurs à prévoir")+XT(cen?tel+" × Tyxia 1700":"Unitaire",cen?"télécommandes (5 équipements chacune)":"commande")}</div><p class="xk-p">${rec?`<b>À ajouter :</b> câble 4 conducteurs, bornes, gaine ICTA${cen?" ; télécommande Tyxia 1700 ou prêt-à-poser de centralisation":""}. Option sécurité : pack Tyxia 642 + détecteur de fumée compatible.`:"Au-delà de 80 Nm (2 A) : vérifier le courant sur la plaque du moteur et la notice."}</p>`;}],
 ["mc3","Vérifier un circuit (NF C 15-100)","shield",[["t","Circuit",XS(["ecl","Éclairage"],["pr","Prises 2P+T"],["vol","Volets roulants"],["ded","Circuit dédié (four, lave-linge…)"]),"ecl"],["s","Section",XS(["1.5","1,5 mm²"],["2.5","2,5 mm²"]),"1.5"],["d","Disjoncteur (A)",XS("10","16","20","32"),"16"],["np","Nombre de points / prises",6]],(n,s)=>{
  const t=s("t"),S=+s("s"),D=+s("d"),np=Math.round(n("np"));
  const r={ecl:{s:[1.5],d:16,n:8,l:"8 points"},pr:{s:[1.5,2.5],d:S===2.5?20:16,n:S===2.5?12:8,l:S===2.5?"12 prises":"8 prises"},vol:{s:[1.5],d:16,n:Infinity,l:"circuit dédié, idéalement 2"},ded:{s:[2.5],d:20,n:1,l:"1 appareil"}}[t];
  const sOk=r.s.includes(S)||(t!=="ded"&&S>r.s[0]),dMax=S===1.5?16:r.d,dOk=D<=dMax,nOk=np<=r.n;
  return `<div class="xk-res">${XT(sOk?"Conforme":"Non conforme","section "+XF1(S)+" mm²",sOk?"ok":"ko")+XT(dOk?"Conforme":"Trop fort","disjoncteur "+D+" A (maxi "+dMax+" A)",dOk?"ok":"ko")+XT(nOk?"Conforme":"Trop de points",np+" sur ce circuit (maxi "+r.l+")",nOk?"ok":"ko")}</div>`;},
  "Valeurs du guide Legrand reprises dans la formation ; vérifier les changements de la version 2024."],
 ["mc4","Chauffage électrique connecté","rad",[["hn","Nombre de radiateurs",5],["hw","Puissance d'un radiateur (W)",1500,250],["r","Raccordement",XS(["sc","Sortie de câble"],["pr","Sur prise"]),"sc"]],(n,s)=>{
  const hn=Math.max(1,Math.round(n("hn"))),hw=n("hw"),tot=hn*hw,circ=Math.ceil(tot/4500),sc=s("r")==="sc",ok=sc?hw<=3000:hw<=3680;
  return `<div class="xk-res">${XT(XF0(tot)+" W","puissance totale")+XT(circ,"circuit"+(circ>1?"s":"")+" chauffage (2,5 mm², 20 A)")+XT(ok?"OK":"Trop puissant",sc?"sortie fil pilote 3000 W par radiateur":"prise connectée 3 680 W par radiateur",ok?"ok":"ko")}</div><p class="xk-p"><b>Proposition :</b> ${hn} × ${sc?"sortie de câble connectée fil pilote 3000 W":"prise connectée 16 A"}. <b>À ajouter :</b> thermostat ou gestionnaire d'énergie, sonde extérieure ; 20 % de place libre au tableau.</p>`;}]
];
XK.push(
 ["sa1","Choisir le WC","drop",[["p","Projet",XS(["id","Remplacement à l'identique"],["reno","Rénovation (on peut changer)"],["add","WC supplémentaire"]),"id"],["e","Évacuation existante",XS(["h","Dans le mur (horizontale)"],["v","Dans le sol (verticale)"],["none","Loin de la chute / aucune"]),"h"],["m","Mur derrière",XS(["p","Porteur (béton, parpaing)"],["c","Cloison légère"]),"p"],["u","Utilisateur",XS(["std","Standard"],["pmr","Senior / mobilité réduite"]),"std"]],(n,s)=>{
  const p=s("p"),e=s("e"),pmr=s("u")==="pmr";let type,bati="—",list=[];
  if(e==="none"){type="WC broyeur";list=["prise dédiée hors volumes protégée 30 mA","tube d'évacuation au diamètre de la notice","clapet anti-retour si fourni à part"];}
  else if(p==="id"){type=e==="v"?"Pack WC au sol, sortie verticale":"Pack WC au sol, sortie horizontale";list=["pipe adaptée","joint","kit de fixation au sol","robinet d'arrêt","flexible","silicone"];}
  else{type="WC suspendu + bâti-support";bati=s("m")==="p"?"Mural":"Autoportant";list=["plaque de commande","plaque de plâtre hydrofuge","kit d'isolation phonique","pipe ou manchon fourni","abattant si pas fourni"];if(e==="v")list.push("coude pour reprendre l'évacuation au sol dans le bâti");}
  if(pmr)list.push("cuvette rehaussée 45–50 cm (ou bâti réglé en hauteur)","barre d'appui");
  return `<div class="xk-res">${XT(type,"conseil",e==="none"?"ko":"ok")+XT(bati,"bâti-support")+XT(pmr?"45–50 cm":"≈ 40 cm","hauteur de cuvette")}</div><p class="xk-p"><b>À préparer :</b> ${esc(list.join(", "))}.${e==="none"?"<br><b>Attention :</b> le broyeur ne doit pas être le seul WC si un raccordement gravitaire est possible (règlement sanitaire local).":""}${p==="add"&&e!=="none"?"<br>WC supplémentaire raccordable à la chute : préférer le gravitaire au broyeur.":""}</p>`;},
  "Outil 1 de la formation sanitaire."],
 ["sa2","Eau chaude : douche ou bain","drop",[["u","Usage",XS(["d","Douche"],["b","Bain"]),"d"],["q","Débit de la douche (L/min)",12,0.5],["t","Durée de la douche (min)",6],["v","Volume du bain (L)",170,10],["m","Température voulue (°C)",38],["c","Eau du ballon (°C)",55],["f","Eau froide (°C)",12],["nb","Usages par jour",4]],(n,s)=>{
  const bain=s("u")==="b",Vmix=bain?n("v"):n("q")*n("t"),Tm=n("m"),Tc=n("c"),Tf=n("f"),k=Math.max(1,Math.round(n("nb")));
  const frac=Tc>Tf?Math.min(1,Math.max(0,(Tm-Tf)/(Tc-Tf))):1,Vc=Vmix*frac,day=Vc*k,ball=[75,100,150,200,250,300].find(x=>x>=day*0.9)||300;
  return `<div class="xk-res">${XT(XF0(Vmix)+" L","eau mitigée par usage")+XT(XF0(Vc)+" L","eau chaude du ballon par usage")+XT(XF0(day)+" L","eau chaude par jour")+XT(day>300?"> 300 L":ball+" L","ballon repère",day>300?"ko":"ok")}</div><p class="xk-p"><b>Calcul :</b> part d'eau chaude = (${XF0(Tm)} − ${XF0(Tf)}) ÷ (${XF0(Tc)} − ${XF0(Tf)}) = ${XF0(frac*100)} %. Repère indicatif pour des usages successifs avec une chauffe en heures creuses.</p>`;},
  "Outil 3 de la formation sanitaire."],
 ["sa3","Économies avec une robinetterie économe","drop",[["a","Débit actuel (L/min)",15,0.5],["b","Débit après (L/min)",8,0.5],["mn","Minutes par jour (foyer)",25],["pr","Prix de l'eau (€/m³)",4.3,0.1]],(n,s)=>{
  const a=n("a"),b=n("b"),L=Math.max(0,a-b)*n("mn")*365;
  return `<div class="xk-res">${XT(XF1(L/1000)+" m³","eau économisée par an","ok")+XT(XF0(L/1000*n("pr"))+" €","sur la facture d'eau / an","ok")+XT(a?XF0((1-b/a)*100)+" %":"—","de débit en moins")}</div>`;},
  "Prix de l'eau à adapter à la facture du client ; l'économie d'énergie sur l'eau chaude s'ajoute."]
);
const XK_CATS=[
 ["elec","Électricité","zap",["pui","cdt","equip","gaine","lum"],[],"Assistant"],
 ["ccv","Chauffage, PAC, clim, eau chaude, VMC","rad",[],["cc3","cc1","cc6","cc4","cc5","cc2","mc4"],"Formation chauffage"],
 ["plomb","Plomberie","pipe",[],["pl1","pl2","pl3","pl4"],"Formation plomberie"],
 ["sani","Sanitaire","drop",[],["sa1","pl3","sa2","sa3"],"Formation sanitaire"],
 ["pv","Photovoltaïque","sun",[],["pv1","pv2","pv3"],"Formation photovoltaïque"],
 ["connect","Maison connectée","rss",[],["mc1","mc2","mc3","mc4"],"Formation maison connectée"]
];
pnAddCalcs(XK,XK_CATS);

export {SUBST, RP_SEC, RP_TUBE, RP_FIL_G, RP_EVAC, RP_BAL, rpTable, RP_SYN, rpWords, OT_CE, OT_SECTIONS, RP_POUCE, OT_GROUPS, PN_F, PN_E10, PN_XK, pnAddCalcs, CONDW, CONDT, condSize, EP_CATS, EP_FONC, EP_CALC, R, HPIECES, HT, HMULTI, hPick, hRoom, chauffSection, LIAI, LIAI_REP, CATS, S_OF, ICTA_FILL, gaineFor, circuitGroup, KITS, ALLTAGS, P, I, CATALOG, catOf, META, DEF_CATS, DEF_SUBS, state, fullAnswers, visQ, answersFor, NUMQ, NUMCV, qDef, esc, FAMDESC, TV_SEARCH, tvq, BRANDS, STAT, qOf, lineQty, SRANK, PRINC_ADD, PRINC_REN, princGroups, kitLines, SECTIONS, fr, CALC, CALC_UI, GLOSS, hPlan, hMultiRec, hMultiKit, PROJ, CODES_CLIM, CODES_PAC, CODES_ECS, CODES_PV, CODES_IRVE, CODES_CHAUD, CODESETS, CQ, FONC, norm, SR_STOP, SR_SYN, srTerms, SR_KW, TVR, TV_RAYON, srWords, srScore, srCode, GL_DOM, GLX, XT, XF, XF0, XF1, XAPP, XTUBES, XS, XK, XK_CATS};
