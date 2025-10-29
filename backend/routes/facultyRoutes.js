const express = require("express");
const router = express.Router();
const path = require("path");
const multer = require("multer");
const nodemailer = require("nodemailer");
const db = require("../config/db");
const facultyController = require("../controllers/facultyController");
const { getAllFacultyApplications } = require("../controllers/applicationController");

// ✅ Multer config for poster uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Faculty APIs
router.get("/:id", facultyController.getFacultyById);
router.post("/applications", facultyController.submitApplication);
router.get("/applications/:faculty_id", facultyController.getApplicationsByFaculty);
router.get("/report-data/:id", facultyController.getReportData);
router.get("/applications", getAllFacultyApplications);

// ✅ Get all faculty for search - Faculty Search Feature
router.get("/list/all", (req, res) => {
  const query = `
    SELECT id, username, name, designation, department, role, facultyDomain, email,
           phd_status, phd_completion_year, phd_domain, phd_project_title,
           domains_known, trl_enabled, trl_level, profile_completed
    FROM users 
    WHERE role = 'faculty'
    ORDER BY name ASC
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching all faculties:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// Fetch students assigned to this faculty
router.get("/my-ward/:facultyName", facultyController.getMyWardApplications);

// Approve / Reject student applications
router.put("/my-ward/:applicationId/:action", facultyController.updateTutorStatus);
router.put("/my-ward-hackathon/:applicationId/:action", facultyController.updateHackathonTutorStatus);
// Tutor approval
// HOD approval

// Fetch mentees
router.get("/my-mentees/:facultyName/:facultyDept", facultyController.getMyMentees);

// Fetch faculty by department
router.get("/by-department/:department", (req, res) => {
  const db = require("../config/db");
  db.query(
    "SELECT id, name, designation FROM users WHERE department = ? AND role = 'faculty'",
    [req.params.department],
    (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json(results);
    }
  );
});

// Enable all weeks for a student application
router.post("/enable-all-weeks/:applicationId", (req, res) => {
  const db = require("../config/db");
  const { applicationId } = req.params;

  db.query(
    `SELECT sa.fullname, s.regno, sa.department
     FROM student_applications sa
     JOIN students s ON sa.student_id = s.id
     WHERE sa.id = ?`,
    [applicationId],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.length === 0) return res.status(404).json({ error: "Application not found" });

      const { fullname, regno, department } = result[0];
      db.query(
        `INSERT INTO weekly_reports 
         (application_id, week_number, enabled, student_name, regno, department)
         SELECT ?, n, 1, ?, ?, ?
         FROM (SELECT 1 n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 
               UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8) AS weeks
         ON DUPLICATE KEY UPDATE enabled = 1`,
        [applicationId, fullname, regno, department],
        (err2) => {
          if (err2) return res.status(500).json({ error: err2.message });
          res.json({ success: true, message: "Weeks enabled successfully" });
        }
      );
    }
  );
});

// Check if mentor enabled weeks
router.get("/mentor-enabled/:applicationId", (req, res) => {
  const db = require("../config/db");
  const { applicationId } = req.params;
  db.query(
    "SELECT MAX(enabled) AS mentor_enabled FROM weekly_reports WHERE application_id = ?",
    [applicationId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results[0] || { mentor_enabled: 0 });
    }
  );
});

// ✅ Hackathon post route
router.post(
  "/post-hackathon-event",
  upload.single("poster"),
  facultyController.postHackathonEvent
);

// Get hackathon applications of a faculty's ward students
router.get("/my-ward-hackathon/:facultyName", (req, res) => {
  const { facultyName } = req.params;

  const sql = `
  SELECT ha.*, s.regno, s.fullname AS student_name
  FROM student_hack_apply ha
  JOIN students s ON ha.student_id = s.id
  WHERE ha.tutor = ?
`;

  db.query(sql, [facultyName], (err, results) => {
    if (err) {
      console.error("Error fetching ward hackathon applications:", err);
      return res.status(500).json({ error: "Error fetching ward hackathon applications" });
    }
    res.json(results);
  });
});

router.post("/send-reminder", (req, res) => {
  const { appId, pendingWeeks } = req.body;

  if (!appId || !pendingWeeks || pendingWeeks.length === 0) {
    return res.status(400).json({ error: "Missing application ID or pending weeks" });
  }

  const query = `
    SELECT 
  sa.company_name,
  s.fullname AS student_name,
  s.email AS student_email,
  u.name AS mentor_name,
  u.email AS mentor_email
FROM student_applications sa
JOIN students s ON sa.student_id = s.id
LEFT JOIN users u ON sa.mentor_name = u.name
    WHERE sa.id = ?
  `;

  db.query(query, [appId], async (err, results) => {
    if (err) {
      console.error("DB ERROR:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Application not found" });
    }

    const app = results[0];
    const pendingList = pendingWeeks.map((w) => `• Week ${w}`).join("<br/>");

    // ✅ Email setup
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "a84310726@gmail.com", // replace
        pass: process.env.EMAIL_PASS, // replace
      },
    });

    const mailOptions = {
      from: `"Internship Mentee" <${app.mentor_email}>`,
      to: app.student_email,
      subject: `⚠️ Reminder: Pending Weekly Reports for ${app.company_name}`,
      html: `
        <p>Dear ${app.student_name},</p>
        <p>This is a friendly reminder from your mentor <b>${app.mentor_name}</b>.</p>
        <p>The following weekly reports for your internship at <b>${app.company_name}</b> are still pending:</p>
        <p>${pendingList}</p>
        <p>Please upload the reports immediately to maintain your internship record.</p>
        <br/>
        <p>Regards,<br/>${app.mentor_name}<br/>Internship Mentor</p>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: "Reminder email sent successfully" });
    } catch (mailErr) {
      console.error("MAIL ERROR:", mailErr);
      res.status(500).json({ error: "Failed to send reminder email" });
    }
  });
});


module.exports = router;
