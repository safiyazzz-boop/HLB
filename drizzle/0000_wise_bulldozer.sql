CREATE TABLE `appointment_slots` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`start_time` datetime NOT NULL,
	`end_time` datetime NOT NULL,
	`is_available` tinyint DEFAULT 1,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `appointment_slots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `appointments` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`slot_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`message` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebook_downloads` (
	`id` int NOT NULL,
	`email` varchar(255) NOT NULL,
	`token` varchar(36) NOT NULL,
	`downloaded_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `ebook_downloads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `masterclass_registrations` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`masterclass_id` int NOT NULL,
	`first_name` varchar(255) NOT NULL,
	`last_name` varchar(255) NOT NULL,
	`phone` varchar(50),
	`email` varchar(255) NOT NULL,
	`company_type` varchar(255),
	`stripe_payment_id` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `masterclass_registrations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `masterclasses` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`date` datetime NOT NULL,
	`price_ht` decimal(10,2) NOT NULL,
	`places_total` int DEFAULT 20,
	`places_available` int DEFAULT 20,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `masterclasses_id` PRIMARY KEY(`id`)
);
