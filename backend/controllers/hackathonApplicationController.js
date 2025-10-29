const db = require("../config/db");
const nodemailer = require("nodemailer");
// Submit hackathon application
exports.submitHackathonApplication = (req, res) => {
  const {
    student_id,
    fullname,
    department,
    year,
    college_name,
    location,
    event_name,
    from_date,
    to_date,
    no_of_days,
    tutor,
    hod,
  } = req.body;

  if (!student_id || !fullname || !department || !event_name || !year) {
    return res.status(400).json({ error: "Required fields missing" });
  }

  const sql = `
    INSERT INTO student_hack_apply
    (student_id, fullname, department, year, college_name, location, event_name, from_date, to_date, no_of_days, tutor_status, hod_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Pending')
  `;

  db.query(
    sql,
    [
      student_id,
      fullname,
      department,
      year,
      college_name,
      location,
      event_name,
      from_date,
      to_date,
      no_of_days,
    ],
    (err) => {
      if (err) {
        console.error("Error inserting hackathon:", err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json({ message: "Hackathon application submitted successfully" });
        // Trigger email to tutor in background
      triggerTutorEmail({
        student_id,
        fullname,
        department,
        year,
        event_name,
        college_name,
        location,
        from_date,
        to_date,
        no_of_days,
        tutor,
      });
    }
  );
};

// -------------------------------
// Background email trigger
// -------------------------------
function triggerTutorEmail(application) {
  // Lookup tutor email by name (ignore department)
  const tutorQuery = "SELECT email FROM users WHERE name = ? AND role='faculty'";

  db.query(tutorQuery, [application.tutor], async (err, result) => {
    if (err) {
      return console.error("❌ Error fetching tutor email:", err);
    }

    if (result.length === 0) {
      return console.warn(`⚠️ No tutor found with name: ${application.tutor}`);
    }

    const tutorEmail = result[0].email;
    await sendTutorNotification(tutorEmail, application);
  });
}

// -------------------------------
// Send Email via Nodemailer
// -------------------------------
async function sendTutorNotification(email, application) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "a84310726@gmail.com", // your sender email
      pass: process.env.EMAIL_PASS, // Gmail app password
    },
  });

  const mailOptions = {
    from: "a84310726@gmail.com",
    to: email,
    subject: `New Hackathon Application from ${application.fullname}`,
    html: `
      <h2>New Hackathon Application Submitted</h2>
      <p><strong>Student Name:</strong> ${application.fullname}</p>
      <p><strong>Department:</strong> ${application.department}</p>
      <p><strong>Year:</strong> ${application.year}</p>
      <p><strong>College:</strong> ${application.college_name}</p>
      <p><strong>Event:</strong> ${application.event_name}</p>
      <p><strong>Location:</strong> ${application.location}</p>
      <p><strong>Duration:</strong> ${application.no_of_days} days</p>
      <p><strong>Start Date:</strong> ${application.from_date}</p>
      <p><strong>End Date:</strong> ${application.to_date}</p>
      <p><strong>Tutor:</strong> ${application.tutor}</p>
      <br>
      <p>Please log in to the system to review and approve/reject this application.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("✅ Tutor email notification sent successfully");
  } catch (error) {
    console.error("❌ Error sending tutor email:", error);
  }
}

// Get all hackathon applications by student
exports.getHackathonApplications = (req, res) => {
  const studentId = req.params.studentId;
  const sql = `
    SELECT ha.*, s.regno
    FROM student_hack_apply ha
    JOIN students s ON ha.student_id = s.id
    WHERE ha.student_id = ?
  `;
  db.query(sql, [studentId], (err, results) => {
    if (err) {
      console.error("Error fetching student hackathon applications:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
};

// Get all hackathon applications (for faculty/HOD)
exports.getAllHackathonApplications = (req, res) => {
  const sql = `
    SELECT ha.*, s.regno
    FROM student_hack_apply ha
    JOIN students s ON ha.student_id = s.id
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching hackathon applications:", err);
      return res.status(500).json({ error: "Error fetching hackathon applications" });
    }
    res.json(results);
  });
};

// Tutor updates hackathon application status
exports.updateTutorStatus = (req, res) => {
  const { appId, action } = req.params;
  const { remarks } = req.body;

  if (!["Approve", "Reject"].includes(action)) {
    return res.status(400).json({ error: "Invalid action" });
  }

  const status = action === "Approve" ? "Approved" : "Rejected";
  const sql = `
    UPDATE student_hack_apply
    SET tutor_status = ?, tutor_remarks = ?
    WHERE id = ?
  `;

  db.query(sql, [status, remarks, appId], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json({ message: `Application ${status}` });
  });
};

// HOD updates hackathon application status
exports.updateHODStatus = (req, res) => {
  const { appId, action } = req.params;
  const { remarks } = req.body;

  if (!["Approve", "Reject"].includes(action)) {
    return res.status(400).json({ error: "Invalid action" });
  }

  const status = action === "Approve" ? "Approved" : "Rejected";
  const sql = `
    UPDATE student_hack_apply
    SET hod_status = ?, hod_remarks = ?
    WHERE id = ?
  `;

  db.query(sql, [status, remarks, appId], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json({ message: `Application ${status}` });
  });
};