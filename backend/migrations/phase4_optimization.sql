-- =====================================================
-- PHASE 4: PERFORMANCE OPTIMIZATION
-- Date: October 25, 2025
-- Purpose: Add composite indexes and optimize queries
-- =====================================================

USE industry_db;

-- 1. Composite indexes for complex queries
CREATE INDEX IF NOT EXISTS idx_apps_dept_status_date ON applications(faculty_id, hod_status, ir_status, fromDate);
CREATE INDEX IF NOT EXISTS idx_student_apps_dept_status ON student_applications(student_id, tutor_status, hod_status);
CREATE INDEX IF NOT EXISTS idx_reports_faculty_date ON reports(faculty_id, created_at);

-- 2. Optimize report_persons table (if exists)
CREATE INDEX IF NOT EXISTS idx_report_person_email ON report_persons(email);
CREATE INDEX IF NOT EXISTS idx_report_person_company ON report_persons(company);

-- 3. Add materialized view table for dashboard statistics
CREATE TABLE IF NOT EXISTS dashboard_stats_cache (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  department VARCHAR(100) DEFAULT NULL,
  stat_type VARCHAR(50) NOT NULL COMMENT 'total_apps/pending/approved/rejected',
  stat_value INT DEFAULT 0,
  semester VARCHAR(10) DEFAULT NULL,
  academic_year VARCHAR(20) DEFAULT NULL,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_stat (user_id, stat_type, semester, academic_year),
  INDEX idx_cache_user (user_id, last_updated),
  INDEX idx_cache_dept (department, stat_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Success message
SELECT 'Phase 4 Optimization Migrations Completed Successfully!' as Status;
