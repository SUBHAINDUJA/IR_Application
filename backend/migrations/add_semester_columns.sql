-- ============================================
-- Add semester and academic_year columns
-- Database: industry_db
-- Date: 2025-10-26
-- ============================================

-- Step 1: Add columns to student_applications table
-- Check if columns already exist, if not add them
ALTER TABLE student_applications 
ADD COLUMN semester VARCHAR(10) DEFAULT NULL AFTER year;

ALTER TABLE student_applications 
ADD COLUMN academic_year VARCHAR(20) DEFAULT NULL AFTER semester;

-- Step 2: Add columns to reports table
-- Reports table structure: id, application_id, faculty_id, reportFile, created_at, paymentOpt, amount, paymentDate
ALTER TABLE reports 
ADD COLUMN semester VARCHAR(10) DEFAULT NULL AFTER paymentDate;

ALTER TABLE reports 
ADD COLUMN academic_year VARCHAR(20) DEFAULT NULL AFTER semester;

ALTER TABLE reports 
ADD COLUMN student_id INT DEFAULT NULL AFTER faculty_id;

ALTER TABLE reports 
ADD COLUMN status VARCHAR(20) DEFAULT 'Pending' AFTER academic_year;

-- Step 3: Update existing student_applications records with calculated values
UPDATE student_applications
SET 
  semester = CASE 
    WHEN MONTH(start_date) IN (6, 7, 8, 9, 10, 11) THEN 'Odd'
    ELSE 'Even'
  END,
  academic_year = CASE 
    WHEN MONTH(start_date) IN (6, 7, 8, 9, 10, 11) THEN CONCAT(YEAR(start_date), '-', YEAR(start_date) + 1)
    ELSE CONCAT(YEAR(start_date) - 1, '-', YEAR(start_date))
  END
WHERE start_date IS NOT NULL AND (semester IS NULL OR academic_year IS NULL);

-- Step 4: Update reports table with semester and academic_year from student_applications
UPDATE reports r
JOIN student_applications sa ON r.application_id = sa.id
SET 
  r.semester = sa.semester,
  r.academic_year = sa.academic_year,
  r.student_id = sa.student_id
WHERE r.application_id IS NOT NULL;

-- Step 5: Verify the changes
SELECT 'student_applications table structure:' as Info;
DESCRIBE student_applications;

SELECT 'reports table structure:' as Info;
DESCRIBE reports;

SELECT 'Sample data from student_applications:' as Info;
SELECT id, fullname, year, semester, academic_year, start_date FROM student_applications LIMIT 5;

SELECT 'Sample data from reports:' as Info;
SELECT id, application_id, semester, academic_year, student_id FROM reports LIMIT 5;
