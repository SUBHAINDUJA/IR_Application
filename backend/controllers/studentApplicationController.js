const db = require("../config/db");
const nodemailer = require("nodemailer");
const util = require("util");
const dbQuery = util.promisify(db.query).bind(db);
const { calculateSemester, calculateAcademicYear, getCurrentAcademicYear } = require("../utils/semesterUtils");

// Submit application
exports.submitApplication = (req, res) => {
  const {
    student_id,
    fullname,
    department,
    year,
    semester,
    company_name,
    location,
    no_of_month,
    start_date,
    end_date,
    mode,
    stipend,
    payment,
    verticals,
    cgpa,
    technology,
    tutor,
    mentor_department,
    mentor_name,
  } = req.body;

  if (!student_id || !fullname || !department || !company_name || !year || !semester) {
    return res.status(400).json({ error: "Required fields missing" });
  }

  // ✅ Auto-calculate academic year based on start date, or use current academic year as fallback
  const academic_year = start_date ? calculateAcademicYear(start_date) : getCurrentAcademicYear();
  
  console.log('📊 Submitting application:', {
    student_id,
    year,
    semester,
    start_date,
    academic_year,
    company_name,
    tutor,
    mentor_department,
    mentor_name
  });

  const sql = `
    INSERT INTO student_applications
    (student_id, fullname, department, year, semester, company_name, location, no_of_month, 
     start_date, end_date, mode, stipend, payment, verticals, cgpa, technology, 
     tutor, mentor_department, mentor_name, academic_year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  const values = [
    student_id,
    fullname,
    department,
    year,
    semester,
    company_name,
    location,
    no_of_month,
    start_date,
    end_date,
    mode,
    stipend,
    payment,
    verticals,
    cgpa,
    technology,
    tutor,
    mentor_department,
    mentor_name,
    academic_year,
  ];
  
  console.log('📝 SQL Values count:', values.length, 'Values:', values);

  db.query(sql, values, (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json({ message: "Application submitted successfully" });
       triggerTutorEmail({
        student_id,
        fullname,
        department,
        year,
        company_name,
        no_of_month,
        start_date,
        end_date,
        tutor,
        mentor_name,
        mentor_department,
      });
    }
  );
};
// -------------------------------
// Background email trigger
// -------------------------------
function triggerTutorEmail(application) {
  // ✅ Only check tutor name (ignore department)
  const tutorQuery = "SELECT email FROM users WHERE name = ? AND role='faculty'";

  db.query(tutorQuery, [application.tutor], async (err, result) => {
    if (err) return console.error("❌ Error fetching tutor email:", err);

    if (result.length === 0) {
      console.warn(`⚠️ No tutor found with name: ${application.tutor}`);
    } else {
      const tutorEmail = result[0].email;
      await sendNotificationEmails(tutorEmail, application, "Tutor");
    }

    // ✅ Send email to mentor if mentor_name is provided
    if (application.mentor_name) {
      const mentorQuery = "SELECT email FROM users WHERE name = ? AND role='faculty'";
      db.query(mentorQuery, [application.mentor_name], async (err2, mentorResult) => {
        if (err2) return console.error("❌ Error fetching mentor email:", err2);

        if (mentorResult.length === 0) {
          console.warn(`⚠️ No mentor found with name: ${application.mentor_name}`);
        } else {
          const mentorEmail = mentorResult[0].email;
          await sendNotificationEmails(mentorEmail, application, "Mentor");
        }
      });
    }
  });
}

// -------------------------------
// Common function to send email
// -------------------------------
async function sendNotificationEmails(email, application, role) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "a84310726@gmail.com",
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: "a84310726@gmail.com",
    to: email,
    subject: `New Application from ${application.fullname} (${application.department})`,
    html: `
      <h2>New Student Application Submitted</h2>
      <p><strong>Student Name:</strong> ${application.fullname}</p>
      <p><strong>Department:</strong> ${application.department}</p>
      <p><strong>Year:</strong> ${application.year}</p>
      <p><strong>Company:</strong> ${application.company_name}</p>
      <p><strong>Duration:</strong> ${application.no_of_month} months</p>
      <p><strong>Start Date:</strong> ${application.start_date}</p>
      <p><strong>End Date:</strong> ${application.end_date}</p>
      <p><strong>Tutor:</strong> ${application.tutor}</p>
      <p><strong>Mentor:</strong> ${application.mentor_name}</p>
      <p><strong>Mentor Department:</strong> ${application.mentor_department}</p>
      <br>
      <p>Please log in to the system to review this application.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ ${role} email notification sent successfully to ${email}`);
  } catch (error) {
    console.error(`❌ Error sending ${role} email:`, error);
  }
}
// Tutor approves an application
// Approve by tutor and notify HOD
// Approve by tutor and notify HOD - UPDATED VERSION
// Check tutor approval and notify HOD without updating status

exports.notifyHODIfTutorApproved = (req, res) => {
  const { applicationId } = req.params;

  console.log('🔍 notifyHODIfTutorApproved called:', { applicationId });

  // Select application and check tutor_status
  const sqlGetApp = `
    SELECT fullname, department, year, company_name, no_of_month, start_date, end_date, tutor, mentor_name, mentor_department, tutor_status
    FROM student_applications
    WHERE id = ?
  `;

  db.query(sqlGetApp, [applicationId], (err, apps) => {
    if (err) {
      console.error('❌ Error fetching application:', err);
      return res.status(500).json({ error: "Database error" });
    }

    if (apps.length === 0) {
      console.error('❌ Application not found:', applicationId);
      return res.status(404).json({ error: "Application not found" });
    }

    const application = apps[0];
    console.log('🔍 Application data:', application);

    // Only proceed if tutor_status is already 'Approved'
    if (application.tutor_status !== 'Approved') {
      console.log(`⚠️ Tutor has not approved application yet (status: ${application.tutor_status})`);
      return res.status(400).json({ message: "Tutor has not approved the application yet" });
    }

    // Normalize department for comparison
    const normalizedDept = application.department.trim().toLowerCase();

    // Find HOD for the student's department
    const hodQuery = `
      SELECT email, name, department
      FROM users
      WHERE role = 'hod' AND LOWER(TRIM(department)) = ?
    `;

    db.query(hodQuery, [normalizedDept], async (err2, hodResult) => {
      if (err2) {
        console.error('❌ Error fetching HOD:', err2);
        return res.status(500).json({ error: "Database error" });
      }

      if (hodResult.length === 0) {
        console.warn(`⚠️ No HOD found for department: ${application.department}`);
        return res.status(404).json({ message: "No HOD found for this department" });
      }

      const hodEmail = hodResult[0].email;
      const hodName = hodResult[0].name;

      console.log('✅ HOD found:', { hodName, hodEmail, department: hodResult[0].department });

      // Update hod_name in application (optional)
      db.query("UPDATE student_applications SET hod_name = ? WHERE id = ?", [hodName, applicationId], (err3) => {
        if (err3) console.error("❌ Error updating HOD name:", err3);
        else console.log('✅ HOD name updated in application');
      });

      // Send HOD email
      try {
        await sendNotificationEmail(hodEmail, application, "HOD");
        console.log(`✅ HOD email sent successfully to ${hodEmail}`);
        res.json({ message: "HOD notified successfully" });
      } catch (emailError) {
        console.error('❌ Error sending HOD email:', emailError);
        res.status(500).json({ error: "Failed to send email to HOD" });
      }
    });
  });
};


// -------------------------------
// Common email sender
// -------------------------------
async function sendNotificationEmail(email, application, role) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "a84310726@gmail.com",
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: "a84310726@gmail.com",
    to: email,
    subject: `${role} Review Needed: Application from ${application.fullname} (${application.department})`,
    html: `
      <h2>${role} Action Required</h2>
      <p><strong>Student Name:</strong> ${application.fullname}</p>
      <p><strong>Department:</strong> ${application.department}</p>
      <p><strong>Year:</strong> ${application.year}</p>
      <p><strong>Company:</strong> ${application.company_name}</p>
      <p><strong>Duration:</strong> ${application.no_of_month} months</p>
      <p><strong>Start Date:</strong> ${application.start_date}</p>
      <p><strong>End Date:</strong> ${application.end_date}</p>
      <p><strong>Tutor:</strong> ${application.tutor}</p>
      <p><strong>Mentor:</strong> ${application.mentor_name}</p>
      <p><strong>Mentor Department:</strong> ${application.mentor_department}</p>
      <br>
      <p>Please log in to the system to review this application.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ ${role} email notification sent to ${email}`);
  } catch (error) {
    console.error(`❌ Error sending ${role} email:`, error);
    throw error; // Propagate error to caller
  }
}

// Get all applications by student
exports.getApplications = (req, res) => {
  const studentId = req.params.studentId;
  const sql = `
    SELECT sa.*, s.regno
    FROM student_applications sa
    JOIN students s ON sa.student_id = s.id
    WHERE sa.student_id = ?
  `;
  db.query(sql, [studentId], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
};

exports.getAllStudentApplications = (req, res) => {
  const sql = `
    SELECT sa.*, s.regno
    FROM student_applications sa
    JOIN students s ON sa.student_id = s.id
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching student applications:", err);
      return res.status(500).json({ error: "Error fetching student applications" });
    }
    res.json(results);
  });
};


//  Get student applications for HOD (department-filtered)
exports.getStudentApplicationsForHOD = (req, res) => {
  const user = req.user;
  
  if (!user || user.role !== 'hod') {
    return res.status(403).json({ error: "Access denied. HOD role required." });
  }

  const sql = `
    SELECT sa.*, s.name as studentName, s.department
    FROM student_applications sa
    JOIN users s ON sa.student_id = s.id
    WHERE s.department = ? AND sa.tutor_status = 'Approved'
    ORDER BY sa.created_at DESC
  `;
  
  db.query(sql, [user.department], (err, results) => {
    if (err) {
      console.error(" SQL Error (Get HOD Student Applications):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

//  Get students in department (for mentorship)
exports.getStudentsInDepartment = (req, res) => {
  const user = req.user;
  
  if (!user || (user.role !== 'faculty' && user.role !== 'hod')) {
    return res.status(403).json({ error: "Access denied." });
  }

  const sql = `
    SELECT id, name, username, department, year, roll_number
    FROM users
    WHERE role = 'student' AND department = ?
    ORDER BY year, name
  `;
  
  db.query(sql, [user.department], (err, results) => {
    if (err) {
      console.error(" SQL Error (Get Students):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

//  Get student applications for IR (college-wide with filters)
exports.getStudentApplicationsForIR = (req, res) => {
  const user = req.user;
  const { department, semester, academic_year, status } = req.query;
  
  if (!user || user.role !== 'vadmin') {
    return res.status(403).json({ error: "Access denied. IR role required." });
  }

  let sql = `
    SELECT sa.*, s.name as studentName, s.department
    FROM student_applications sa
    JOIN users s ON sa.student_id = s.id
    WHERE 1=1
  `;
  
  const params = [];
  
  // Optional filters
  if (department && department !== 'All') {
    sql += " AND s.department = ?";
    params.push(department);
  }
  
  if (semester) {
    sql += " AND sa.semester = ?";
    params.push(semester);
  }
  
  if (academic_year) {
    sql += " AND sa.academic_year = ?";
    params.push(academic_year);
  }
  
  if (status) {
    sql += " AND sa.ir_status = ?";
    params.push(status);
  }
  
  sql += " ORDER BY sa.created_at DESC";
  
  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(" SQL Error (Get IR Student Applications):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};
