-- AgroTech marketplace upgrade migration
-- Run this once against your MariaDB/MySQL `agrotech` database.
--
-- Why: product photos are stored as base64 data URLs directly in the
-- `image_url` column. The original column was VARCHAR(500), which is far too
-- small for an encoded image, so we widen it to LONGTEXT. We also make sure the
-- contact columns the app relies on exist.

USE `agrotech`;

-- 1. Allow base64 images to be stored inline.
ALTER TABLE `marketplace_listings`
  MODIFY COLUMN `image_url` LONGTEXT NULL;

-- 2. Ensure the contact / location columns exist (safe to re-run).
--    If your dump already has these columns, MySQL will error on duplicate add;
--    in that case you can skip these two statements.
ALTER TABLE `marketplace_listings`
  ADD COLUMN IF NOT EXISTS `location` VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS `whatsapp_number` VARCHAR(50) NULL;

-- Note: `ADD COLUMN IF NOT EXISTS` is supported on MariaDB 10.0.2+.
-- On MySQL (which lacks IF NOT EXISTS for columns), remove the
-- `IF NOT EXISTS` clauses and only run them if the columns are missing.
