CREATE TABLE IF NOT EXISTS wh_commerce_coupons (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, code VARCHAR(50) NOT NULL UNIQUE, discount_type ENUM('percent','fixed') NOT NULL, discount_value INT UNSIGNED NOT NULL, min_subtotal_paise INT UNSIGNED NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE,
 CONSTRAINT ck_wh_discount_positive CHECK(discount_value>0), CONSTRAINT ck_wh_discount_pct CHECK(discount_type<>'percent' OR discount_value<=100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_commerce_cart (
 owner_key VARCHAR(90) NOT NULL, sku_id BIGINT UNSIGNED NOT NULL, quantity INT UNSIGNED NOT NULL, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY(owner_key,sku_id),
 CONSTRAINT ck_wh_cart_qty CHECK(quantity BETWEEN 1 AND 99)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_commerce_wishlist (
 owner_key VARCHAR(90) NOT NULL, sku_id BIGINT UNSIGNED NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(owner_key,sku_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_commerce_orders (
 id CHAR(36) NOT NULL PRIMARY KEY, reference VARCHAR(30) NOT NULL UNIQUE, idempotency_key CHAR(36) NOT NULL, request_hash CHAR(64) NOT NULL, owner_key VARCHAR(90) NOT NULL, user_id BIGINT UNSIGNED NULL, tracking_token_hash CHAR(64) NOT NULL,
 status ENUM('creating','placed','processing','shipped','delivered','cancelled','failed') NOT NULL DEFAULT 'creating',
 customer_name VARCHAR(150) NOT NULL, email VARCHAR(254) NOT NULL, mobile VARCHAR(20) NOT NULL, address_line VARCHAR(500) NOT NULL, city VARCHAR(120) NOT NULL, pin CHAR(6) NOT NULL,
 subtotal_paise INT UNSIGNED NOT NULL DEFAULT 0, discount_paise INT UNSIGNED NOT NULL DEFAULT 0, shipping_paise INT UNSIGNED NOT NULL DEFAULT 0, total_paise INT UNSIGNED NOT NULL DEFAULT 0, coupon_code VARCHAR(50) NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_wh_order_request(owner_key,idempotency_key), KEY ix_wh_order_user(user_id,created_at), KEY ix_wh_order_status(status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_commerce_order_items (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, order_id CHAR(36) NOT NULL, sku_id BIGINT UNSIGNED NOT NULL, sku VARCHAR(80) NOT NULL,
 product_name VARCHAR(180) NOT NULL, color VARCHAR(80) NULL, size VARCHAR(80) NULL, dimensions VARCHAR(100) NULL, image_json LONGTEXT NULL, unit_price_paise INT UNSIGNED NOT NULL, quantity INT UNSIGNED NOT NULL,
 CONSTRAINT fk_wh_order_item_order FOREIGN KEY(order_id) REFERENCES wh_commerce_orders(id), KEY ix_wh_item_order(order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_commerce_payments (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, order_id CHAR(36) NOT NULL UNIQUE, method ENUM('cod','upi','card','netbanking') NOT NULL,
 status ENUM('pay_on_delivery','sandbox_simulated','awaiting_payment','paid','failed','refunded') NOT NULL, amount_paise INT UNSIGNED NOT NULL, gateway_reference VARCHAR(100) NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_wh_payment_order FOREIGN KEY(order_id) REFERENCES wh_commerce_orders(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_commerce_order_events (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, order_id CHAR(36) NOT NULL, status VARCHAR(30) NOT NULL, description VARCHAR(250) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_wh_order_event FOREIGN KEY(order_id) REFERENCES wh_commerce_orders(id), KEY ix_wh_order_event(order_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
