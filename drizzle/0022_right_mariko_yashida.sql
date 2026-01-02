CREATE TABLE `available_slots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dayOfWeek` varchar(20) NOT NULL,
	`startTime` varchar(5) NOT NULL,
	`endTime` varchar(5) NOT NULL,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT 'CURRENT_TIMESTAMP',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
DROP INDEX `appointment_reservations_stripeSessionId_unique` ON `appointment_reservations`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` MODIFY COLUMN `status` enum('pre-reserved','reserved','cancelled') NOT NULL DEFAULT 'pre-reserved';--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `reservedDate` varchar(10) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `reservedTime` varchar(5) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointment_reservations` ADD `updatedAt` timestamp DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `calenddlySlotId`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `calenddlySlotStart`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `calenddlySlotEnd`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `company`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `stripeSessionId`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `expiresAt`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `appointmentId`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `confirmedAt`;--> statement-breakpoint
ALTER TABLE `appointment_reservations` DROP COLUMN `cancelledAt`;