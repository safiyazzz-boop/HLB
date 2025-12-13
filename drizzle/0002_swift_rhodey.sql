CREATE TABLE `masterclass_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`masterclassId` int NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`companyName` varchar(255),
	`companyType` varchar(100),
	`stripePaymentId` varchar(255) NOT NULL,
	`stripeSessionId` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'pending',
	`teamsLinkSent` tinyint NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`paidAt` timestamp,
	CONSTRAINT `masterclass_payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `masterclasses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`date` varchar(50) NOT NULL,
	`timeHour` varchar(10) NOT NULL,
	`timeMinute` varchar(10) NOT NULL,
	`timezone` varchar(50) NOT NULL DEFAULT 'America/Martinique',
	`price` int NOT NULL DEFAULT 3900,
	`maxParticipants` int,
	`teamsLink` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `masterclasses_id` PRIMARY KEY(`id`)
);
