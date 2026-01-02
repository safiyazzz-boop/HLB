CREATE TABLE `client_actions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`client_id` int NOT NULL,
	`action_type` enum('newsletter','ebook_download','rdv_request','masterclass_registration') NOT NULL,
	`action_data` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `client_actions_id` PRIMARY KEY(`id`)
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
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `clients_id` PRIMARY KEY(`id`),
	CONSTRAINT `clients_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `ebook_views` (
	`id` int AUTO_INCREMENT NOT NULL,
	`client_id` int,
	`ebook_id` int NOT NULL,
	`page_number` int,
	`viewed_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ebook_views_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebooks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`filename` varchar(255) NOT NULL,
	`price_ht` varchar(20) NOT NULL DEFAULT '0.00',
	`visible` tinyint NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ebooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `masterclasses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`note` text,
	`price_ht` varchar(20) NOT NULL DEFAULT '49.00',
	`visible` tinyint NOT NULL DEFAULT 1,
	`date_time` datetime NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `masterclasses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `client_actions` ADD CONSTRAINT `client_actions_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ebook_views` ADD CONSTRAINT `ebook_views_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ebook_views` ADD CONSTRAINT `ebook_views_ebook_id_ebooks_id_fk` FOREIGN KEY (`ebook_id`) REFERENCES `ebooks`(`id`) ON DELETE no action ON UPDATE no action;