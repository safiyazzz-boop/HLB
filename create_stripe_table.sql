CREATE TABLE IF NOT EXISTS `stripe_payments` (
  `id` int AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `session_id` varchar(255),
  `customer_id` varchar(255),
  `email` varchar(255) NOT NULL,
  `amount` decimal(10, 2) NOT NULL,
  `currency` varchar(3) DEFAULT 'EUR',
  `status` varchar(50) DEFAULT 'pending',
  `payment_intent_id` varchar(255),
  `invoice_id` varchar(255),
  `metadata` text,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL
);
