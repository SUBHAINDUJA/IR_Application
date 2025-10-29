const express = require("express");
const db = require("../config/db");
const {
  createApplication,
  getApplicationsByFaculty,
  updateStatus,
  getAllApplications,
  getApplicationsForHOD,
  getApplicationsForIR,
  getApplicationsByDepartment
} = require("../controllers/applicationController");
const { notifyVAdminIfHODApproved } = require("../controllers/facultyController");
const { checkDepartmentAccess } = require("../middleware/departmentAccess");

const router = express.Router();

// ✅ Submit new application
router.post("/", createApplication);

// ✅ Get applications of a faculty
router.get("/faculty/:faculty_id", getApplicationsByFaculty);

// ✅ Update application status
router.put("/:id/status", updateStatus);
router.get("/applications", getAllApplications);

// ✅ Get all unique departments
router.get("/departments", (req, res) => {
  const sql = "SELECT DISTINCT department FROM users";
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result.map((row) => row.department));
  });
});

// ✅ Get single application by ID
router.get("/:id", (req, res) => {
  const sql = `
    SELECT a.*, 
           u.name AS facultyName, 
           a.hod_name AS hodName, 
           a.ir_name AS irName
    FROM applications a
    JOIN users u ON a.faculty_id = u.id
    WHERE a.id = ?
  `;
  db.query(sql, [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: "DB error", details: err });
    res.json(result[0]);
  });
});

// ✅ Get all applications with faculty details
router.get("/", (req, res) => {
  const sql = `
    SELECT a.*, 
           u.name AS facultyName, 
           u.facultyDomain, 
           u.department
    FROM applications a
    JOIN users u ON a.faculty_id = u.id
    ORDER BY a.id ASC
  `;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});


// ✅ Approve application by HOD
router.put("/:id/approve", (req, res) => {
  const { remarks, username } = req.body; // HOD's username

  // 1️⃣ Get full name of HOD
  db.query(
    "SELECT name FROM users WHERE username = ?",
    [username],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result[0]) return res.status(404).json({ message: "User not found" });

      const hod_name = result[0].name; // full name

      // 2️⃣ Update application
      const sql =
        "UPDATE applications SET hod_status = 'Approved', hod_remarks = ?, hod_name = ? WHERE id = ?";
      db.query(sql, [remarks, hod_name, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Application approved by HOD" });
      });
    }
  );
});


// ✅ Reject application by HOD
router.put("/:id/reject", (req, res) => {
  const { remarks, username } = req.body; // HOD's username

  // 1️⃣ Get full name of HOD
  db.query(
    "SELECT name FROM users WHERE username = ?",
    [username],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result[0]) return res.status(404).json({ message: "User not found" });

      const hod_name = result[0].name; // full name

      // 2️⃣ Update application
      const sql =
        "UPDATE applications SET hod_status = 'Rejected', hod_remarks = ?, hod_name = ? WHERE id = ?";
      db.query(sql, [remarks, hod_name, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Application rejected by HOD" });
      });
    }
  );
});

router.put("/:id/ir-approve", (req, res) => {
  const { remarks, username } = req.body; // IR's username

  // 1️⃣ Fetch full name of IR
  db.query(
    "SELECT name FROM users WHERE username = ?",
    [username],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result[0]) return res.status(404).json({ message: "User not found" });

      const ir_name = result[0].name; // full name

      // 2️⃣ Update application
      const sql =
        "UPDATE applications SET ir_status = 'Approved', ir_remarks = ?, ir_name = ? WHERE id = ?";
      db.query(sql, [remarks, ir_name, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Application approved by IR" });
      });
    }
  );
});


router.put("/:id/ir-reject", (req, res) => {
  const { remarks, username } = req.body; // IR's username

  // 1️⃣ Fetch full name of IR
  db.query(
    "SELECT name FROM users WHERE username = ?",
    [username],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result[0]) return res.status(404).json({ message: "User not found" });

      const ir_name = result[0].name; // full name

      // 2️⃣ Update application
      const sql =
        "UPDATE applications SET ir_status = 'Rejected', ir_remarks = ?, ir_name = ? WHERE id = ?";
      db.query(sql, [remarks, ir_name, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Application rejected by IR" });
      });
    }
  );
});

// Student application routes
router.put("/student/:id/approve", (req, res) => {
  const { remarks, username } = req.body;

  db.query("SELECT name FROM users WHERE username = ?", [username], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!result[0]) return res.status(404).json({ message: "User not found" });

    const hod_name = result[0].name;

    const sql = `
      UPDATE student_applications
      SET hod_status = 'Approved',
          hod_remarks = ?,
          hod_name = ?
      WHERE id = ?
    `;
    db.query(sql, [remarks, hod_name, req.params.id], (err) => {
  if (err) return res.status(500).json({ error: err.message });

  // Only notify, response sent inside notify function
  notifyVAdminIfHODApproved({ params: { applicationId: req.params.id } }, res);
});

  });
});

router.put("/student/:id/reject", (req, res) => {
  const { remarks, username } = req.body;

  db.query("SELECT name FROM users WHERE username = ?", [username], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!result[0]) return res.status(404).json({ message: "User not found" });

    const hod_name = result[0].name;

    const sql = `
      UPDATE student_applications
      SET hod_status = 'Rejected',
          hod_remarks = ?,
          hod_name = ?
      WHERE id = ?
    `;
    db.query(sql, [remarks, hod_name, req.params.id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Student application rejected by HOD" });
    });
  });
});

// Approve by IR
router.put("/student/:id/ir-approve", (req, res) => {
  const { remarks, username } = req.body;

  db.query("SELECT name FROM users WHERE username = ?", [username], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!result[0]) return res.status(404).json({ message: "User not found" });

    const ir_name = result[0].name;

    const sql = `
      UPDATE student_applications
      SET ir_status = 'Approved',
          ir_remarks = ?,
          ir_name = ?
      WHERE id = ?
    `;
    db.query(sql, [remarks, ir_name, req.params.id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Student application approved by IR" });
    });
  });
});

// Reject by IR
router.put("/student/:id/ir-reject", (req, res) => {
  const { remarks, username } = req.body;

  db.query("SELECT name FROM users WHERE username = ?", [username], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!result[0]) return res.status(404).json({ message: "User not found" });

    const ir_name = result[0].name;

    const sql = `
      UPDATE student_applications
      SET ir_status = 'Rejected',
          ir_remarks = ?,
          ir_name = ?
      WHERE id = ?
    `;
    db.query(sql, [remarks, ir_name, req.params.id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Student application rejected by IR" });
    });
  });
});


module.exports = router;
//  Department-filtered routes with access control
router.get("/hod/:hodId", checkDepartmentAccess, getApplicationsForHOD);
router.get("/ir/all", checkDepartmentAccess, getApplicationsForIR);
router.get("/department/:department", checkDepartmentAccess, getApplicationsByDepartment);
