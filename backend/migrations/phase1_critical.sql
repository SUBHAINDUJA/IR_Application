-- =====================================================
-- PHASE 1: CRITICAL DATABASE MIGRATIONS
-- Date: October 25, 2025
-- Purpose: Add semester tracking and improve indexing
-- =====================================================

USE industry_db;

-- 1. Add semester and academic year tracking to applications
ALTER TABLE applications 
  ADD COLUMN IF NOT EXISTS semester VARCHAR(10) DEFAULT NULL COMMENT 'Odd/Even semester',
  ADD COLUMN IF NOT EXISTS academic_year VARCHAR(20) DEFAULT NULL COMMENT 'e.g., 2024-2025',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- 2. Add semester and academic year to student applications
ALTER TABLE student_applications 
  ADD COLUMN IF NOT EXISTS semester VARCHAR(10) DEFAULT NULL COMMENT 'Odd/Even semester',
  ADD COLUMN IF NOT EXISTS academic_year VARCHAR(20) DEFAULT NULL COMMENT 'e.g., 2024-2025';

-- 3. Add semester tracking to hackathon applications
ALTER TABLE student_hack_apply
  ADD COLUMN IF NOT EXISTS semester VARCHAR(10) DEFAULT NULL COMMENT 'Odd/Even semester',
  ADD COLUMN IF NOT EXISTS academic_year VARCHAR(20) DEFAULT NULL COMMENT 'e.g., 2024-2025';

-- 4. Add indexes for department-based filtering (Access Control)
CREATE INDEX IF NOT EXISTS idx_users_department ON users(department);
CREATE INDEX IF NOT EXISTS idx_users_role_department ON users(role, department);

-- 5. Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_applications_faculty_id ON applications(faculty_id);
CREATE INDEX IF NOT EXISTS idx_applications_dates ON applications(fromDate, toDate);
CREATE INDEX IF NOT EXISTS idx_applications_semester ON applications(semester, academic_year);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(hod_status, ir_status);

-- 6. Add indexes for student applications
CREATE INDEX IF NOT EXISTS idx_student_applications_student_id ON student_applications(student_id);
CREATE INDEX IF NOT EXISTS idx_student_applications_semester ON student_applications(semester, academic_year);
CREATE INDEX IF NOT EXISTS idx_student_applications_status ON student_applications(tutor_status, hod_status, ir_status);

-- 7. Add indexes for hackathon applications
CREATE INDEX IF NOT EXISTS idx_student_hack_semester ON student_hack_apply(semester, academic_year);
CREATE INDEX IF NOT EXISTS idx_student_hack_status ON student_hack_apply(tutor_status, hod_status);

-- 8. Add composite index for report filtering
CREATE INDEX IF NOT EXISTS idx_reports_app_faculty ON reports(application_id, faculty_id);

-- Success message
SELECT 'Phase 1 Critical Migrations Completed Successfully!' as Status;
