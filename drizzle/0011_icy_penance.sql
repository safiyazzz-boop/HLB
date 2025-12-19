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
