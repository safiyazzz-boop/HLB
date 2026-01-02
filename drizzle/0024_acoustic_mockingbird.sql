DROP TABLE `calendly_slots`;--> statement-breakpoint
DROP TABLE `referral_codes`;--> statement-breakpoint
DROP TABLE `referral_uses`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `calendlySlot`;--> statement-breakpoint
ALTER TABLE `appointments` DROP COLUMN `calendlyEventId`;