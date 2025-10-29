// frontend/src/pages/StudentIRApproval.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

const StudentIRApproval = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const application = location.state?.application;

  const [remarks, setRemarks] = useState(application?.ir_remarks || "");
  const [actionTaken, setActionTaken] = useState(
    application?.ir_status && application.ir_status !== "Pending"
  );

  if (!application) {
    return <div className="p-8 text-center">No application selected</div>;
  }

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const handleAction = async (action) => {
    if (!remarks.trim()) {
      return Swal.fire("Error", "Remarks are mandatory!", "error");
    }

    if (actionTaken) {
      return Swal.fire(
        "Action Denied",
        "IR has already acted on this application.",
        "warning"
      );
    }

    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const url = `http://localhost:5000/api/applications/student/${application.id}/ir-${action.toLowerCase()}`;

      await axios.put(url, { remarks, username: storedUser.username });

      Swal.fire("Success", `Application ${action}ed successfully`, "success");
      setActionTaken(true);

      // Navigate back after 1s
      setTimeout(() => {
        navigate("/ir", { state: { selectedRole: "student" } });
      }, 1000);
    } catch (err) {
      Swal.fire("Error", "Failed to update application", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">Student IR Approval</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/ir")}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow"
          >
            Back
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="py-8 px-4">
        <h2 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent drop-shadow-lg">
          Student Application Details
        </h2>

        {/* Application Details */}
        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 max-w-3xl mx-auto mb-6
                        hover:shadow-lg hover:scale-[1.01] transition">
          <p><b>Full Name:</b> {application.fullname}</p>
          <p><b>Department:</b> {application.department}</p>
          <p><b>Year:</b> {application.year}</p>
          <p><b>Company Name:</b> {application.company_name}</p>
          <p><b>Location:</b> {application.location}</p>
          <p><b>No of Days:</b> {application.no_of_days}</p>
          <p><b>Start Date:</b> {application.start_date}</p>
          <p><b>End Date:</b> {application.end_date}</p>
          <p><b>Mode:</b> {application.mode}</p>
          <p><b>Stipend:</b> {application.stipend}</p>
          <p><b>Payment:</b> {application.payment}</p>
          <p><b>Verticals:</b> {application.verticals}</p>
          <p><b>CGPA:</b> {application.cgpa}</p>
          <p><b>Technology:</b> {application.technology}</p>
          <p><b>Tutor:</b> {application.tutor}</p>
          <p><b>Mentor Department:</b> {application.mentor_department}</p>
          <p><b>Mentor Name:</b> {application.mentor_name}</p>

          <p className="mt-4 text-red-600">
            <b>HOD Remarks:</b> {application.hod_remarks || "No remarks"} 
            {application.hod_name ? ` (by ${application.hod_name})` : ""}
          </p>

          <p className="mt-2 text-blue-600">
            <b>IR Status:</b> {application.ir_status || "Pending"}
          </p>
        </div>

        {/* Remarks */}
        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 max-w-3xl mx-auto mb-6
                        hover:shadow-lg hover:scale-[1.01] transition">
          <textarea
            placeholder="Enter your IR remarks..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full border rounded-lg p-3 shadow focus:ring-2 focus:ring-blue-500 resize-none"
            rows={5}
            disabled={actionTaken} // Disable if action already taken
          ></textarea>
        </div>

        {/* Approve / Reject Buttons */}
        <div className="flex justify-center gap-6">
          <button
            onClick={() => handleAction("Approve")}
            className={`px-6 py-2 rounded-lg font-semibold shadow transition ${
              actionTaken
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-green-500 text-white hover:bg-green-600 hover:scale-[1.02]"
            }`}
            disabled={actionTaken}
          >
            Approve
          </button>
          <button
            onClick={() => handleAction("Reject")}
            className={`px-6 py-2 rounded-lg font-semibold shadow transition ${
              actionTaken
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-red-500 text-white hover:bg-red-600 hover:scale-[1.02]"
            }`}
            disabled={actionTaken}
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentIRApproval;
