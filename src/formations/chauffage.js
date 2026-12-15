/* eslint-disable */
// Contenu de la formation (modules, quiz, calculateurs). Le déroulé (navigation, quiz, progression, examen)
// est géré par src/pages/Formations.jsx ; les calculateurs gardent leurs id et sont relancés à chaque saisie.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });

/* ======================= SCHÉMAS ======================= */
const SCH_PAC=`<svg class="sch" viewBox="0 0 760 230" role="img" aria-label="Cycle d'une pompe à chaleur air/eau : unité extérieure, compresseur, échangeur, circuit de chauffage">
<text x="14" y="20" class="s">Le fluide frigorigène tourne en boucle ; l'eau du chauffage reste dans la maison</text>
<rect x="14" y="50" width="170" height="130" rx="12" fill="#e3f2fd" stroke="#111827" stroke-width="1.4"/><text x="99" y="74" text-anchor="middle">Unité extérieure</text><circle cx="99" cy="120" r="30" fill="#fff" stroke="#111827"/><path class="fan" d="M99 92v56M71 120h56M79 100l40 40M119 100l-40 40" stroke="#1e63d6" stroke-width="2"/><text x="99" y="170" text-anchor="middle" class="s">capte les calories de l'air</text>
<rect x="234" y="80" width="120" height="70" rx="10" fill="#fff3e0" stroke="#111827" stroke-width="1.4"/><text x="294" y="108" text-anchor="middle">Compresseur</text><text x="294" y="124" text-anchor="middle" class="s">le fluide chauffe</text><text x="294" y="137" text-anchor="middle" class="s">(inverter)</text>
<rect x="404" y="70" width="150" height="90" rx="10" fill="#fce4ec" stroke="#111827" stroke-width="1.4"/><text x="479" y="98" text-anchor="middle">Module hydraulique</text><text x="479" y="114" text-anchor="middle" class="s">échangeur à plaques :</text><text x="479" y="127" text-anchor="middle" class="s">le fluide chaud cède</text><text x="479" y="140" text-anchor="middle" class="s">sa chaleur à l'eau</text>
<rect x="604" y="50" width="142" height="130" rx="12" fill="#f5f5f5" stroke="#111827" stroke-width="1.4"/><text x="675" y="74" text-anchor="middle">Émetteurs</text><text x="675" y="96" text-anchor="middle" class="s">plancher 30–35 °C</text><text x="675" y="112" text-anchor="middle" class="s">radiateurs BT ≈ 45 °C</text><text x="675" y="128" text-anchor="middle" class="s">radiateurs HT 65–70 °C</text><text x="675" y="160" text-anchor="middle" class="s">+ ballon d'eau chaude</text>
<path class="sig hot" d="M184 100h50M354 100h50" stroke="#e0245e" stroke-width="3" fill="none"/>
<path class="sig cold" d="M404 140H200v20" stroke="#1e63d6" stroke-width="3" fill="none"/>
<path class="sig hot" d="M554 95h50" stroke="#e0245e" stroke-width="3" fill="none"/><path class="sig cold" d="M604 145h-50" stroke="#1e63d6" stroke-width="3" fill="none"/>
<text x="210" y="212" class="s">Rouge : fluide ou eau chauds · Bleu : retour refroidi. COP 3 à 4 : 1 kWh électrique → 3 à 4 kWh de chaleur.</text>
</svg>`;

/* ======================= CONTENU ======================= */
const M=[
{id:"bases",t:"Les bases : puissance, COP, températures",sec:"Comprendre",html:`
<p class="kicker">Module 1</p><h2>Parler juste de chauffage</h2><p class="lead">Quatre notions suffisent pour dimensionner à la louche et comprendre une notice.</p>
<div class="grid2">
 <div class="box"><b>Puissance — W ou kW</b><small>Ce que l'appareil peut fournir à un instant. Le besoin dépend du volume chauffé et de l'isolation.</small></div>
 <div class="box"><b>Énergie — kWh</b><small>Ce que l'on consomme dans le temps : 1 kW pendant 1 heure = 1 kWh. C'est ce qui est facturé.</small></div>
 <div class="box"><b>COP / SCOP</b><small>Pour une PAC : 1 kWh d'électricité restitue environ 3 à 4 kWh de chaleur (moins par grand froid). Le SCOP est la moyenne sur la saison.</small></div>
 <div class="box"><b>Température d'eau</b><small>Plus l'eau envoyée aux émetteurs est basse, meilleur est le rendement : plancher 30–35 °C, radiateurs basse température ≈ 45 °C, anciens radiateurs 65–70 °C.</small></div>
</div>
<h3>Dimensionnement rapide (repères de la fiche électricité)</h3>
<table><thead><tr><th>Isolation</th><th>Puissance par m³</th><th>Exemple : chambre 12 m² × 2,5 m = 30 m³</th></tr></thead><tbody>
<tr><td>Bonne (récent, rénové)</td><td>≈ 20 à 30 W/m³</td><td>≈ 750 W</td></tr>
<tr><td>Moyenne</td><td>≈ 30 à 40 W/m³</td><td>≈ 1 000 W</td></tr>
<tr><td>Faible (ancien, peu isolé)</td><td>40 W/m³ et plus</td><td>≈ 1 250 W et plus</td></tr>
</tbody></table>
<div class="key"><b>Repère PAC (assistant comptoir) :</b> environ 50 W/m² en bonne isolation, 70 W/m² en moyenne, 100 W/m² en faible isolation. La puissance exacte se fixe par l'étude thermique de l'installateur.</div>
<div class="tip"><b>Rendement électrique :</b> tous les radiateurs électriques transforment 100 % de l'électricité en chaleur. Le confort et la régulation font la différence de consommation, pas le « rendement ».</div>`,
quiz:[["Un COP de 3,5 signifie…",["3,5 kWh de chaleur pour 1 kWh d'électricité","3,5 kW de puissance","3,5 °C de gain"],0,"Le COP compare la chaleur restituée à l'électricité consommée."],
["Quel émetteur donne le meilleur rendement à une PAC air/eau ?",["Radiateurs fonte anciens","Plancher chauffant","Convecteurs"],1,"Le plancher fonctionne avec une eau à 30–35 °C."],
["Chambre de 30 m³, isolation moyenne : puissance approximative ?",["300 W","1 000 W","3 000 W"],1,"30 m³ × 35 W/m³ ≈ 1 000 W."],
["Pourquoi deux radiateurs électriques n'ont-ils pas le même confort ?",["Le rendement électrique change","La façon de diffuser la chaleur et la régulation changent","La tension change"],1,"Tous ont 100 % de rendement : l'inertie, le rayonnement et la régulation font la différence."]]},

{id:"pacae",t:"PAC air/eau",sec:"Comprendre",html:`
<p class="kicker">Module 2</p><h2>La pompe à chaleur air/eau</h2><p class="lead">Elle remplace une chaudière : elle chauffe l'eau des radiateurs ou du plancher, souvent avec l'eau chaude sanitaire.</p>
${SCH_PAC}
<h3>Comment ça marche</h3>
<ol><li>L'unité extérieure capte les calories de l'air, même par temps froid, grâce au fluide frigorigène qui s'évapore à très basse température.</li><li>Le compresseur comprime ce fluide : sa température monte fortement.</li><li>Dans le module hydraulique, le fluide chaud cède sa chaleur à l'eau du chauffage dans un échangeur à plaques, puis repart dehors.</li><li>Dégivrage : l'unité extérieure inverse le cycle quelques minutes pour faire fondre le givre ; vapeur et ruissellement sont normaux.</li></ol>
<h3>Quelle PAC pour quel logement ?</h3>
<table><thead><tr><th>Situation</th><th>Solution</th></tr></thead><tbody>
<tr><td>Plancher chauffant eau</td><td>PAC basse température (eau 30–35 °C) ; rafraîchissement doux possible en réversible</td></tr>
<tr><td>Radiateurs basse température</td><td>PAC basse température (eau ≈ 45 °C)</td></tr>
<tr><td>Radiateurs fonte ou acier anciens</td><td>PAC haute température (départ 65–70 °C), ou PAC hybride avec chaudière gaz</td></tr>
<tr><td>Aucun réseau d'eau (convecteurs)</td><td>Pas de PAC air/eau : PAC air/air (voir module 3)</td></tr>
<tr><td>Besoin d'eau chaude</td><td>Version « duo » avec ballon intégré (180–230 L) ou ballon séparé</td></tr>
</tbody></table>
<div class="grid2">
 <div class="box"><b>Monobloc</b><small>Tout le circuit frigorifique est dans l'unité extérieure ; seule l'eau entre dans la maison. Pas de liaison frigorifique à faire.</small></div>
 <div class="box"><b>Bi-bloc (split)</b><small>Liaisons frigorifiques entre l'unité extérieure et le module intérieur : manipulation de fluide, donc attestation de capacité.</small></div>
 <div class="box"><b>Hybride</b><small>PAC + chaudière gaz pilotées ensemble : la chaudière prend le relais quand la PAC n'est plus rentable.</small></div>
 <div class="box"><b>Géothermie</b><small>Sol/eau ou eau/eau : capteurs enterrés ou forage. Rendement stable, travaux plus lourds.</small></div>
</div>
<div class="warn"><b>Ce qu'on vérifie avant de chiffrer :</b> compteur mono ou tri et abonnement en kVA (au-delà de 12 à 14 kW, le triphasé est souvent préférable) ; place et bruit de l'unité extérieure (plots anti-vibratiles, ne pas souffler vers le voisin).</div>`,
quiz:[["Le client a des radiateurs fonte anciens et le gaz. Solution logique ?",["PAC basse température","PAC hybride ou PAC haute température","Climatiseur mobile"],1,"Les radiateurs anciens demandent une eau très chaude par grand froid."],
["Différence monobloc / bi-bloc ?",["Le monobloc a tout le fluide dans l'unité extérieure","Le bi-bloc n'a pas d'unité extérieure","Aucune"],0,"Bi-bloc = liaisons frigorifiques, donc manipulation de fluide."],
["L'unité extérieure fume et ruisselle en hiver. C'est…",["Une panne","Le dégivrage, normal","Une fuite de fluide"],1,"Le cycle s'inverse quelques minutes pour faire fondre le givre."],
["Pas de réseau d'eau chaude (convecteurs) : PAC air/eau ?",["Oui","Non, PAC air/air"],1,"La PAC air/eau n'aurait rien à alimenter."]]},

{id:"pacaa",t:"PAC air/air et climatisation",sec:"Comprendre",html:`
<p class="kicker">Module 3</p><h2>Chauffer et rafraîchir par l'air</h2><p class="lead">La PAC air/air (climatisation réversible) chauffe l'air de la pièce, pas l'eau : l'eau chaude sanitaire se fait à part.</p>
<table><thead><tr><th>Système</th><th>Pour qui</th></tr></thead><tbody>
<tr><td><b>Mono-split</b></td><td>Une pièce ou un séjour ouvert : une unité intérieure, une unité extérieure</td></tr>
<tr><td><b>Multi-split</b></td><td>2 à 4 pièces : une unité extérieure, une unité intérieure par pièce, chacune avec sa consigne</td></tr>
<tr><td><b>Gainable</b></td><td>Toute la maison avec combles accessibles : une unité cachée, gaines et grilles</td></tr>
<tr><td><b>Monobloc sans unité extérieure</b></td><td>Quand l'unité extérieure est interdite : deux percements en façade, moins puissant et plus bruyant</td></tr>
<tr><td><b>Climatiseur mobile</b></td><td>Dépannage seulement</td></tr>
</tbody></table>
<div class="grid2">
 <div class="box"><b>Dimensionner</b><small>Repère de l'assistant : environ 100 W/m² en exposition normale, 130 W/m² plein sud ou sous toiture. Tailles courantes : 2 · 2,5 · 3,5 · 5 · 7 kW.</small></div>
 <div class="box"><b>Inverter</b><small>Le compresseur adapte sa vitesse au besoin : pas d'arrêts-démarrages permanents, différentiel type F recommandé.</small></div>
 <div class="box"><b>Condensats</b><small>En froid, l'humidité condense sur l'unité intérieure : évacuation par tuyau en pente ou pompe de relevage.</small></div>
 <div class="box"><b>Une unité par pièce</b><small>L'air chaud ne passe pas d'une pièce fermée à l'autre.</small></div>
</div>`,
quiz:[["La PAC air/air produit-elle l'eau chaude sanitaire ?",["Oui","Non, il faut un chauffe-eau à part"],1,"Elle chauffe l'air, pas l'eau."],
["Maison avec combles accessibles, 5 pièces : solution discrète ?",["Gainable","5 climatiseurs mobiles","Mono-split"],0,"Une unité cachée distribue l'air par gaines et grilles."],
["Séjour de 30 m² plein sud : puissance repère ?",["≈ 1 kW","≈ 4 kW (30 × 130 W)","≈ 10 kW"],1,"30 m² × 130 W/m² ≈ 3,9 kW → modèle 5 kW ou 3,5 kW selon la notice."],
["À quoi sert la pompe de relevage sur un split ?",["Évacuer les condensats quand la pente manque","Monter la pression d'eau","Refroidir le compresseur"],0,"L'eau de condensation doit être évacuée."]]},

{id:"elec",t:"Chauffage électrique",sec:"Choisir",html:`
<p class="kicker">Module 4</p><h2>Radiateurs électriques et fil pilote</h2><p class="lead">Le bon appareil dépend de la pièce, de l'usage et du budget.</p>
<table><thead><tr><th>Appareil</th><th>Principe</th><th>Points forts / faibles</th></tr></thead><tbody>
<tr><td><b>Convecteur</b></td><td>Chauffe l'air</td><td>Pas cher, mais inconfortable et énergivore</td></tr>
<tr><td><b>Panneau rayonnant</b></td><td>Rayonnement + convection</td><td>Meilleur confort que le convecteur, prix modéré</td></tr>
<tr><td><b>Inertie sèche</b> (fonte, stéatite, céramique)</td><td>Accumule puis restitue</td><td>Chaleur douce et stable, plus lourd et plus cher</td></tr>
<tr><td><b>Inertie fluide</b></td><td>Fluide caloporteur</td><td>Chaleur homogène, montée en température plus lente</td></tr>
<tr><td><b>Sèche-serviettes</b></td><td>Souvent avec soufflerie</td><td>Salle de bain : volumes, appareil classe II</td></tr>
<tr><td><b>Plancher / plafond rayonnant</b></td><td>Câbles ou trames chauffantes</td><td>Invisible ; thermostat dédié</td></tr>
<tr><td><b>Soufflant</b></td><td>Résistance + ventilateur</td><td>Appoint rapide, bruyant</td></tr>
</tbody></table>
<h3>Les 6 ordres du fil pilote</h3>
<table><thead><tr><th>Ordre</th><th>Signal</th></tr></thead><tbody>
<tr><td>Confort</td><td>Aucun signal</td></tr><tr><td>Éco</td><td>Alternance complète 230 V</td></tr><tr><td>Hors-gel</td><td>Demi-alternance négative</td></tr><tr><td>Arrêt (délestage)</td><td>Demi-alternance positive</td></tr><tr><td>Confort −1 °C</td><td>230 V pendant 3 s toutes les 5 min</td></tr><tr><td>Confort −2 °C</td><td>230 V pendant 7 s toutes les 5 min</td></tr>
</tbody></table>
<div class="key"><b>À retenir :</b> le fil pilote passe par le même disjoncteur et le même différentiel que l'alimentation. Un radiateur se raccorde sur une <b>sortie de câble</b>, jamais sur une prise. En création, prévoir le fil pilote dans chaque circuit.</div>
<div class="warn"><b>Salle de bain :</b> rien en volumes 0 et 1 (sauf TBTS), appareil classe II en volume 2, raccordement sur sortie de câble.</div>`,
quiz:[["Le radiateur ignore la programmation. Première piste ?",["Fil pilote non raccordé ou programmateur HS","Disjoncteur trop gros","Radiateur trop puissant"],0,"Sans signal, le radiateur reste en confort."],
["Ordre « hors-gel » sur le fil pilote ?",["Aucun signal","Demi-alternance négative","Alternance complète"],1,"Aucun signal = confort ; alternance complète = éco."],
["Peut-on brancher un radiateur sur une prise ?",["Oui","Non, sur une sortie de câble"],1,"Raccordement fixe par sortie de câble."],
["Pour une salle de bain, appareil le plus adapté ?",["Sèche-serviettes classe II","Convecteur classe I en volume 1","Soufflant posé au sol"],0,"Il chauffe et sèche le linge, en respectant les volumes."]]},

{id:"plancher",t:"Plancher chauffant",sec:"Choisir",html:`
<p class="kicker">Module 5</p><h2>Plancher chauffant</h2><p class="lead">Chaleur très homogène, pieds au chaud, aucun appareil visible.</p>
<div class="grid2">
 <div class="box"><b>Plancher eau</b><small>Tubes noyés dans la chape, alimentés par une PAC ou une chaudière en basse température (30–35 °C). Émetteur idéal pour une PAC.</small></div>
 <div class="box"><b>Plancher électrique</b><small>Câbles, trame ou film sous le revêtement : dans la chape en neuf, sous carrelage ou parquet en rénovation.</small></div>
</div>
<h3>Comment ça marche (électrique)</h3>
<ol><li>Le courant chauffe les éléments par effet Joule ; la chaleur monte par le sol.</li><li>Le thermostat mesure la température de la pièce et celle du sol (sonde) et limite la température de surface.</li><li>La liaison froide relie l'élément chauffant au thermostat.</li></ol>
<div class="key"><b>Réflexes :</b> mesurer la résistance et l'isolement avant et après la pose ; montée en température lente en neuf (chape), programmer à l'avance ; travaux de perçage ou carrelage cassé = première piste de panne.</div>`,
quiz:[["Émetteur idéal d'une PAC air/eau ?",["Plancher chauffant eau","Convecteur","Soufflant"],0,"Il fonctionne en eau à 30–35 °C."],
["Que mesurer avant et après la pose d'un plancher électrique ?",["La résistance et l'isolement","La pression d'eau","Le débit d'air"],0,"Pour détecter une coupure ou un défaut d'isolement."],
["À quoi sert la sonde de sol ?",["Limiter la température de surface","Mesurer l'humidité","Compter les kWh"],0,"Elle protège le revêtement et le confort."],
["Le plancher ne chauffe plus après des travaux. Piste ?",["Câble abîmé par un perçage","Fil pilote inversé","Filtre encrassé"],0,"Perçage ou carreau cassé peuvent couper l'élément."]]},

{id:"ecs",t:"Eau chaude sanitaire",sec:"Choisir",html:`
<p class="kicker">Module 6</p><h2>Chauffe-eau</h2><p class="lead">Électrique classique ou thermodynamique : le choix dépend du budget, du local et du nombre de personnes.</p>
<table><thead><tr><th>Produit</th><th>À savoir</th></tr></thead><tbody>
<tr><td><b>Résistance blindée</b></td><td>Au contact de l'eau, pas chère, s'entartre vite</td></tr>
<tr><td><b>Résistance stéatite</b></td><td>Sous fourreau, se change sans vidanger, dure plus longtemps</td></tr>
<tr><td><b>Anode ACI</b></td><td>Protection anticorrosion sans entretien ; doit rester sous tension</td></tr>
<tr><td><b>Thermodynamique (CET)</b></td><td>Petite PAC sur le ballon : 2 à 3 fois moins de consommation ; air ambiant, extérieur ou air extrait</td></tr>
</tbody></table>
<h3>Capacité (repères Atlantic, besoin à 40 °C)</h3>
<table><thead><tr><th>Logement</th><th>T1</th><th>T2</th><th>T3</th><th>T4</th><th>T5</th></tr></thead><tbody>
<tr><td>Capacité</td><td>50 L</td><td>100–150 L</td><td>150–200 L</td><td>200–250 L</td><td>+ 250 L</td></tr></tbody></table>
<p class="lead">Consommations moyennes : bain 120 L, douche 40 à 80 L, vaisselle 30 L.</p>
<div class="key"><b>Raccordement :</b> électrique 2,5 mm² / 20 A + contacteur heures creuses ; côté eau, groupe de sécurité 7 bar obligatoire avec siphon à l'égout.</div>
<h3>Diagnostic express</h3>
<ul><li>Ça disjoncte → résistance probablement HS (fuite à la masse).</li><li>Plus d'eau chaude → contacteur sur Auto ? thermostat ? sécurité à réarmer ? puis résistance.</li><li>Eau tiède → thermostat mal réglé, résistance entartrée ou ballon sous-dimensionné.</li></ul>`,
quiz:[["Quel chauffe-eau consomme 2 à 3 fois moins ?",["Résistance blindée","Thermodynamique","Stéatite"],1,"Une petite PAC chauffe l'eau."],
["Avantage de la résistance stéatite ?",["Se change sans vidanger","Moins chère","Pas d'anode"],0,"Elle est sous fourreau, hors de l'eau."],
["Capacité pour un T4 ?",["50 L","200–250 L","500 L"],1,"Repère Atlantic pour un T4."],
["Plus d'eau chaude du tout : première vérification ?",["Contacteur heures creuses sur Auto","Changer le ballon","Le groupe de sécurité"],0,"Un contacteur sur Arrêt coupe la chauffe."]]},

{id:"vmc",t:"VMC et ventilation",sec:"Choisir",html:`
<p class="kicker">Module 7</p><h2>Ventiler le logement</h2><p class="lead">La VMC renouvelle l'air en continu : l'air neuf entre par les pièces sèches, l'air vicié sort par les pièces humides.</p>
<table><thead><tr><th>Type</th><th>Fonctionnement</th><th>Remarque</th></tr></thead><tbody>
<tr><td><b>Simple flux autoréglable</b></td><td>Débit constant</td><td>La plus simple, la moins chère</td></tr>
<tr><td><b>Hygroréglable A</b></td><td>Bouches qui s'adaptent à l'humidité</td><td>Entrées d'air fixes</td></tr>
<tr><td><b>Hygroréglable B</b></td><td>Bouches + entrées d'air hygro</td><td>Meilleures économies de chauffage</td></tr>
<tr><td><b>Double flux</b></td><td>Insufflation + extraction avec échangeur</td><td>Récupère la chaleur ; filtres à changer, by-pass l'été</td></tr>
</tbody></table>
<h3>Débits minimaux (arrêté du 24 mars 1982, m³/h)</h3>
<table><thead><tr><th>Pièces principales</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr></thead><tbody>
<tr><td>Débit total mini</td><td>35</td><td>60</td><td>75</td><td>90</td><td>105</td><td>120</td><td>135</td></tr>
<tr><td>Cuisine pointe</td><td>75</td><td>90</td><td>105</td><td>120</td><td>135</td><td>135</td><td>135</td></tr>
</tbody></table>
<div class="key"><b>Électrique :</b> circuit dédié 1,5 mm² protégé en 2 A ; la VMC tourne en permanence, jamais d'interrupteur pour la couper. Une hotte motorisée ne se raccorde jamais au réseau de VMC.</div>
<div class="tip"><b>Entretien :</b> nettoyer les bouches, changer les filtres de la double flux 1 à 2 fois par an, garder un passage d'air sous les portes.</div>`,
quiz:[["Calibre du disjoncteur d'une VMC ?",["2 A","16 A","20 A"],0,"Circuit dédié 1,5 mm² en 2 A."],
["Peut-on raccorder une hotte motorisée sur la VMC ?",["Oui","Non, jamais"],1,"Hotte en recyclage ou évacuation séparée."],
["Quelle VMC récupère la chaleur de l'air extrait ?",["Autoréglable","Double flux","Hygro A"],1,"L'échangeur réchauffe l'air neuf."],
["Débit total mini pour 4 pièces principales ?",["35 m³/h","90 m³/h","135 m³/h"],1,"Arrêté du 24 mars 1982."]]},

{id:"raccord",t:"Partie électrique",sec:"Installer",html:`
<p class="kicker">Module 8</p><h2>Raccorder sans se tromper</h2><p class="lead">Au comptoir on vend la partie électrique : section, protection, coupure.</p>
<table><thead><tr><th>Appareil</th><th>Câble / section</th><th>Protection</th></tr></thead><tbody>
<tr><td>PAC air/eau ou air/air</td><td>U1000 R2V 3G (mono) ou 5G (tri), section de la notice</td><td>Calibre de la notice, courbe C (D si demandé) ; différentiel 30 mA type F recommandé, A minimum</td></tr>
<tr><td>Appoint électrique de PAC</td><td>Selon notice</td><td>Circuit et protection séparés</td></tr>
<tr><td>Chauffage 1,5 mm²</td><td>16 A → ≈ 3 500 W (10 A → ≈ 2 250 W)</td><td>Disjoncteur courbe C</td></tr>
<tr><td>Chauffage 2,5 mm²</td><td>20 A → ≈ 4 500 W</td><td>Disjoncteur courbe C</td></tr>
<tr><td>Chauffage 4 mm²</td><td>25 A → ≈ 5 750 W</td><td>Disjoncteur courbe C</td></tr>
<tr><td>Chauffe-eau</td><td>2,5 mm²</td><td>20 A + contacteur heures creuses</td></tr>
<tr><td>VMC</td><td>1,5 mm²</td><td>2 A, circuit dédié jamais coupé</td></tr>
</tbody></table>
<ul><li><b>Interrupteur-sectionneur</b> à proximité de l'unité extérieure.</li><li><b>Câble de liaison / bus</b> entre unités : type et section du fabricant (blindé si demandé).</li><li>Unité éloignée du tableau : vérifier la chute de tension, monter d'une section si besoin ; parafoudre supplémentaire au-delà de 10 m du tableau.</li><li><b>Délesteur</b> ou gestionnaire d'énergie avant d'augmenter l'abonnement ; entrée <b>SG Ready</b> pour piloter la PAC avec le photovoltaïque.</li></ul>`,
quiz:[["Quel différentiel pour une PAC inverter ?",["Type AC","Type F recommandé (A minimum)","Aucun"],1,"Le variateur de vitesse demande un type F."],
["Où trouver section et calibre d'une PAC ?",["Dans la notice","Toujours 2,5 mm² / 20 A","Sur la facture"],0,"Selon l'intensité maximale de l'unité extérieure."],
["Circuit chauffage en 2,5 mm² / 20 A : puissance maxi ?",["≈ 2 250 W","≈ 4 500 W","≈ 9 000 W"],1,"1,5 mm² / 16 A ≈ 3 500 W ; 4 mm² / 25 A ≈ 5 750 W."],
["Obligatoire près de l'unité extérieure ?",["Interrupteur-sectionneur","Prise 16 A","Télérupteur"],0,"Pour couper et isoler en sécurité."]]},

{id:"regle",t:"Réglementation 2026",sec:"Installer",maj:"20 novembre 2026",verif:["Calendrier F-gas : PAC air/eau ≤ 12 kW au fluide de PRG ≥ 150", "Montants MaPrimeRénov' par geste et exclusions (PAC hybride, air/air)", "Fin annoncée de MaPrimeRénov' pour les PAC au 1er janvier 2027 et relais par les primes CEE", "Fréquence de l'entretien obligatoire des PAC"],html:`
<p class="kicker">Module 9</p><h2>Ce qui change en 2026–2027</h2><p class="lead">Repères à jour au 20 novembre 2026 : à revérifier avant de les citer à un client.</p>
<h3>Fluides frigorigènes (règlement F-gas UE 2024/573)</h3>
<ul><li>Au <b>1er janvier 2027</b>, les PAC air/eau neuves de 12 kW ou moins (monobloc et split) au fluide de PRG ≥ 150 ne peuvent plus être mises sur le marché : le R32 (PRG 675) en sort sur ce segment ; alternative courante : monobloc au R290 (propane).</li><li>Les appareils déjà installés restent utilisables, réparables et rechargeables.</li><li>Manipuler un fluide exige une <b>attestation de capacité</b> : c'est l'installateur qui la détient.</li></ul>
<h3>Aides (MaPrimeRénov' par geste)</h3>
<ul><li>En 2026, la PAC air/eau reste aidée : 5 000 € (très modeste), 4 000 € (modeste), 3 000 € (intermédiaire) ; la géothermie de 6 000 à 11 000 €. Installateur RGE obligatoire.</li><li>Depuis le 1er septembre 2026, la PAC hybride avec appoint fossile est exclue ; la PAC air/air n'est aidée que dans une rénovation d'ampleur.</li><li>Le gouvernement a annoncé la fin de MaPrimeRénov' pour les PAC au 1er janvier 2027, remplacée par la prime CEE : à vérifier au moment de la vente.</li></ul>
<h3>Autres repères</h3>
<ul><li><b>RE2020</b> en construction neuve : la puissance et le type de chauffage sont fixés par l'étude thermique.</li><li>Entretien d'une PAC : visite tous les 2 ans.</li></ul>
<div class="warn">Ne jamais promettre un montant d'aide : renvoyer vers un installateur RGE et France Rénov'.</div>`,
quiz:[["Que change le règlement F-gas au 1er janvier 2027 ?",["Fin des PAC air/eau neuves ≤ 12 kW au fluide de PRG ≥ 150","Interdiction de réparer les PAC au R32","Fin de toutes les PAC"],0,"Le parc installé reste réparable."],
["Qui peut manipuler le fluide d'une PAC bi-bloc ?",["Tout client","Un installateur titulaire de l'attestation de capacité","Le vendeur"],1,"Obligation réglementaire."],
["PAC hybride avec chaudière gaz en 2026 : MaPrimeRénov' par geste ?",["Oui, 5 000 €","Exclue depuis le 1er septembre 2026"],1,"Décret du 25 août 2026."],
["Le client demande le montant exact de son aide. Ta réponse ?",["Annoncer 5 000 €","Renvoyer vers un installateur RGE et France Rénov'"],1,"Les montants dépendent des revenus et évoluent en 2027."]]},

{id:"solaire",t:"Chauffe-eau solaire",sec:"Choisir",maj:"novembre 2026",verif:["Aides au chauffe-eau solaire et qualification RGE QualiSol"],html:`
<p class="kicker">Module</p><h2>Le chauffe-eau solaire individuel (CESI)</h2><p class="lead">Des capteurs sur le toit couvrent 50 à 70 % de l'eau chaude de l'année ; un appoint fait le reste.</p>
<table><thead><tr><th>Personnes</th><th>Ballon</th><th>Capteurs (centre de la France)</th></tr></thead><tbody>
<tr><td>1 à 2</td><td>200 L</td><td>≈ 2 m²</td></tr><tr><td>3 à 4</td><td>300 L</td><td>≈ 3 m²</td></tr><tr><td>5 et plus</td><td>400 L</td><td>≈ 4,5 m²</td></tr></tbody></table>
<p>Nord, est et montagne : environ 25 % de capteurs en plus ; plein sud méditerranéen : environ 15 % de moins. Orientation est ou ouest : environ 20 % de plus.</p>
<div class="key"><b>À vendre avec :</b> groupe de transfert (circulateur, régulation différentielle, soupape 6 bar), vase d'expansion solaire, liquide antigel, tube inox annelé isolé, groupe de sécurité 7 bar, mitigeur thermostatique de sortie.</div>
<div class="warn"><b>Brûlures :</b> l'eau solaire dépasse souvent 60 °C ; mitigeur thermostatique obligatoire pour ne pas dépasser 50 °C aux points de puisage des salles de bain (arrêté du 30 novembre 2005). Aides : installateur RGE QualiSol.</div>`,
quiz:[["Surface de capteurs pour 4 personnes au centre de la France ?",["≈ 1 m²","≈ 3 m²","≈ 10 m²"],1,"Repère : environ 1 m² par personne en ballon 300 L."],
["Pourquoi un mitigeur thermostatique en sortie de ballon solaire ?",["Pour économiser l'eau","Parce que l'eau peut dépasser 60 °C (risque de brûlure)","C'est décoratif"],1,"50 °C maximum aux points de puisage des salles de bain."],
["Le circuit solaire contient…",["De l'eau du réseau","Un liquide antigel en circuit fermé","Du fluide frigorigène"],1,"Le liquide caloporteur glycolé protège du gel."]]},
{id:"comptoir",t:"Au comptoir : pannes et vente",sec:"Conseiller",html:`
<p class="kicker">Module 10</p><h2>Les situations du quotidien</h2>
<h3>Questions à poser</h3>
<ol><li>Surface, isolation, émetteurs (radiateurs haute ou basse température, plancher) ?</li><li>Mono ou tri, quel abonnement en kVA ?</li><li>Distance entre l'unité extérieure et le tableau ?</li><li>Marque et modèle exacts (notice, pièces, codes erreur) ?</li></ol>
<h3>Pannes → solutions</h3>
<table><thead><tr><th>Symptôme</th><th>Cause probable</th><th>Ce que tu proposes</th></tr></thead><tbody>
<tr><td>PAC en défaut, code affiché</td><td>Alimentation, sonde, communication, débit</td><td>Lire le code dans la notice ; pièce d'origine</td></tr>
<tr><td>Le différentiel saute au démarrage de la PAC</td><td>Différentiel type AC ou partagé (variateur)</td><td>Différentiel 30 mA type F dédié</td></tr>
<tr><td>Unité extérieure couverte de givre</td><td>Dégivrage en cours (normal) ou unité mal placée</td><td>Laisser dégivrer ; vérifier l'écoulement des condensats</td></tr>
<tr><td>Le radiateur ignore la programmation</td><td>Fil pilote non raccordé, inversé, programmateur HS</td><td>Contrôler le raccordement, centrale de programmation</td></tr>
<tr><td>Pas d'eau chaude</td><td>Contacteur sur Arrêt, sécurité déclenchée, résistance HS</td><td>Contacteur, thermostat, résistance (bonne référence)</td></tr>
<tr><td>Le disjoncteur général saute</td><td>Abonnement dépassé</td><td>Délesteur, gestionnaire d'énergie, ou plus de kVA</td></tr>
<tr><td>VMC bruyante ou faible</td><td>Bouches encrassées, gaine écrasée, moteur fatigué</td><td>Nettoyage, gaine isolée, groupe de remplacement</td></tr>
</tbody></table>
<h3>Ventes complémentaires</h3>
<table><thead><tr><th>Produit vendu</th><th>À proposer avec</th></tr></thead><tbody>
<tr><td>PAC</td><td>Différentiel type F, disjoncteur, interrupteur-sectionneur, câble R2V, plots anti-vibratiles, support mural ou au sol, pompe de relevage (split)</td></tr>
<tr><td>Radiateur</td><td>Boîtier de sortie de câble, fil pilote, centrale de programmation ou module connecté</td></tr>
<tr><td>Chauffe-eau</td><td>Groupe de sécurité, siphon, raccords diélectriques, contacteur heures creuses</td></tr>
<tr><td>VMC</td><td>Bouches, entrées d'air, gaines isolées, disjoncteur 2 A</td></tr>
<tr><td>Thermostat</td><td>Sonde extérieure, têtes thermostatiques connectées</td></tr>
</tbody></table>`,
quiz:[["Le différentiel saute quand la PAC démarre. Solution ?",["Différentiel type F dédié","Disjoncteur plus gros","Débrancher la terre"],0,"Le type AC ne voit pas bien les courants du variateur."],
["Le disjoncteur général saute quand la PAC et le four tournent. Avant d'augmenter l'abonnement ?",["Délesteur ou gestionnaire d'énergie","Changer la PAC","Un parafoudre"],0,"Il coupe un instant les usages non prioritaires."],
["Avec un chauffe-eau, tu proposes…",["Groupe de sécurité, siphon, raccords diélectriques","Une pompe de relevage","Un fil pilote"],0,"Le groupe se change avec le ballon."],
["Première info à demander pour un code erreur PAC ?",["Marque et modèle exacts","La surface","La couleur"],0,"Les codes sont propres à chaque fabricant."]]}
];
const GLO=[["Appoint électrique","Résistance de secours de la PAC, sur circuit séparé"],["Attestation de capacité","Habilitation obligatoire pour manipuler un fluide frigorigène"],["Bi-bloc / monobloc","PAC avec liaisons frigorifiques entre deux unités / tout le fluide dans l'unité extérieure"],["CET","Chauffe-eau thermodynamique : PAC sur ballon"],["COP / SCOP","Chaleur restituée / électricité consommée ; SCOP = moyenne saisonnière"],["Condensats","Eau de condensation d'une unité de climatisation, à évacuer"],["Contacteur jour / nuit","Lance le chauffe-eau en heures creuses (Auto / Marche / Arrêt)"],["Dégivrage","Inversion du cycle pour faire fondre le givre sur l'unité extérieure"],["Délesteur","Coupe un instant les circuits non prioritaires pour ne pas dépasser l'abonnement"],["F-gas","Règlement européen 2024/573 sur les gaz fluorés"],["Fil pilote","Fil qui transmet 6 ordres de chauffage aux radiateurs"],["Gainable","Climatisation cachée dans les combles, distribuée par gaines"],["Hybride","PAC + chaudière gaz pilotées ensemble"],["Hygroréglable","VMC dont les bouches (A) ou aussi les entrées d'air (B) suivent l'humidité"],["Inertie","Capacité d'un radiateur à stocker puis restituer la chaleur"],["Inverter","Compresseur à vitesse variable"],["PRG","Potentiel de réchauffement global d'un fluide (R32 : 675, R290 : 3)"],["R290","Propane : fluide naturel des PAC récentes"],["RE2020","Réglementation environnementale des constructions neuves"],["RGE","Reconnu garant de l'environnement : label requis pour les aides"],["SG Ready","Entrée qui permet de piloter la PAC avec le photovoltaïque"],["Sortie de câble","Raccordement fixe d'un radiateur ou d'un chauffe-eau"]];
const SOURCES=[["Règlement (UE) 2024/573 (F-gas)","https://eur-lex.europa.eu/eli/reg/2024/573/oj"],["Selectra — PAC R32 interdite au 1er janvier 2027","https://selectra.info/energie/actualites/marche/pompe-a-chaleur-r32-interdite-1er-janvier-2027"],["Selectra — PAC hybride exclue de MaPrimeRénov' au 1er septembre 2026","https://selectra.info/energie/actualites/renovation-energetique/pac-hybride-appoint-fossile-exclue-maprimerenov-1er-septembre-2026"],["Selectra — fin annoncée de MaPrimeRénov' pour les PAC au 1er janvier 2027","https://selectra.info/energie/actualites/marche/maprimerenov-pompe-a-chaleur-fin-1er-janvier-2027"],["CAPEB — panorama des aides, octobre 2026","https://www.capeb.fr/www/capeb/media/national/CPE/panorama-des-aides-renovation-energetique-octobre-2026.pdf"],["Fiche de révision « L'électricité au comptoir »","https://claude.ai/artifact/VCzm9AFeGzPYhvcH7qBxPN"]];

/* Banque de l'examen final : questions de cas pratiques, en plus des quiz des modules (tirage au hasard) */
const EXAM=[
["Séjour de 20 m² sous 2,5 m de plafond, isolation moyenne : puissance de radiateurs ?",["≈ 750 W","≈ 1 500 à 2 000 W","≈ 5 000 W"],1,"50 m³ × 30 à 40 W/m³ ≈ 1 500 à 2 000 W."],
["Maison avec de vieux radiateurs en fonte : quelle PAC air/eau ?",["Basse température","Haute température ou hybride avec chaudière","Air/air"],1,"Les anciens radiateurs demandent une eau à 65–70 °C."],
["Logement chauffé par convecteurs, sans réseau d'eau : quelle PAC ?",["Air/eau","Air/air","Géothermie"],1,"Pas de réseau d'eau : PAC air/air."],
["Quelle PAC air/eau évite toute manipulation de fluide frigorigène chez le client ?",["Bi-bloc","Monobloc"],1,"Tout le circuit frigorifique est dans l'unité extérieure."],
["Capacité de chauffe-eau conseillée pour un T3 ?",["50 L","150 à 200 L","400 L"],1,"Repère Atlantic : 150 à 200 L pour un T3."],
["Tarage du groupe de sécurité d'un chauffe-eau ?",["3 bar","7 bar","12 bar"],1,"Soupape tarée à 7 bar, siphon raccordé à l'égout."],
["Le client veut raccorder sa hotte motorisée sur le réseau de VMC. Ta réponse ?",["Oui, avec un té","Jamais"],1,"Une hotte motorisée ne se raccorde jamais au réseau de VMC."],
["Logement de 3 pièces principales : débit cuisine en pointe de la VMC ?",["75 m³/h","105 m³/h","135 m³/h"],1,"Arrêté de 1982 : 105 m³/h pour 3 pièces principales."],
["Unité extérieure de PAC à 25 m du tableau : que vérifier en plus ?",["Rien","La chute de tension (section supérieure) et un parafoudre supplémentaire","Le type de fluide"],1,"Au-delà de 10 m du tableau, parafoudre supplémentaire."],
["Chauffe-eau solaire pour 4 personnes au centre de la France ?",["200 L et ≈ 2 m²","300 L et ≈ 3 m²","500 L et ≈ 6 m²"],1,"3 à 4 personnes : 300 L, environ 3 m² de capteurs."],
["Température maximale de l'eau aux points de puisage d'une salle de bain ?",["38 °C","50 °C","60 °C"],1,"Arrêté du 30 novembre 2005 : 50 °C maximum."],
["Quelle entrée permet de piloter une PAC avec une installation photovoltaïque ?",["Fil pilote","SG Ready","Contact heures creuses"],1,"L'entrée SG Ready reçoit les ordres du gestionnaire d'énergie."],
["Radiateur à inertie contre convecteur : lequel a le meilleur rendement électrique ?",["L'inertie","Le convecteur","Aucun : tous transforment 100 % en chaleur"],2,"La différence vient du confort et de la régulation."],
["Le différentiel saute au démarrage de la PAC. Solution ?",["Disjoncteur plus gros","Différentiel 30 mA type F dédié","Abonnement plus élevé"],1,"Type AC ou partagé devant un variateur : type F dédié."]
];

const EXTRA=[{id:"calc",t:"Calculateurs",sec:"Pratiquer"},{id:"exam",t:"Examen final",sec:"Valider"},{id:"glossaire",t:"Glossaire et sources",sec:"Valider"}];
const ALL=[...M,...EXTRA];

/* ======================= OUTILS ======================= */
function calcHTML(){return `
<section class="card"><p class="kicker">Outil 1</p><h2>Puissance de chauffage d'une pièce</h2><p class="lead">Repère W/m³ de la fiche électricité, avec le circuit à prévoir.</p>
<div class="calc">
 <label>Surface (m²)<input type="number" id="h_s" value="14" min="1"></label>
 <label>Hauteur sous plafond (m)<input type="number" id="h_h" value="2.5" step="0.1"></label>
 <label>Isolation<select id="h_i"><option value="25">Bonne (≈ 25 W/m³)</option><option value="35" selected>Moyenne (≈ 35 W/m³)</option><option value="45">Faible (≈ 45 W/m³)</option></select></label>
 <label>Salle de bain<select id="h_b"><option value="0">Non</option><option value="1">Oui</option></select></label>
</div><div class="res" id="r1"></div><div class="reco" id="r1t"></div></section>
<section class="card"><p class="kicker">Outil 2</p><h2>PAC air/eau : puissance et émetteurs</h2>
<div class="calc">
 <label>Surface chauffée (m²)<input type="number" id="p_s" value="110" min="10"></label>
 <label>Isolation<select id="p_i"><option value="50">Bonne (≈ 50 W/m²)</option><option value="70" selected>Moyenne (≈ 70 W/m²)</option><option value="100">Faible (≈ 100 W/m²)</option></select></label>
 <label>Émetteurs<select id="p_e"><option value="pl">Plancher chauffant eau</option><option value="bt">Radiateurs basse température</option><option value="ht" selected>Radiateurs fonte / acier anciens</option><option value="no">Aucun réseau d'eau</option></select></label>
 <label>Compteur<select id="p_c"><option value="mono">Monophasé</option><option value="tri">Triphasé</option></select></label>
</div><div class="res" id="r2"></div><div class="reco" id="r2t"></div><p class="lead" style="margin-top:10px;font-size:13px">Repère de comptoir ; la puissance exacte se fixe par l'étude thermique de l'installateur.</p></section>
<section class="card"><p class="kicker">Outil 3</p><h2>Climatisation réversible</h2>
<div class="calc">
 <label>Surface de la pièce (m²)<input type="number" id="c_s" value="25" min="5"></label>
 <label>Exposition<select id="c_e"><option value="100">Normale (≈ 100 W/m²)</option><option value="130">Plein sud / sous toiture (≈ 130 W/m²)</option></select></label>
 <label>Nombre de pièces à équiper<input type="number" id="c_n" value="1" min="1"></label>
</div><div class="res" id="r3"></div></section>
<section class="card"><p class="kicker">Outil 4</p><h2>Chauffe-eau : capacité</h2>
<div class="calc">
 <label>Personnes<input type="number" id="e_p" value="4" min="1"></label>
 <label>Type<select id="e_t"><option value="elec">Électrique</option><option value="cet">Thermodynamique</option></select></label>
</div><div class="res" id="r4"></div></section>
<section class="card"><p class="kicker">Outil 5</p><h2>VMC : débits minimaux</h2>
<div class="calc"><label>Pièces principales (séjour + chambres)<input type="number" id="v_n" value="4" min="1" max="7"></label></div>
<div class="res" id="r5"></div><p class="lead" style="margin-top:10px;font-size:13px">Arrêté du 24 mars 1982 ; les VMC hygroréglables sous Avis Technique peuvent descendre sous ces débits.</p></section>`;}
const v=id=>parseFloat(String($(id).value).replace(",","."))||0;
const R=(b,l,c="")=>`<div class="${c}"><b>${b}</b><span>${l}</span></div>`;
function calcRun(){
 if(!$("r1"))return;
 const vol=v("h_s")*v("h_h"),P=vol*v("h_i")*($("h_b").value==="1"?1.15:1),n=Math.max(1,Math.ceil(P/2000)),sizes=[500,750,1000,1250,1500,1750,2000],each=sizes.find(s=>s>=P/n)||2000,tot=n*each;
 const circ=tot<=3500?"1,5 mm² / 16 A":tot<=4500?"2,5 mm² / 20 A":"4 mm² / 25 A";
 $("r1").innerHTML=R(fr(vol,1)+" m³","volume")+R(fr(P)+" W","besoin estimé")+R(n+" × "+fr(each)+" W","appareil(s) conseillé(s)","ok")+R(circ,"circuit pour "+fr(tot)+" W");
 $("r1t").innerHTML=$("h_b").value==="1"?"<b>Salle de bain :</b> sèche-serviettes classe II en volume 2, sortie de câble, rien en volumes 0 et 1.":"<b>Raccordement :</b> sortie de câble avec fil pilote ; plusieurs appareils de préférence sous les fenêtres.";
 const kw=v("p_s")*v("p_i")/1000,lo=Math.max(3,Math.round(kw*0.9*2)/2),hi=Math.round(kw*1.15*2)/2,e=$("p_e").value,tri=$("p_c").value==="tri";
 const T={pl:["30–35 °C","PAC basse température","Plancher : meilleur rendement ; rafraîchissement doux possible en réversible."],bt:["≈ 45 °C","PAC basse température","Bon rendement."],ht:["65–70 °C","PAC haute température ou hybride","Garder les radiateurs : départ très chaud ; hybride si le client a le gaz (hors MaPrimeRénov' par geste depuis le 1/9/2026)."],no:["—","PAC air/air","Pas de réseau d'eau : la PAC air/eau n'a rien à alimenter."]}[e];
 $("r2").innerHTML=R(fr(lo,1)+" à "+fr(hi,1)+" kW","puissance repère")+R(T[0],"température d'eau")+R(T[1],"solution","ok")+R(kw>12&&!tri?"Attention":"OK",kw>12&&!tri?"au-delà de 12–14 kW, triphasé souvent préférable":"alimentation",kw>12&&!tri?"ko":"ok");
 $("r2t").innerHTML=`<b>Conseil :</b> ${T[2]} À vendre avec : différentiel 30 mA type F, interrupteur-sectionneur, câble R2V ${tri?"5G":"3G"} (section de la notice), plots anti-vibratiles.${e!=="no"&&kw<=12?" <br><b>F-gas :</b> au 1er janvier 2027, PAC air/eau neuves ≤ 12 kW uniquement avec un fluide de PRG < 150 (R290…).":""}`;
 const kwc=v("c_s")*v("c_e")/1000,sz=[2,2.5,3.5,5,7],m=sz.find(s=>s>=kwc)||7,np=Math.max(1,Math.round(v("c_n")));
 $("r3").innerHTML=R(fr(kwc,1)+" kW","besoin de la pièce")+R(String(m).replace(".",",")+" kW","modèle conseillé","ok")+R(np===1?"Mono-split":np<=4?"Multi-split "+np+" sorties":"Gainable","système")+R("Type F","différentiel 30 mA");
 const p=Math.max(1,Math.round(v("e_p"))),L=p<=1?50:p===2?125:p===3?175:p===4?225:250+(p-5)*50,cet=$("e_t").value==="cet";
 $("r4").innerHTML=R(fr(L)+" L","capacité repère (40 °C)","ok")+R(cet?"Air ambiant, extérieur ou air extrait":"Blindée ou stéatite",cet?"source d'air à prévoir":"résistance")+R("2,5 mm² / 20 A",cet?"alimentation permanente (HC programmées dans l'appareil)":"circuit + contacteur heures creuses")+R("7 bar","groupe de sécurité obligatoire");
 const n2=Math.min(7,Math.max(1,Math.round(v("v_n")))),i=n2-1;
 $("r5").innerHTML=R([35,60,75,90,105,120,135][i]+" m³/h","débit total mini","ok")+R([20,30,45,45,45,45,45][i]+" m³/h","cuisine mini")+R([75,90,105,120,135,135,135][i]+" m³/h","cuisine pointe")+R([15,15,30,30,30,30,30][i]+" m³/h","salle de bains")+R([15,15,15,30,30,30,30][i]+" m³/h","WC unique")+R("1,5 mm² / 2 A","circuit dédié");
}

function gloHTML(){return `<section class="card"><p class="kicker">Référence</p><h2>Glossaire</h2><div class="glo">${GLO.map(([a,b])=>`<div><b>${esc(a)}</b> — ${esc(b)}</div>`).join("")}</div></section>
<section class="card"><h2>Normes et sources</h2><p class="src">Références : NF C 15-100, règlement F-gas (UE) 2024/573, arrêté du 24 mars 1982 (VMC), RE2020, arrêté du 30 novembre 2005 (eau chaude). Les notices fabricants font foi ; aides et réglementation à revérifier avant de les citer (repères au 20/11/2026).</p><ul class="src">${SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>`;}

const badge = pct => ({ titre: "Expert chauffage et PAC comptoir", texte: `Score de ${pct} % : tu maîtrises les PAC, la clim, le chauffage électrique, l'eau chaude, la VMC, le solaire, la partie électrique et la réglementation 2026.` });
const entete = { titre: "Formation chauffage, PAC, eau chaude, VMC", sous: "Devenir l'expert chauffage du comptoir · catalogue Téréva · repères à jour au 20 novembre 2026", logo: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z\"/></svg>" };

export { M, EXAM, EXTRA, ALL, calcHTML, calcRun, gloHTML, badge, entete };
