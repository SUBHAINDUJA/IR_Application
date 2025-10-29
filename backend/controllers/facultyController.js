const db = require("../config/db");
const path = require("path");
const nodemailer = require("nodemailer");
const util = require("util");
const dbQuery = util.promisify(db.query).bind(db);
// Get faculty by ID
exports.getFacultyById = (req, res) => {
  const { id } = req.params;
  db.query(
    "SELECT * FROM users WHERE id = ? AND role = 'faculty'",
    [id],
    (err, result) => {
      if (err) return res.status(500).json({ error: "DB error" });
      if (result.length === 0) return res.status(404).json({ error: "Faculty not found" });
      res.json(result[0]);
    }
  );
};

// Submit new application
exports.submitApplication = (req, res) => {
  const {
    faculty_id,
    appType,
    companyName,
    location,
    noOfDays,
    fromDate,
    toDate,
    appliedThrough,
    paymentOpt,
    technology,
    purpose
  } = req.body;

  const sql = `
    INSERT INTO applications 
    (faculty_id, appType, companyName, location, noOfDays, fromDate, toDate, appliedThrough, paymentOpt, technology, purpose)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [faculty_id, appType, companyName, location, noOfDays, fromDate, toDate, appliedThrough, paymentOpt, technology, purpose],
    (err, result) => {
      if (err) {
        console.error("SQL Insert Error:", err);
        return res.status(500).json({ error: "Error saving application", details: err });
      }
      res.json({ message: "Application submitted successfully" });
    }
  );
};

// Get all applications for a faculty
exports.getApplicationsByFaculty = (req, res) => {
  const { faculty_id } = req.params;
  db.query("SELECT * FROM applications WHERE faculty_id = ?", [faculty_id], (err, result) => {
    if (err) return res.status(500).json({ error: "Error fetching apps" });
    res.json(result);
  });
};

// Get faculty + approved applications together
exports.getReportData = (req, res) => {
  const { id } = req.params;

  const facultyQuery = "SELECT * FROM users WHERE id = ? AND role = 'faculty'";
  const appsQuery = `
    SELECT a.*
    FROM applications a
    LEFT JOIN reports r ON a.id = r.application_id
    WHERE a.faculty_id = ?
      AND TRIM(LOWER(a.hod_status)) = 'approved'
      AND TRIM(LOWER(a.ir_status)) = 'approved'
      AND r.application_id IS NULL
  `;

  db.query(facultyQuery, [id], (err, facultyResult) => {
    if (err) return res.status(500).json({ error: "Error fetching faculty" });
    if (facultyResult.length === 0) return res.status(404).json({ error: "Faculty not found" });

    db.query(appsQuery, [id], (err, appsResult) => {
      if (err) return res.status(500).json({ error: "Error fetching applications" });
      res.json({ faculty: facultyResult[0], applications: appsResult });
    });
  });
};

// Get students assigned to this faculty (tutor)
exports.getMyWardApplications = (req, res) => {
  const { facultyName } = req.params;
  const sql = `
    SELECT sa.*, s.regno
    FROM student_applications sa
    JOIN students s ON sa.student_id = s.id
    WHERE sa.tutor = ?
  `;
  db.query(sql, [facultyName], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
};

// Approve / Reject student and notify HOD if approved
exports.updateTutorStatus = (req, res) => {
  const { applicationId, action } = req.params;
  const { remarks } = req.body;

  if (!["Approve", "Reject"].includes(action)) {
    return res.status(400).json({ error: "Invalid action" });
  }

  const status = action === "Approve" ? "Approved" : "Rejected";
  const sql = "UPDATE student_applications SET tutor_status = ?, tutor_remarks = ? WHERE id = ?";

  db.query(sql, [status, remarks, applicationId], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });

    res.json({ message: `Application ${status}` });

    // ✅ Only notify HOD if approved
    if (status === "Approved") {
      notifyHOD(applicationId);
    }
  });
};
// Notify VAdmin if HOD approved (internal function, no response sent)
const notifyVAdminIfHODApproved = async (applicationId) => {
  try {
    // 1️⃣ Fetch application details
    const sqlGetApp = `
      SELECT fullname, department, year, company_name, no_of_month, start_date, end_date, tutor, mentor_name, mentor_department, hod_status
      FROM student_applications
      WHERE id = ?
    `;

    const apps = await dbQuery(sqlGetApp, [applicationId]);

    if (apps.length === 0) {
      console.error("❌ Application not found for VAdmin notification:", applicationId);
      return;
    }

    const application = apps[0];

    if (!application.hod_status || application.hod_status.trim().toLowerCase() !== "approved") {
      console.log("ℹ️ HOD has not approved yet for application:", applicationId);
      return;
    }

    // 2️⃣ Get VAdmin email
    const vadminQuery = `
      SELECT email, name
      FROM users
      WHERE role = 'vadmin'
    `;

    const vadminResult = await dbQuery(vadminQuery);

    if (vadminResult.length === 0) {
      console.error("❌ No VAdmin found in system");
      return;
    }

    const vadminEmail = vadminResult[0].email;

    await sendNotificationEmail(vadminEmail, application, "VAdmin");
    console.log("✅ VAdmin email notification sent successfully to", vadminEmail);
  } catch (error) {
    console.error("❌ Failed to send VAdmin email:", error);
  }
};

// Approve by HOD and notify VAdmin (API endpoint)
exports.notifyVAdminIfHODApproved = (req, res) => {
  const { applicationId } = req.params;

  // Call the internal notification function
  notifyVAdminIfHODApproved(applicationId);

  res.json({ message: "VAdmin notification triggered" });
};

// -------------------------------
// HOD Notification Function
// -------------------------------
function notifyHOD(applicationId) {
  const sqlGetApp = `
    SELECT fullname, department, year, company_name, no_of_month, start_date, end_date, tutor, mentor_name, mentor_department
    FROM student_applications
    WHERE id = ?
  `;

  db.query(sqlGetApp, [applicationId], (err, apps) => {
    if (err) return console.error("❌ Error fetching application for HOD email:", err);
    if (apps.length === 0) return console.warn(`⚠️ Application not found: ${applicationId}`);

    const application = apps[0];

    const hodQuery = `
      SELECT email, name
      FROM users
      WHERE role = 'hod'
      AND LOWER(TRIM(department)) = LOWER(TRIM(?))
    `;

    db.query(hodQuery, [application.department], async (err2, hodResult) => {
      if (err2) return console.error("❌ Error fetching HOD:", err2);
      if (hodResult.length === 0) return console.warn(`⚠️ No HOD found for department: ${application.department}`);

      const hodEmail = hodResult[0].email;

      try {
        await sendNotificationEmail(hodEmail, application, "HOD");
      } catch (emailError) {
        console.error("❌ Failed to send HOD email:", emailError);
      }
    });
  });
}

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
    throw error;
  }
}


// Get students whose mentor matches this faculty name & department
exports.getMyMentees = (req, res) => {
  const { facultyName, facultyDept } = req.params;

  const sql = `
    SELECT sa.*, s.regno, s.department AS student_department, s.fullname
    FROM student_applications sa
    JOIN students s ON sa.student_id = s.id
    WHERE sa.mentor_name = ? AND sa.mentor_department = ?
  `;

  db.query(sql, [facultyName, facultyDept], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
};

exports.postHackathonEvent = (req, res) => {
  console.log("req.body:", req.body);
  console.log("req.file:", req.file);

  const { eventName, regLink, endDate, facultyName, department, designation } = req.body;
  if (!eventName || !regLink || !endDate || !facultyName) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const poster = req.file ? `/uploads/${req.file.filename}` : null;

  const sql = `
    INSERT INTO hackathon_events 
    (event_name, poster, reg_link, end_date, faculty_name, department, designation)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [eventName, poster, regLink, endDate, facultyName, department, designation],
    (err) => {
      if (err) {
        console.error("DB Error:", err);
        return res.status(500).json({ message: "DB Error", error: err });
      }
      res.json({ message: "Hackathon posted successfully!" });
    }
  );
  // Get all hackathon events (for students to view)
exports.getHackathonEvents = (req, res) => {
  const sql = "SELECT * FROM hackathon_events ORDER BY end_date ASC";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ message: "DB Error", error: err });
    }
    res.json(results);
  });
};

};

// Get ward hackathon applications
exports.getMyWardHackathonApplications = (req, res) => {
  const { facultyName } = req.params;
  const sql = `
    SELECT ha.*, s.regno
    FROM student_hack_apply ha
    JOIN students s ON ha.student_id = s.id
    WHERE ha.tutor = ?
  `;
  db.query(sql, [facultyName], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
};

// Approve/Reject hackathon application
// Approve/Reject hackathon application
exports.updateHackathonTutorStatus = (req, res) => {
  const { applicationId, action } = req.params;
  const { remarks } = req.body;

  if (!["Approve", "Reject"].includes(action)) {
    return res.status(400).json({ error: "Invalid action" });
  }

  const status = action === "Approve" ? "Approved" : "Rejected";
  const sql = `
    UPDATE student_hack_apply 
    SET tutor_status = ?, tutor_remarks = ? 
    WHERE id = ?
  `;

  db.query(sql, [status, remarks, applicationId], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });

    res.json({ message: `Application ${status}` });

    // ✅ Only notify HOD if approved
    if (status === "Approved") {
      notifyHackathonHOD(applicationId);
    }
  });
};

// -------------------------------
// Notify HOD for Hackathon Application
// -------------------------------
function notifyHackathonHOD(applicationId) {
  const sqlGetApp = `
    SELECT fullname, department, year, event_name, college_name, location, from_date, to_date, no_of_days, tutor
    FROM student_hack_apply
    WHERE id = ?
  `;

  db.query(sqlGetApp, [applicationId], (err, apps) => {
    if (err) return console.error("❌ Error fetching hackathon application for HOD email:", err);
    if (apps.length === 0) return console.warn(`⚠️ Hackathon application not found: ${applicationId}`);

    const application = apps[0];

    const hodQuery = `
      SELECT email, name
      FROM users
      WHERE role = 'hod'
      AND LOWER(TRIM(department)) = LOWER(TRIM(?))
    `;

    db.query(hodQuery, [application.department], async (err2, hodResult) => {
      if (err2) return console.error("❌ Error fetching HOD:", err2);
      if (hodResult.length === 0) return console.warn(`⚠️ No HOD found for department: ${application.department}`);

      const hodEmail = hodResult[0].email;

      try {
        await sendHackathonHODEmail(hodEmail, application);
        console.log("✅ HOD email notification sent for hackathon application");
      } catch (emailError) {
        console.error("❌ Failed to send HOD email:", emailError);
      }
    });
  });
}

// -------------------------------
// Hackathon HOD Email Sender
// -------------------------------
async function sendHackathonHODEmail(email, application) {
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
    subject: `HOD Review Needed: Hackathon Application from ${application.fullname}`,
    html: `
      <h2>Hackathon Application Approved by Tutor</h2>
      <p><strong>Student Name:</strong> ${application.fullname}</p>
      <p><strong>Department:</strong> ${application.department}</p>
      <p><strong>Year:</strong> ${application.year}</p>
      <p><strong>College:</strong> ${application.college_name}</p>
      <p><strong>Event:</strong> ${application.event_name}</p>
      <p><strong>Location:</strong> ${application.location}</p>
      <p><strong>Duration:</strong> ${application.no_of_days} days</p>
      <p><strong>Start Date:</strong> ${application.from_date}</p>
      <p><strong>End Date:</strong> ${application.to_date}</p>
      <p><strong>Tutor:</strong> ${application.tutor}</p>
      <br>
      <p>Please log in to the system to review and approve/reject this application.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
}

