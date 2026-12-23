-- Customer web-order requests. Manually apply after backup and staging verification; no runtime DDL.
-- Orders are requests pending store confirmation, not paid sales. Inventory is not reserved/deducted.
CREATE TABLE IF NOT EXISTS `crm_web_orders` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_code` VARCHAR(40) NOT NULL,
  `idempotency_key` CHAR(36) NOT NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `fulfillment_method` ENUM('pickup','delivery') NOT NULL,
  `delivery_address` VARCHAR(1000) NOT NULL DEFAULT '',
  `customer_note` VARCHAR(500) NOT NULL DEFAULT '',
  `consent_version` VARCHAR(64) NOT NULL,
  `consented_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `items_subtotal` DECIMAL(12,2) NOT NULL,
  `shipping_fee` DECIMAL(12,2) NULL,
  `order_status` ENUM('pending','confirmed','cancelled','fulfilled') NOT NULL DEFAULT 'pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_crm_web_order_code` (`order_code`),
  UNIQUE KEY `uq_crm_web_order_idempotency` (`idempotency_key`),
  KEY `idx_crm_web_orders_status_created` (`order_status`,`created_at`),
  KEY `idx_crm_web_orders_phone_created` (`phone`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `crm_web_order_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` BIGINT UNSIGNED NOT NULL,
  `product_id` BIGINT UNSIGNED NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `line_total` DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_crm_web_order_items_order` (`order_id`),
  KEY `idx_crm_web_order_items_product` (`product_id`),
  CONSTRAINT `fk_crm_web_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `crm_web_orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_crm_web_order_items_quantity` CHECK (`quantity` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
