ALTER TABLE `newsletter_subscriptions` ADD `followupEmail1Sent` tinyint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` ADD `followupEmail1SentAt` timestamp;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` ADD `followupEmail1Opened` tinyint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` ADD `followupEmail2Sent` tinyint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` ADD `followupEmail2SentAt` timestamp;--> statement-breakpoint
ALTER TABLE `newsletter_subscriptions` ADD `followupEmail2Opened` tinyint DEFAULT 0 NOT NULL;