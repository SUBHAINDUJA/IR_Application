const express = require("express");
const router = express.Router();
const {
  submitHackathonApplication,
  getHackathonApplications,
  getAllHackathonApplications,
  updateTutorStatus,
  updateHODStatus,
} = require("../controllers/hackathonApplicationController");

// Student submits application
router.post("/", submitHackathonApplication);

// Get applications of one student
router.get("/:studentId", getHackathonApplications);

// Get all hackathon applications
router.get("/", getAllHackathonApplications);

// Tutor update status
router.put("/tutor/:appId/:action", updateTutorStatus);

// HOD update status
router.put("/hod/:appId/:action", updateHODStatus);

module.exports = router;
