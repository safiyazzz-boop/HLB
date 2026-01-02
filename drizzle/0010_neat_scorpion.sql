CREATE TABLE `masterclass_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`masterclassId` int NOT NULL,
	`masterclassTitle` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`firstName` varchar(100),
	`lastName` varchar(100),
	`rating` int NOT NULL,
	`contentQuality` int,
	`presenterQuality` int,
	`pacing` int,
	`interactivity` int,
	`wouldRecommend` boolean,
	`comment` text,
	`suggestedTopics` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `masterclass_feedback_id` PRIMARY KEY(`id`)
);
