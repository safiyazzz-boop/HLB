ALTER TABLE `masterclasses` ADD `description` text;--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `visible` tinyint DEFAULT 1;--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;