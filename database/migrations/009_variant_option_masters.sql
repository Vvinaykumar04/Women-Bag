CREATE TABLE IF NOT EXISTS wh_catalog_color_master (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL UNIQUE, hex CHAR(7) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_catalog_size_master (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL UNIQUE, dimensions VARCHAR(100) NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO wh_catalog_color_master(name,hex) SELECT name,MIN(hex) FROM wh_catalog_colors GROUP BY name;
INSERT IGNORE INTO wh_catalog_size_master(name,dimensions) SELECT name,MAX(dimensions) FROM wh_catalog_sizes GROUP BY name;
INSERT IGNORE INTO wh_catalog_color_master(name,hex) VALUES ('Black','#292727'),('Cognac','#9c684a'),('Burgundy','#783146'),('Ivory','#f2e5d4'),('Chocolate','#60402f'),('Olive','#72754a'),('Brown','#805238'),('Beige','#d8c4aa'),('White','#f5f4ef'),('Navy','#253954'),('Pink','#df9eae'),('Red','#b63a43');
INSERT IGNORE INTO wh_catalog_size_master(name,dimensions) VALUES ('Extra Small',NULL),('Small','22 × 16 × 8 cm'),('Medium','30 × 23 × 12 cm'),('Large','36 × 28 × 14 cm'),('Extra Large',NULL);
CREATE TABLE IF NOT EXISTS wh_catalog_gallery_groups (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, product_id BIGINT UNSIGNED NOT NULL, scope_key VARCHAR(100) NOT NULL, images_json JSON NOT NULL,
 CONSTRAINT fk_wh_gallery_group_product FOREIGN KEY(product_id) REFERENCES wh_catalog_products(id) ON DELETE CASCADE,
 UNIQUE KEY uq_wh_gallery_scope(product_id,scope_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
