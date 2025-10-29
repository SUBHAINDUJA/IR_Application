const db = require("../config/db");

// Create certificate entry
exports.createStudentHackCertificate = (req, res) => {
  const {
    student_id,
    name,
    department,
    year,
    college_name,
    event_name,
    location,
    from_date,
    to_date,
    achievement,
  } = req.body;

  // File from multer
  const certificate = req.file ? req.file.filename : null;

  if (!student_id || student_id === "") {
    return res.status(400).json({ error: "student_id is required" });
  }

  const sql = `
    INSERT INTO student_certificates
    (student_id, name, department, year, college_name, event_name, location, from_date, to_date, achievement, certificate)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      student_id,
      name,
      department,
      year,
      college_name,
      event_name,
      location,
      from_date,
      to_date,
      achievement,
      certificate,
    ],
    (err, result) => {
      if (err) {
        console.error("DB Error:", err);
        return res.status(500).json({ error: "Database insert failed" });
      }
      res.status(201).json({ success: true, message: "Certificate submitted!" });
    }
  );
};

// Fetch all certificates
exports.getAllCertificates = (req, res) => {
  db.query("SELECT * FROM student_certificates", (err, results) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).json({ error: "Database fetch failed" });
    }
    res.json(results);
  });
};
