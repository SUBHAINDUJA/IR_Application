const express = require("express");
const router = express.Router();
const db = require("../config/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { checkDepartmentAccess } = require("../middleware/departmentAccess");
const {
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
} = require("../controllers/reportController");

// Ensure uploads/reports folder exists
const uploadDir = path.join(__dirname, "..", "uploads", "reports");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// Fetch faculty info + approved applications
router.get("/report-data/:facultyId", (req, res) => {
  const { facultyId } = req.params;

  const facultySql = "SELECT * FROM users WHERE id = ? AND role = 'faculty'";
  const appsSql = `
    SELECT a.*
    FROM applications a
    LEFT JOIN reports r ON a.id = r.application_id
    WHERE a.faculty_id = ?
      AND TRIM(LOWER(a.hod_status)) = 'approved'
      AND TRIM(LOWER(a.ir_status)) = 'approved'
      AND r.application_id IS NULL
    ORDER BY a.fromDate DESC
  `;

  db.query(facultySql, [facultyId], (err, facultyResult) => {
    if (err) return res.status(500).json({ error: "Error fetching faculty" });
    if (facultyResult.length === 0) return res.status(404).json({ error: "Faculty not found" });

    db.query(appsSql, [facultyId], (err2, applications) => {
      if (err2) {
        console.error("Error fetching applications:", err2);
        return res.status(500).json({ error: "Database query failed" });
      }

      res.json({ faculty: facultyResult[0], applications });
    });
  });
});

// Submit report with file + persons
router.post("/submit-report", upload.single("reportFile"), (req, res) => {
  try {
    // Extract incoming fields
    let { application_id, faculty_id, persons, paymentOpt, amount, paymentDate } = req.body;
    const file = req.file ? req.file.filename : null;

    if (!application_id || !faculty_id) {
      return res.status(400).json({ error: "application_id and faculty_id are required" });
    }

    // Normalize paymentOpt
    paymentOpt = (paymentOpt || "no").toString().trim();
    const paymentOptNormalized = ["yes", "y", "true", "1"].includes(paymentOpt.toLowerCase())
      ? "yes"
      : "no";

    // Normalize amount
    let normalizedAmount = 0;
    if (paymentOptNormalized === "yes") {
      if (amount === undefined || amount === null || amount === "" || amount === "null") {
        normalizedAmount = 0;
      } else {
        const parsed = parseFloat(amount);
        normalizedAmount = isNaN(parsed) ? 0 : parsed;
      }
    } else {
      normalizedAmount = 0;
    }

    // Normalize paymentDate
    let normalizedPaymentDate = null;
    if (paymentOptNormalized === "yes") {
      if (
        paymentDate === undefined ||
        paymentDate === null ||
        paymentDate === "" ||
        paymentDate === "null" ||
        paymentDate === "undefined"
      ) {
        return res.status(400).json({ error: "paymentDate is required when paymentOpt is 'yes'" });
      } else {
        const d = new Date(paymentDate);
        if (isNaN(d.getTime())) {
          return res.status(400).json({ error: "Invalid paymentDate format. Use YYYY-MM-DD" });
        }
        normalizedPaymentDate = d.toISOString().split("T")[0]; // YYYY-MM-DD
      }
    } else {
      normalizedPaymentDate = null;
    }

    // Insert into reports table
    const reportSql = `
      INSERT INTO reports (application_id, faculty_id, reportFile, paymentOpt, amount, paymentDate)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
      reportSql,
      [application_id, faculty_id, file, paymentOptNormalized, normalizedAmount, normalizedPaymentDate],
      (err, result) => {
        if (err) {
          console.error("Error inserting report:", err);
          return res.status(500).json({ error: "Database error inserting report" });
        }

        const reportId = result.insertId;
        console.log("Report inserted successfully with ID:", reportId, "for application_id:", application_id);

        // Handle persons insertion
        let personsArray = [];
        if (persons) {
          try {
            personsArray = Array.isArray(persons) ? persons : JSON.parse(persons);
          } catch (parseErr) {
            console.warn("Failed to parse persons JSON, ignoring persons:", parseErr);
            personsArray = [];
          }
        }

        if (personsArray && Array.isArray(personsArray) && personsArray.length > 0) {
          const personSql = `
            INSERT INTO report_persons (report_id, name, email, mobile, company, designation)
            VALUES ?
          `;
          const values = personsArray.map((p) => [
            reportId,
            p.name || null,
            p.email || null,
            p.mobile || null,
            p.company || null,
            p.designation || null,
          ]);

          db.query(personSql, [values], (err2) => {
            if (err2) {
              console.error("Error inserting report persons:", err2);
              return res.status(500).json({ error: "Error saving report persons" });
            }
            return res.json({ message: "Report submitted successfully with persons" });
          });
        } else {
          return res.json({ message: "Report submitted successfully" });
        }
      }
    );
  } catch (e) {
    console.error("Unexpected error in submit-report:", e);
    res.status(500).json({ error: "Unexpected error occurred" });
  }
});

//  Department-filtered report routes with access control
router.get("/department/:department", checkDepartmentAccess, getReportsByDepartment);
router.get("/domain/:domain", checkDepartmentAccess, getReportsByDomain);
router.get("/date-range", checkDepartmentAccess, getReportsByDateRange);
router.get("/summary", checkDepartmentAccess, getReportsSummary);
router.get("/ir/all", checkDepartmentAccess, getAllReportsForIR);
router.get("/hod/reports", checkDepartmentAccess, getReportsForHOD);
router.get("/faculty/reports", checkDepartmentAccess, getReportsForFaculty);

//  Export routes
router.get("/export/excel", checkDepartmentAccess, exportReportsExcel);
router.get("/export/pdf", checkDepartmentAccess, exportReportsPDF);
router.get("/export/analytics", checkDepartmentAccess, exportAnalyticsExcel);

module.exports = router;