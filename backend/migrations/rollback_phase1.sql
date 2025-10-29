-- =====================================================
-- ROLLBACK PHASE 1: CRITICAL DATABASE MIGRATIONS
-- Date: October 25, 2025
-- Purpose: Rollback Phase 1 changes if needed
-- =====================================================

USE industry_db;

-- WARNING: This will remove semester data and indexes
-- Make sure you have a backup before running this!

-- Remove indexes
DROP INDEX IF EXISTS idx_reports_app_faculty ON reports;
DROP INDEX IF EXISTS idx_student_hack_status ON student_hack_apply;
DROP INDEX IF EXISTS idx_student_hack_semester ON student_hack_apply;
DROP INDEX IF EXISTS idx_student_applications_status ON student_applications;
DROP INDEX IF EXISTS idx_student_applications_semester ON student_applications;
DROP INDEX IF EXISTS idx_student_applications_student_id ON student_applications;
DROP INDEX IF EXISTS idx_applications_status ON applications;
DROP INDEX IF EXISTS idx_applications_semester ON applications;
DROP INDEX IF EXISTS idx_applications_dates ON applications;
DROP INDEX IF EXISTS idx_applications_faculty_id ON applications;
DROP INDEX IF EXISTS idx_users_role_department ON users;
DROP INDEX IF EXISTS idx_users_department ON users;

-- Remove columns from student_hack_apply
ALTER TABLE student_hack_apply
  DROP COLUMN IF EXISTS academic_year,
  DROP COLUMN IF EXISTS semester;

-- Remove columns from student_applications
ALTER TABLE student_applications
  DROP COLUMN IF EXISTS academic_year,
  DROP COLUMN IF EXISTS semester;

-- Remove columns from applications
ALTER TABLE applications
  DROP COLUMN IF EXISTS created_at,
  DROP COLUMN IF EXISTS academic_year,
  DROP COLUMN IF EXISTS semester;

SELECT 'Phase 1 Rollback Completed!' as Status;
