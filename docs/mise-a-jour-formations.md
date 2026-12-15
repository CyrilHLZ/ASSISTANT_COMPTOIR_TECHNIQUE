# Mise à jour annuelle des formations

Certains modules contiennent des chiffres qui changent chaque année (tarifs, aides, TVA, prix, versions de normes).
Dans l'appli, ces modules affichent un bandeau « À jour en … » avec la liste ci-dessous.

**Une fois par an (et à chaque changement de réglementation annoncé) :**

1. Vérifier chaque point de la liste sur une source officielle (service-public.fr, Enedis, Consuel, guide fabricant à jour, catalogue Téréva).
2. Corriger le texte du module dans `src/formations/<formation>.js`, ainsi que les questions de quiz et d'examen qui citent le chiffre.
3. Mettre à jour le champ `maj` du module (par exemple `maj:"décembre 2027"`).
4. Publier : `git push` (le site se met à jour tout seul).

Ce fichier est généré à partir des champs `maj` et `verif` des modules.

## Électricité

- **Le tableau électrique** (à jour en décembre 2026) : Évolutions de la NF C 15-100 (version 2024, obligatoire depuis 2025) sur les différentiels et le tableau.
- **Différentiels : types et répartition** (à jour en décembre 2026) : Types de différentiel exigés par la NF C 15-100 (version 2024) selon les circuits ; Notices des PAC, bornes et onduleurs (type A, F ou B).
- **Recharge de véhicule électrique** (à jour en décembre 2026) : Seuil de qualification IRVE (3,7 kW) ; Aides à l'installation d'une borne (crédit d'impôt, prime Advenir).
- **Consuel, diagnostic et rénovation** (à jour en décembre 2026) : Cas où l'attestation de conformité Consuel est exigée ; Durées de validité du diagnostic électricité (vente, location).

## Chauffage

- **Réglementation 2026** (à jour au 20 novembre 2026) : Calendrier F-gas : PAC air/eau ≤ 12 kW au fluide de PRG ≥ 150 ; Montants MaPrimeRénov' par geste et exclusions (PAC hybride, air/air) ; Fin annoncée de MaPrimeRénov' pour les PAC au 1er janvier 2027 et relais par les primes CEE ; Fréquence de l'entretien obligatoire des PAC.
- **Chauffe-eau solaire** (à jour en novembre 2026) : Aides au chauffe-eau solaire et qualification RGE QualiSol.

## Plomberie

- **Gaz : flexibles, détendeurs, sécurité** (à jour en novembre 2026) : Normes des flexibles gaz et numéro d'urgence gaz naturel.

## Photovoltaïque

- **Les panneaux** (à jour en novembre 2026) : Seuil « bas carbone » des modules (530 kg éq. CO₂/kWc) ; Technologie standard du marché.
- **Côté AC et tableau** (à jour en novembre 2026) : Référentiels NF C 15-100 (série 2024), UTE C 15-712-1 et XP C 15-712-3.
- **Batterie, routeur, EMS** (à jour en novembre 2026) : Tarif du surplus et prix du kWh acheté au réseau ; Conditions du gestionnaire d'énergie pour la TVA à 5,5 % ; TVA d'une batterie vendue dans le même lot.
- **Réglementation et démarches 2026** (à jour en novembre 2026) : Tarif d'achat du surplus et date de l'arrêté ; Prime à l'autoconsommation et accès à la vente totale ; Conditions de la TVA à 5,5 % (≤ 9 kWc, bas carbone, gestionnaire d'énergie, batterie, qualification) ; Démarches : déclaration préalable, raccordement Enedis, Consuel, contrat EDF OA.
- **Au comptoir : vendre juste** (à jour en novembre 2026) : TVA d'une batterie vendue avec les panneaux ; Argumentaire lié au tarif de rachat.

## Maison connectée

- **Éclairage connecté** (à jour au 19 novembre 2026) : Prix catalogue Téréva HT.
- **Prises connectées** (à jour au 19 novembre 2026) : Prix catalogue Téréva HT.
- **Volets roulants** (à jour au 19 novembre 2026) : Prix catalogue Téréva HT ; Références de récepteurs disponibles.
- **Normes : NF C 15-100** (à jour en novembre 2026) : Valeurs du tableau de circuits modifiées par la NF C 15-100 version 2024.

## Sanitaire

- **Électricité et accessibilité** (à jour en novembre 2026) : Volumes de la salle de bain pour une douche à l'italienne (NF C 15-100 version 2024).

## Sécurité, vidéo et portails

- **Règles : images et vie privée** (à jour en décembre 2026) : Recommandations de la CNIL sur la vidéoprotection (durée de conservation, information) ; Formalités pour filmer un lieu ouvert au public.
- **Portails motorisés** (à jour en décembre 2026) : Exigences des normes NF EN 12453 et NF EN 13241 pour les portails motorisés.

