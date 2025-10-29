-- =====================================================
-- PHASE 3: ACCESS CONTROL & SECURITY
-- Date: October 25, 2025
-- Purpose: Add audit logs and access tracking
-- =====================================================

USE industry_db;

-- 1. Create access audit log table
CREATE TABLE IF NOT EXISTS access_audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  user_department VARCHAR(100) DEFAULT NULL,
  action VARCHAR(100) NOT NULL COMMENT 'view/edit/approve/reject',
  resource_type VARCHAR(50) NOT NULL COMMENT 'application/report/student',
  resource_id INT NOT NULL,
  target_department VARCHAR(100) DEFAULT NULL,
  access_granted BOOLEAN DEFAULT TRUE,
  ip_address VARCHAR(45) DEFAULT NULL,
  user_agent TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_user (user_id, created_at),
  INDEX idx_audit_resource (resource_type, resource_id),
  INDEX idx_audit_department (user_department, target_department),
  INDEX idx_audit_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. Add last_accessed tracking to applications
ALTER TABLE applications
  ADD COLUMN IF NOT EXISTS last_accessed_by INT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMP NULL DEFAULT NULL;

-- 3. Add last_accessed tracking to student_applications
ALTER TABLE student_applications
  ADD COLUMN IF NOT EXISTS last_accessed_by INT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMP NULL DEFAULT NULL;

-- 4. Create department access permissions table (for future fine-grained control)
CREATE TABLE IF NOT EXISTS department_permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  primary_department VARCHAR(100) NOT NULL,
  can_access_departments TEXT DEFAULT NULL COMMENT 'JSON array of accessible departments',
  is_cross_dept_viewer BOOLEAN DEFAULT FALSE,
  granted_by INT DEFAULT NULL,
  granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NULL DEFAULT NULL,
  UNIQUE KEY unique_user_dept (user_id, primary_department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Success message
SELECT 'Phase 3 Access Control Migrations Completed Successfully!' as Status;
