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
	`first_name` varchar(255) NOT NULL,
	`last_name` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(50),
	`company_type` varchar(100),
	`subject` text,
	`message` text,
	`timezone` varchar(100) DEFAULT 'America/Martinique',
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebook_downloads` (
	`id` int AUTO_INCREMENT NOT NULL,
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
	`status` varchar(32) NOT NULL DEFAULT 'pending',
	`timezone` varchar(100) DEFAULT 'Europe/Paris',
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
	`teams_link` varchar(500),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `masterclasses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reminder_emails` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`registration_id` int NOT NULL,
	`masterclass_id` int NOT NULL,
	`email` varchar(255) NOT NULL,
	`scheduled_for` datetime NOT NULL,
	`sent_at` timestamp,
	`status` varchar(32) NOT NULL DEFAULT 'pending',
	`error_message` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `reminder_emails_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stripe_payments` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`session_id` varchar(255),
	`customer_id` varchar(255),
	`email` varchar(255) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`currency` varchar(3) DEFAULT 'EUR',
	`status` varchar(50) DEFAULT 'pending',
	`payment_intent_id` varchar(255),
	`invoice_id` varchar(255),
	`metadata` text,
	`created_at` timestamp DEFAULT (now()),
	`completed_at` timestamp,
	CONSTRAINT `stripe_payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripe_payments_session_id_unique` UNIQUE(`session_id`)
);
