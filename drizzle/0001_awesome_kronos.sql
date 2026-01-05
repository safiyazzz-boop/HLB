CREATE TABLE `stripe_payments` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`session_id` varchar(255) NOT NULL,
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
--> statement-breakpoint
ALTER TABLE `masterclass_registrations` RENAME COLUMN `stripe_payment_id` TO `stripe_session_id`;--> statement-breakpoint
ALTER TABLE `appointments` ADD `phone` varchar(50);--> statement-breakpoint
ALTER TABLE `appointments` ADD `stripe_session_id` varchar(255);--> statement-breakpoint
ALTER TABLE `appointments` ADD `stripe_payment_status` varchar(50) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `masterclass_registrations` ADD `stripe_payment_status` varchar(50) DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `hour` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `timezone` varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `teams_link` varchar(500);--> statement-breakpoint
ALTER TABLE `masterclasses` ADD `updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP;