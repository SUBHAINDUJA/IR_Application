// frontend/src/pages/IRApproval.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

const IRApproval = () => {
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
      const url = `http://localhost:5000/api/applications/${application.id}/ir-${action.toLowerCase()}`;

      await axios.put(url, { remarks, username: storedUser.username });

      Swal.fire("Success", `Application ${action}d successfully`, "success");
      setActionTaken(true);

      // Navigate back after 1s
      setTimeout(() => {
        navigate("/ir", { state: { selectedRole: "faculty" } });
      }, 1000);
    } catch (err) {
      Swal.fire("Error", "Failed to update application", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">IR Dashboard</h1>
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
          Application Details
        </h2>

        {/* Application Details Card */}
        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 max-w-3xl mx-auto mb-6
                        hover:shadow-lg hover:scale-[1.01] transition">
          <p><b>Type:</b> {application.appType}</p>
          <p><b>Company:</b> {application.companyName}</p>
          <p><b>Location:</b> {application.location}</p>
          <p><b>No of Days:</b> {application.noOfDays}</p>
          <p><b>From:</b> {application.fromDate}</p>
          <p><b>To:</b> {application.toDate}</p>
          <p><b>Applied Through:</b> {application.appliedThrough}</p>
          <p><b>Technology:</b> {application.technology}</p>
          <p><b>Purpose:</b> {application.purpose}</p>

          <p className="mt-4 text-red-600">
            <b>HOD Remarks:</b> {application.hod_remarks || "No remarks"} 
            {application.hod_name ? ` (by ${application.hod_name})` : ""}
          </p>

          <p className="mt-2 text-blue-600">
            <b>IR Status:</b> {application.ir_status || "Pending"}
          </p>
        </div>

        {/* Remarks Input */}
        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 max-w-3xl mx-auto mb-6
                        hover:shadow-lg hover:scale-[1.01] transition">
          <textarea
            className="w-full border border-black/40 p-4 rounded-2xl focus:ring-2 focus:ring-green-500 
                       hover:shadow-lg transition resize-none"
            placeholder="Enter IR remarks here..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={5}
            disabled={actionTaken} // Disable if action already taken
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-6 justify-center">
          <button
            onClick={() => handleAction("Approve")}
            className={`px-8 py-3 rounded-2xl font-semibold shadow transition ${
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
            className={`px-8 py-3 rounded-2xl font-semibold shadow transition ${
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

export default IRApproval;
