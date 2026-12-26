// Prix repères de l'énergie (TTC, hors abonnement), écrits une seule fois.
// Utilisés par le calculateur « PAC : économies sur la facture » quand le prix payé n'est pas saisi.
// À remettre à jour régulièrement : test:pac prévient au-delà de 6 mois (champ « mois »).
// Relevés de décembre 2026 :
// - fioul domestique : 1,46 à 1,54 €/L selon la source et le volume livré (Bulletin pétrolier UE, relevé du ministère) ;
// - gaz naturel : prix repère CRE de décembre 2026, kWh d'un logement chauffé au gaz ≈ 0,169 € ;
// - électricité : tarif bleu option base, 6 kVA, 0,2001 €/kWh depuis le 1er août 2026 ;
// - propane en citerne : très variable selon le contrat (≈ 1,35 à plus de 3 €/kg relevés en 2026).

export const PRIX_REPERE = {
  mois: '2026-12',
  fioul: 1.5,    // € par litre
  gaz: 0.17,     // € par kWh
  propane: 1.8,  // € par kg
  elec: 0.2      // € par kWh
};
