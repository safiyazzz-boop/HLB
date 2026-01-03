CREATE TABLE IF NOT EXISTS `appointment_slots` (
  `id` int AUTO_INCREMENT NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL,
  `is_available` tinyint DEFAULT 1,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `appointment_slots_id` PRIMARY KEY(`id`)
);
