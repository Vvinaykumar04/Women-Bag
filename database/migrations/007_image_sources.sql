ALTER TABLE wh_catalog_sku_images MODIFY COLUMN asset VARCHAR(2048) NOT NULL;
ALTER TABLE wh_catalog_categories ADD COLUMN image_asset VARCHAR(2048) NULL;
