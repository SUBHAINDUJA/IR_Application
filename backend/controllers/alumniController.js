// backend/controllers/alumniController.js
const db = require("../config/db");

// ✅ Create new alumni record
exports.createAlumni = (req, res) => {
  const {
    faculty_id,
    alumni_name,
    alumni_batch,
    alumni_dept,
    alumni_designation,
    alumni_email,
    alumni_mobile,
  } = req.body;

  const sql = `
    INSERT INTO alumni 
    (faculty_id, alumni_name, alumni_batch, alumni_dept, alumni_designation, alumni_email, alumni_mobile) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      faculty_id,
      alumni_name,
      alumni_batch,
      alumni_dept,
      alumni_designation,
      alumni_email,
      alumni_mobile,
    ],
    (err, result) => {
      if (err) {
        console.error("❌ SQL Error (Insert Alumni):", err);
        return res
          .status(500)
          .json({ error: "Failed to create alumni record", details: err });
      }
      res
        .status(201)
        .json({ message: "✅ Alumni record created successfully", id: result.insertId });
    }
  );
};

// ✅ Get all alumni records for a faculty
exports.getAlumniByFaculty = (req, res) => {
  const { faculty_id } = req.params;

  const sql = "SELECT * FROM alumni WHERE faculty_id = ? ORDER BY created_at DESC";

  db.query(sql, [faculty_id], (err, results) => {
    if (err) {
      console.error("❌ SQL Error (Fetch Alumni):", err);
      return res
        .status(500)
        .json({ error: "Failed to fetch alumni records", details: err });
    }
    res.json(results);
  });
};

// ✅ Get single alumni record by ID
exports.getAlumniById = (req, res) => {
  const { id } = req.params;

  const sql = "SELECT * FROM alumni WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ SQL Error (Fetch Alumni by ID):", err);
      return res.status(500).json({ error: "Failed to fetch alumni record" });
    }
    if (result.length === 0) {
      return res.status(404).json({ error: "Alumni record not found" });
    }
    res.json(result[0]);
  });
};

// ✅ (Optional) Delete an alumni record
exports.deleteAlumni = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM alumni WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ SQL Error (Delete Alumni):", err);
      return res.status(500).json({ error: "Failed to delete alumni record" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Alumni record not found" });
    }
    res.json({ message: "✅ Alumni record deleted successfully" });
  });
};
