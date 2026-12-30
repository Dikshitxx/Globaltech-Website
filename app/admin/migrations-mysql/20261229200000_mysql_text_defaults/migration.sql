-- Remove legacy TEXT defaults when reconciling an older MariaDB baseline.
-- The current MySQL baseline omits these defaults because Oracle MySQL rejects
-- the literal defaults. On a fresh schema the prepared SELECTs are no-ops.
SET @globaltech_text_default_sql = (
    SELECT IF(
        COLUMN_DEFAULT IS NULL,
        'SELECT 1',
        'ALTER TABLE `ContentPage` ALTER COLUMN `content` DROP DEFAULT'
    )
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND LOWER(TABLE_NAME) = 'contentpage'
      AND COLUMN_NAME = 'content'
);
PREPARE globaltech_text_default_stmt FROM @globaltech_text_default_sql;
EXECUTE globaltech_text_default_stmt;
DEALLOCATE PREPARE globaltech_text_default_stmt;

SET @globaltech_text_default_sql = (
    SELECT IF(
        COLUMN_DEFAULT IS NULL,
        'SELECT 1',
        'ALTER TABLE `SiteSettings` ALTER COLUMN `mapEmbed` DROP DEFAULT'
    )
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND LOWER(TABLE_NAME) = 'sitesettings'
      AND COLUMN_NAME = 'mapEmbed'
);
PREPARE globaltech_text_default_stmt FROM @globaltech_text_default_sql;
EXECUTE globaltech_text_default_stmt;
DEALLOCATE PREPARE globaltech_text_default_stmt;
