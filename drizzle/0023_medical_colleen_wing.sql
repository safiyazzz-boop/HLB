CREATE TABLE `appointment_bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slotId` int NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`subject` text NOT NULL,
	`status` enum('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`confirmedAt` timestamp,
	`cancelledAt` timestamp
);
--> statement-breakpoint
CREATE TABLE `appointment_slots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`startTime` timestamp NOT NULL,
	`endTime` timestamp NOT NULL,
	`isAvailable` tinyint NOT NULL DEFAULT 1,
	`appointmentId` int,
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
DROP TABLE `available_slots`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` MODIFY COLUMN `status` enum('pending','confirmed','cancelled','expired') NOT NULL DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `calenddlySlotId` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `calenddlySlotStart` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `calenddlySlotEnd` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `company` varchar(255);--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `stripeSessionId` varchar(255);--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `expiresAt` timestamp NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `appointmentId` int;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `confirmedAt` timestamp;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `cancelledAt` timestamp;--> statement-breakpoint
CREATE INDEX `appointment_bookings_slotId` ON `appointment_bookings` (`slotId`);--> statement-breakpoint
CREATE INDEX `appointment_bookings_email` ON `appointment_bookings` (`email`);--> statement-breakpoint
CREATE INDEX `appointment_slots_startTime` ON `appointment_slots` (`startTime`);--> statement-breakpoint
CREATE INDEX `appointment_slots_isAvailable` ON `appointment_slots` (`isAvailable`);--> statement-breakpoint
CREATE INDEX `appointment_reservations_stripeSessionId_unique` ON `appointment_reservations` (`stripeSessionId`);--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `reservedDate`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `reservedTime`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `updatedAt`;