const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Get all hackathon events
router.get("/", (req, res) => {
  const sql = "SELECT * FROM hackathon_events ORDER BY end_date ASC";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

module.exports = router;
