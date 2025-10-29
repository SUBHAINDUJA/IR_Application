const express = require("express");
const router = express.Router();
const { getAuditLogs, getAuditSummary } = require("../middleware/auditLogger");
const { checkDepartmentAccess } = require("../middleware/departmentAccess");

// Get audit logs (HOD/IR only)
router.get("/logs", checkDepartmentAccess, getAuditLogs);

// Get audit summary/statistics (HOD/IR only)
router.get("/summary", checkDepartmentAccess, getAuditSummary);

module.exports = router;
