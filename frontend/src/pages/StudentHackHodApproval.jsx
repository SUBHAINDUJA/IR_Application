import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

const StudentHackHodApproval = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const application = location.state?.application;

  const [remarks, setRemarks] = useState(application?.hod_remarks || "");
  const [actionTaken, setActionTaken] = useState(
    application?.hod_status && application.hod_status !== "Pending"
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
        "HOD has already acted on this application.",
        "warning"
      );
    }

    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const url = `http://localhost:5000/api/student-hack-apply/${application.id}/${action.toLowerCase()}`;

      await axios.put(url, { remarks, username: storedUser.username });

      Swal.fire(
        "Success",
        `Hackathon Application ${action}d successfully`,
        "success"
      );
      setActionTaken(true);

      // Navigate back after 1s
      setTimeout(() => {
        navigate("/hod", {
          state: { selectedRole: "student", studentCategory: "hackathon" },
        });
      }, 1000);
    } catch (err) {
      console.error(err.response?.data || err.message);
      Swal.fire("Error", "Failed to update application", "error");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">Hackathon HOD Approval</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/hod")}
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
          Hackathon Application Details
        </h2>

        {/* Application Details */}
        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 max-w-3xl mx-auto mb-6
                        hover:shadow-lg hover:scale-[1.01] transition">
          <p><b>Reg No:</b> {application.regno}</p>
          <p><b>Full Name:</b> {application.fullname}</p>
          <p><b>Department:</b> {application.department}</p>
          <p><b>Year:</b> {application.year}</p>
          <p><b>College:</b> {application.college_name}</p>
          <p><b>Event:</b> {application.event_name}</p>
          <p><b>Location:</b> {application.location}</p>
          <p><b>No of Days:</b> {application.no_of_days}</p>
          <p><b>From:</b> {application.from_date}</p>
          <p><b>To:</b> {application.to_date}</p>
          <p><b>Team Size:</b> {application.team_size}</p>
          <p><b>Accompany Person:</b> {application.accompany_person}</p>
          <p><b>Accommodation:</b> {application.accommodation}</p>
          <p><b>Vertical:</b> {application.vertical}</p>
          <p><b>DC:</b> {application.dc}</p>
          <p><b>DT:</b> {application.dt}</p>
          <p><b>Programs Solved:</b> {application.programs_solved}</p>
          <p><b>Medals:</b> {application.medals_count}</p>
          <p><b>LeetCode:</b> {application.leetcode}</p>
          <p>
            <b>GitHub:</b>{" "}
            <a
              href={application.github_link}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 underline"
            >
              {application.github_link}
            </a>
          </p>
          <p><b>CTF Problems:</b> {application.ctf_problems}</p>
          <p><b>Tutor:</b> {application.tutor}</p>

          <p className="mt-4 text-red-600">
            <b>Tutor Remarks:</b> {application.tutor_remarks || "No remarks"}
          </p>

          <p className="mt-2 text-blue-600">
            <b>HOD Status:</b> {application.hod_status || "Pending"}
          </p>
        </div>

        {/* Remarks */}
        <div className="bg-white/80 border border-black shadow-md rounded-2xl p-6 max-w-3xl mx-auto mb-6
                        hover:shadow-lg hover:scale-[1.01] transition">
          <textarea
            placeholder="Enter your HOD remarks..."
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

export default StudentHackHodApproval;
