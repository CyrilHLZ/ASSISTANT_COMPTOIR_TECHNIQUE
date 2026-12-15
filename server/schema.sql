-- Dossiers clients partagés par l'équipe.
-- data : le dossier complet en JSON ; maj : date de dernière modification (ms), donnée par le serveur.
CREATE TABLE IF NOT EXISTS dossiers (
  id TEXT PRIMARY KEY,
  client TEXT NOT NULL DEFAULT '',
  chantier TEXT NOT NULL DEFAULT '',
  date TEXT NOT NULL DEFAULT '',
  nb INTEGER NOT NULL DEFAULT 0,
  data TEXT NOT NULL,
  maj INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS dossiers_maj ON dossiers (maj DESC);

-- Progression des formations, par vendeur et par formation.
-- vendeur_cle : prénom en minuscules (identifiant) ; vendeur : prénom tel qu'il a été saisi.
-- data : progression complète (modules faits, réponses, examen) ; resume : chiffres pour le tableau de suivi.
CREATE TABLE IF NOT EXISTS progression (
  vendeur_cle TEXT NOT NULL,
  formation TEXT NOT NULL,
  vendeur TEXT NOT NULL,
  data TEXT NOT NULL,
  resume TEXT NOT NULL,
  maj INTEGER NOT NULL,
  PRIMARY KEY (vendeur_cle, formation)
);
