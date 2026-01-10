ALTER TABLE `ebook_downloads` MODIFY COLUMN `id` int AUTO_INCREMENT NOT NULL;--> statement-breakpoint
ALTER TABLE `stripe_payments` MODIFY COLUMN `session_id` varchar(255);