import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { Building2, CalendarDays, GraduationCap, UserCheck } from "lucide-react";

export default function StudentHackathonViewPage() {
  const [applications, setApplications] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch applications
  const fetchApplications = async () => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) {
      Swal.fire("Error", "User not logged in", "error");
      setLoading(false);
      return;
    }
    setStudent(storedUser);

    try {
      const res = await axios.get(
        `http://localhost:5000/api/student-hack-apply/student/${storedUser.id}`
      );
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching applications:", err);
      Swal.fire("Error", "Failed to fetch applications", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    const interval = setInterval(fetchApplications, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleBack = () => {
    navigate("/student/hackathon");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toISOString().split("T")[0];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-xl font-semibold">
        Loading applications...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md">
        <h1 className="text-2xl font-bold">Hackathon Application Status</h1>
        <div className="flex gap-3">
          <button
            onClick={handleBack}
            className="px-4 py-2 bg-white text-blue-600 hover:bg-gray-100 font-semibold rounded-lg shadow transition"
          >
            Back
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Student Info */}
      {student && (
        <div className="flex justify-center mt-6 px-4">
          <div className="bg-white border-l-4 border-blue-500 shadow-md rounded-lg p-6 text-center w-full max-w-2xl">
            <h2 className="text-2xl font-bold text-gray-800">{student.name}</h2>
            <p className="text-gray-600 mt-1">Department: <span className="font-semibold text-blue-600">{student.department}</span></p>
          </div>
        </div>
      )}

      {/* Applications List */}
      <div className="flex flex-col items-center mt-8 px-4 pb-10">
        {applications.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center max-w-2xl">
            <p className="text-gray-500 text-lg">
              No hackathon applications submitted yet.
            </p>
          </div>
        ) : (
          <div className="space-y-6 w-full max-w-5xl">
            {applications.map((app, index) => (
              <div
                key={app.id}
                className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition"
              >
                {/* Card Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-3 mb-3 md:mb-0">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Building2 className="text-blue-600 w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {app.event_name || "Unnamed Event"}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 font-semibold bg-blue-50 px-4 py-2 rounded-lg">
                    <GraduationCap className="text-blue-600 w-5 h-5" />
                    <span>{app.department}</span>
                  </div>
                </div>

                {/* Application Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {[
                    { label: "College", value: app.college_name, icon: Building2 },
                    { label: "Location", value: app.location },
                    { label: "From Date", value: formatDate(app.from_date), icon: CalendarDays },
                    { label: "To Date", value: formatDate(app.to_date), icon: CalendarDays },
                    { label: "No. of Days", value: app.no_of_days },
                    { label: "Vertical", value: app.vertical },
                    { label: "Programs Solved", value: app.programs_solved },
                    { label: "Medals Count", value: app.medals_count },
                    { label: "Leetcode", value: app.leetcode },
                    { label: "GitHub Link", value: app.github_link },
                    { label: "CTF Problems", value: app.ctf_problems },
                    { label: "Tutor", value: app.tutor, icon: UserCheck },
                    { label: "Team Size", value: app.team_size },
                  ].map((field, idx) => (
                    <div key={idx} className="flex flex-col">
                      <label className="text-sm font-semibold text-gray-600 mb-1">{field.label}</label>
                      <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-800">
                        {field.value || "N/A"}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Status Section */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Approval Status</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { title: "Tutor", status: app.tutor_status, remarks: app.tutor_remarks },
                      { title: "HOD", status: app.hod_status, remarks: app.hod_remarks },
                    ].map((section, i) => (
                      <div
                        key={i}
                        className="bg-gradient-to-br from-blue-50 to-white rounded-lg shadow p-4 border border-blue-200 hover:shadow-md transition"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                            <UserCheck className="text-blue-600 w-5 h-5" />
                            {section.title}
                          </h4>
                          <span
                            className={`px-3 py-1 rounded-full font-bold text-xs ${
                              section.status === "Approved" || section.status === "Verified"
                                ? "bg-green-500 text-white"
                                : section.status === "Rejected"
                                ? "bg-red-500 text-white"
                                : "bg-yellow-500 text-white"
                            }`}
                          >
                            {section.status || "Pending"}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold">Remarks:</span> {section.remarks || "No remarks yet"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
