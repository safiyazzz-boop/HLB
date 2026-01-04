CREATE TABLE `calendrier` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date_time` varchar(50) NOT NULL,
	`disponible` tinyint NOT NULL DEFAULT 1,
	`pre_reserve_until` timestamp,
	`lien_teams` text,
	`calendly_event_uri` varchar(500),
	`calendly_metadata` json,
	`created_at` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `client_actions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`client_id` int NOT NULL,
	`action_type` enum('newsletter','ebook_download','rdv_request','masterclass_registration') NOT NULL,
	`action_data` json NOT NULL,
	`created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP'
);
--> statement-breakpoint
CREATE TABLE `clients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`first_name` varchar(255),
	`last_name` varchar(255),
	`phone` varchar(50),
	`company_name` varchar(255),
	`company_type` varchar(100),
	`created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP'
);
--> statement-breakpoint
CREATE TABLE `ebook_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`rating` int NOT NULL,
	`comment` text,
	`created_at` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP'
);
--> statement-breakpoint
CREATE TABLE `masterclass_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`masterclass_id` int NOT NULL,
	`first_name` varchar(100) NOT NULL,
	`last_name` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`company_name` varchar(255),
	`company_type` varchar(100),
	`stripe_payment_id` varchar(255) NOT NULL,
	`stripe_session_id` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'pending',
	`teams_link_sent` tinyint NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`paid_at` timestamp
);
--> statement-breakpoint
CREATE TABLE `newsletter_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`tracking_id` varchar(64) NOT NULL,
	`ebook_sent` tinyint NOT NULL DEFAULT 0,
	`ebook_opened` tinyint NOT NULL DEFAULT 0,
	`opened_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`followup_email1_sent` tinyint NOT NULL DEFAULT 0,
	`followup_email1_sent_at` timestamp,
	`followup_email1_opened` tinyint NOT NULL DEFAULT 0,
	`followup_email2_sent` tinyint NOT NULL DEFAULT 0,
	`followup_email2_sent_at` timestamp,
	`followup_email2_opened` tinyint NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE `private_appointments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`first_name` varchar(100) NOT NULL,
	`last_name` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`company_name` varchar(255),
	`company_type` varchar(100),
	`preferred_date` varchar(50),
	`preferred_time` varchar(50),
	`subject` varchar(255) NOT NULL,
	`message` text,
	`created_at` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP'
);
--> statement-breakpoint
CREATE TABLE `referral_uses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referral_code_id` int NOT NULL,
	`referrer_email` varchar(320) NOT NULL,
	`referred_email` varchar(320) NOT NULL,
	`referred_first_name` varchar(100) NOT NULL,
	`referred_last_name` varchar(100) NOT NULL,
	`payment_type` varchar(50) NOT NULL,
	`payment_id` int NOT NULL,
	`discount_applied` int NOT NULL,
	`original_amount` int NOT NULL,
	`final_amount` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP'
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`open_id` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`login_method` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`created_at` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`last_signed_in` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP'
);
--> statement-breakpoint
ALTER TABLE `stripe_payments` DROP INDEX `stripe_payments_session_id_unique`;--> statement-breakpoint
ALTER TABLE `appointment_slots` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `appointments` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `ebook_downloads` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `masterclass_registrations` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `masterclasses` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `stripe_payments` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `appointment_slots` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_slots` MODIFY COLUMN `created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `appointments` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `appointments` MODIFY COLUMN `created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `ebook_downloads` MODIFY COLUMN `id` bigint AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `ebook_downloads` MODIFY COLUMN `created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `masterclass_registrations` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclass_registrations` MODIFY COLUMN `created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `masterclasses` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclasses` MODIFY COLUMN `created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `reminder_emails` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `reminder_emails` MODIFY COLUMN `sent_at` datetime;--> statement-breakpoint
ALTER TABLE `reminder_emails` MODIFY COLUMN `created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `stripe_payments` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `stripe_payments` MODIFY COLUMN `created_at` timestamp DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `masterclass_registrations` ADD `stripe_payment_id` varchar(255);--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `hour` varchar(50) DEFAULT '10h00' NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `timezone` varchar(100) DEFAULT 'UTC-4, heure de Martinique' NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `client_actions` ADD CONSTRAINT `client_actions_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `calendrier_dateTime_unique` ON `calendrier` (`date_time`);--> statement-breakpoint
CREATE INDEX `email` ON `clients` (`email`);--> statement-breakpoint
CREATE INDEX `newsletter_subscriptions_email_unique` ON `newsletter_subscriptions` (`email`);--> statement-breakpoint
CREATE INDEX `newsletter_subscriptions_trackingId_unique` ON `newsletter_subscriptions` (`tracking_id`);--> statement-breakpoint
CREATE INDEX `users_openId_unique` ON `users` (`open_id`);--> statement-breakpoint
CREATE INDEX `id` ON `ebook_downloads` (`id`);--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `first_name`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `last_name`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `phone`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `company_type`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `subject`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `timezone`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `updated_at`;--> statement-breakpoint
ALTER TABLE `masterclass_registrations` DROP COLUMN `timezone`;