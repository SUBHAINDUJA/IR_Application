const express = require("express");
const router = express.Router();
const multer = require("multer");
const db = require("../config/db");
const {
  createStudentHackCertificate,
  getAllCertificates,
} = require("../controllers/studentHackCertificateController");

// --- Multer setup ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Make sure this folder exists
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// --- Routes ---
router.post("/", upload.single("certificate"), createStudentHackCertificate);
router.get("/", getAllCertificates);

// Fetch latest certificate for a specific student (callback version)
router.get("/:studentId", (req, res) => {
  const studentId = req.params.studentId;

  db.query(
    "SELECT * FROM student_certificates WHERE student_id = ? ORDER BY created_at DESC LIMIT 1",
    [studentId],
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Database error" });
      }
      if (results.length > 0) {
        res.json(results[0]);
      } else {
        res.json(null);
      }
    }
  );
});

module.exports = router;
