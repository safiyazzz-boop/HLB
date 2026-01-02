CREATE TABLE `newsletter_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`trackingId` varchar(64) NOT NULL,
	`ebookSent` tinyint NOT NULL DEFAULT 0,
	`ebookOpened` tinyint NOT NULL DEFAULT 0,
	`openedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsletter_subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsletter_subscriptions_email_unique` UNIQUE(`email`),
	CONSTRAINT `newsletter_subscriptions_trackingId_unique` UNIQUE(`trackingId`)
);
