const db = require("../config/db");
const nodemailer = require("nodemailer");
const { calculateSemester, calculateAcademicYear } = require("../utils/semesterUtils");

// Submit Hackathon Application
exports.submitStudentHackathonApplication = (req, res) => {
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
    accompany_person,
    accommodation,
    vertical,
    dc,
    dt,
    programs_solved,
    medals_count,
    leetcode,
    github_link,
    ctf_problems,
    tutor,
    teamMembers
  } = req.body;

  let teamArray = [];
  if (teamMembers) {
    try {
      teamArray = Array.isArray(teamMembers)
        ? teamMembers
        : JSON.parse(teamMembers);
    } catch (err) {
      console.warn("Failed to parse teamMembers:", err);
      teamArray = [];
    }
  }

  const teamSize = teamArray.length + 1;

  // ✅ Auto-calculate semester and academic year
  const semester = calculateSemester(from_date);
  const academic_year = calculateAcademicYear(from_date);

  const sql = `
    INSERT INTO student_hack_apply
    (student_id, fullname, department, year, college_name, location, event_name, 
     from_date, to_date, no_of_days, accompany_person, accommodation, vertical, 
     dc, dt, programs_solved, medals_count, leetcode, github_link, ctf_problems, 
     tutor, team_size, semester, academic_year)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      student_id, fullname, department, year, college_name, location, event_name,
      from_date, to_date, no_of_days, accompany_person, accommodation, vertical,
      dc, dt, programs_solved, medals_count, leetcode, github_link, ctf_problems,
      tutor, teamSize, semester, academic_year
    ],
    (err, result) => {
      if (err) {
        console.error("Error inserting hackathon application:", err);
        return res.status(500).json({ error: "Error saving application" });
      }

      const applicationId = result.insertId;

      if (teamArray.length > 0) {
        const memberSql = `
          INSERT INTO team_members (application_id, name, email, year, department)
          VALUES ?
        `;
        const values = teamArray.map((m) => [
          applicationId,
          m.name || null,
          m.email || null,
          m.year || null,
          m.dept || null
        ]);

        db.query(memberSql, [values], (err2) => {
          if (err2) {
            console.error("Error inserting team members:", err2);
            return res.status(500).json({ error: "Error saving team members" });
          }
          return res.json({ message: "Application submitted successfully with team members" });
        });
      } else {
        return res.json({ message: "Application submitted successfully" });
      }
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
// Get all hackathon applications
exports.getAllHackathonApplications = (req, res) => {
  const sql = "SELECT * FROM student_hack_apply";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching applications:", err);
      return res.status(500).json({ error: "Error fetching applications" });
    }
    res.json(results);
  });
};

// Get approved hackathon applications for HOD dashboard
// Get approved hackathon applications for HOD dashboard
exports.getApprovedHackathonApps = (req, res) => {
  const sql = `
    SELECT 
      h.id, h.student_id, h.fullname, h.department, h.year, h.college_name,
      h.location, h.event_name, h.from_date, h.to_date, h.no_of_days,
      h.accompany_person, h.accommodation, h.vertical, h.dc, h.dt,
      h.programs_solved, h.medals_count, h.leetcode, h.github_link,
      h.ctf_problems, h.tutor, h.team_size, h.hod_status, h.hod_remarks,
      h.hod_name, h.tutor_status, h.tutor_remarks,
      s.regno
    FROM student_hack_apply h
    JOIN students s ON h.student_id = s.id
    WHERE h.tutor_status = 'Approved'
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching approved hackathon apps:", err);
      return res.status(500).json({ error: "Error fetching applications" });
    }
    res.json(results);
  });
};


// Get a single hackathon application by ID
exports.getHackathonApplicationById = (req, res) => {
  const { id } = req.params;
  const sql = "SELECT * FROM student_hack_apply WHERE id = ?";
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error("Error fetching application:", err);
      return res.status(500).json({ error: "Error fetching application" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: "Application not found" });
    }
    res.json(results[0]);
  });
};

// Get all applications for a specific student
exports.getApplicationsByStudentId = (req, res) => {
  const { studentId } = req.params;
  const sql = "SELECT * FROM student_hack_apply WHERE student_id = ?";
  db.query(sql, [studentId], (err, results) => {
    if (err) {
      console.error("Error fetching student applications:", err);
      return res.status(500).json({ error: "Error fetching applications" });
    }
    res.json(results);
  });
};
