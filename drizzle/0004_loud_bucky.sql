CREATE TABLE `feedbacks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`rating` tinyint NOT NULL,
	`comment` text,
	`ebookTitle` varchar(255) NOT NULL DEFAULT 'D''entrepreneur individuel a EARL ou SASU',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `feedbacks_id` PRIMARY KEY(`id`)
);
