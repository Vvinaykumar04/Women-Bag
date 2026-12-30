CREATE TABLE IF NOT EXISTS wh_catalog_categories (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(120) NOT NULL UNIQUE, name VARCHAR(120) NOT NULL UNIQUE, image_tile TINYINT UNSIGNED NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_products (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, category_id INT UNSIGNED NOT NULL, slug VARCHAR(160) NOT NULL UNIQUE, name VARCHAR(180) NOT NULL,
 description TEXT NOT NULL, material VARCHAR(160) NOT NULL DEFAULT 'Textured premium finish', badge VARCHAR(50) NULL, variant_mode ENUM('none','color','size','both') NOT NULL DEFAULT 'none',
 active BOOLEAN NOT NULL DEFAULT TRUE, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_wh_product_cat FOREIGN KEY(category_id) REFERENCES wh_catalog_categories(id), UNIQUE KEY uq_wh_product_mode(id,variant_mode), KEY ix_wh_prod_cat(category_id,active), KEY ix_wh_product_name(name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_colors (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, product_id BIGINT UNSIGNED NOT NULL, name VARCHAR(80) NOT NULL, hex CHAR(7) NOT NULL,
 CONSTRAINT fk_wh_color_product FOREIGN KEY(product_id) REFERENCES wh_catalog_products(id), UNIQUE KEY uq_wh_color_name(product_id,name), UNIQUE KEY uq_wh_color_pair(product_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_sizes (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, product_id BIGINT UNSIGNED NOT NULL, name VARCHAR(80) NOT NULL, dimensions VARCHAR(100) NULL,
 CONSTRAINT fk_wh_size_product FOREIGN KEY(product_id) REFERENCES wh_catalog_products(id), UNIQUE KEY uq_wh_size_name(product_id,name), UNIQUE KEY uq_wh_size_pair(product_id,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_skus (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, product_id BIGINT UNSIGNED NOT NULL, sku VARCHAR(80) NOT NULL UNIQUE,
 color_id BIGINT UNSIGNED NULL, size_id BIGINT UNSIGNED NULL, variant_mode ENUM('none','color','size','both') NOT NULL,
 option_key VARCHAR(90) NOT NULL, price_paise INT UNSIGNED NOT NULL, compare_price_paise INT UNSIGNED NULL,
 stock INT UNSIGNED NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_wh_sku_product FOREIGN KEY(product_id,variant_mode) REFERENCES wh_catalog_products(id,variant_mode),
 CONSTRAINT fk_wh_sku_color FOREIGN KEY(product_id,color_id) REFERENCES wh_catalog_colors(product_id,id),
 CONSTRAINT fk_wh_sku_size FOREIGN KEY(product_id,size_id) REFERENCES wh_catalog_sizes(product_id,id),
 CONSTRAINT ck_wh_sku_mode CHECK ((variant_mode='none' AND color_id IS NULL AND size_id IS NULL) OR (variant_mode='color' AND color_id IS NOT NULL AND size_id IS NULL) OR (variant_mode='size' AND color_id IS NULL AND size_id IS NOT NULL) OR (variant_mode='both' AND color_id IS NOT NULL AND size_id IS NOT NULL)),
 CONSTRAINT ck_wh_sku_key CHECK(option_key=CONCAT('c',COALESCE(color_id,0),':s',COALESCE(size_id,0))),
 CONSTRAINT ck_wh_sku_price CHECK (price_paise>0),
 CONSTRAINT ck_wh_sku_compare CHECK (compare_price_paise IS NULL OR compare_price_paise>=price_paise),
 UNIQUE KEY uq_wh_sku_options(product_id,option_key), KEY ix_wh_sku_product(product_id,active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_sku_images (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, sku_id BIGINT UNSIGNED NOT NULL, position TINYINT UNSIGNED NOT NULL, asset VARCHAR(255) NOT NULL, tile_col TINYINT UNSIGNED NOT NULL DEFAULT 0, tile_row TINYINT UNSIGNED NOT NULL DEFAULT 0,
 crop_x DECIMAL(5,4) NOT NULL DEFAULT 0, crop_y DECIMAL(5,4) NOT NULL DEFAULT 0, crop_f DECIMAL(5,4) NOT NULL DEFAULT 1, label VARCHAR(80) NOT NULL,
 CONSTRAINT fk_wh_sku_image FOREIGN KEY(sku_id) REFERENCES wh_catalog_skus(id) ON DELETE CASCADE, UNIQUE KEY uq_wh_sku_image(sku_id,position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_reservations (
 id CHAR(36) PRIMARY KEY, request_hash CHAR(64) NOT NULL, status ENUM('reserved','released','committed') NOT NULL DEFAULT 'reserved', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY ix_wh_reservations_status(status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_reservation_items (
 reservation_id CHAR(36) NOT NULL, sku_id BIGINT UNSIGNED NOT NULL, quantity INT UNSIGNED NOT NULL, snapshot_json LONGTEXT NOT NULL, PRIMARY KEY(reservation_id,sku_id),
 CONSTRAINT fk_wh_res_item FOREIGN KEY(reservation_id) REFERENCES wh_catalog_reservations(id), CONSTRAINT fk_wh_res_sku FOREIGN KEY(sku_id) REFERENCES wh_catalog_skus(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
