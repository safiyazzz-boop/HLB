ALTER TABLE `masterclass_feedback` ADD `firstName` varchar(100);--> statement-breakpoint
ALTER TABLE `masterclass_feedback` ADD `lastName` varchar(100);--> statement-breakpoint
ALTER TABLE `masterclass_feedback` ADD `contentQuality` int;--> statement-breakpoint
ALTER TABLE `masterclass_feedback` ADD `presenterQuality` int;--> statement-breakpoint
ALTER TABLE `masterclass_feedback` ADD `pacing` int;--> statement-breakpoint
ALTER TABLE `masterclass_feedback` ADD `interactivity` int;--> statement-breakpoint
ALTER TABLE `masterclass_feedback` ADD `wouldRecommend` boolean;--> statement-breakpoint
ALTER TABLE `masterclass_feedback` ADD `suggestedTopics` text;