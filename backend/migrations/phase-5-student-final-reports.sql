-- Migration: Add final_reports table for student final report submissions
-- Date: 2024
-- Description: Create table to store student final reports with contact persons

USE industry_db;

-- Create final_reports table
CREATE TABLE IF NOT EXISTS final_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  application_id INT NOT NULL,
  student_id INT NOT NULL,
  report_file VARCHAR(255) NOT NULL,
  persons JSON,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  UNIQUE KEY unique_application (application_id),
  FOREIGN KEY (application_id) REFERENCES student_applications(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  
  INDEX idx_student (student_id),
  INDEX idx_submitted (submitted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add comment to table
ALTER TABLE final_reports COMMENT = 'Stores final internship reports submitted by students with contact persons';
