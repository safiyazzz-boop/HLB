DROP TABLE `admin_users`;--> statement-breakpoint
DROP TABLE `appointment_bookings`;--> statement-breakpoint
DROP TABLE `appointment_reservations`;--> statement-breakpoint
DROP TABLE `appointment_slots`;--> statement-breakpoint
DROP TABLE `appointments`;--> statement-breakpoint
DROP TABLE `calendrier`;--> statement-breakpoint
DROP TABLE `clients`;--> statement-breakpoint
DROP TABLE `ebook_feedback`;--> statement-breakpoint
DROP TABLE `masterclass_payments`;--> statement-breakpoint
DROP TABLE `masterclass_registrations`;--> statement-breakpoint
DROP TABLE `masterclasses`;--> statement-breakpoint
DROP TABLE `newsletter_subscriptions`;--> statement-breakpoint
DROP TABLE `page_views`;--> statement-breakpoint
DROP TABLE `private_appointments`;--> statement-breakpoint
DROP TABLE `rdv`;--> statement-breakpoint
DROP INDEX `users_openId_unique` ON `users`;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `createdAt` timestamp NOT NULL DEFAULT (now());--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `lastSignedIn` timestamp NOT NULL DEFAULT (now());--> statement-breakpoint
ALTER TABLE `users` ADD PRIMARY KEY(`id`);--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_openId_unique` UNIQUE(`openId`);