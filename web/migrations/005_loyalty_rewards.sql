-- Loyalty rewards and member redemption requests. Manually apply after backup and staging UAT.
-- No rewards are seeded: the owner/admin must enter real, approved rewards and point prices.
CREATE TABLE IF NOT EXISTS `crm_loyalty_rewards` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(120) NOT NULL,
  `description` VARCHAR(500) NOT NULL DEFAULT '',
  `points_cost` SMALLINT UNSIGNED NOT NULL,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_loyalty_rewards_active_cost` (`active`,`points_cost`,`id`),
  CONSTRAINT `chk_loyalty_reward_cost` CHECK (`points_cost` BETWEEN 100 AND 2500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `crm_loyalty_redemptions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_code` VARCHAR(40) NOT NULL,
  `idempotency_key` CHAR(36) NOT NULL,
  `member_id` BIGINT UNSIGNED NOT NULL,
  `reward_id` BIGINT UNSIGNED NOT NULL,
  `reward_title` VARCHAR(120) NOT NULL,
  `points_cost` SMALLINT UNSIGNED NOT NULL,
  `ledger_entry_id` BIGINT UNSIGNED NULL,
  `member_note` VARCHAR(300) NOT NULL DEFAULT '',
  `admin_note` VARCHAR(500) NOT NULL DEFAULT '',
  `status` ENUM('pending','approved','rejected','fulfilled') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_loyalty_redemption_code` (`request_code`),
  UNIQUE KEY `uq_loyalty_redemption_idempotency` (`idempotency_key`),
  UNIQUE KEY `uq_loyalty_redemption_ledger` (`ledger_entry_id`),
  KEY `idx_loyalty_redemption_member` (`member_id`,`id`),
  KEY `idx_loyalty_redemption_status` (`status`,`created_at`),
  CONSTRAINT `chk_loyalty_redemption_cost` CHECK (`points_cost` BETWEEN 100 AND 2500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
