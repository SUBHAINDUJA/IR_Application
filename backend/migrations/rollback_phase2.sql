-- =====================================================
-- ROLLBACK PHASE 2: REPORTING & ANALYTICS
-- Date: October 25, 2025
-- Purpose: Rollback Phase 2 changes if needed
-- =====================================================

USE industry_db;

-- Remove domain statistics table
DROP TABLE IF EXISTS domain_statistics;

-- Remove report analytics table
DROP TABLE IF EXISTS report_analytics;

-- Remove columns from reports table
ALTER TABLE reports
  DROP COLUMN IF EXISTS review_remarks,
  DROP COLUMN IF EXISTS review_date,
  DROP COLUMN IF EXISTS review_status,
  DROP COLUMN IF EXISTS reviewed_by,
  DROP COLUMN IF EXISTS submitted_by,
  DROP COLUMN IF EXISTS report_type;

SELECT 'Phase 2 Rollback Completed!' as Status;
