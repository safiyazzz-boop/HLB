CREATE TABLE `appointment_bookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slot_id` int NOT NULL,
	`first_name` varchar(100) NOT NULL,
	`last_name` varchar(100) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`subject` text,
	`payment_status` enum('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`confirmed_at` timestamp,
	`cancelled_at` timestamp,
	CONSTRAINT `appointment_bookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `appointment_slots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`start_time` datetime NOT NULL,
	`end_time` datetime NOT NULL,
	`is_available` tinyint NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `appointment_slots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `appointment_bookings` ADD CONSTRAINT `appointment_bookings_slot_id_appointment_slots_id_fk` FOREIGN KEY (`slot_id`) REFERENCES `appointment_slots`(`id`) ON DELETE no action ON UPDATE no action;