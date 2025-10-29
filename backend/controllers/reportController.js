const db = require("../config/db");
const { calculateSemester, calculateAcademicYear } = require("../utils/semesterUtils");
const { exportToExcel, exportToPDF, exportAnalyticsToExcel } = require("../utils/exportUtils");

// Get reports by department (Faculty/HOD restricted to own dept)
const getReportsByDepartment = (req, res) => {
  const { department } = req.params;
  const { role, department: userDept } = req.user;

  // Access control: Faculty/HOD can only access own department
  if ((role === "faculty" || role === "hod") && userDept !== department) {
    return res.status(403).json({ error: "Access denied: You can only view reports from your department" });
  }

  const sql = `
    SELECT r.*, u.name AS student_name, u.email AS student_email
    FROM reports r
    JOIN users u ON r.student_id = u.id
    WHERE u.department = ?
    ORDER BY r.created_at DESC
  `;

  db.query(sql, [department], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error", details: err.message });
    res.json(results);
  });
};

// Get reports by domain/vertical (for domain expert filtering)
const getReportsByDomain = (req, res) => {
  const { domain } = req.params;
  const { role, department } = req.user;

  let sql, params;

  if (role === "vadmin") {
    // IR can view all reports for a domain
    sql = `
      SELECT r.*, u.name AS student_name, u.email AS student_email, u.department
      FROM reports r
      JOIN users u ON r.student_id = u.id
      WHERE r.domain = ?
      ORDER BY r.created_at DESC
    `;
    params = [domain];
  } else {
    // Faculty/HOD restricted to their department
    sql = `
      SELECT r.*, u.name AS student_name, u.email AS student_email
      FROM reports r
      JOIN users u ON r.student_id = u.id
      WHERE r.domain = ? AND u.department = ?
      ORDER BY r.created_at DESC
    `;
    params = [domain, department];
  }

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: "Database error", details: err.message });
    res.json(results);
  });
};

// Get reports by date range with optional filters
const getReportsByDateRange = (req, res) => {
  const { startDate, endDate, department: filterDept, semester, academicYear } = req.query;
  const { role, department } = req.user;

  let conditions = ["r.created_at BETWEEN ? AND ?"];
  let params = [startDate, endDate];

  // Department filtering
  if (role === "faculty" || role === "hod") {
    conditions.push("u.department = ?");
    params.push(department);
  } else if (filterDept) {
    conditions.push("u.department = ?");
    params.push(filterDept);
  }

  // Semester filtering
  if (semester) {
    conditions.push("r.semester = ?");
    params.push(semester);
  }

  // Academic year filtering
  if (academicYear) {
    conditions.push("r.academic_year = ?");
    params.push(academicYear);
  }

  const sql = `
    SELECT r.*, u.name AS student_name, u.email AS student_email, u.department
    FROM reports r
    JOIN users u ON r.student_id = u.id
    WHERE ${conditions.join(" AND ")}
    ORDER BY r.created_at DESC
  `;

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: "Database error", details: err.message });
    res.json(results);
  });
};

// Get report analytics/summary
const getReportsSummary = (req, res) => {
  const { semester, academicYear, department: filterDept } = req.query;
  const { role, department } = req.user;

  // Only IR and HOD can access summary analytics
  if (role === "faculty") {
    return res.status(403).json({ error: "Access denied: Faculty cannot access analytics" });
  }

  let conditions = [];
  let params = [];

  // Department filtering
  if (role === "hod") {
    conditions.push("u.department = ?");
    params.push(department);
  } else if (filterDept) {
    conditions.push("u.department = ?");
    params.push(filterDept);
  }

  // Semester filtering
  if (semester) {
    conditions.push("r.semester = ?");
    params.push(semester);
  }

  // Academic year filtering
  if (academicYear) {
    conditions.push("r.academic_year = ?");
    params.push(academicYear);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sql = `
    SELECT 
      u.department,
      r.semester,
      r.academic_year,
      r.domain,
      COUNT(*) as total_reports,
      COUNT(DISTINCT r.student_id) as unique_students,
      AVG(CASE WHEN r.status = 'Approved' THEN 1 ELSE 0 END) * 100 as approval_rate
    FROM reports r
    JOIN users u ON r.student_id = u.id
    ${whereClause}
    GROUP BY u.department, r.semester, r.academic_year, r.domain
    ORDER BY u.department, r.academic_year, r.semester
  `;

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: "Database error", details: err.message });
    res.json(results);
  });
};

// Get all reports for IR (college-wide with filters) - ALL APPLICATION TYPES
const getAllReportsForIR = (req, res) => {
  const { role } = req.user;

  if (role !== "vadmin") {
    return res.status(403).json({ error: "Access denied: Only IR can access all reports" });
  }

  const { department, semester, academicYear, status, domain, appType } = req.query;

  // Build the combined query to get all application types
  const sql = `
    SELECT 
      'Internship' AS application_type,
      sa.id AS application_id,
      sa.student_id,
      sa.fullname AS student_name,
      s.email AS student_email,
      sa.department,
      sa.company_name,
      sa.verticals AS domain,
      sa.semester,
      sa.academic_year,
      sa.ir_status AS status,
      sa.ir_remarks AS remarks,
      sa.start_date,
      sa.end_date,
      sa.created_at,
      NULL AS report_file,
      NULL AS payment_opt,
      NULL AS amount
    FROM student_applications sa
    LEFT JOIN students s ON sa.student_id = s.id
    
    UNION ALL
    
    SELECT 
      'Hackathon' AS application_type,
      sha.id AS application_id,
      sha.student_id,
      sha.fullname AS student_name,
      s.email AS student_email,
      sha.department,
      sha.event_name AS company_name,
      sha.vertical AS domain,
      NULL AS semester,
      NULL AS academic_year,
      sha.hod_status AS status,
      sha.hod_remarks AS remarks,
      sha.from_date AS start_date,
      sha.to_date AS end_date,
      sha.created_at,
      NULL AS report_file,
      NULL AS payment_opt,
      NULL AS amount
    FROM student_hack_apply sha
    LEFT JOIN students s ON sha.student_id = s.id
    
    UNION ALL
    
    SELECT 
      app.appType AS application_type,
      app.id AS application_id,
      app.faculty_id AS student_id,
      u.name AS student_name,
      u.email AS student_email,
      u.department,
      app.companyName AS company_name,
      app.technology AS domain,
      NULL AS semester,
      NULL AS academic_year,
      app.ir_status AS status,
      app.ir_remarks AS remarks,
      app.fromDate AS start_date,
      app.toDate AS end_date,
      app.hod_remarks AS created_at,
      NULL AS report_file,
      app.paymentOpt AS payment_opt,
      NULL AS amount
    FROM applications app
    JOIN users u ON app.faculty_id = u.id
    WHERE app.appType IN ('Industry Visit', 'Industry Know How')
    
    ORDER BY created_at DESC
  `;

  db.query(sql, [], (err, results) => {
    if (err) {
      console.error("IR Reports Error:", err);
      return res.status(500).json({ error: "Database error", details: err.message });
    }
    
    // Apply filters if provided
    let filteredResults = results;
    
    if (department) {
      filteredResults = filteredResults.filter(r => r.department === department);
    }
    if (semester) {
      filteredResults = filteredResults.filter(r => r.semester === semester);
    }
    if (academicYear) {
      filteredResults = filteredResults.filter(r => r.academic_year === academicYear);
    }
    if (status) {
      filteredResults = filteredResults.filter(r => r.status === status);
    }
    if (domain) {
      filteredResults = filteredResults.filter(r => r.domain && r.domain.includes(domain));
    }
    if (appType) {
      filteredResults = filteredResults.filter(r => r.application_type === appType);
    }
    
    res.json(filteredResults);
  });
};

// Get reports for HOD (department-specific) - ALL APPLICATION TYPES
const getReportsForHOD = (req, res) => {
  const { role, department } = req.user;

  if (role !== "hod") {
    return res.status(403).json({ error: "Access denied: Only HOD can access this endpoint" });
  }

  const { semester, academicYear, status, domain, appType } = req.query;

  // Build the combined query to get all application types
  const sql = `
    SELECT 
      'Internship' AS application_type,
      sa.id AS application_id,
      sa.student_id,
      sa.fullname AS student_name,
      s.email AS student_email,
      sa.department,
      sa.company_name,
      sa.verticals AS domain,
      sa.semester,
      sa.academic_year,
      sa.hod_status AS status,
      sa.hod_remarks AS remarks,
      sa.start_date,
      sa.end_date,
      sa.created_at,
      NULL AS report_file,
      NULL AS payment_opt,
      NULL AS amount
    FROM student_applications sa
    LEFT JOIN students s ON sa.student_id = s.id
    WHERE sa.department = ?
    
    UNION ALL
    
    SELECT 
      'Hackathon' AS application_type,
      sha.id AS application_id,
      sha.student_id,
      sha.fullname AS student_name,
      s.email AS student_email,
      sha.department,
      sha.event_name AS company_name,
      sha.vertical AS domain,
      NULL AS semester,
      NULL AS academic_year,
      sha.hod_status AS status,
      sha.hod_remarks AS remarks,
      sha.from_date AS start_date,
      sha.to_date AS end_date,
      sha.created_at,
      NULL AS report_file,
      NULL AS payment_opt,
      NULL AS amount
    FROM student_hack_apply sha
    LEFT JOIN students s ON sha.student_id = s.id
    WHERE sha.department = ?
    
    UNION ALL
    
    SELECT 
      app.appType AS application_type,
      app.id AS application_id,
      app.faculty_id AS student_id,
      u.name AS student_name,
      u.email AS student_email,
      u.department,
      app.companyName AS company_name,
      app.technology AS domain,
      NULL AS semester,
      NULL AS academic_year,
      app.hod_status AS status,
      app.hod_remarks AS remarks,
      app.fromDate AS start_date,
      app.toDate AS end_date,
      app.hod_remarks AS created_at,
      NULL AS report_file,
      app.paymentOpt AS payment_opt,
      NULL AS amount
    FROM applications app
    JOIN users u ON app.faculty_id = u.id
    WHERE u.department = ? AND app.appType IN ('Industry Visit', 'Industry Know How')
    
    ORDER BY created_at DESC
  `;

  const params = [department, department, department];

  console.log('🔍 HOD Reports Query Parameters:', { department, semester, academicYear, status, domain, appType });
  console.log('📝 SQL Params:', params);

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("❌ HOD Reports Error:", err);
      return res.status(500).json({ error: "Database error", details: err.message });
    }
    
    console.log('✅ Raw query results:', results.length, 'records');
    
    // Apply filters if provided
    let filteredResults = results;
    
    if (semester) {
      filteredResults = filteredResults.filter(r => r.semester === semester);
    }
    if (academicYear) {
      filteredResults = filteredResults.filter(r => r.academic_year === academicYear);
    }
    if (status) {
      filteredResults = filteredResults.filter(r => r.status === status);
    }
    if (domain) {
      filteredResults = filteredResults.filter(r => r.domain && r.domain.includes(domain));
    }
    if (appType) {
      filteredResults = filteredResults.filter(r => r.application_type === appType);
    }
    
    console.log('📊 After filtering:', filteredResults.length, 'records');
    console.log('📤 Sending response:', filteredResults);
    
    res.json(filteredResults);
  });
};

// Get reports for Faculty (department-specific, assigned ward students only)
const getReportsForFaculty = (req, res) => {
  const { role, id: facultyId, department, name: facultyName } = req.user;

  if (role !== "faculty") {
    return res.status(403).json({ error: "Access denied: Only Faculty can access this endpoint" });
  }

  const { semester, academicYear, status, domain, appType } = req.query;

  console.log('🔍 Faculty Reports Query Parameters:', { facultyId, facultyName, department, semester, academicYear, status, domain, appType });

  // Build the combined query to get all application types for assigned ward students
  const sql = `
    SELECT 
      'Internship' AS application_type,
      sa.id AS application_id,
      sa.student_id,
      sa.fullname AS student_name,
      s.email AS student_email,
      sa.department,
      sa.company_name,
      sa.verticals AS domain,
      sa.semester,
      sa.academic_year,
      sa.tutor_status AS status,
      sa.tutor_remarks AS remarks,
      sa.start_date,
      sa.end_date,
      sa.created_at,
      NULL AS report_file,
      NULL AS payment_opt,
      NULL AS amount
    FROM student_applications sa
    LEFT JOIN students s ON sa.student_id = s.id
    WHERE sa.department = ? AND sa.tutor = ?
    
    UNION ALL
    
    SELECT 
      'Hackathon' AS application_type,
      sha.id AS application_id,
      sha.student_id,
      sha.fullname AS student_name,
      s.email AS student_email,
      sha.department,
      sha.event_name AS company_name,
      sha.vertical AS domain,
      NULL AS semester,
      NULL AS academic_year,
      sha.tutor_status AS status,
      sha.tutor_remarks AS remarks,
      sha.from_date AS start_date,
      sha.to_date AS end_date,
      sha.created_at,
      NULL AS report_file,
      NULL AS payment_opt,
      NULL AS amount
    FROM student_hack_apply sha
    LEFT JOIN students s ON sha.student_id = s.id
    WHERE sha.department = ? AND sha.tutor = ?
    
    ORDER BY created_at DESC
  `;

  const params = [department, facultyName, department, facultyName];

  console.log('📝 SQL Params:', params);

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("❌ Faculty Reports Error:", err);
      return res.status(500).json({ error: "Database error", details: err.message });
    }
    
    console.log('✅ Raw query results:', results.length, 'records');
    
    // Apply filters if provided
    let filteredResults = results;
    
    if (semester) {
      filteredResults = filteredResults.filter(r => r.semester === semester);
    }
    if (academicYear) {
      filteredResults = filteredResults.filter(r => r.academic_year === academicYear);
    }
    if (status) {
      filteredResults = filteredResults.filter(r => r.status === status);
    }
    if (domain) {
      filteredResults = filteredResults.filter(r => r.domain && r.domain.includes(domain));
    }
    if (appType) {
      filteredResults = filteredResults.filter(r => r.application_type === appType);
    }
    
    console.log('📊 After filtering:', filteredResults.length, 'records');
    console.log('📤 Sending response:', filteredResults);
    
    res.json(filteredResults);
  });
};

// Export reports to Excel
const exportReportsExcel = async (req, res) => {
  const { role, department } = req.user;
  const { dept, semester, academicYear, status, domain } = req.query;

  let conditions = [];
  let params = [];

  // Department filtering based on role
  if (role === 'faculty' || role === 'hod') {
    conditions.push('u.department = ?');
    params.push(department);
  } else if (dept) {
    conditions.push('u.department = ?');
    params.push(dept);
  }

  if (semester) {
    conditions.push('r.semester = ?');
    params.push(semester);
  }
  if (academicYear) {
    conditions.push('r.academic_year = ?');
    params.push(academicYear);
  }
  if (status) {
    conditions.push('r.status = ?');
    params.push(status);
  }
  if (domain) {
    conditions.push('r.domain = ?');
    params.push(domain);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT r.*, u.name AS student_name, u.email AS student_email, u.department
    FROM reports r
    JOIN users u ON r.student_id = u.id
    ${whereClause}
    ORDER BY r.created_at DESC
  `;

  db.query(sql, params, async (err, results) => {
    if (err) {
      console.error('Error fetching reports for export:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    try {
      const buffer = await exportToExcel(results);
      const filename = `reports_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (error) {
      console.error('Error generating Excel:', error);
      res.status(500).json({ error: 'Failed to generate Excel file', details: error.message });
    }
  });
};

// Export reports to PDF
const exportReportsPDF = async (req, res) => {
  const { role, department, name } = req.user;
  const { dept, semester, academicYear, status, domain } = req.query;

  let conditions = [];
  let params = [];

  // Department filtering based on role
  if (role === 'faculty' || role === 'hod') {
    conditions.push('u.department = ?');
    params.push(department);
  } else if (dept) {
    conditions.push('u.department = ?');
    params.push(dept);
  }

  if (semester) {
    conditions.push('r.semester = ?');
    params.push(semester);
  }
  if (academicYear) {
    conditions.push('r.academic_year = ?');
    params.push(academicYear);
  }
  if (status) {
    conditions.push('r.status = ?');
    params.push(status);
  }
  if (domain) {
    conditions.push('r.domain = ?');
    params.push(domain);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT r.*, u.name AS student_name, u.email AS student_email, u.department
    FROM reports r
    JOIN users u ON r.student_id = u.id
    ${whereClause}
    ORDER BY r.created_at DESC
  `;

  db.query(sql, params, async (err, results) => {
    if (err) {
      console.error('Error fetching reports for PDF export:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    try {
      const title = role === 'vadmin' ? 'IR Reports - College-wide' : `${department} Department Reports`;
      const userInfo = { name, department };
      
      const buffer = await exportToPDF(results, title, userInfo);
      const filename = `reports_${new Date().toISOString().split('T')[0]}.pdf`;
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (error) {
      console.error('Error generating PDF:', error);
      res.status(500).json({ error: 'Failed to generate PDF file', details: error.message });
    }
  });
};

// Export analytics to Excel
const exportAnalyticsExcel = async (req, res) => {
  const { role, department } = req.user;

  // Only HOD and IR can export analytics
  if (role === 'faculty') {
    return res.status(403).json({ error: 'Access denied: Faculty cannot export analytics' });
  }

  const departmentFilter = role === 'hod' ? `WHERE u.department = '${department}'` : '';

  // Get department stats
  const deptSql = `
    SELECT 
      u.department,
      COUNT(*) as count,
      SUM(CASE WHEN r.status = 'Approved' THEN 1 ELSE 0 END) as approved,
      SUM(CASE WHEN r.status = 'Pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN r.status = 'Rejected' THEN 1 ELSE 0 END) as rejected
    FROM reports r
    JOIN users u ON r.student_id = u.id
    ${departmentFilter}
    GROUP BY u.department
    ORDER BY count DESC
  `;

  // Get domain stats
  const domainSql = `
    SELECT 
      r.domain,
      COUNT(*) as count
    FROM reports r
    JOIN users u ON r.student_id = u.id
    ${departmentFilter}
    GROUP BY r.domain
    ORDER BY count DESC
  `;

  db.query(deptSql, (err1, deptStats) => {
    if (err1) {
      console.error('Error fetching department stats:', err1);
      return res.status(500).json({ error: 'Database error', details: err1.message });
    }

    db.query(domainSql, async (err2, domainStats) => {
      if (err2) {
        console.error('Error fetching domain stats:', err2);
        return res.status(500).json({ error: 'Database error', details: err2.message });
      }

      try {
        const buffer = await exportAnalyticsToExcel(deptStats, domainStats);
        const filename = `analytics_${new Date().toISOString().split('T')[0]}.xlsx`;
        
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(buffer);
      } catch (error) {
        console.error('Error generating analytics Excel:', error);
        res.status(500).json({ error: 'Failed to generate analytics file', details: error.message });
      }
    });
  });
};

module.exports = {
  getReportsByDepartment,
  getReportsByDomain,
  getReportsByDateRange,
  getReportsSummary,
  getAllReportsForIR,
  getReportsForHOD,
  getReportsForFaculty,
  exportReportsExcel,
  exportReportsPDF,
  exportAnalyticsExcel
};
