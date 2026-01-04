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
