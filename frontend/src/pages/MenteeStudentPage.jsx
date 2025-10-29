import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { User, Building, Calendar, Award, FileText } from "lucide-react";

function MenteeStudentPage() {
  const [student, setStudent] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      navigate("/student-login");
      return;
    }
    setStudent(user);

    // Fetch student's applications
    const fetchApplications = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/student-applications/student/${user.id}`
        );
        setApplications(res.data);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch applications", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      Approved: "bg-green-500 text-white",
      Rejected: "bg-red-500 text-white",
      Pending: "bg-yellow-500 text-white",
    };
    return statusMap[status] || "bg-gray-500 text-white";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex justify-between items-center px-6 py-4 shadow-lg">
        <h1 className="text-xl font-bold">My Mentee Status</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/student-dashboard")}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow backdrop-blur-sm transition-colors"
          >
            Back
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Student Info */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <User className="w-12 h-12 text-blue-600" />
            <div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-800">{student?.name}</h3>
              <p className="text-gray-600 text-sm md:text-base">{student?.regno}</p>
              <p className="text-gray-500 text-sm md:text-base">Department: {student?.department}</p>
            </div>
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            My Applications & Mentee Status
          </h2>

          {applications.length === 0 ? (
            <div className="text-center py-12">
              <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No applications found</p>
              <p className="text-gray-400 text-sm mt-2">
                Submit an internship application to see your mentee status
              </p>
              <button
                onClick={() => navigate("/student/application")}
                className="mt-6 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                Apply for Internship
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow bg-gradient-to-r from-gray-50 to-white"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Company Info */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Building className="w-5 h-5 text-blue-600" />
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {app.company_name}
                        </h3>
                      </div>
                      <p className="text-sm text-gray-600">Location: {app.location}</p>
                      <p className="text-sm text-gray-600">Mode: {app.mode}</p>
                    </div>

                    {/* Duration */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-5 h-5 text-purple-600" />
                        <h4 className="font-semibold text-gray-800">Duration</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        {app.no_of_month} month(s)
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(app.start_date).toLocaleDateString()} -{" "}
                        {new Date(app.end_date).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Mentor Info */}
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2">Mentor Details</h4>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Tutor:</span> {app.tutor || "Not Assigned"}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Mentor:</span> {app.mentor_name || "Not Assigned"}
                      </p>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Dept:</span> {app.mentor_department || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Status Badges */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="font-semibold text-gray-800 mb-3">Approval Status:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm">
                        <span className="text-sm font-medium text-gray-700">Tutor:</span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                            app.tutor_status || "Pending"
                          )}`}
                        >
                          {app.tutor_status || "Pending"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm">
                        <span className="text-sm font-medium text-gray-700">HOD:</span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                            app.hod_status || "Pending"
                          )}`}
                        >
                          {app.hod_status || "Pending"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm">
                        <span className="text-sm font-medium text-gray-700">IR:</span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                            app.ir_status || "Pending"
                          )}`}
                        >
                          {app.ir_status || "Pending"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Additional Details */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Technology:</span>
                        <p className="text-gray-600">{app.technology}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Verticals:</span>
                        <p className="text-gray-600">{app.verticals}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">CGPA:</span>
                        <p className="text-gray-600">{app.cgpa}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Stipend:</span>
                        <p className="text-gray-600">
                          {app.stipend === "Yes" ? `₹${app.payment}` : "No"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MenteeStudentPage;
