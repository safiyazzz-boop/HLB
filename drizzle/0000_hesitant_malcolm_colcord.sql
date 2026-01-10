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
	`phone` varchar(20),
	`subject` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebook_downloads` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`token` varchar(36) NOT NULL,
	`downloaded_at` timestamp,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `ebook_downloads_id` PRIMARY KEY(`id`)
);
