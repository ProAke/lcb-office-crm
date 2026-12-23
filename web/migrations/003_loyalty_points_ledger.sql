-- Loyalty points ledger (additive only). Apply manually after a verified backup and schema review.
-- This is intentionally NOT run by the application during startup or deployment.
-- Existing tb_member.points is captured once as an opening balance; historical activity is not reconstructed.
CREATE TABLE IF NOT EXISTS `crm_loyalty_points_ledger` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `member_id` BIGINT UNSIGNED NOT NULL,
  `entry_type` ENUM('opening','earn','redeem','reversal') NOT NULL,
  `source` ENUM('legacy','service','online_order','other','manual') NOT NULL,
  `source_reference` VARCHAR(160) NOT NULL,
  `points_delta` BIGINT NOT NULL,
  `note` VARCHAR(500) NOT NULL DEFAULT '',
  `actor_id` BIGINT NOT NULL,
  `reversal_of` BIGINT UNSIGNED NULL,
  `idempotency_key` CHAR(64) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_loyalty_idempotency` (`idempotency_key`),
  UNIQUE KEY `uq_loyalty_source_event` (`member_id`, `source`, `source_reference`, `entry_type`),
  UNIQUE KEY `uq_loyalty_reversal` (`reversal_of`),
  KEY `idx_loyalty_member_history` (`member_id`, `id`),
  KEY `idx_loyalty_source_reference` (`source`, `source_reference`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One-time, idempotent opening snapshot. Review this SELECT and the actual legacy points policy first.
-- Re-running does not duplicate the opening entry because its idempotency key is deterministic.
INSERT INTO `crm_loyalty_points_ledger`
  (`member_id`, `entry_type`, `source`, `source_reference`, `points_delta`, `note`, `actor_id`, `idempotency_key`)
SELECT `id`, 'opening', 'legacy', CONCAT('legacy-opening:', `id`), CAST(`points` AS SIGNED),
       'ยอดตั้งต้นจาก tb_member.points ณ วันที่ติดตั้ง ledger; ไม่มีประวัติย้อนหลัง', 0,
       SHA2(CONCAT('lcb-loyalty-opening-v1:', `id`), 256)
FROM `tb_member`
WHERE `points` IS NOT NULL
  AND CAST(`points` AS SIGNED) > 0
  AND NOT EXISTS (
    SELECT 1 FROM `crm_loyalty_points_ledger` AS existing
    WHERE existing.`idempotency_key` = SHA2(CONCAT('lcb-loyalty-opening-v1:', `tb_member`.`id`), 256)
  );
