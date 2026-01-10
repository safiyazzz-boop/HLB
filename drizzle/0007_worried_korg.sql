CREATE TABLE `ebook_tokens` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`token` varchar(36) NOT NULL,
	`source` varchar(100) NOT NULL,
	`is_active` tinyint DEFAULT 1,
	`usage_count` int DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`expires_at` timestamp,
	CONSTRAINT `ebook_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `ebook_tokens_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
ALTER TABLE `ebook_downloads` ADD `source` varchar(100) DEFAULT 'direct';