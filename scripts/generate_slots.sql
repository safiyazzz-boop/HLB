-- Script de génération des 1254 créneaux de rendez-vous pour 2026
-- Horaires Martinique (UTC-4)
-- Lundi, Mardi, Jeudi: 9h-15h (5 créneaux de 45 min + 15 min de pause)
-- Vendredi: 9h-12h (3 créneaux) et 15h-18h (3 créneaux)
-- Total: 52 semaines * (3 jours * 5 créneaux + 1 jour * 6 créneaux) = 52 * 21 = 1092 créneaux

-- Vider la table (optionnel)
-- TRUNCATE TABLE appointment_slots;

-- Générer les créneaux pour 2026
WITH RECURSIVE dates AS (
  -- Date de départ: 2 janvier 2026 (vendredi)
  SELECT DATE('2026-01-02') as date
  UNION ALL
  SELECT DATE_ADD(date, INTERVAL 1 DAY)
  FROM dates
  WHERE DATE_ADD(date, INTERVAL 1 DAY) <= DATE('2026-12-31')
),
slots_data AS (
  SELECT 
    date,
    DAYOFWEEK(date) as dow, -- 1=dimanche, 2=lundi, ..., 6=vendredi, 7=samedi
    CASE 
      WHEN DAYOFWEEK(date) IN (3, 4, 6) THEN 1 -- Lundi, Mardi, Jeudi
      WHEN DAYOFWEEK(date) = 7 THEN 2 -- Vendredi
      ELSE 0 -- Fermé
    END as is_working_day
  FROM dates
),
times AS (
  SELECT 0 as slot_num UNION ALL
  SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL
  SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
),
slot_times AS (
  SELECT 
    d.date,
    d.dow,
    t.slot_num,
    CASE 
      -- Lundi, Mardi, Jeudi: 9h-15h
      WHEN d.is_working_day = 1 THEN 
        CASE 
          WHEN t.slot_num = 0 THEN TIME('09:00:00')
          WHEN t.slot_num = 1 THEN TIME('10:00:00')
          WHEN t.slot_num = 2 THEN TIME('11:00:00')
          WHEN t.slot_num = 3 THEN TIME('12:00:00')
          WHEN t.slot_num = 4 THEN TIME('13:15:00')
          WHEN t.slot_num = 5 THEN TIME('14:15:00')
        END
      -- Vendredi: 9h-12h et 15h-18h
      WHEN d.is_working_day = 2 THEN
        CASE 
          WHEN t.slot_num = 0 THEN TIME('09:00:00')
          WHEN t.slot_num = 1 THEN TIME('10:00:00')
          WHEN t.slot_num = 2 THEN TIME('11:00:00')
          WHEN t.slot_num = 3 THEN TIME('15:00:00')
          WHEN t.slot_num = 4 THEN TIME('16:00:00')
          WHEN t.slot_num = 5 THEN TIME('17:00:00')
        END
    END as start_time_only
  FROM slots_data d
  CROSS JOIN times t
  WHERE d.is_working_day > 0
)
INSERT INTO appointment_slots (start_time, end_time, is_available, created_at, updated_at)
SELECT 
  CONCAT(date, ' ', start_time_only) as start_time,
  DATE_ADD(CONCAT(date, ' ', start_time_only), INTERVAL 45 MINUTE) as end_time,
  1 as is_available,
  NOW() as created_at,
  NOW() as updated_at
FROM slot_times
WHERE start_time_only IS NOT NULL
ORDER BY date, start_time_only;

-- Afficher le nombre de créneaux générés
SELECT COUNT(*) as total_slots FROM appointment_slots;
