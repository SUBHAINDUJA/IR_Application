import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

const FacultyTutorApproval = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const application = location.state?.application;

  const [remarks, setRemarks] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  if (!application) {
    return <div className="p-8 text-center">No application selected</div>;
  }

  // Check if tutor action is already taken
  const actionTaken = application.tutor_status?.toLowerCase() === "approved" || 
                      application.tutor_status?.toLowerCase() === "rejected";

  const handleAction = async (action) => {
    if (!remarks.trim()) {
      Swal.fire("Error", "Remarks are required", "error");
      return;
    }

    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const url = `http://localhost:5000/api/faculty/my-ward/${application.id}/${action}`;

      await axios.put(url, { remarks, username: storedUser.name });

      Swal.fire("Success", `Application ${action}d successfully`, "success");
      navigate("/my-ward"); // navigate back to ward page
    } catch (err) {
      console.error(err);
      Swal.fire(
        "Error",
        err.response?.data?.error || "Failed to update application",
        "error"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">Tutor Approval</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/faculty-dashboard")}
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

      {/* Application Details */}
      <div className="py-8 px-4 max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center text-pink-500 drop-shadow-lg">
          Student Application Details
        </h2>

        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 mb-6">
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
          <p><b>Technology:</b> {application.technology}</p>
          <p><b>Tutor:</b> {application.tutor}</p>
          <p><b>Tutor Status:</b> {application.tutor_status || "Pending"}</p>
        </div>

        {/* Remarks */}
        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 mb-6">
          <textarea
            placeholder="Enter your remarks..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full border rounded-lg p-3 shadow focus:ring-2 focus:ring-blue-500"
            disabled={actionTaken} // disable if action already taken
            required
          />
        </div>

        {/* Approve / Reject */}
        <div className="flex justify-center gap-6">
          <button
            onClick={() => handleAction("Approve")}
            className={`px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow ${
              actionTaken ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={actionTaken} // disable if already approved/rejected
          >
            Approve
          </button>
          <button
            onClick={() => handleAction("Reject")}
            className={`px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow ${
              actionTaken ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={actionTaken} // disable if already approved/rejected
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
};

export default FacultyTutorApproval;
