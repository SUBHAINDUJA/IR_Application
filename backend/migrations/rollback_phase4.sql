-- =====================================================
-- ROLLBACK PHASE 4: PERFORMANCE OPTIMIZATION
-- Date: October 25, 2025
-- Purpose: Rollback Phase 4 changes if needed
-- =====================================================

USE industry_db;

-- Remove dashboard stats cache table
DROP TABLE IF EXISTS dashboard_stats_cache;

-- Remove report_persons indexes (if table exists)
DROP INDEX IF EXISTS idx_report_person_company ON report_persons;
DROP INDEX IF EXISTS idx_report_person_email ON report_persons;

-- Remove composite indexes
DROP INDEX IF EXISTS idx_reports_faculty_date ON reports;
DROP INDEX IF EXISTS idx_student_apps_dept_status ON student_applications;
DROP INDEX IF EXISTS idx_apps_dept_status_date ON applications;

SELECT 'Phase 4 Rollback Completed!' as Status;
