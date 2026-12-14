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
