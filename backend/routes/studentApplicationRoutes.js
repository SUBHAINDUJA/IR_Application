const express = require("express");
const {
  submitApplication,
  getApplications,
  getAllStudentApplications,
  getStudentApplicationsForHOD,
  getStudentsInDepartment,
  getStudentApplicationsForIR
} = require("../controllers/studentApplicationController");
const { checkDepartmentAccess } = require("../middleware/departmentAccess");

const router = express.Router();

router.post("/", submitApplication);
router.get("/applications", getAllStudentApplications);
router.get("/student/:studentId", getApplications);

// ✅ Department-filtered routes with access control
router.get("/hod/:hodId", checkDepartmentAccess, getStudentApplicationsForHOD);
router.get("/department/:facultyId", checkDepartmentAccess, getStudentsInDepartment);
router.get("/ir/all", checkDepartmentAccess, getStudentApplicationsForIR);

module.exports = router;
