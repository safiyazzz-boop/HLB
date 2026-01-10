CREATE TABLE `action_history` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`prospect_id` int NOT NULL,
	`action_type` varchar(100) NOT NULL,
	`action_date` timestamp DEFAULT (now()),
	`details` text,
	`teams_link` varchar(500),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `action_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `analytics` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`date` datetime NOT NULL,
	`visitors` int DEFAULT 0,
	`conversions` int DEFAULT 0,
	`revenue` decimal(10,2) DEFAULT '0',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `analytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebook_download_tracking` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`ebook_id` int NOT NULL,
	`email` varchar(255) NOT NULL,
	`downloaded_at` timestamp DEFAULT (now()),
	`ip_address` varchar(50),
	CONSTRAINT `ebook_download_tracking_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebooks` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`file_url` varchar(500) NOT NULL,
	`file_key` varchar(500) NOT NULL,
	`price` decimal(10,2) DEFAULT '0',
	`visible` tinyint DEFAULT 1,
	`archived` tinyint DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ebooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prospects` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`first_name` varchar(255),
	`last_name` varchar(255),
	`phone` varchar(50),
	`company` varchar(255),
	`industry` varchar(255),
	`source` varchar(100),
	`status` varchar(50) DEFAULT 'prospect',
	`notes` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `prospects_id` PRIMARY KEY(`id`),
	CONSTRAINT `prospects_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `reminders` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`prospect_id` int NOT NULL,
	`type` varchar(100) NOT NULL,
	`scheduled_at` datetime NOT NULL,
	`sent_at` timestamp,
	`status` varchar(50) DEFAULT 'pending',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `reminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
DROP TABLE `calendrier`;--> statement-breakpoint
DROP TABLE `client_actions`;--> statement-breakpoint
DROP TABLE `clients`;--> statement-breakpoint
DROP TABLE `ebook_feedback`;--> statement-breakpoint
DROP TABLE `masterclass_payments`;--> statement-breakpoint
DROP TABLE `newsletter_subscriptions`;--> statement-breakpoint
DROP TABLE `private_appointments`;--> statement-breakpoint
DROP TABLE `referral_uses`;--> statement-breakpoint
DROP INDEX `id` ON `ebook_downloads`;--> statement-breakpoint
DROP INDEX `users_openId_unique` ON `users`;--> statement-breakpoint
ALTER TABLE `appointment_slots` MODIFY COLUMN `id` serial AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_slots` MODIFY COLUMN `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `appointments` MODIFY COLUMN `id` serial AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `appointments` MODIFY COLUMN `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `ebook_downloads` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `ebook_downloads` MODIFY COLUMN `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `masterclass_registrations` MODIFY COLUMN `id` serial AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclass_registrations` MODIFY COLUMN `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `masterclasses` MODIFY COLUMN `id` serial AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclasses` MODIFY COLUMN `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `stripe_payments` MODIFY COLUMN `id` serial AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `stripe_payments` MODIFY COLUMN `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `id` serial AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `name` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `email` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` varchar(50) DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `created_at` timestamp DEFAULT (now());--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `appointment_slots` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `appointments` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `ebook_downloads` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `masterclass_registrations` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `masterclasses` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `stripe_payments` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `users` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `appointments` ADD `phone` varchar(50);--> statement-breakpoint
ALTER TABLE `appointments` ADD `stripe_session_id` varchar(255);--> statement-breakpoint
ALTER TABLE `appointments` ADD `stripe_payment_status` varchar(50) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `stripe_payments` ADD CONSTRAINT `stripe_payments_session_id_unique` UNIQUE(`session_id`);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `subject`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `client_timezone`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `reminder_24h_sent_at`;--> statement-breakpoint
ALTER TABLE `masterclass_registrations` DROP COLUMN `stripe_payment_id`;--> statement-breakpoint
ALTER TABLE `masterclasses` DROP COLUMN `hour`;--> statement-breakpoint
ALTER TABLE `masterclasses` DROP COLUMN `timezone`;--> statement-breakpoint
ALTER TABLE `masterclasses` DROP COLUMN `updated_at`;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `open_id`;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `login_method`;--> statement-breakpoint
ALTER TABLE `users` DROP COLUMN `last_signed_in`;