CREATE TABLE IF NOT EXISTS wh_seo_settings (
 id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
 settings_json JSON NOT NULL,
 updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_seo_entries (
 entity_type ENUM('page','product','category') NOT NULL,
 entity_id VARCHAR(100) NOT NULL,
 metadata_json JSON NOT NULL,
 updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 PRIMARY KEY(entity_type,entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_seo_redirects (
 old_path VARCHAR(220) NOT NULL PRIMARY KEY,
 new_path VARCHAR(220) NOT NULL,
 created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS wh_blog_posts (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 slug VARCHAR(100) NOT NULL UNIQUE,
 title VARCHAR(180) NOT NULL,
 excerpt VARCHAR(500) NOT NULL,
 body MEDIUMTEXT NOT NULL,
 category VARCHAR(80) NOT NULL,
 author VARCHAR(100) NOT NULL,
 image VARCHAR(2048) NOT NULL,
 alt VARCHAR(200) NOT NULL,
 published TINYINT(1) NOT NULL DEFAULT 0,
 seo_json JSON NOT NULL,
 published_at DATETIME NULL,
 updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 KEY ix_wh_blog_published(published,published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT IGNORE INTO wh_seo_settings(id,settings_json) VALUES(1,'{"brand":"WOMEN.","title":"Premium Women’s Handbags | WOMEN.","description":"Discover considered handbags for every occasion. Explore totes, shoulder bags, crossbody bags and clutches at WOMEN.","indexEnabled":false,"image":"/assets/hero.webp"}');
INSERT IGNORE INTO wh_blog_posts(slug,title,excerpt,body,category,author,image,alt,published,seo_json,published_at) VALUES('choose-the-right-handbag','How To Choose The Right Handbag For Your Everyday Style','A practical guide to silhouettes, sizes, and the small details that make your daily bag work harder.','A handbag should complement the way you live, not complicate it. Think about what you carry, where you go and how often you need your hands free.

## Start With Your Daily Essentials
Make a quick list of the items you carry most days: your phone, keys, wallet, water bottle, laptop or cosmetics. Choose dimensions that leave enough space without making the bag unnecessarily bulky.

## Match The Silhouette To Your Routine
Totes work well for office essentials and longer days. Crossbody bags distribute weight and leave your hands free for shopping or travelling. Shoulder bags are versatile when you want a refined look with easy access. A clutch is a compact choice for evenings and occasions.

## Consider Comfort And Craft
Check the strap length, closures, compartments and material care instructions. Look for a bag that feels comfortable when fully packed. Pick a colour that works with the clothes you reach for most frequently.

## Make It Your Own
Explore different colour and size options. Review the dimensions and product images before deciding, so the bag suits your style and routine.','Style Guide','WOMEN. Editorial','/assets/hero-signature.webp','An elegant structured handbag collection','1','{"noindex":true}','2026-12-29 00:00:00');
INSERT IGNORE INTO wh_blog_posts(slug,title,excerpt,body,category,author,image,alt,published,seo_json,published_at) VALUES('handbag-care-guide','Handbag Care: Simple Habits To Keep Your Bag Looking Beautiful','Protect your favourite bag with easy storage and cleaning habits that suit its material.','Thoughtful care helps keep your handbag looking polished over time. Follow the manufacturer’s specific care guidance for your bag, since different materials have different needs.

## Store With Care
Keep your bag in a dry, ventilated space away from direct sunlight. Use a soft cloth bag and lightly fill it with clean tissue to support its shape. Avoid hanging a heavily loaded bag by its straps.

## Clean Gently
Remove surface dust with a soft dry cloth. Before applying any cleaner, check the care label and test a small hidden area. Avoid harsh solvents and excessive moisture.

## Keep The Interior Organised
Use a small pouch for cosmetics and pens, and avoid putting damp items inside. Empty the bag periodically to remove loose debris.

## Rotate Your Collection
Changing your everyday bag gives each piece a rest and makes it easier to choose the right size and style for different occasions.','Care Guide','WOMEN. Editorial','/assets/about-craft.webp','Close-up of handbag craftsmanship','1','{"noindex":true}','2026-12-29 00:00:00');
INSERT IGNORE INTO wh_blog_posts(slug,title,excerpt,body,category,author,image,alt,published,seo_json,published_at) VALUES('tote-crossbody-or-shoulder-bag','Tote, Crossbody Or Shoulder Bag: Find Your Perfect Fit','Compare three versatile handbag styles and choose the one that fits your everyday needs.','Finding your signature bag starts with understanding how each shape fits into your daily routine.

## The Roomy Tote
A tote often provides a spacious main compartment, making it useful for work, shopping and longer outings. Check the measurements against your laptop or other larger essentials, and consider whether you prefer a zip closure.

## The Hands-Free Crossbody
An adjustable crossbody strap can be practical for commuting and errands. Compact models hold the essentials, while larger versions offer more flexibility. Check the strap length before buying.

## The Versatile Shoulder Bag
A shoulder bag strikes a balance between practical space and a dressed-up silhouette. Choose a strap drop that feels comfortable over your everyday clothing.

## Compare Before You Buy
Look at front, side and interior images, check the dimensions and review your selected variant. The right bag is the one that suits your lifestyle.','Buying Guide','WOMEN. Editorial','/assets/hero-everyday.webp','Everyday handbags in a premium collection','1','{"noindex":true}','2026-12-29 00:00:00');
