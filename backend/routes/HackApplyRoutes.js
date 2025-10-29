const express = require("express");
const router = express.Router();
const db = require("../config/db");
const {
  submitStudentHackathonApplication,
  getAllHackathonApplications,
  getHackathonApplicationById,
  getApplicationsByStudentId,
  getApprovedHackathonApps
} = require("../controllers/studentHackApplyController");

// Submit new hackathon application
router.post("/", submitStudentHackathonApplication);

// Get all hackathon applications
router.get("/", getAllHackathonApplications);

// Get approved hackathon applications for HOD dashboard
router.get("/approved", getApprovedHackathonApps);

// Get single hackathon application by ID
router.get("/:id", getHackathonApplicationById);

// Get all applications for a specific student
router.get("/student/:studentId", getApplicationsByStudentId);

router.put("/student-hack-apply/:id/approve", (req, res) => {
  const { id } = req.params;
  const { remarks, username } = req.body;

  const sql = `
    UPDATE student_hack_apply
    SET hod_status = 'Approved',
        hod_remarks = ?,
        hod_name = ?
    WHERE id = ?
  `;

  db.query(sql, [remarks, username, id], (err, result) => {
    if (err) {
      console.error("Error approving application:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ message: "Application approved successfully" });
  });
});

// ❌ Reject Hackathon Application
router.put("/student-hack-apply/:id/reject", (req, res) => {
  const { id } = req.params;
  const { remarks, username } = req.body;

  const sql = `
    UPDATE student_hack_apply
    SET hod_status = 'Rejected',
        hod_remarks = ?,
        hod_name = ?
    WHERE id = ?
  `;

  db.query(sql, [remarks, username, id], (err, result) => {
    if (err) {
      console.error("Error rejecting application:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ message: "Application rejected successfully" });
  });
});


module.exports = router;
