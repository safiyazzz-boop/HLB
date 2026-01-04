ALTER TABLE `masterclass_registrations` ADD `status` varchar(32) DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `teams_link` varchar(500);