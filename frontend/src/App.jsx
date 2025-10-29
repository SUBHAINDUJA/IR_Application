import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from "react-router-dom";

// ✅ Existing imports
import FacultyDashboard from "./pages/FacultyDashboard";
import ApplicationForm from "./pages/ApplicationForm";
import HODDashboard from "./pages/HODDashboard";
import IRDashboard from "./pages/IRDashboard";
import ReportSubmission from "./pages/ReportSubmission";
import ViewPage from "./pages/ViewPage";
import HodApproval from "./pages/HodApproval";
import IRApproval from "./pages/IRApproval";
import HomePage from "./pages/HomePage";
import StudentHodApproval from "./pages/StudentHodApproval";
import StudentIRApproval from "./pages/StudentIRApproval";
import StudentViewPage from "./pages/StudentViewPage";
import FacultyTutorApproval from "./pages/FacultyTutorApproval";
import MyWardPage from "./pages/MyWardPage";
import MyMentee from "./pages/MyMentee";
import MenteeStudentPage from "./pages/MenteeStudentPage";
import FacultyHackApproval from "./pages/FacultyHackApproval";
import StudentHackHodApproval from "./pages/StudentHackHodApproval";
import FacultySearch from "./pages/FacultySearch";
import ProfileRegistration from "./pages/ProfileRegistration";
// ✅ New imports for Student module
import StudentLogin from "./pages/StudentLogin";
import StudentSignup from "./pages/StudentSignup";
import StudentHackathon from "./pages/StudentHackathon";
import PostHackathonEvent from "./pages/PostHackathonEvent";

import StudentDashboard from "./pages/StudentDashboard";
import InternshipPage from "./pages/InternshipPage";
import MyWardHackathonPage from "./pages/MyWardHackathonPage";
import StudentApplication from "./pages/StudentApplication";
import StudentReportSubmission from "./pages/StudentReportSubmission";
import StudentHackApply from "./pages/StudentHackApply";
import StudentHackCertificate from "./pages/StudentHackCertificate";
import HackathonView from "./pages/HackathonView";
// ✅ New Report Dashboard imports
import FacultyReports from "./pages/FacultyReports";
import HODReports from "./pages/HODReports";
import IRReports from "./pages/IRReports";


function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Role passed from Signup/HomePage
  let allowedRole = location.state?.role;

  // Display role name for header
  let displayRole = allowedRole;
  if (allowedRole === "ir") displayRole = "IR";
  if (allowedRole === "hod") displayRole = "HOD";
  if (allowedRole === "faculty") displayRole = "Faculty";
  if (allowedRole === "student") displayRole = "Student";

  // Map role names to DB role
  if (allowedRole === "ir") allowedRole = "vadmin";

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        username,
        password,
      });

      const user = res.data.user;

      // ✅ Restrict login only to allowed role
      if (allowedRole && user.role !== allowedRole) {
        Swal.fire(
          "Access Denied",
          `Only ${displayRole} can login here`,
          "error"
        );
        return;
      }

      // Save user info
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(user));

      Swal.fire({
        icon: "success",
        title: "Login Successful",
        text: `Welcome ${user.name}!`,
        timer: 2000,
        showConfirmButton: false,
      });

      // ✅ Redirect by role
      if (user.role === "faculty") navigate("/faculty");
      else if (user.role === "hod") navigate("/hod");
      else if (user.role === "vadmin") navigate("/ir");
      else if (user.role === "student") navigate("/student-login");
      else navigate("/"); // fallback

    } catch (err) {
      Swal.fire(
        "Login Failed",
        err.response?.data?.error || "Something went wrong",
        "error"
      );
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{
        backgroundImage: "url('/necs.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark overlay for better contrast */}
      <div className="absolute inset-0 bg-black/50"></div>
      
      {/* Login Card with improved visibility */}
      <div className="relative bg-white/90 backdrop-blur-lg p-8 rounded-2xl shadow-2xl w-96 border border-white/20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
          {displayRole ? `${displayRole} Login` : "Login"}
        </h2>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Username
            </label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="mt-1 w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white shadow-sm transition"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white shadow-sm transition"
            />
          </div>
          <button
            type="submit"
            className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-teal-600 text-white font-bold shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* ✅ Auth & Home */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<HomePage />} />

        {/* ✅ Faculty/HOD/IR */}
        <Route path="/faculty" element={<FacultyDashboard />} />
        <Route path="/hod" element={<HODDashboard />} />
        <Route path="/ir" element={<IRDashboard />} />
        <Route path="/apply" element={<ApplicationForm />} />
        <Route path="/reportsubmission" element={<ReportSubmission />} />
        <Route path="/view" element={<ViewPage />} />
        <Route path="/hod-approval" element={<HodApproval />} />
        <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
        <Route path="/ir-approval" element={<IRApproval />} />
        <Route path="/faculty-search" element={<FacultySearch />} />
        <Route path="/profile-registration" element={<ProfileRegistration />} />

        {/* ✅ Report Dashboards */}
        <Route path="/faculty-reports" element={<FacultyReports />} />
        <Route path="/hod-reports" element={<HODReports />} />
        <Route path="/ir-reports" element={<IRReports />} />

        {/* ✅ Student Module */}
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/student-signup" element={<StudentSignup />} />
<Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/student/internship" element={<InternshipPage />} />
<Route path="/student/hackathon" element={<StudentHackathon />} />
<Route path="/post-hackathon-event" element={<PostHackathonEvent />} />
<Route path="/student-hod-approval" element={<StudentHodApproval />} />
<Route path="/student-ir-approval" element={<StudentIRApproval />} />
<Route path="/studentview" element={<StudentViewPage />} />
<Route path="/faculty-tutor-approval" element={<FacultyTutorApproval />} />
  <Route path="/my-ward" element={<MyWardPage />} />
  <Route path="/my-ward-hackathon" element={<MyWardHackathonPage />} />
    <Route path="/my-mentee" element={<MyMentee />} />
    <Route path="/mentee-student-page" element={<MenteeStudentPage />} />
     <Route path="/studentreportsubmission" element={<StudentReportSubmission />} />
           <Route path="/student-hack-apply" element={<StudentHackApply />} />
           <Route path="/student/application" element={<StudentApplication />} />
           <Route path="/certificate-upload" element={<StudentHackCertificate />} />
                      <Route path="/view-status" element={<HackathonView />} />
                      <Route path="/faculty-hackathon-approval" element={<FacultyHackApproval/>}/>
                    <Route path="/student-hack-hod-approval" element={<StudentHackHodApproval/>}/>

      </Routes>
    </Router>
  );
}

export default App;
