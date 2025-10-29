const db = require("../config/db");
const nodemailer = require("nodemailer");
const { calculateSemester, calculateAcademicYear } = require("../utils/semesterUtils");

// ✅ Submit new application
exports.createApplication = (req, res) => {
  const {
    faculty_id,
    role,
    appType,
    companyName,
    location,
    noOfDays,
    fromDate,
    toDate,
    appliedThrough,
    placementPerson,
    irPerson,
    paymentOpt,
    technology,
    purpose,
    alumniName,
    alumniBatch,
    alumniDept,
    alumniDesignation,
    alumniEmail,
    alumniMobile,
  } = req.body;

  // ✅ Validate noOfDays matches fromDate-toDate
  const from = new Date(fromDate);
  const to = new Date(toDate);
  const diffDays = Math.floor((to - from) / (1000 * 60 * 60 * 24)) + 1;

  if (diffDays !== parseInt(noOfDays, 10)) {
    return res.status(400).json({
      error: `Invalid No. of Days. Expected ${diffDays} based on From-To dates.`,
    });
  }

  // ✅ Auto-calculate semester and academic year
  const semester = calculateSemester(fromDate);
  const academic_year = calculateAcademicYear(fromDate);

  const sql = `
    INSERT INTO applications 
    (faculty_id, role, appType, companyName, location, noOfDays, fromDate, toDate, 
     appliedThrough, placementPerson, irPerson, paymentOpt, technology, purpose, 
     semester, academic_year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      faculty_id,
      role,
      appType,
      companyName,
      location,
      noOfDays,
      fromDate,
      toDate,
      appliedThrough,
      placementPerson || null,
      irPerson || null,
      paymentOpt,
      technology,
      purpose,
      semester,
      academic_year,
    ],
    (err, result) => {
      if (err) {
        console.error("❌ SQL Error (Insert Application):", err);
        return res
          .status(500)
          .json({ error: "Error saving application", details: err });
      }

      const appId = result.insertId;

      // ✅ Send immediate response first
      if (appliedThrough === "Alumni") {
        const alumniSql = `
          INSERT INTO alumni 
          (application_id, faculty_id, alumni_name, alumni_batch, alumni_dept, alumni_designation, alumni_email, alumni_mobile) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        db.query(
          alumniSql,
          [
            appId,
            faculty_id,
            alumniName,
            alumniBatch,
            alumniDept,
            alumniDesignation,
            alumniEmail,
            alumniMobile,
          ],
          (err2) => {
            if (err2) {
              console.error("❌ SQL Error (Insert Alumni):", err2);
              return res
                .status(500)
                .json({ error: "Error saving alumni", details: err2 });
            }

            // Response back to client
            res.status(201).json({
              message: "✅ Application + Alumni submitted successfully",
            });

            // Background email notification
            triggerEmail(faculty_id, {
              appType,
              companyName,
              noOfDays,
              fromDate,
              toDate,
            });
          }
        );
      } else {
        // Response back to client
        res.json({ message: "✅ Application submitted successfully" });

        // Background email notification
        triggerEmail(faculty_id, {
          appType,
          companyName,
          noOfDays,
          fromDate,
          toDate,
        });
      }
    }
  );
};

// ✅ Run email in background
function triggerEmail(faculty_id, application) {
  db.query(
    "SELECT name, department FROM users WHERE id = ?",
    [faculty_id],
    (err, facultyResult) => {
      if (err) {
        console.error("❌ Error fetching faculty details:", err);
      } else if (facultyResult.length > 0) {
        const faculty = facultyResult[0];
        sendHodNotification(faculty, application).catch((emailError) => {
          console.error("❌ Error sending email notification:", emailError);
        });
      }
    }
  );
}

// ✅ Function to send email notification to HOD
async function sendHodNotification(faculty, application) {
  const hodQuery = "SELECT email FROM users WHERE role = 'hod' AND department = ?";

  return new Promise((resolve, reject) => {
    db.query(hodQuery, [faculty.department], async (err, hodResult) => {
      if (err) return reject(err);

      if (hodResult.length === 0) {
        return reject(new Error(`No HOD found for department: ${faculty.department}`));
      }

      const hod = hodResult[0];

      if (!hod.email) {
        return reject(new Error(`HOD email not set for ${faculty.department}`));
      }

      const transporter = nodemailer.createTransport({
        service: "gmail", // or use SMTP if domain email
        auth: {
          user: "a84310726@gmail.com",      // static sender
          pass: process.env.EMAIL_PASS,  // secure from env
        },
      });

      const mailOptions = {
        from: "a84310726@gmail.com",
        to: hod.email,
        subject: `New Application from ${faculty.name} - ${faculty.department} Department`,
        html: `
          <h2>New Application Submission</h2>
          <p><strong>Faculty Name:</strong> ${faculty.name}</p>
          <p><strong>Department:</strong> ${faculty.department}</p>
          <p><strong>Application Type:</strong> ${application.appType}</p>
          <p><strong>Company Name:</strong> ${application.companyName}</p>
          <p><strong>Number of Days:</strong> ${application.noOfDays}</p>
          <p><strong>From Date:</strong> ${application.fromDate}</p>
          <p><strong>To Date:</strong> ${application.toDate}</p>
          <br>
          <p>Please review this application in the system.</p>
        `,
      };

      try {
        await transporter.sendMail(mailOptions);
        console.log("✅ HOD notification email sent successfully");
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  });
}

// ✅ Get all applications for a faculty (joined with alumni)
exports.getApplicationsByFaculty = (req, res) => {
  const { faculty_id } = req.params;

  const sql = `
    SELECT a.*, 
           al.alumni_name AS alumniName,
           al.alumni_batch AS alumniBatch,
           al.alumni_dept AS alumniDept,
           al.alumni_designation AS alumniDesignation,
           al.alumni_email AS alumniEmail,
           al.alumni_mobile AS alumniMobile
    FROM applications a
    LEFT JOIN alumni al ON a.id = al.application_id
    WHERE a.faculty_id = ?
    ORDER BY a.id DESC
  `;

  db.query(sql, [faculty_id], (err, result) => {
    if (err) {
      console.error("❌ SQL Error (Fetch Apps):", err);
      return res.status(500).json({ error: "Error fetching applications" });
    }
    res.json(result);
  });
};

exports.deleteApplication = (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM alumni WHERE application_id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    db.query("DELETE FROM applications WHERE id = ?", [id], (err2) => {
      if (err2) return res.status(500).json({ error: err2 });
      res.json({ message: "Application deleted successfully" });
    });
  });
};

exports.updateStatus = (req, res) => {
  const { id } = req.params;
  const { field, value } = req.body;

  const sql = `UPDATE applications SET ${field} = ? WHERE id = ?`;
  db.query(sql, [value, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: `${field} updated successfully` });
  });
};
exports.getAllFacultyApplications = (req, res) => {
  db.query("SELECT * FROM applications WHERE role='faculty'", (err, result) => {
    if (err) return res.status(500).json({ error: "Error fetching faculty applications" });
    res.json(result);
  });
};


exports.getAllApplications = (req, res) => {
  const { role } = req.query;
  let sql = "SELECT * FROM applications";
  const params = [];

  if (role) {
    sql += " WHERE role = ?";
    params.push(role);
  }

  sql += " ORDER BY id DESC";

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("❌ SQL Error (Get Applications):", err);
      return res.status(500).json({ error: "Error fetching applications" });
    }
    res.json(results);
  });
};
//  Get applications for HOD (department-filtered)
exports.getApplicationsForHOD = (req, res) => {
  const user = req.user; // Attached by auth middleware
  
  if (!user || user.role !== 'hod') {
    return res.status(403).json({ error: "Access denied. HOD role required." });
  }

  const sql = `
    SELECT a.*, u.name as facultyName, u.department
    FROM applications a
    JOIN users u ON a.faculty_id = u.id
    WHERE u.department = ?
    ORDER BY a.created_at DESC
  `;
  
  db.query(sql, [user.department], (err, results) => {
    if (err) {
      console.error(" SQL Error (Get HOD Applications):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

//  Get applications for IR (college-wide access)
exports.getApplicationsForIR = (req, res) => {
  const user = req.user; // Attached by auth middleware
  const { department, semester, academic_year } = req.query;
  
  if (!user || user.role !== 'vadmin') {
    return res.status(403).json({ error: "Access denied. IR role required." });
  }

  let sql = `
    SELECT a.*, u.name as facultyName, u.department
    FROM applications a
    JOIN users u ON a.faculty_id = u.id
    WHERE 1=1
  `;
  
  const params = [];
  
  // Optional department filter for IR
  if (department && department !== 'All') {
    sql += " AND u.department = ?";
    params.push(department);
  }
  
  // Optional semester filter
  if (semester) {
    sql += " AND a.semester = ?";
    params.push(semester);
  }
  
  // Optional academic year filter
  if (academic_year) {
    sql += " AND a.academic_year = ?";
    params.push(academic_year);
  }
  
  sql += " ORDER BY a.created_at DESC";
  
  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(" SQL Error (Get IR Applications):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

//  Get applications by department (for reports and analytics)
exports.getApplicationsByDepartment = (req, res) => {
  const { department } = req.params;
  const { startDate, endDate, semester, academic_year } = req.query;
  const user = req.user;
  
  // Check access rights
  if (user && user.role !== 'vadmin' && user.department !== department) {
    return res.status(403).json({ error: "Access denied to this department's data" });
  }
  
  let sql = `
    SELECT a.*, u.name as facultyName, u.department
    FROM applications a
    JOIN users u ON a.faculty_id = u.id
    WHERE u.department = ?
  `;
  
  const params = [department];
  
  if (startDate && endDate) {
    sql += " AND a.fromDate >= ? AND a.toDate <= ?";
    params.push(startDate, endDate);
  }
  
  if (semester) {
    sql += " AND a.semester = ?";
    params.push(semester);
  }
  
  if (academic_year) {
    sql += " AND a.academic_year = ?";
    params.push(academic_year);
  }
  
  sql += " ORDER BY a.created_at DESC";
  
  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(" SQL Error (Get Dept Applications):", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};
