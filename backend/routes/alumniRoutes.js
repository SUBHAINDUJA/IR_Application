// backend/routes/alumniRoutes.js
const express = require("express");
const {
  createAlumni,
  getAlumniByFaculty,
  getAlumniById,
  deleteAlumni,
} = require("../controllers/alumniController");

const router = express.Router();

// ➕ Create new alumni
router.post("/", createAlumni);

// 📂 Get all alumni for a faculty
router.get("/faculty/:faculty_id", getAlumniByFaculty);

// 🔍 Get single alumni by ID
router.get("/:id", getAlumniById);

// ❌ Delete alumni
router.delete("/:id", deleteAlumni);

module.exports = router;
