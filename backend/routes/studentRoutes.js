const express = require("express");
const router = express.Router(); 
const { signup, login, getProfile } = require("../controllers/studentController");
const nodemailer = require("nodemailer");

const multer = require("multer");
const path = require("path");
const db = require("../config/db");

router.post("/signup", signup);
router.post("/login", login);
router.get("/:id", getProfile);
// --- Multer setup ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });


// --- Fetch student applications ---
router.get("/applications/:studentId", (req, res) => {
  const studentId = req.params.studentId;
  db.query(
    "SELECT * FROM student_applications WHERE student_id = ?",
    [studentId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      res.json(results);
    }
  );
});

// --- Upload Weekly Report ---
router.post("/upload-weekly-report", upload.single("reportFile"), (req, res) => {
  const { application_id, weekIndex } = req.body;
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const filePath = "uploads/" + req.file.filename;

  const sql = `
    INSERT INTO weekly_reports (application_id, week_number, report_file)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE report_file = VALUES(report_file)
  `;

  db.query(sql, [application_id, Number(weekIndex) + 1, filePath], (err) => {
    if (err) {
      console.error("DB ERROR:", err);
      return res.status(500).json({ error: err });
    }
    res.json({ success: true, message: "Weekly report uploaded" });
  });
});

router.get("/weekly-reports/:studentId", (req, res) => {
  const studentId = req.params.studentId;
  db.query(
    `SELECT wr.*, sa.id AS application_id
     FROM weekly_reports wr
     JOIN student_applications sa ON wr.application_id = sa.id
     WHERE sa.student_id = ? AND wr.report_file IS NOT NULL`, // <- FIXED
    [studentId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      res.json(results);
    }
  );
});


// --- Upload Final Certificate ---
router.post("/upload-certificate", upload.single("certificateFile"), (req, res) => {
  const { application_id, student_name, regno, department } = req.body;

  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const filePath = "uploads/" + req.file.filename;

  const sql = `
    INSERT INTO final_certificates (application_id, certificate_file, student_name, regno, department)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      certificate_file = VALUES(certificate_file),
      student_name = VALUES(student_name),
      regno = VALUES(regno),
      department = VALUES(department)
  `;

  db.query(sql, [application_id, filePath, student_name, regno, department], (err) => {
    if (err) {
      console.error("DB ERROR:", err);
      return res.status(500).json({ error: "Database error while uploading certificate" });
    }
    res.json({ success: true, message: "Certificate uploaded", certificate_file: filePath });
});
});


router.get("/certificate/:applicationId", (req, res) => {
  const appId = req.params.applicationId;
  db.query(
    "SELECT * FROM final_certificates WHERE application_id = ?",
    [appId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err });
      if (results.length > 0) {
        res.json(results[0]); // returns certificate_file, student_name, etc.
      } else {
        res.json(null); // explicit null if not uploaded
      }
    }
  );
});

router.post("/overdue-notification", async (req, res) => {
  const { appId, weekNumber } = req.body;

  if (!appId || !weekNumber)
    return res.status(400).json({ error: "Missing appId or weekNumber" });

  try {
    // ✅ Get student + mentor details by joining the correct tables
    const query = `
      SELECT 
        sa.id AS application_id,
        sa.company_name,
        s.fullname AS student_name,
        s.email AS student_email,
        u.fullname AS mentor_name,
        u.email AS mentor_email
      FROM student_applications sa
      JOIN students s ON sa.student_id = s.id
      JOIN users u ON sa.mentor_id = u.id
      WHERE sa.id = ?
    `;

    db.query(query, [appId], async (err, results) => {
      if (err) {
        console.error("DB ERROR:", err);
        return res.status(500).json({ error: "Database error" });
      }

      if (results.length === 0)
        return res.status(404).json({ error: "Application not found" });

      const app = results[0];

      // ✅ Configure the mail transporter (use your college email + app password)
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "a84310726@gmail.com", // Replace
          pass: process.env.EMAIL_PASS, // App password, not Gmail login
        },
      });

      // --- Warning email to student ---
      const studentMail = {
        from: '"Internship Portal" <a84310726@gmail.com>',
        to: app.student_email,
        subject: `⚠️ Warning: Week ${weekNumber} Report Overdue`,
        html: `
          <p>Dear ${app.student_name},</p>
          <p>Your Week ${weekNumber} report submission for <b>${app.company_name}</b> is overdue.</p>
          <p>Please upload your report immediately to avoid disciplinary action.</p>
          <br/>
          <p>– Internship Coordination Team</p>
        `,
      };

      // --- Complaint email to mentor ---
      const mentorMail = {
        from: '"Internship Portal" <a84310726@gmail.com>',
        to: app.mentor_email,
        subject: `🚨 Student ${app.student_name} Missed Week ${weekNumber} Report`,
        html: `
          <p>Dear ${app.mentor_name},</p>
          <p>The student <b>${app.student_name}</b> has failed to submit their Week ${weekNumber} report on time for <b>${app.company_name}</b>.</p>
          <p>Please review and take appropriate action.</p>
          <br/>
          <p>– Internship Coordination System</p>
        `,
      };

      // ✅ Send both emails
      try {
        await transporter.sendMail(studentMail);
        await transporter.sendMail(mentorMail);
        console.log(`✅ Overdue emails sent for Application ${appId}, Week ${weekNumber}`);
        res.json({ success: true, message: "Emails sent successfully" });
      } catch (mailErr) {
        console.error("MAIL ERROR:", mailErr);
        res.status(500).json({ error: "Failed to send emails" });
      }
    });
  } catch (error) {
    console.error("Unexpected Error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// --- Fetch student report data (for final report submission) ---
router.get("/report-data/:studentId", (req, res) => {
  const { studentId } = req.params;

  const studentSql = "SELECT * FROM students WHERE id = ?";
  const appsSql = `
    SELECT sa.*
    FROM student_applications sa
    LEFT JOIN final_reports fr ON sa.id = fr.application_id
    WHERE sa.student_id = ?
      AND TRIM(LOWER(sa.hod_status)) = 'approved'
      AND TRIM(LOWER(sa.ir_status)) = 'approved'
      AND fr.application_id IS NULL
    ORDER BY sa.fromDate DESC
  `;

  db.query(studentSql, [studentId], (err, studentResult) => {
    if (err) return res.status(500).json({ error: "Error fetching student" });
    if (studentResult.length === 0) return res.status(404).json({ error: "Student not found" });

    db.query(appsSql, [studentId], (err2, applications) => {
      if (err2) {
        console.error("Error fetching applications:", err2);
        return res.status(500).json({ error: "Database query failed" });
      }

      res.json({ student: studentResult[0], applications });
    });
  });
});

// --- Submit final report with file + persons ---
router.post("/submit-report", upload.single("reportFile"), (req, res) => {
  try {
    const { studentId, applicationId, persons } = req.body;
    const file = req.file ? req.file.filename : null;

    if (!applicationId || !studentId) {
      return res.status(400).json({ error: "applicationId and studentId are required" });
    }

    if (!file) {
      return res.status(400).json({ error: "Report file is required" });
    }

    const filePath = "uploads/" + file;

    // Parse persons if it's a string
    let personsData = persons;
    if (typeof persons === "string") {
      try {
        personsData = JSON.parse(persons);
      } catch (e) {
        return res.status(400).json({ error: "Invalid persons format" });
      }
    }

    // Insert into final_reports table
    const insertSql = `
      INSERT INTO final_reports (application_id, student_id, report_file, persons, submitted_at)
      VALUES (?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        report_file = VALUES(report_file),
        persons = VALUES(persons),
        submitted_at = NOW()
    `;

    db.query(
      insertSql,
      [applicationId, studentId, filePath, JSON.stringify(personsData)],
      (err, result) => {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ error: "Failed to submit report" });
        }

        res.json({
          success: true,
          message: "Final report submitted successfully",
          reportId: result.insertId,
        });
      }
    );
  } catch (error) {
    console.error("Error in submit-report:", error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
