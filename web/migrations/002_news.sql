-- Apply explicitly after backing up and checking permissions; no automatic production DDL.
CREATE TABLE IF NOT EXISTS crm_news (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(255) NOT NULL,
 content TEXT NOT NULL,
 event_date DATE NULL,
 published TINYINT(1) NOT NULL DEFAULT 0,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 INDEX idx_published_date (published, event_date, id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
