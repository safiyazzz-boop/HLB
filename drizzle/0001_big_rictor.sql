CREATE TABLE `masterclass_registrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`masterclassTitle` varchar(255) NOT NULL,
	`masterclassDate` varchar(50) NOT NULL,
	`companyName` varchar(255),
	`companyType` varchar(100),
	`message` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `masterclass_registrations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `private_appointments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`companyName` varchar(255),
	`companyType` varchar(100),
	`preferredDate` varchar(50),
	`preferredTime` varchar(50),
	`subject` varchar(255) NOT NULL,
	`message` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `private_appointments_id` PRIMARY KEY(`id`)
);
