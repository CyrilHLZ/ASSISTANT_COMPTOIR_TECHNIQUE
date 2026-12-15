/* eslint-disable */
// Contenu de la formation (modules, quiz, calculateurs). Le déroulé (navigation, quiz, progression, examen)
// est géré par src/pages/Formations.jsx ; les calculateurs gardent leurs id et sont relancés à chaque saisie.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });

/* ======================= SCHÉMAS ======================= */
const SCH_ARCHI=`<svg class="sch" viewBox="0 0 760 220" role="img" aria-label="Architecture d'une maison connectée : capteur ou appli, box, actionneur, charge">
<text x="14" y="22" class="s">Trajet de l'ordre →</text>
<rect x="14" y="70" width="140" height="64" rx="10" fill="#e3f2fd" stroke="#111827" stroke-width="1.4"/><text x="84" y="96" text-anchor="middle">Capteur / émetteur</text><text x="84" y="112" text-anchor="middle" class="s">interrupteur sans fil,</text><text x="84" y="124" text-anchor="middle" class="s">détecteur, sonde</text>
<rect x="214" y="70" width="140" height="64" rx="10" fill="#fff3e0" stroke="#111827" stroke-width="1.4"/><text x="284" y="96" text-anchor="middle">Box / passerelle</text><text x="284" y="112" text-anchor="middle" class="s">Tydom Home, Control,</text><text x="284" y="124" text-anchor="middle" class="s">Wiser</text>
<rect x="414" y="70" width="140" height="64" rx="10" fill="#e8f5e9" stroke="#111827" stroke-width="1.4"/><text x="484" y="96" text-anchor="middle">Actionneur / récepteur</text><text x="484" y="112" text-anchor="middle" class="s">micromodule, récepteur</text><text x="484" y="124" text-anchor="middle" class="s">volet, prise connectée</text>
<rect x="614" y="70" width="132" height="64" rx="10" fill="#f5f5f5" stroke="#111827" stroke-width="1.4"/><text x="680" y="96" text-anchor="middle">Charge 230 V</text><text x="680" y="112" text-anchor="middle" class="s">lampe, moteur,</text><text x="680" y="124" text-anchor="middle" class="s">radiateur</text>
<path class="sig" d="M154 102h60M354 102h60" stroke="#ef6c00" stroke-width="2.5" fill="none"/>
<path d="M554 102h60" stroke="#111827" stroke-width="3"/><text x="584" y="94" text-anchor="middle" class="s">230 V</text>
<rect x="214" y="160" width="140" height="48" rx="10" fill="#f3e5f5" stroke="#111827" stroke-width="1.4"/><text x="284" y="181" text-anchor="middle">Interface</text><text x="284" y="196" text-anchor="middle" class="s">appli, assistant vocal</text>
<path class="sig" d="M284 160v-26" stroke="#ef6c00" stroke-width="2.5" fill="none"/>
<path class="sig" d="M84 70V40h400v30" stroke="#ef6c00" stroke-width="1.6" fill="none" opacity=".55"/><text x="284" y="34" text-anchor="middle" class="s">ou en direct, sans box (pack émetteur + récepteur)</text>
</svg>`;

/* ======================= CONTENU ======================= */
const M=[
{id:"bases",t:"Les bases : 4 briques",sec:"Comprendre",html:`
<p class="kicker">Module 1</p><h2>Ce qu'est une maison connectée</h2><p class="lead">Une installation électrique classique à laquelle on ajoute une couche de communication : chaque équipement se commande à distance, remonte son état et réagit aux autres.</p>
${SCH_ARCHI}
<p class="lead" style="margin-top:8px">L'ordre part d'un capteur ou de l'appli, passe par la box, et c'est l'actionneur qui coupe ou alimente la charge.</p>
<div class="grid2">
 <div class="box"><b>Capteur / émetteur</b><small>Détecte ou envoie un ordre : interrupteur sans fil, télécommande, détecteur de mouvement, sonde de température, détecteur de fumée ou de fuite.</small></div>
 <div class="box"><b>Actionneur / récepteur</b><small>Exécute l'ordre sur la charge 230 V : micromodule éclairage, récepteur volet roulant, prise connectée, sortie de câble fil pilote.</small></div>
 <div class="box"><b>Box / passerelle</b><small>Relie tout à Internet et à l'appli : Tydom Home (Delta Dore), module Control (Legrand with Netatmo), Wiser (Schneider).</small></div>
 <div class="box"><b>Interface</b><small>Ce que le client touche : appli smartphone, assistant vocal (Alexa, Google, Siri), commande murale.</small></div>
</div>
<h3>Trois façons de transmettre l'ordre</h3>
<table><thead><tr><th>Mode</th><th>Exemple</th><th>Quand</th></tr></thead><tbody>
<tr><td><b>Filaire</b></td><td>Bus KNX, fil pilote</td><td>Le plus fiable ; neuf ou grosse rénovation</td></tr>
<tr><td><b>Radio</b></td><td>Tyxia, Yokis, Somfy</td><td>Pose sans saignée ; environ 90 % des ventes comptoir</td></tr>
<tr><td><b>Mixte</b></td><td>Céliane / dooxie with Netatmo</td><td>Filaire à l'interrupteur, radio vers la box</td></tr>
</tbody></table>
<h3>Les 3 questions qui décident de tout</h3>
<ol><li><b>Neuf ou rénovation ?</b> Le neuf permet le filaire et un tableau de communication propre ; la rénovation oriente vers la radio et les micromodules.</li>
<li><b>Le neutre est-il présent dans la boîte d'encastrement ?</b> Beaucoup de produits en ont besoin. Sans neutre : produit « sans neutre », et souvent un compensateur pour les LED de faible puissance.</li>
<li><b>Quel écosystème le client a déjà ?</b> On ne mélange pas les protocoles sans passerelle : un client Delta Dore reste en X3D, un client Somfy en io ou RTS.</li></ol>`,
quiz:[["Quelles sont les 4 briques d'une maison connectée ?",["Capteur, actionneur, box, interface","Disjoncteur, câble, box, appli","Émetteur, répéteur, routeur, prise"],0,"Capteur/émetteur, actionneur/récepteur, box/passerelle, interface."],
["Un micromodule éclairage, c'est…",["Un capteur","Un actionneur / récepteur","Une interface"],1,"Il exécute l'ordre sur la charge 230 V, derrière l'interrupteur ou au point lumineux."],
["Quelle technologie fait environ 90 % des ventes comptoir ?",["Le bus KNX","La radio","Le fil pilote"],1,"La radio se pose sans saignée : idéale en rénovation."],
["Pourquoi demander si le neutre arrive à l'interrupteur ?",["Pour choisir un produit avec ou sans neutre","Pour connaître le protocole","Pour le prix de la box"],0,"Beaucoup de produits connectés ont besoin du neutre ; sinon produit « sans neutre » et souvent compensateur."]]},

{id:"proto",t:"Les protocoles",sec:"Comprendre",html:`
<p class="kicker">Module 2</p><h2>La « langue » des produits</h2><p class="lead">Deux produits de protocoles différents ne se comprennent pas sans box qui traduit. Au comptoir, la marque indique presque toujours le protocole.</p>
<table><thead><tr><th>Protocole</th><th>Support</th><th>Marques au catalogue</th><th>À retenir</th></tr></thead><tbody>
<tr><td><b>X3D</b></td><td>Radio 868 MHz</td><td>Delta Dore (Tyxia, Tydom)</td><td>Bidirectionnel : retour d'état. Portée annoncée jusqu'à 300 m en champ libre sur les récepteurs Tyxia</td></tr>
<tr><td><b>Zigbee</b></td><td>Radio 2,4 GHz, maillé</td><td>Legrand with Netatmo (Céliane, dooxie), Schneider Wiser</td><td>Chaque produit secteur relaie le signal : plus on en pose, meilleure est la couverture</td></tr>
<tr><td><b>io-homecontrol</b></td><td>Radio 868 MHz</td><td>Somfy (moteurs io)</td><td>Bidirectionnel : le volet confirme sa position</td></tr>
<tr><td><b>RTS</b></td><td>Radio 433 MHz</td><td>Somfy (moteurs RTS)</td><td>Unidirectionnel : pas de retour d'état ; ne se pilote pas avec un micromodule filaire</td></tr>
<tr><td><b>KNX</b></td><td>Bus filaire ou radio</td><td>Hager</td><td>Standard pro ouvert, grandes installations et tertiaire</td></tr>
<tr><td><b>433,92 MHz rolling code</b></td><td>Radio</td><td>Came (portails)</td><td>Télécommandes d'automatisme, code tournant anti-copie</td></tr>
<tr><td><b>Wi-Fi</b></td><td>Box Internet</td><td>Thermostats, caméras, prises grand public</td><td>Pas de box domotique, mais charge le réseau du client</td></tr>
<tr><td><b>Matter</b></td><td>Wi-Fi ou Thread</td><td>En déploiement chez les grandes marques</td><td>Promesse : tout parle avec tout. À vérifier produit par produit</td></tr>
</tbody></table>
<div class="key"><b>Réflexe comptoir :</b> « Vous avez déjà une box ou une appli ? Laquelle ? » La réponse fixe la marque et le protocole avant même de parler produit.</div>
<div class="tip"><b>Bidirectionnel ou pas :</b> X3D et io renvoient l'état (le client voit dans l'appli que le volet est bien fermé). RTS envoie l'ordre sans confirmation.</div>`,
quiz:[["X3D est le protocole de…",["Somfy","Delta Dore","Legrand"],1,"Radio 868 MHz bidirectionnelle de Delta Dore (Tyxia, Tydom)."],
["Pourquoi Zigbee couvre mieux la maison quand on ajoute des produits ?",["Il passe par le Wi-Fi","C'est un réseau maillé : chaque produit secteur relaie le signal","Il émet plus fort"],1,"Le maillage améliore la couverture à chaque produit alimenté ajouté."],
["Quelle est la limite de Somfy RTS ?",["Pas de retour d'état","Il faut du câble","Il ne marche qu'en Wi-Fi"],0,"RTS est unidirectionnel ; io-homecontrol est bidirectionnel."],
["Un produit Matter est annoncé compatible « avec tout ». Ton réflexe ?",["Le vendre comme universel","Vérifier la compatibilité produit par produit","Le refuser"],1,"Standard en déploiement : la compatibilité réelle dépend de chaque produit."]]},

{id:"gamme",t:"La gamme Téréva",sec:"Comprendre",html:`
<p class="kicker">Module 3</p><h2>Le rayon Maison connectée</h2><p class="lead">Le rayon Téréva compte 9 familles. Les automatismes de portail et de volets sont classés ailleurs : Électricité &gt; Sécurité et contrôle d'accès &gt; Automatismes des ouvrants.</p>
<table><thead><tr><th>Famille</th><th>Sous-familles</th><th>Marques et produits repères</th></tr></thead><tbody>
<tr><td>Chauffage électrique connecté</td><td>Radiateur, sèche-serviettes, plancher chauffant</td><td>Thermor (commande Mozaïk rénovation, kit KS)</td></tr>
<tr><td>Chauffage eau chaude connecté</td><td>Vanne connectée radiateur, passerelle chauffage</td><td>À vérifier sur le site</td></tr>
<tr><td>Chauffe-eau connecté</td><td>Électrique, thermodynamique</td><td>À vérifier sur le site</td></tr>
<tr><td>Régulation de chauffage</td><td>Thermostat d'ambiance, programmable, gestionnaire d'énergie, accessoires</td><td>Delta Dore Delta 8000, Schneider Wiser OpenTherm, Atlantic Navilink, De Dietrich, Bosch, Chappée</td></tr>
<tr><td>Contrôleur de consommation</td><td>Mesure par usage</td><td>À vérifier sur le site</td></tr>
<tr><td>Sécurité intrusion et contrôle d'accès</td><td>Pack alarme, détecteur d'intrusion, sonnette, interphone et visiophone, caméra</td><td>Delta Dore Tycam, Netatmo, Comelit</td></tr>
<tr><td>Sécurité risques domestiques</td><td>Coupures, détecteur fumée et CO, détecteur de fuite d'eau</td><td>À vérifier sur le site</td></tr>
<tr><td>Confort domestique</td><td>Purificateur d'air et double flux, prise connectée, éclairage connecté</td><td>Delta Dore Tyxia, Hager, Legrand Netatmo, Somfy, Yokis</td></tr>
<tr><td>Box connectée</td><td>Box domotique</td><td>Delta Dore Tydom, Schneider, Salus, Comelit</td></tr>
<tr><td><i>Automatismes des ouvrants</i></td><td>Volets roulants, portails battants et coulissants, portes de garage</td><td>Delta Dore Tyxia, Came Connect Line, Somfy</td></tr>
</tbody></table>
<div class="grid2">
 <div class="box"><b>Éclairage connecté</b><small>27 produits : 16 Delta Dore, 7 Hager, 3 Somfy, 1 Legrand Netatmo.</small></div>
 <div class="box"><b>Prise électrique connectée</b><small>24 produits.</small></div>
 <div class="box"><b>Legrand with Netatmo</b><small>68 produits.</small></div>
</div>`,
quiz:[["Où sont classés les automatismes de portail et de volets ?",["Maison connectée > Confort domestique","Électricité > Sécurité et contrôle d'accès > Automatismes des ouvrants","Outillage"],1,"Ils ne font pas partie des 9 familles du rayon Maison connectée."],
["La box domotique de Delta Dore s'appelle…",["Wiser","Tydom Home","Module Control"],1,"Pilotée par l'appli Tydom."],
["Wiser est la gamme de…",["Schneider","Hager","Somfy"],0,"Schneider Wiser, en Zigbee ; existe aussi en thermostat OpenTherm."],
["Prise et éclairage connectés sont dans la famille…",["Box connectée","Confort domestique","Régulation de chauffage"],1,"Confort domestique : purificateur d'air, prise et éclairage connectés."]]},

{id:"eclairage",t:"Éclairage connecté",sec:"Choisir",maj:"19 novembre 2026",verif:["Prix catalogue Téréva HT"],html:`
<p class="kicker">Module 4</p><h2>Connecter l'éclairage</h2><p class="lead">On garde l'interrupteur ou on le remplace par un émetteur, et un récepteur (micromodule) coupe la lampe. Le micromodule se loge derrière l'interrupteur ou dans le point lumineux.</p>
<table><thead><tr><th>Produit</th><th>Ce qu'il fait</th><th>Prix HT</th></tr></thead><tbody>
<tr><td>Pack va-et-vient Tyxia 501 avec neutre (Delta Dore)</td><td>Crée un va-et-vient à partir d'un interrupteur existant, tous types d'éclairage. Émetteur Tyxia 2600 + récepteur Tyxia 5610</td><td class="num">117,00 €</td></tr>
<tr><td>Émetteur multifonction Tyxia 2600 (Delta Dore)</td><td>Ajoute un point de commande, 1 à 2 voies marche/arrêt ou variation, sur pile lithium fournie</td><td class="num">62,00 €</td></tr>
<tr><td>Interrupteur connecté Céliane / dooxie with Netatmo (Legrand)</td><td>Remplace l'interrupteur. Version double avec neutre pour 2 points d'éclairage. Compensateur livré pour les LED de 5 à 10 W</td><td class="num">selon finition</td></tr>
</tbody></table>
<p class="src">Prix catalogue Téréva HT relevés le 19/11/2026 : vérifier avant de citer un chiffre au client.</p>
<div class="warn"><b>Pièges :</b> LED de faible puissance qui scintille ou reste allumée faiblement sur un produit sans neutre (→ compensateur) ; variateur sur une LED non dimmable (→ vérifier le logo « dimmable » sur l'ampoule).</div>
<h3>Le bon raisonnement</h3>
<ol><li>Le client a-t-il une box ou une appli ? → rester dans sa marque.</li><li>Le neutre arrive-t-il à l'interrupteur ? → avec neutre (Tyxia 501) ou sans neutre + compensateur.</li><li>Veut-il varier la lumière ? → récepteur variateur + ampoule dimmable, sinon marche/arrêt.</li></ol>`,
quiz:[["Que contient le pack Tyxia 501 ?",["Émetteur Tyxia 2600 + récepteur Tyxia 5610","Box Tydom + prise","Récepteur volet 5630"],0,"Il crée un va-et-vient à partir d'un interrupteur existant."],
["Une LED de 4 W reste faiblement allumée sur un interrupteur connecté sans neutre. Tu vends…",["Une ampoule plus puissante","Un compensateur (ou un produit avec neutre)","Un disjoncteur"],1,"La charge est trop faible pour un produit sans neutre."],
["La variation grésille. Première vérification ?",["L'ampoule est-elle dimmable ?","La box est-elle à jour ?","Le disjoncteur"],0,"Ampoule non dimmable ou puissance minimale du récepteur non atteinte."],
["L'émetteur Tyxia 2600 est alimenté…",["En 230 V","Par pile lithium fournie","Par la box"],1,"Il se colle où l'on veut : aucun câble."]]},

{id:"prises",t:"Prises connectées",sec:"Choisir",maj:"19 novembre 2026",verif:["Prix catalogue Téréva HT"],html:`
<p class="kicker">Module 5</p><h2>Prises et sorties de câble</h2><p class="lead">La prise connectée encastrée remplace une prise 2P+T classique. Chez Legrand with Netatmo : 16 A, 3 680 W maximum, protégée contre les surcharges, avec mesure de consommation. Elle accepte le gros électroménager.</p>
<table><thead><tr><th>Produit</th><th>Usage</th><th>Prix HT</th></tr></thead><tbody>
<tr><td>Sortie de câble connectée fil pilote 3000 W (Legrand)</td><td>Piloter un radiateur ou un chauffe-eau raccordé en sortie de câble</td><td class="num">118,48 €</td></tr>
<tr><td>Enjoliveur prise connectée Céliane with Netatmo Titanium</td><td>Finition, à vendre avec le mécanisme</td><td class="num">28,16 €</td></tr>
<tr><td>Prise connectée dooxie with Netatmo 16 A</td><td>Entrée de gamme, finition blanche, alu ou noire</td><td class="num">selon finition</td></tr>
</tbody></table>
<div class="warn"><b>Limite :</b> 16 A, 3 680 W correspond à un circuit prises 16 A. Une prise connectée ne remplace jamais un circuit dédié (four, lave-linge, lave-vaisselle, congélateur).</div>
<div class="key"><b>Question réflexe :</b> « Quel appareil sera branché ? » Radiateur ou chauffe-eau en sortie de câble → sortie fil pilote ; sinon → prise connectée 16 A.</div>`,
quiz:[["Limite d'une prise connectée Legrand with Netatmo ?",["10 A, 2 300 W","16 A, 3 680 W","32 A, 7 360 W"],1,"Protégée contre les surcharges, avec mesure de consommation."],
["Piloter un radiateur raccordé en sortie de câble ?",["Prise connectée 16 A","Sortie de câble connectée fil pilote 3000 W","Micromodule éclairage"],1,"Elle pilote radiateur ou chauffe-eau en sortie de câble."],
["Avec un mécanisme de prise Céliane connectée, tu vends aussi…",["L'enjoliveur et la plaque de la même gamme","Un compensateur","Un récepteur volet"],0,"Le mécanisme se vend sans finition."],
["La prise connectée peut-elle remplacer le circuit dédié d'un four ?",["Oui","Non"],1,"Les appareils à circuit dédié le gardent."]]},

{id:"volets",t:"Volets roulants",sec:"Choisir",maj:"19 novembre 2026",verif:["Prix catalogue Téréva HT", "Références de récepteurs disponibles"],html:`
<p class="kicker">Module 6</p><h2>Connecter les volets</h2><p class="lead">Avant tout, demande le type de moteur.</p>
<div class="grid2">
 <div class="box"><b>Moteur filaire 3 ou 4 fils</b><small>Montée, descente, neutre, terre : on ajoute un récepteur ou une commande connectée.</small></div>
 <div class="box"><b>Moteur radio déjà intégré</b><small>Somfy RTS ou io, par exemple : on reste dans la marque du moteur. Le prêt-à-poser dooxie de Legrand n'est pas compatible avec les volets à commande radio.</small></div>
</div>
<p>Le récepteur se choisit selon le <b>courant du moteur</b>, lié à son couple en Nm.</p>
<table><thead><tr><th>Produit</th><th>Moteur accepté / usage</th><th>Prix HT</th></tr></thead><tbody>
<tr><td>Récepteur Tyxia 5630 (Delta Dore)</td><td>1 A max (30 Nm), 2 positions favorites, retour d'état</td><td class="num">—</td></tr>
<tr><td>Récepteur Tyxia 5730 (Delta Dore)</td><td>2 A max (80 Nm), garantie 5 ans</td><td class="num">—</td></tr>
<tr><td>Récepteur filaire Tyxia 3730 (Delta Dore)</td><td>Jusqu'à 2 A, commande locale par interrupteur ou bouton-poussoir</td><td class="num">78,41 €</td></tr>
<tr><td>Télécommande Tyxia 1700 (Delta Dore)</td><td>5 équipements, portée jusqu'à 300 m en champ libre</td><td class="num">171,42 €</td></tr>
<tr><td>Pack Tyxia 642 (Delta Dore)</td><td>Volets en individuel ou par groupe ; ouverture auto en cas de fumée avec un détecteur compatible</td><td class="num">hors vente en ligne</td></tr>
<tr><td>Pack prêt-à-poser Yokis (MVR500ER + TLM1T45)</td><td>Mixte filaire et radio, moteurs 3 ou 4 fils sans radio, centralisable par fil pilote</td><td class="num">—</td></tr>
<tr><td>Prêt-à-poser dooxie (Legrand Netatmo)</td><td>Centralise des volets sans tirer de fils ; butée mécanique ou électronique</td><td class="num">—</td></tr>
</tbody></table>
<div class="key"><b>À retenir :</b> moteur ≤ 30 Nm → Tyxia 5630 (1 A) ; au-delà de 30 Nm → Tyxia 5730 (2 A). Commande centralisée → télécommande multicanal ou prêt-à-poser centralisation.</div>`,
quiz:[["Première question pour connecter un volet ?",["La couleur du coffre","Le type de moteur","L'étage"],1,"Filaire 3/4 fils ou radio intégrée : tout en découle."],
["Volets Somfy RTS : peut-on ajouter un récepteur Tyxia ?",["Oui","Non, on reste en Somfy (ou on change le moteur pour un filaire)"],1,"Le moteur a déjà sa radio."],
["Moteur de 50 Nm : quel récepteur ?",["Tyxia 5630","Tyxia 5730","Tyxia 2600"],1,"Au-delà de 30 Nm : 5730, jusqu'à 2 A (80 Nm)."],
["Le prêt-à-poser dooxie convient-il à des volets radio ?",["Oui","Non"],1,"Il centralise uniquement des volets à commande filaire."]]},

{id:"portails",t:"Portails",sec:"Choisir",html:`
<p class="kicker">Module 7</p><h2>Portails et automatismes</h2><p class="lead">Chez Came, la gamme Connect Line se pilote à distance via la passerelle CONNECT GW (GSM, Wi-Fi ou LAN).</p>
<table><thead><tr><th>Produit</th><th>Pour</th></tr></thead><tbody>
<tr><td>Kit Came BXV400 Connect Line 24 V</td><td>Portail coulissant jusqu'à 14 m et 400 kg</td></tr>
<tr><td>Kit Came AXI Connect Line 24 V</td><td>Portail battant à vis sans fin, jusqu'à 2,5 m et 300 kg par vantail</td></tr>
<tr><td>Hager TRM694G (émetteur 2 entrées, récepteur 1 sortie, KNX radio)</td><td>Portail existant non connecté : contact sec qui envoie l'impulsion d'ouverture</td></tr>
</tbody></table>
<div class="key"><b>Question réflexe :</b> « L'automatisme existe déjà ? » Oui → micromodule à contact sec. Non → kit connecté (Came Connect Line).</div>
<div class="tip"><b>Vente complémentaire :</b> photocellules, clignotant, télécommandes supplémentaires, passerelle connectée.</div>`,
quiz:[["Portail motorisé existant mais non connecté. Solution ?",["Changer tout le kit","Micromodule à contact sec (Hager TRM694G)","Une prise connectée"],1,"Le contact sec envoie l'impulsion d'ouverture à l'automatisme existant."],
["Passerelle de la gamme Came Connect Line ?",["Tydom Home","CONNECT GW","Wiser"],1,"Liaison GSM, Wi-Fi ou LAN."],
["Le kit BXV400 convient à…",["Un coulissant jusqu'à 14 m et 400 kg","Un battant de 2,5 m","Un volet roulant"],0,"L'AXI vise les battants (2,5 m, 300 kg par vantail)."],
["Les télécommandes Came utilisent…",["Du Zigbee","Du 433,92 MHz à code tournant","Du Bluetooth"],1,"Le rolling code empêche la copie."]]},

{id:"scenarios",t:"Automatisations et scénarios",sec:"Concevoir",html:`
<p class="kicker">Module 8</p><h2>Rendre la maison « intelligente »</h2><p class="lead">Une automatisation = un déclencheur + une condition (facultative) + une ou plusieurs actions. Le client n'achète pas un micromodule : il achète « mes volets se ferment seuls au coucher du soleil ».</p>
<p><b>Déclencheurs possibles :</b> heure fixe, lever ou coucher du soleil, capteur (mouvement, température, fumée, ouverture), géolocalisation du téléphone, bouton, voix.</p>
<table><thead><tr><th>Scénario</th><th>Déclencheur</th><th>Actions</th><th>Matériel minimum</th></tr></thead><tbody>
<tr><td>Départ</td><td>Bouton « Je sors » ou géolocalisation</td><td>Tout éteindre, fermer les volets, baisser le chauffage</td><td>Box + récepteurs éclairage et volets</td></tr>
<tr><td>Réveil</td><td>Heure, jours de semaine</td><td>Ouvrir les volets de la chambre, allumer la salle de bain</td><td>Récepteurs volets + éclairage</td></tr>
<tr><td>Soleil d'été</td><td>Température ou ensoleillement</td><td>Descendre les volets côté sud</td><td>Capteur ou météo de l'appli + récepteurs volets</td></tr>
<tr><td>Simulation de présence</td><td>Mode vacances</td><td>Allumer et éteindre des lampes au hasard le soir</td><td>Box + récepteurs éclairage</td></tr>
<tr><td>Sécurité fumée</td><td>Détecteur de fumée compatible</td><td>Ouvrir les volets pour l'évacuation</td><td>Pack Tyxia 642 + détecteur Delta Dore</td></tr>
<tr><td>Arrivée</td><td>Télécommande ou appli</td><td>Ouvrir le portail, allumer l'allée</td><td>Automatisme connecté ou contact sec + éclairage</td></tr>
<tr><td>Énergie</td><td>Heures creuses ou surplus solaire</td><td>Lancer chauffe-eau, prise du lave-linge</td><td>Prise connectée ou sortie fil pilote + gestionnaire d'énergie</td></tr>
</tbody></table>
<div class="key">Chez Legrand, l'appli <b>Home + Control</b> gère des automatisations à conditions multiples (éclairage, ouvrants, prises, production solaire, météo, ventilation). Chez Delta Dore, c'est l'appli <b>Tydom</b> avec la box Tydom Home.</div>`,
quiz:[["Une automatisation se compose de…",["Un déclencheur + une condition facultative + des actions","Une box + une appli","Un capteur + un disjoncteur"],0,"C'est l'argument de vente le plus fort."],
["Matériel minimum pour une simulation de présence ?",["Box + récepteurs éclairage","Un détecteur de fumée","Une sortie fil pilote"],0,"Mode vacances : lampes allumées au hasard le soir."],
["Quel scénario utilise le pack Tyxia 642 ?",["Sécurité fumée : ouverture des volets","Arrivée : ouverture du portail","Énergie"],0,"Avec un détecteur de fumée Delta Dore compatible."],
["L'appli des automatisations Legrand ?",["Tydom","Home + Control","CONNECT GW"],1,"Conditions multiples : éclairage, ouvrants, prises, solaire, météo, ventilation."]]},

{id:"normes",t:"Normes : NF C 15-100",sec:"Concevoir",maj:"novembre 2026",verif:["Valeurs du tableau de circuits modifiées par la NF C 15-100 version 2024"],html:`
<p class="kicker">Module 9</p><h2>Le connecté ne change pas les règles du circuit</h2><p class="lead">Un micromodule ou une prise connectée se pose sur un circuit conforme, avec la même section de fil et le même calibre de disjoncteur. Valeurs d'après le guide et l'infographie Legrand de la norme.</p>
<table><thead><tr><th>Circuit</th><th>Section</th><th>Disjoncteur maxi</th><th>Limite</th></tr></thead><tbody>
<tr><td>Éclairage</td><td>1,5 mm²</td><td>16 A</td><td>8 points lumineux par circuit ; au moins 2 circuits si logement &gt; 35 m²</td></tr>
<tr><td>Prises 2P+T</td><td>1,5 mm²</td><td>16 A</td><td>8 prises par circuit</td></tr>
<tr><td>Prises 2P+T</td><td>2,5 mm²</td><td>20 A</td><td>12 prises par circuit</td></tr>
<tr><td>Volets roulants</td><td>1,5 mm²</td><td>16 A</td><td>1 circuit dédié pour l'ensemble ; conseillé de répartir sur 2 circuits</td></tr>
<tr><td>Chauffage électrique</td><td>2,5 mm²</td><td>20 A</td><td>1 circuit par tranche de 4 500 W</td></tr>
<tr><td>Lave-linge, lave-vaisselle, four, congélateur</td><td>2,5 mm²</td><td>20 A</td><td>1 circuit dédié chacun</td></tr>
</tbody></table>
<h3>Ce qui touche directement la domotique</h3>
<ul><li><b>Tableau électrique :</b> garder au moins 20 % d'emplacements libres, pour un gestionnaire d'énergie, un contacteur ou un module connecté.</li>
<li><b>Coffret de communication</b> dans la GTL et prises RJ45 obligatoires dans le neuf : c'est là que se placent la box Internet et la box domotique.</li>
<li><b>Prise connectée :</b> sa limite (16 A, 3 680 W) correspond à un circuit prises 16 A ; elle ne remplace jamais un circuit dédié.</li>
<li><b>Produits radio sur pile</b> (émetteurs, télécommandes) : très basse tension, aucune contrainte de circuit, d'où leur intérêt en rénovation.</li></ul>
<div class="warn">Une nouvelle version de la NF C 15-100 a été publiée en 2024 et est devenue obligatoire en 2025. Vérifier dans un guide fabricant à jour quelles valeurs du tableau ont changé avant de les donner à un client.</div>`,
quiz:[["Circuit éclairage : nombre de points, section, disjoncteur ?",["8 points, 1,5 mm², 16 A","12 points, 2,5 mm², 20 A","5 points, 1,5 mm², 10 A"],0,"Et au moins 2 circuits éclairage au-delà de 35 m²."],
["Circuit prises en 2,5 mm² ?",["16 A, 8 prises","20 A, 12 prises","32 A, 6 prises"],1,"En 1,5 mm² : 16 A et 8 prises."],
["Réserve à garder dans le tableau ?",["5 %","Au moins 20 %","50 %"],1,"Pour ajouter gestionnaire d'énergie, contacteur ou module connecté."],
["Chauffage électrique : combien de puissance par circuit ?",["2 000 W","4 500 W","9 000 W"],1,"2,5 mm², 20 A, un circuit par tranche de 4 500 W."]]},

{id:"comptoir",t:"Au comptoir : pannes et vente",sec:"Conseiller",html:`
<p class="kicker">Module 10</p><h2>Les situations du quotidien</h2><p class="lead">Les questions à poser, les pannes fréquentes et la vente complémentaire qui évite au client de revenir.</p>
<h3>Questions pour choisir</h3>
<table><thead><tr><th>Sous-catégorie</th><th>Question</th><th>Si oui</th><th>Si non</th></tr></thead><tbody>
<tr><td>Toutes</td><td>Le client a-t-il déjà une box ou une appli ?</td><td>Rester dans sa marque</td><td>Pack de démarrage avec box</td></tr>
<tr><td>Toutes</td><td>Neuf ou grosse rénovation ?</td><td>Filaire ou gamme encastrée (Céliane, dooxie)</td><td>Radio et micromodules (Tyxia, Yokis)</td></tr>
<tr><td>Éclairage</td><td>Le neutre arrive-t-il à l'interrupteur ?</td><td>Produit avec neutre (Tyxia 501)</td><td>Sans neutre + compensateur pour LED</td></tr>
<tr><td>Éclairage</td><td>Veut-il varier la lumière ?</td><td>Récepteur variateur + ampoule dimmable</td><td>Récepteur marche/arrêt</td></tr>
<tr><td>Volets</td><td>Le moteur a-t-il une radio intégrée (RTS, io) ?</td><td>Rester chez le fabricant du moteur</td><td>Récepteur filaire ou radio sur moteur 3 ou 4 fils</td></tr>
<tr><td>Volets</td><td>Couple supérieur à 30 Nm ?</td><td>Tyxia 5730 (2 A)</td><td>Tyxia 5630 (1 A)</td></tr>
<tr><td>Volets</td><td>Commande centralisée ?</td><td>Télécommande multicanal ou prêt-à-poser centralisation</td><td>Commande unitaire</td></tr>
<tr><td>Prises</td><td>Radiateur ou chauffe-eau en sortie de câble ?</td><td>Sortie fil pilote</td><td>Prise connectée 16 A</td></tr>
<tr><td>Portail</td><td>L'automatisme existe déjà ?</td><td>Contact sec (Hager TRM694G)</td><td>Kit connecté (Came Connect Line)</td></tr>
</tbody></table>
<h3>Pannes → solutions</h3>
<table><thead><tr><th>Symptôme</th><th>Cause probable</th><th>Solution</th></tr></thead><tbody>
<tr><td>LED qui clignote ou reste légèrement allumée</td><td>Produit sans neutre, charge trop faible</td><td>Compensateur ou passage en « avec neutre »</td></tr>
<tr><td>Variation qui grésille ou saute</td><td>Ampoule non dimmable ou puissance mini non atteinte</td><td>Ampoule dimmable, vérifier la puissance minimale du récepteur</td></tr>
<tr><td>Volet qui ne répond plus à l'appli mais OK en local</td><td>Box déconnectée ou Wi-Fi coupé</td><td>Redémarrer la box, vérifier Internet</td></tr>
<tr><td>Volet qui part dans le mauvais sens</td><td>Fils montée et descente inversés</td><td>Inverser les deux phases moteur ou le réglage dans l'appli</td></tr>
<tr><td>Volet qui s'arrête avant la fin de course</td><td>Fins de course mal réglées, ou récepteur sous-dimensionné</td><td>Régler le moteur ; vérifier le courant moteur face au récepteur</td></tr>
<tr><td>Produit radio qui ne répond qu'à courte distance</td><td>Pile faible, obstacle (béton, métal), produit trop loin</td><td>Changer la pile, ajouter un répéteur ou un produit secteur entre les deux</td></tr>
<tr><td>Prise connectée qui coupe seule</td><td>Surcharge (&gt; 16 A)</td><td>Brancher l'appareil sur un circuit dédié</td></tr>
<tr><td>Appairage impossible</td><td>Autre protocole ou produit déjà appairé ailleurs</td><td>Vérifier le protocole ; remise à zéro (notice)</td></tr>
</tbody></table>
<h3>Ventes complémentaires</h3>
<table><thead><tr><th>Produit vendu</th><th>À proposer avec</th></tr></thead><tbody>
<tr><td>Micromodule éclairage</td><td>Boîte d'encastrement profonde, bornes de connexion, compensateur LED, ampoule dimmable</td></tr>
<tr><td>Interrupteur ou prise connectée encastrée</td><td>Enjoliveur et plaque de la même gamme, griffes</td></tr>
<tr><td>Récepteur volet roulant</td><td>Télécommande multicanal, câble 4 conducteurs, bornes, gaine ICTA</td></tr>
<tr><td>Box domotique</td><td>Câble RJ45, détecteur de fumée compatible, détecteur d'ouverture</td></tr>
<tr><td>Automatisme portail</td><td>Photocellules, clignotant, télécommandes supplémentaires, passerelle connectée</td></tr>
<tr><td>Thermostat connecté</td><td>Sonde extérieure, têtes thermostatiques connectées pour les pièces</td></tr>
<tr><td>Tout produit sur pile</td><td>Pile de rechange du bon format (CR2032, lithium)</td></tr>
</tbody></table>`,
quiz:[["Volet qui ne répond plus à l'appli mais fonctionne en local ?",["Moteur grillé","Box déconnectée ou Wi-Fi coupé","Fils inversés"],1,"Redémarrer la box et vérifier la connexion Internet."],
["Prise connectée qui coupe toute seule ?",["Surcharge au-delà de 16 A","Pile faible","Neutre absent"],0,"Brancher l'appareil sur un circuit dédié."],
["Avec un récepteur volet, tu proposes…",["Télécommande multicanal, câble 4 conducteurs, bornes, gaine ICTA","Ampoule dimmable","Photocellules"],0,"De quoi raccorder et centraliser proprement."],
["Avec une box domotique, tu proposes…",["Câble RJ45, détecteur de fumée compatible, détecteur d'ouverture","Disjoncteur 32 A","Compensateur"],0,"La box prend tout son intérêt avec des capteurs."]]}
];
const GLO=[["Actionneur / récepteur","Produit qui exécute l'ordre sur la charge 230 V"],["Appairage","Association d'un émetteur et d'un récepteur (ou d'un produit à la box)"],["Bidirectionnel","Le produit renvoie son état (X3D, io-homecontrol)"],["Box / passerelle","Relie les produits à Internet et à l'appli ; traduit les protocoles"],["Compensateur","Petit module qui ajoute de la charge pour les LED faibles sur produit sans neutre"],["Contact sec","Sortie qui envoie une impulsion sans tension, pour piloter un automatisme existant"],["Dimmable","Ampoule compatible avec la variation"],["Fil pilote","Fil qui transmet les ordres de chauffage aux radiateurs"],["GTL","Gaine technique logement : tableau et coffret de communication"],["ICTA","Gaine électrique annelée encastrable"],["io-homecontrol","Radio 868 MHz bidirectionnelle (Somfy io)"],["KNX","Standard pro ouvert, filaire ou radio (Hager)"],["Maillé","Réseau où chaque produit secteur relaie le signal (Zigbee)"],["Matter","Standard multimarque sur Wi-Fi ou Thread"],["Micromodule","Récepteur compact logé derrière l'interrupteur ou au point lumineux"],["Neutre","Conducteur bleu ; nécessaire à beaucoup de produits connectés"],["RTS","Radio 433 MHz unidirectionnelle (Somfy RTS)"],["Scénario","Déclencheur + condition facultative + actions"],["X3D","Radio 868 MHz bidirectionnelle de Delta Dore"],["Zigbee","Radio 2,4 GHz maillée (Legrand with Netatmo, Schneider Wiser)"]];
const SOURCES=[["Téréva, rayon Maison connectée","https://www.tereva.fr/C-454373-maison-connectee"],["Téréva, éclairage connecté","https://www.tereva-direct.fr/C-454400-eclairage-connecte"],["Téréva, prise électrique connectée","https://www.tereva.fr/C-454402-prise-electrique-connectee"],["Téréva, Legrand with Netatmo","https://www.tereva.fr/C-539089-legrand-with-netatmo"],["Legrand, guide NF C 15-100","https://lafibre.info/images/energie/202207_legrand_guide_norme_nf_c_15-100.pdf"],["Legrand, infographie NF C 15-100","https://assets.legrand.com/general/ouidoo/pdf/infographie-norme-nfc15100-grand-public.pdf"],["Legrand, automatisations Home + Control","https://www.legrand.fr/questions-frequentes/comment-piloter-ma-maison-connectee-avec-les-automatisations-de-lapp-home-control"],["Schneider Electric, nouvelle NF C 15-100","https://blog.se.com/fr/residentiel/2025/09/04/nfc-15-100-regles-cles-pour-le-logement-2025/"]];

/* Banque de l'examen final : questions de cas pratiques, en plus des quiz des modules (tirage au hasard) */
const EXAM=[
["Volets Somfy RTS : le client verra-t-il dans l'appli que le volet est bien fermé ?",["Oui","Non : RTS est unidirectionnel"],1,"io-homecontrol, lui, renvoie la position."],
["En Zigbee, ajouter des produits sur secteur…",["Affaiblit le réseau","Améliore la couverture (réseau maillé)"],1,"Chaque produit secteur relaie le signal."],
["Pas de neutre à l'interrupteur et des LED de 5 W : que vendre ?",["Un produit avec neutre","Un produit sans neutre + compensateur"],1,"Sinon la LED scintille ou luit éteinte."],
["Moteur de volet de 40 Nm : quel récepteur Tyxia ?",["5630 (1 A)","5730 (2 A)"],1,"Au-delà de 30 Nm : 5730."],
["Portail déjà motorisé, non connecté : quelle solution ?",["Changer tout l'automatisme","Un module à contact sec qui envoie l'impulsion"],1,"Hager TRM694G par exemple."],
["Radiateur raccordé en sortie de câble à piloter : quel produit ?",["Prise connectée","Sortie de câble connectée fil pilote"],1,"Un radiateur ne se branche jamais sur une prise."],
["Une automatisation se compose de…",["Une box et une appli","Un déclencheur, une condition facultative et des actions"],1,"Le client achète un scénario, pas un micromodule."],
["Fréquence radio du protocole X3D de Delta Dore ?",["433 MHz","868 MHz","2,4 GHz"],1,"Bidirectionnel, retour d'état."],
["Un client Delta Dore veut ajouter un interrupteur Zigbee Legrand. Ta réponse ?",["Ça marche directement","Rester dans sa marque, ou passer par une passerelle qui traduit"],1,"On ne mélange pas les protocoles sans passerelle."],
["Le client veut brancher son lave-linge sur une prise connectée pour le piloter. Limite à rappeler ?",["Aucune","Elle reste sur un circuit dédié conforme, 16 A maximum"],1,"Une prise connectée ne remplace jamais un circuit dédié."],
["Le volet descend quand on appuie sur « monter ». Cause ?",["Récepteur HS","Fils montée et descente inversés"],1,"Inverser les deux phases moteur ou le réglage dans l'appli."],
["La variation grésille ou saute. Piste ?",["Ampoule non dimmable ou puissance minimale non atteinte","Box déconnectée"],0,"Vérifier le logo dimmable et la puissance mini du récepteur."],
["Rénovation sans saignées : quelle technologie privilégier ?",["Bus filaire KNX","Radio (micromodules, émetteurs sur pile)"],1,"Environ 90 % des ventes comptoir."],
["Réserve à garder dans le tableau pour ajouter un module connecté ou un gestionnaire d'énergie ?",["5 %","20 %","50 %"],1,"Au moins 20 % d'emplacements libres."]
];

const EXTRA=[{id:"calc",t:"Outils de choix",sec:"Pratiquer"},{id:"exam",t:"Examen final",sec:"Valider"},{id:"glossaire",t:"Glossaire et sources",sec:"Valider"}];
const ALL=[...M,...EXTRA];

/* ======================= OUTILS ======================= */
function calcHTML(){return `
<section class="card"><p class="kicker">Outil 1</p><h2>Choisir l'éclairage connecté</h2><p class="lead">Réponds aux questions du client : l'outil propose le produit et la vente complémentaire.</p>
<div class="calc">
 <label>Box ou appli existante<select id="l_box"><option value="none">Aucune</option><option value="dd">Delta Dore (Tydom)</option><option value="lg">Legrand with Netatmo</option><option value="se">Schneider Wiser</option></select></label>
 <label>Travaux<select id="l_trav"><option value="reno">Rénovation</option><option value="neuf">Neuf / grosse rénovation</option></select></label>
 <label>Neutre à l'interrupteur<select id="l_n"><option value="1">Oui</option><option value="0">Non</option></select></label>
 <label>Variation souhaitée<select id="l_v"><option value="0">Non</option><option value="1">Oui</option></select></label>
 <label>Puissance de la LED (W)<input type="number" id="l_w" value="6" min="1" step="1"></label>
</div><div class="res" id="r1"></div><div class="reco" id="r1t"></div></section>
<section class="card"><p class="kicker">Outil 2</p><h2>Choisir le récepteur de volet</h2>
<div class="calc">
 <label>Type de moteur<select id="v_m"><option value="fil">Filaire 3 ou 4 fils</option><option value="rts">Radio Somfy RTS</option><option value="io">Radio Somfy io</option></select></label>
 <label>Couple du moteur (Nm)<input type="number" id="v_nm" value="20" min="1"></label>
 <label>Nombre de volets<input type="number" id="v_n" value="4" min="1"></label>
 <label>Commande<select id="v_c"><option value="ind">Individuelle</option><option value="cen">Centralisée</option></select></label>
 <label>Garder un interrupteur local filaire<select id="v_l"><option value="0">Non</option><option value="1">Oui</option></select></label>
</div><div class="res" id="r2"></div><div class="reco" id="r2t"></div></section>
<section class="card"><p class="kicker">Outil 3</p><h2>Vérifier un circuit (NF C 15-100)</h2>
<div class="calc">
 <label>Circuit<select id="c_t"><option value="ecl">Éclairage</option><option value="pr">Prises 2P+T</option><option value="vol">Volets roulants</option><option value="ded">Circuit dédié (four, lave-linge…)</option></select></label>
 <label>Section<select id="c_s"><option value="1.5">1,5 mm²</option><option value="2.5">2,5 mm²</option></select></label>
 <label>Disjoncteur (A)<select id="c_d"><option>10</option><option selected>16</option><option>20</option><option>32</option></select></label>
 <label>Nombre de points / prises<input type="number" id="c_n" value="6" min="1"></label>
</div><div class="res" id="r3"></div><p class="lead" style="margin-top:10px;font-size:13px">Valeurs du guide Legrand repris dans le cours ; vérifier les changements de la version 2024 de la norme.</p></section>
<section class="card"><p class="kicker">Outil 4</p><h2>Chauffage électrique connecté</h2>
<div class="calc">
 <label>Nombre de radiateurs<input type="number" id="h_n" value="5" min="1"></label>
 <label>Puissance d'un radiateur (W)<input type="number" id="h_w" value="1500" step="250" min="250"></label>
 <label>Raccordement<select id="h_r"><option value="sc">Sortie de câble</option><option value="pr">Sur prise</option></select></label>
</div><div class="res" id="r4"></div><div class="reco" id="r4t"></div></section>`;}
const v=id=>parseFloat(String($(id).value).replace(",","."))||0;
const R=(b,l,c="")=>`<div class="${c}"><b>${b}</b><span>${l}</span></div>`;
function calcRun(){
 if(!$("r1"))return;
 /* éclairage */
 const box=$("l_box").value,neuf=$("l_trav").value==="neuf",n=$("l_n").value==="1",vr=$("l_v").value==="1",w=v("l_w");
 const brand=box==="dd"?"Delta Dore (X3D)":box==="lg"?"Legrand with Netatmo (Zigbee)":box==="se"?"Schneider Wiser (Zigbee)":(neuf?"Gamme encastrée Céliane / dooxie":"Radio : Tyxia ou Yokis");
 let prod=box==="dd"||(box==="none"&&!neuf)?(n?"Pack va-et-vient Tyxia 501 avec neutre":"Récepteur Tyxia version sans neutre"):box==="lg"||(box==="none"&&neuf)?"Interrupteur connecté Céliane / dooxie with Netatmo":"Interrupteur / micromodule Wiser";
 const comp=!n&&w<=10;
 $("r1").innerHTML=R(brand,"marque / protocole","ok")+R(n?"Avec neutre":"Sans neutre","type de produit")+R(vr?"Variateur":"Marche / arrêt","récepteur")+R(comp?"Oui":"Non","compensateur LED",comp?"ko":"ok");
 $("r1t").innerHTML=`<b>Proposition :</b> ${esc(prod)}${vr?" en version variation":""}.<br><b>À ajouter :</b> boîte d'encastrement profonde, bornes de connexion${comp?", compensateur LED":""}${vr?", ampoule dimmable (vérifier le logo)":""}${box==="none"?", box domotique si le client veut l'appli":""}.`;
 /* volets */
 const mt=$("v_m").value,nm=v("v_nm"),nv=Math.max(1,Math.round(v("v_n"))),cen=$("v_c").value==="cen",loc=$("v_l").value==="1";
 if(mt!=="fil"){
  $("r2").innerHTML=R("Rester Somfy","moteur déjà radio ("+(mt==="rts"?"RTS, sans retour d'état":"io, bidirectionnel")+")","ko")+R("Non","récepteur Tyxia / dooxie compatible","ko");
  $("r2t").innerHTML="<b>Proposition :</b> commandes et box de la marque du moteur, ou remplacement par un moteur filaire pour passer sur une autre gamme.";
 }else{
  const rec=loc?(nm<=80?"Tyxia 3730 (filaire, jusqu'à 2 A)":null):nm<=30?"Tyxia 5630 (1 A, 30 Nm)":nm<=80?"Tyxia 5730 (2 A, 80 Nm)":null;
  const tel=Math.ceil(nv/5);
  $("r2").innerHTML=R(rec||"Étude","récepteur conseillé",rec?"ok":"ko")+R(nv+" × ","récepteurs à prévoir")+R(cen?tel+" × Tyxia 1700":"Unitaire",cen?"télécommandes (5 équipements chacune)":"commande");
  $("r2t").innerHTML=rec?`<b>Proposition :</b> ${nv} récepteur${nv>1?"s":""} ${esc(rec)}${cen?`, ${tel} télécommande${tel>1?"s":""} Tyxia 1700 ou un prêt-à-poser de centralisation`:""}.<br><b>À ajouter :</b> câble 4 conducteurs, bornes, gaine ICTA. Option sécurité : pack Tyxia 642 + détecteur de fumée compatible.`:"Au-delà de 80 Nm (2 A), aucun récepteur du cours ne convient : vérifier le courant sur la plaque du moteur et la notice fabricant.";
 }
 /* circuit */
 const t=$("c_t").value,s=+$("c_s").value,d=+$("c_d").value,np=Math.round(v("c_n"));
 const rule={ecl:{s:[1.5],d:16,n:8,l:"8 points"},pr:{s:[1.5,2.5],d:s===2.5?20:16,n:s===2.5?12:8,l:s===2.5?"12 prises":"8 prises"},vol:{s:[1.5],d:16,n:Infinity,l:"circuit dédié, idéalement 2"},ded:{s:[2.5],d:20,n:1,l:"1 appareil"}}[t];
 const sOk=rule.s.includes(s)||(t!=="ded"&&s>rule.s[0]),dOk=d<=(t==="ecl"&&s===2.5?16:rule.d)&&!(s===1.5&&d>16),nOk=np<=rule.n;
 $("r3").innerHTML=R(sOk?"Conforme":"Non conforme","section "+fr(s,1)+" mm² (attendu "+rule.s.map(x=>fr(x,1)).join(" ou ")+" mm²)",sOk?"ok":"ko")+R(dOk?"Conforme":"Trop fort","disjoncteur "+d+" A (maxi "+(s===1.5?16:rule.d)+" A)",dOk?"ok":"ko")+R(nOk?"Conforme":"Trop de points",np+" sur ce circuit (maxi "+rule.l+")",nOk?"ok":"ko");
 /* chauffage */
 const hn=Math.max(1,Math.round(v("h_n"))),hw=v("h_w"),tot=hn*hw,circ=Math.ceil(tot/4500),sc=$("h_r").value==="sc";
 const okp=sc?hw<=3000:hw<=3680;
 $("r4").innerHTML=R(fr(tot)+" W","puissance totale")+R(circ,"circuit"+(circ>1?"s":"")+" chauffage (2,5 mm², 20 A)")+R(okp?"OK":"Trop puissant",sc?"sortie fil pilote 3000 W par radiateur":"prise connectée 3 680 W par radiateur",okp?"ok":"ko");
 $("r4t").innerHTML=`<b>Proposition :</b> ${hn} × ${sc?"sortie de câble connectée fil pilote 3000 W":"prise connectée 16 A"}${okp?"":" — puissance dépassée : vérifier la notice"}.<br><b>À ajouter :</b> thermostat ou gestionnaire d'énergie, sonde extérieure ; 20 % de place libre au tableau.`;
}

function gloHTML(){return `<section class="card"><p class="kicker">Référence</p><h2>Glossaire</h2><div class="glo">${GLO.map(([a,b])=>`<div><b>${esc(a)}</b> — ${esc(b)}</div>`).join("")}</div></section>
<section class="card"><h2>Normes et sources</h2><p class="src">Références : NF C 15-100 (installations électriques basse tension), guides Legrand de la norme. Les notices fabricants font foi ; prix Téréva HT relevés le 19/11/2026, à revérifier avant de les citer.</p><ul class="src">${SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>`;}

const badge = pct => ({ titre: "Expert maison connectée comptoir", texte: `Score de ${pct} % : tu maîtrises les protocoles, l'éclairage, les prises, les volets, les portails, les scénarios, la norme et le conseil client.` });
const entete = { titre: "Formation maison connectée", sous: "Devenir l'expert maison connectée du comptoir · catalogue Téréva · cours du 19 novembre 2026", logo: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z\"/><path d=\"M8.5 14.5a5 5 0 0 1 7 0M10.5 17a2 2 0 0 1 3 0\"/></svg>" };

export { M, EXAM, EXTRA, ALL, calcHTML, calcRun, gloHTML, badge, entete };
