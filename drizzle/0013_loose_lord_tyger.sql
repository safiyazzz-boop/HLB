CREATE TABLE `admin_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(100) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_users_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
CREATE TABLE `appointment_payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`stripePaymentId` varchar(255) NOT NULL,
	`stripeSessionId` varchar(255) NOT NULL,
	`amount` int NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'pending',
	`calendlySlot` text,
	`appointmentDateTime` timestamp,
	`teamsLink` text,
	`confirmationEmailSent` tinyint NOT NULL DEFAULT 0,
	`confirmationEmailSentAt` timestamp,
	`reminderEmailSent` tinyint NOT NULL DEFAULT 0,
	`reminderEmailSentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`paidAt` timestamp,
	CONSTRAINT `appointment_payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `appointment_payments_stripeSessionId_unique` UNIQUE(`stripeSessionId`)
);
--> statement-breakpoint
CREATE TABLE `ebook_downloads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ebookId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`firstName` varchar(100),
	`lastName` varchar(100),
	`downloadedAt` timestamp NOT NULL DEFAULT (now()),
	`userAgent` text,
	`ipAddress` varchar(45),
	CONSTRAINT `ebook_downloads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebook_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`rating` int NOT NULL,
	`comment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ebook_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ebooks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`fileUrl` varchar(500) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileSize` int,
	`downloadCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ebooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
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
--> statement-breakpoint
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
CREATE TABLE `masterclasses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`date` varchar(50) NOT NULL,
	`timeHour` varchar(10) NOT NULL,
	`timeMinute` varchar(10) NOT NULL,
	`timezone` varchar(50) NOT NULL DEFAULT 'America/Martinique',
	`price` int NOT NULL DEFAULT 4900,
	`maxParticipants` int,
	`teamsLink` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `masterclasses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `newsletter_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`trackingId` varchar(64) NOT NULL,
	`ebookSent` tinyint NOT NULL DEFAULT 0,
	`ebookOpened` tinyint NOT NULL DEFAULT 0,
	`openedAt` timestamp,
	`followupEmail1Sent` tinyint NOT NULL DEFAULT 0,
	`followupEmail1SentAt` timestamp,
	`followupEmail1Opened` tinyint NOT NULL DEFAULT 0,
	`followupEmail2Sent` tinyint NOT NULL DEFAULT 0,
	`followupEmail2SentAt` timestamp,
	`followupEmail2Opened` tinyint NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsletter_subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsletter_subscriptions_email_unique` UNIQUE(`email`),
	CONSTRAINT `newsletter_subscriptions_trackingId_unique` UNIQUE(`trackingId`)
);
--> statement-breakpoint
CREATE TABLE `page_views` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` varchar(64) NOT NULL,
	`page` varchar(255) NOT NULL,
	`enteredAt` timestamp NOT NULL DEFAULT (now()),
	`exitedAt` timestamp,
	`duration` int,
	CONSTRAINT `page_views_id` PRIMARY KEY(`id`)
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
--> statement-breakpoint
CREATE TABLE `referral_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(20) NOT NULL,
	`email` varchar(320) NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`discountAmount` int NOT NULL DEFAULT 500,
	`usageCount` int NOT NULL DEFAULT 0,
	`maxUsage` int,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `referral_codes_id` PRIMARY KEY(`id`),
	CONSTRAINT `referral_codes_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `referral_uses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referralCodeId` int NOT NULL,
	`referrerEmail` varchar(320) NOT NULL,
	`referredEmail` varchar(320) NOT NULL,
	`referredFirstName` varchar(100) NOT NULL,
	`referredLastName` varchar(100) NOT NULL,
	`paymentType` varchar(50) NOT NULL,
	`paymentId` int NOT NULL,
	`discountApplied` int NOT NULL,
	`originalAmount` int NOT NULL,
	`finalAmount` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `referral_uses_id` PRIMARY KEY(`id`)
);
