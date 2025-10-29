-- =====================================================
-- PHASE 2: REPORTING & ANALYTICS ENHANCEMENTS
-- Date: October 25, 2025
-- Purpose: Add report analytics and tracking fields
-- =====================================================

USE industry_db;

-- 1. Add report metadata for better tracking
ALTER TABLE reports
  ADD COLUMN IF NOT EXISTS report_type VARCHAR(50) DEFAULT 'Standard' COMMENT 'Standard/Final/Summary',
  ADD COLUMN IF NOT EXISTS submitted_by VARCHAR(100) DEFAULT NULL COMMENT 'Person who submitted',
  ADD COLUMN IF NOT EXISTS reviewed_by VARCHAR(100) DEFAULT NULL COMMENT 'Person who reviewed',
  ADD COLUMN IF NOT EXISTS review_status VARCHAR(20) DEFAULT 'Pending' COMMENT 'Pending/Approved/Rejected',
  ADD COLUMN IF NOT EXISTS review_date TIMESTAMP NULL DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS review_remarks TEXT DEFAULT NULL;

-- 2. Create report analytics summary table
CREATE TABLE IF NOT EXISTS report_analytics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department VARCHAR(100) NOT NULL,
  semester VARCHAR(10) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  total_applications INT DEFAULT 0,
  total_approved INT DEFAULT 0,
  total_rejected INT DEFAULT 0,
  total_pending INT DEFAULT 0,
  total_reports_submitted INT DEFAULT 0,
  total_faculty_involved INT DEFAULT 0,
  total_students_involved INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_dept_semester (department, semester, academic_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. Add indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_report_analytics_dept_year ON report_analytics(department, academic_year);
CREATE INDEX IF NOT EXISTS idx_report_analytics_semester ON report_analytics(semester, academic_year);

-- 4. Create domain-wise statistics table
CREATE TABLE IF NOT EXISTS domain_statistics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  domain VARCHAR(100) NOT NULL,
  department VARCHAR(100) NOT NULL,
  semester VARCHAR(10) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  application_count INT DEFAULT 0,
  success_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_domain_stats (domain, department, semester, academic_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 5. Add indexes for domain statistics
CREATE INDEX IF NOT EXISTS idx_domain_stats_domain ON domain_statistics(domain);
CREATE INDEX IF NOT EXISTS idx_domain_stats_dept ON domain_statistics(department);

-- Success message
SELECT 'Phase 2 Reporting Migrations Completed Successfully!' as Status;
