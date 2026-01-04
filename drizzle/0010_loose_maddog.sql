ALTER TABLE `appointments` ADD `first_name` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointments` ADD `last_name` varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE `appointments` ADD `company_type` varchar(100);--> statement-breakpoint
ALTER TABLE `appointments` ADD `subject` text;--> statement-breakpoint
ALTER TABLE `appointments` ADD `status` varchar(50) DEFAULT 'pre-reserved';--> statement-breakpoint
ALTER TABLE `appointments` ADD `teams_link` varchar(500);--> statement-breakpoint
ALTER TABLE `appointments` ADD `updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;