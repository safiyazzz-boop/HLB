CREATE TABLE `appointment_reservations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`calendlySlotId` varchar(255) NOT NULL,
	`calendlySlotStart` varchar(50) NOT NULL,
	`calendlySlotEnd` varchar(50) NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`company` varchar(255),
	`subject` text NOT NULL,
	`stripeSessionId` varchar(255),
	`status` enum('pending','confirmed','cancelled','expired') NOT NULL DEFAULT 'pending',
	`expiresAt` timestamp NOT NULL,
	`appointmentId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`confirmedAt` timestamp,
	`cancelledAt` timestamp,
	CONSTRAINT `appointment_reservations_id` PRIMARY KEY(`id`),
	CONSTRAINT `appointment_reservations_stripeSessionId_unique` UNIQUE(`stripeSessionId`)
);
--> statement-breakpoint
CREATE TABLE `calendrier` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dateTime` varchar(50) NOT NULL,
	`disponible` boolean NOT NULL DEFAULT true,
	`preReserveUntil` timestamp,
	`lienTeams` text,
	`calendlyEventUri` varchar(500),
	`calendlyMetadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `calendrier_id` PRIMARY KEY(`id`),
	CONSTRAINT `calendrier_dateTime_unique` UNIQUE(`dateTime`)
);
--> statement-breakpoint
CREATE TABLE `clients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(100) NOT NULL,
	`email` varchar(320) NOT NULL,
	`telephone` varchar(20),
	`entreprise` varchar(255),
	`prestations` json NOT NULL DEFAULT ('[]'),
	`commentaires` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `clients_id` PRIMARY KEY(`id`),
	CONSTRAINT `clients_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `rdv` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientId` int NOT NULL,
	`creneauId` int NOT NULL,
	`statut` enum('pré-réservé','confirmé','annulé','complété') NOT NULL DEFAULT 'pré-réservé',
	`lienTeams` text,
	`sujet` text,
	`montant` int,
	`stripeSessionId` varchar(255),
	`stripePaymentId` varchar(255),
	`paiementStatut` enum('pending','succeeded','failed','canceled') NOT NULL DEFAULT 'pending',
	`paiementAt` timestamp,
	`confirmationEmailSentAt` timestamp,
	`reminderEmailSentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rdv_id` PRIMARY KEY(`id`)
);
