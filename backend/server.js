const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const bodyParser = require("body-parser");
const db = require("./config/db");
require("dotenv").config();

// ✅ Create uploads folder if it doesn't exist
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// ✅ Import routes
const authRoutes = require("./routes/authroutes");
const applicationRoutes = require("./routes/applicationRoutes");
const alumniRoutes = require("./routes/alumniRoutes");
const facultyRoutes = require("./routes/facultyRoutes");
const reportRoutes = require("./routes/reportRoutes");
const studentRoutes = require("./routes/studentRoutes");
const studentApplicationRoutes = require("./routes/studentApplicationRoutes");
const hackathonRoutes = require("./routes/hackathonRoutes");
const HackApplyRoutes = require("./routes/HackApplyRoutes");
const studentHackCertificateRoutes = require("./routes/studentHackCertificateRoutes");
const studentHackApplyRoutes = require("./routes/HackApplyRoutes");
const facultyProfileRoutes = require("./routes/facultyProfileRoutes");
const auditRoutes = require("./routes/auditRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
// ✅ Serve static files from uploads
app.use("/uploads", express.static(uploadDir));

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/alumni", alumniRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/faculty", reportRoutes);
app.use("/api/faculty", facultyProfileRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/student", hackathonRoutes);
app.use("/api/student-certificates", studentHackCertificateRoutes);

app.use("/api/student-applications", studentApplicationRoutes);
app.use("/api/hackathons", hackathonRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/student-hack-apply", HackApplyRoutes);
app.use("/api/hackathon-applications", require("./routes/HackRoutes"));
app.use("/api/reports", reportRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api", studentHackApplyRoutes);
// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
