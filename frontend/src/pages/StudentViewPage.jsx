import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { Building2, CalendarDays, GraduationCap, UserCheck, ChevronDown, ChevronUp, CheckCircle, Circle, User, Briefcase } from "lucide-react";

export default function StudentViewPage() {
  const [applications, setApplications] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedApp, setExpandedApp] = useState(null);
  const [activeSections, setActiveSections] = useState({});
  const navigate = useNavigate();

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
        `http://localhost:5000/api/student-applications/student/${storedUser.id}`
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
    navigate("/student/internship");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toISOString().split("T")[0];
  };

  const toggleSection = (appId, sectionIndex) => {
    const key = `${appId}-${sectionIndex}`;
    setActiveSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const isSectionActive = (appId, sectionIndex) => {
    return activeSections[`${appId}-${sectionIndex}`] || false;
  };

  const toggleApp = (appId) => {
    setExpandedApp(expandedApp === appId ? null : appId);
    // Reset all sections when collapsing
    if (expandedApp === appId) {
      const newActiveSections = {};
      Object.keys(activeSections).forEach(key => {
        if (!key.startsWith(`${appId}-`)) {
          newActiveSections[key] = activeSections[key];
        }
      });
      setActiveSections(newActiveSections);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 text-xl font-semibold">
        Loading applications...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex flex-col md:flex-row justify-between items-center px-4 md:px-6 py-4 shadow-md">
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">My Internship Applications</h1>
        <div className="flex gap-3">
          <button
            onClick={handleBack}
            className="px-3 md:px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow transition"
          >
            Back
          </button>
          <button
            onClick={handleLogout}
            className="px-3 md:px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Student Info */}
      {student && (
        <div className="flex justify-center mt-4 md:mt-6 px-4">
          <div className="bg-white/90 border border-gray-300 shadow-md rounded-xl p-4 md:p-6 text-center w-full max-w-2xl hover:shadow-lg hover:scale-[1.01] transition">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800">{student.name}</h2>
            <p className="text-sm md:text-base text-gray-500">Department: {student.department}</p>
          </div>
        </div>
      )}

      {/* Applications List */}
      <div className="flex flex-col items-center mt-6 md:mt-8 space-y-6 mb-6 md:mb-10 px-4">
        {applications.length === 0 ? (
          <div className="bg-white/80 rounded-xl shadow-md p-6 md:p-8 text-center w-full max-w-2xl">
            <p className="text-gray-500 text-base md:text-lg">
              No applications submitted yet.
            </p>
          </div>
        ) : (
          applications.map((app, index) => {
            const isExpanded = expandedApp === app.id;
            
            const sections = [
              {
                title: "Personal & Academic Info",
                icon: User,
                fields: [
                  { label: "Year", value: app.year },
                  { label: "CGPA", value: app.cgpa },
                  { label: "Technology", value: app.technology },
                  { label: "Verticals", value: app.verticals },
                ]
              },
              {
                title: "Company & Location Details",
                icon: Building2,
                fields: [
                  { label: "Company Name", value: app.company_name },
                  { label: "Location", value: app.location },
                  { label: "Mode", value: app.mode },
                  { label: "Stipend", value: app.stipend },
                  { label: "Payment", value: app.payment },
                ]
              },
              {
                title: "Mentor & Tutor Information",
                icon: UserCheck,
                fields: [
                  { label: "Tutor", value: app.tutor },
                  { label: "Mentor Name", value: app.mentor_name },
                  { label: "Mentor Department", value: app.mentor_department },
                ]
              },
              {
                title: "Internship Dates & Duration",
                icon: CalendarDays,
                fields: [
                  { label: "No. of Months", value: app.no_of_month },
                  { label: "Start Date", value: formatDate(app.start_date) },
                  { label: "End Date", value: formatDate(app.end_date) },
                ]
              },
              {
                title: "Approval Status & Remarks",
                icon: Briefcase,
                fields: [],
                customContent: (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                    {[
                      {
                        title: "Tutor",
                        status: app.tutor_status,
                        remarks: app.tutor_remarks,
                      },
                      {
                        title: "HOD",
                        status: app.hod_status,
                        remarks: app.hod_remarks,
                      },
                      {
                        title: "IR",
                        status: app.ir_status,
                        remarks: app.ir_remarks,
                      },
                    ].map((section, i) => (
                      <div
                        key={i}
                        className="bg-blue-50 rounded-lg shadow-sm p-3 md:p-4 border border-blue-200 hover:shadow-md transition"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-sm md:text-base font-semibold text-gray-800 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-blue-500" />
                            {section.title}
                          </h3>
                          <span
                            className={`px-2 py-1 rounded-lg font-bold text-xs ${
                              section.status === "Approved" ||
                              section.status === "Verified"
                                ? "bg-green-500 text-white"
                                : section.status === "Rejected"
                                ? "bg-red-500 text-white"
                                : "bg-orange-400 text-white"
                            }`}
                          >
                            {section.status || "Pending"}
                          </span>
                        </div>
                        <p className="text-xs md:text-sm text-gray-600">
                          <span className="font-medium">Remarks:</span>{" "}
                          {section.remarks || "No remarks yet"}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              }
            ];

            return (
              <div
                key={app.id}
                className="bg-white rounded-2xl shadow-lg w-full max-w-4xl overflow-hidden border border-gray-200 hover:shadow-xl transition"
              >
                {/* Application Header - Always Visible */}
                <button
                  onClick={() => toggleApp(app.id)}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white p-4 md:p-6 flex items-center justify-between hover:from-blue-600 hover:to-blue-800 transition"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 md:w-6 md:h-6" />
                    <div className="text-left">
                      <h2 className="text-lg md:text-xl font-bold">
                        {app.company_name || "Unnamed Company"}
                      </h2>
                      <p className="text-xs md:text-sm text-blue-100">
                        Application #{index + 1} • {app.mode || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden md:flex items-center gap-2 bg-white/20 px-3 py-1 rounded-lg">
                      <GraduationCap className="w-4 h-4" />
                      <span className="text-sm font-medium">Year {app.year}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 md:w-6 md:h-6" />
                    ) : (
                      <ChevronDown className="w-5 h-5 md:w-6 md:h-6" />
                    )}
                  </div>
                </button>

                {/* Collapsible Content */}
                {isExpanded && (
                  <div className="p-4 md:p-6 space-y-3 md:space-y-4">
                    {sections.map((section, sectionIndex) => {
                      const Icon = section.icon;
                      const isActive = isSectionActive(app.id, sectionIndex);

                      return (
                        <div key={sectionIndex} className="border border-gray-200 rounded-lg overflow-hidden">
                          <button
                            type="button"
                            onClick={() => toggleSection(app.id, sectionIndex)}
                            className={`w-full flex items-center justify-between p-3 md:p-4 text-left transition-colors ${
                              isActive
                                ? 'bg-gradient-to-r from-blue-500 to-blue-700 text-white'
                                : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Icon className="w-4 h-4 md:w-5 md:h-5" />
                              <span className="text-sm md:text-base font-semibold">{section.title}</span>
                            </div>
                            {isActive ? (
                              <ChevronUp className="w-4 h-4 md:w-5 md:h-5" />
                            ) : (
                              <ChevronDown className="w-4 h-4 md:w-5 md:h-5" />
                            )}
                          </button>

                          {isActive && (
                            <div className="p-3 md:p-4 bg-white">
                              {section.customContent ? (
                                section.customContent
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                                  {section.fields.map((field, idx) => (
                                    <div key={idx}>
                                      <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1 md:mb-2">
                                        {field.label}
                                      </label>
                                      <input
                                        type="text"
                                        value={field.value || "N/A"}
                                        disabled
                                        className="w-full border border-blue-300 p-2 md:p-3 rounded-md bg-blue-50 text-gray-800 text-sm md:text-base"
                                      />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
