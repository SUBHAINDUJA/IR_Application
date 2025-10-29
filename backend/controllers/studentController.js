const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Student Signup
exports.signup = async (req, res) => {
  const { fullname, regno, department, email, password } = req.body;

  if (!fullname || !regno || !department || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Check if student exists
  db.query(
    "SELECT * FROM students WHERE email = ? OR regno = ?",
    [email, regno],
    async (err, result) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (result.length > 0) {
        return res.status(400).json({ error: "Student already exists" });
      }

      try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert student
        db.query(
          "INSERT INTO students (fullname, regno, department, email, password, role) VALUES (?, ?, ?, ?, ?, 'student')",
          [fullname, regno, department, email, hashedPassword],
          (err2) => {
            if (err2) return res.status(500).json({ error: "Database error" });
            res.json({ message: "Signup successful" });
          }
        );
      } catch (hashErr) {
        console.error(hashErr);
        res.status(500).json({ error: "Error hashing password" });
      }
    }
  );
};

// Student Login
exports.login = (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM students WHERE email = ? OR regno = ?",
    [username, username],
    async (err, result) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (result.length === 0) return res.status(401).json({ error: "Student not found" });

      const student = result[0];

      // Compare hashed password
      const match = await bcrypt.compare(password, student.password);
      if (!match) return res.status(401).json({ error: "Invalid password" });

      const token = jwt.sign(
        { id: student.id, role: student.role },
        process.env.JWT_SECRET || "secret",
        { expiresIn: "1h" }
      );

      res.json({
        message: "Login successful",
        token,
        user: {
          id: student.id,
          name: student.fullname,
          regno: student.regno,
          department: student.department,
          email: student.email,
          role: student.role,
        },
      });
    }
  );
};

// Get student profile
exports.getProfile = (req, res) => {
  const studentId = req.params.id;

  db.query(
    "SELECT id, fullname, department, regno, email FROM students WHERE id = ?",
    [studentId],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (result.length === 0) return res.status(404).json({ error: "Student not found" });

      res.json(result[0]);
    }
  );
};
