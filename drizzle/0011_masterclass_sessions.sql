-- 0011_masterclass_sessions.sql

-- 1) Ajouter subtitle à masterclasses
ALTER TABLE masterclasses
  ADD COLUMN subtitle VARCHAR(255) NULL AFTER title;

-- 2) Créer la table masterclass_sessions (dates)
CREATE TABLE masterclass_sessions (
  id INT NOT NULL AUTO_INCREMENT,
  masterclass_id INT NOT NULL,
  start_at_utc DATETIME NOT NULL,              -- moment stocké en UTC
  creator_timezone VARCHAR(100) DEFAULT 'UTC', -- tz de l'admin au moment de la création
  places_total INT DEFAULT 20,
  places_available INT DEFAULT 20,
  teams_link VARCHAR(500) NULL,
  is_active TINYINT DEFAULT 1,                 -- pour activer/désactiver une date
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_masterclass_id (masterclass_id),
  KEY idx_start_at_utc (start_at_utc)
);

-- 3) Registrations => pointer vers une session (au lieu d'un selected_date string)
ALTER TABLE masterclass_registrations
  ADD COLUMN session_id INT NULL AFTER masterclass_id;

-- 4) Migration de l'ancien modèle : 1 session par masterclass existante
INSERT INTO masterclass_sessions (
  masterclass_id,
  start_at_utc,
  creator_timezone,
  places_total,
  places_available,
  teams_link,
  is_active,
  created_at,
  updated_at
)
SELECT
  id,
  date,
  COALESCE(timezone, 'UTC'),
  COALESCE(places_total, 20),
  COALESCE(places_available, COALESCE(places_total, 20)),
  teams_link,
  1,
  created_at,
  updated_at
FROM masterclasses;

-- 5) Attacher les inscriptions existantes à la session migrée
UPDATE masterclass_registrations r
JOIN masterclass_sessions s ON s.masterclass_id = r.masterclass_id
SET r.session_id = s.id
WHERE r.session_id IS NULL;

ALTER TABLE masterclass_registrations
  MODIFY session_id INT NOT NULL;

-- l'ancien champ ne sert plus
ALTER TABLE masterclass_registrations
  DROP COLUMN selected_date;

-- 6) Nettoyage masterclasses : on enlève les champs "date/capacité/lien" (désormais sur sessions)
ALTER TABLE masterclasses
  DROP COLUMN date,
  DROP COLUMN timezone,
  DROP COLUMN places_total,
  DROP COLUMN places_available,
  DROP COLUMN teams_link;
