-- =====================================================
-- ROLLBACK PHASE 3: ACCESS CONTROL & SECURITY
-- Date: October 25, 2025
-- Purpose: Rollback Phase 3 changes if needed
-- =====================================================

USE industry_db;

-- Remove department permissions table
DROP TABLE IF EXISTS department_permissions;

-- Remove columns from student_applications
ALTER TABLE student_applications
  DROP COLUMN IF EXISTS last_accessed_at,
  DROP COLUMN IF EXISTS last_accessed_by;

-- Remove columns from applications
ALTER TABLE applications
  DROP COLUMN IF EXISTS last_accessed_at,
  DROP COLUMN IF EXISTS last_accessed_by;

-- Remove access audit log table
DROP TABLE IF EXISTS access_audit_log;

SELECT 'Phase 3 Rollback Completed!' as Status;
