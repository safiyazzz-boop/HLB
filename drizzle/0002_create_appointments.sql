CREATE TABLE IF NOT EXISTS `appointments` (
  `id` int AUTO_INCREMENT NOT NULL,
  `slot_id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `message` text,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
