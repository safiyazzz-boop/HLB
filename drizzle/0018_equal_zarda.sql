CREATE TABLE `calendly_slots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`calendlySlotId` varchar(255) NOT NULL,
	`startTime` timestamp NOT NULL,
	`endTime` timestamp NOT NULL,
	`isAvailable` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `calendly_slots_calendlySlotId_unique` UNIQUE(`calendlySlotId`)
);
--> statement-breakpoint
DROP TABLE `appointment_payments`;--> statement-breakpoint
DROP TABLE `ebook_downloads`;--> statement-breakpoint
DROP TABLE `ebooks`;--> statement-breakpoint
DROP TABLE `masterclass_feedback`;--> statement-breakpoint
ALTER TABLE `admin_users` DROP INDEX `admin_users_username_unique`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP INDEX `appointment_reservations_stripeSessionId_unique`;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` DROP INDEX `newsletter_subscriptions_email_unique`;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` DROP INDEX `newsletter_subscriptions_trackingId_unique`;--> statement-breakpoint
ALTER TABLE `referral_codes` DROP INDEX `referral_codes_code_unique`;--> statement-breakpoint
ALTER TABLE `users` DROP INDEX `users_openId_unique`;--> statement-breakpoint
ALTER TABLE `admin_users` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `appointments` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `ebook_feedback` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `masterclass_payments` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `masterclass_registrations` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `masterclasses` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `page_views` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `private_appointments` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `referral_codes` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `referral_uses` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `users` DROP PRIMARY KEY;--> statement-breakpoint
ALTER TABLE `admin_users` MODIFY COLUMN `isActive` tinyint NOT NULL DEFAULT 1;--> statement-breakpoint
ALTER TABLE `admin_users` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `appointment_reservations` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `appointments` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `ebook_feedback` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `masterclass_payments` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `masterclass_registrations` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `masterclasses` MODIFY COLUMN `price` int NOT NULL DEFAULT 3900;--> statement-breakpoint
ALTER TABLE `masterclasses` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `page_views` MODIFY COLUMN `enteredAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `private_appointments` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `referral_codes` MODIFY COLUMN `isActive` tinyint NOT NULL DEFAULT 1;--> statement-breakpoint
ALTER TABLE `referral_codes` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `referral_uses` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `lastSignedIn` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP';--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `calenddlySlotId` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `calenddlySlotStart` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `calenddlySlotEnd` varchar(50) NOT NULL;--> statement-breakpoint
CREATE INDEX `admin_users_username_unique` ON `admin_users` (`username`);--> statement-breakpoint
CREATE INDEX `appointment_reservations_stripeSessionId_unique` ON `appointment_reservations` (`stripeSessionId`);--> statement-breakpoint
CREATE INDEX `newsletter_subscriptions_email_unique` ON `newsletter_subscriptions` (`email`);--> statement-breakpoint
CREATE INDEX `newsletter_subscriptions_trackingId_unique` ON `newsletter_subscriptions` (`trackingId`);--> statement-breakpoint
CREATE INDEX `code` ON `referral_codes` (`code`);--> statement-breakpoint
CREATE INDEX `users_openId_unique` ON `users` (`openId`);--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `calendlySlotId`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `calendlySlotStart`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `calendlySlotEnd`;