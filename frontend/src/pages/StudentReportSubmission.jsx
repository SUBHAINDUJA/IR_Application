import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { ChevronDown, ChevronUp, CheckCircle, Circle, FileText, Upload, Calendar } from "lucide-react";

const StudentReportSubmission = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [persons, setPersons] = useState([
    { name: "", email: "", mobile: "", company: "", designation: "" },
  ]);
  const [reportFile, setReportFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      Swal.fire("Error", "Please login first", "error");
      navigate("/student-login");
      return;
    }
    
    if (user) {
      axios
        .get(`http://localhost:5000/api/student/report-data/${user.id}`)
        .then((res) => {
          console.log("Fetched student applications:", res.data.applications);
          setStudent(res.data.student);

          if (res.data.applications.length > 0) {
            const sortedApps = res.data.applications.sort(
              (a, b) => new Date(b.fromDate) - new Date(a.fromDate)
            );
            setApplications(sortedApps);
            setSelectedApp(sortedApps[0]);
          } else {
            setApplications([]);
            setSelectedApp(null);
          }
        })
        .catch((err) => {
          console.error("Error fetching student report data:", err);
          Swal.fire("Error", "Failed to fetch report data", "error");
        });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const addPerson = () => {
    setPersons([
      ...persons,
      { name: "", email: "", mobile: "", company: "", designation: "" },
    ]);
  };

  const removePerson = (index) => {
    setPersons(persons.filter((_, i) => i !== index));
  };

  const handlePersonChange = (index, field, value) => {
    const updated = [...persons];
    updated[index][field] = value;
    setPersons(updated);
  };

  const toggleSection = (index) => {
    setActiveSection(activeSection === index ? -1 : index);
  };

  const isSectionComplete = (sectionIndex) => {
    switch (sectionIndex) {
      case 0: // Application Selection
        return selectedApp !== null;
      case 1: // Contact Persons
        return persons.every(p => p.name && p.email && p.mobile && p.company && p.designation);
      case 2: // Report Upload
        return reportFile !== null;
      default:
        return false;
    }
  };

  const getProgress = () => {
    const totalSections = 3;
    const completed = [0, 1, 2].filter(i => isSectionComplete(i)).length;
    return Math.round((completed / totalSections) * 100);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedApp) {
      Swal.fire("Error", "Please select an application", "error");
      return;
    }

    if (!reportFile) {
      Swal.fire("Error", "Please upload a report file", "error");
      return;
    }

    const invalidPerson = persons.some(
      (p) => !p.name || !p.email || !p.mobile || !p.company || !p.designation
    );

    if (invalidPerson) {
      Swal.fire("Error", "Please fill all contact person details", "error");
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("studentId", student.id);
    formData.append("applicationId", selectedApp.id);
    formData.append("persons", JSON.stringify(persons));
    formData.append("reportFile", reportFile);

    try {
      await axios.post("http://localhost:5000/api/student/submit-report", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Swal.fire("Success", "Report submitted successfully!", "success");
      navigate("/studentdashboard");
    } catch (error) {
      console.error("Error submitting report:", error);
      Swal.fire("Error", error.response?.data?.message || "Failed to submit report", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const sections = [
    {
      title: "Application Selection",
      icon: FileText,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Select Application
            </label>
            <select
              value={selectedApp?.id || ""}
              onChange={(e) => {
                const app = applications.find((a) => a.id === parseInt(e.target.value));
                setSelectedApp(app);
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base"
            >
              <option value="">-- Select Application --</option>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.companyName} ({app.appType}) - From:{" "}
                  {new Date(app.fromDate).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>

          {selectedApp && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2 text-sm md:text-base">Selected Application Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <p><span className="font-medium">Company:</span> {selectedApp.companyName}</p>
                <p><span className="font-medium">Type:</span> {selectedApp.appType}</p>
                <p><span className="font-medium">Location:</span> {selectedApp.location}</p>
                <p><span className="font-medium">Duration:</span> {selectedApp.noOfDays} days</p>
                <p><span className="font-medium">From:</span> {new Date(selectedApp.fromDate).toLocaleDateString()}</p>
                <p><span className="font-medium">To:</span> {new Date(selectedApp.toDate).toLocaleDateString()}</p>
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Contact Persons Details",
      icon: Upload,
      fields: (
        <div className="space-y-4">
          {persons.map((person, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-gray-800 text-sm md:text-base">Person {index + 1}</h4>
                {persons.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePerson(index)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={person.name}
                    onChange={(e) => handlePersonChange(index, "name", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Full Name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    value={person.email}
                    onChange={(e) => handlePersonChange(index, "email", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mobile *</label>
                  <input
                    type="tel"
                    value={person.mobile}
                    onChange={(e) => handlePersonChange(index, "mobile", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="10-digit mobile number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
                  <input
                    type="text"
                    value={person.company}
                    onChange={(e) => handlePersonChange(index, "company", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Company Name"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Designation *</label>
                  <input
                    type="text"
                    value={person.designation}
                    onChange={(e) => handlePersonChange(index, "designation", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    placeholder="Job Title"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addPerson}
            className="w-full md:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            + Add Another Person
          </button>
        </div>
      ),
    },
    {
      title: "Report Upload",
      icon: Calendar,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Upload Final Report (PDF) *
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setReportFile(e.target.files[0])}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {reportFile && (
              <p className="mt-2 text-sm text-green-600">
                ✓ Selected: {reportFile.name}
              </p>
            )}
          </div>
        </div>
      ),
    },
  ];

  if (!student) {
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-500 to-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold">Report Submission</h1>
              <p className="text-blue-100 text-sm mt-1">Submit your final internship report</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium">{student.name}</p>
                <p className="text-xs text-blue-100">{student.regNo}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium backdrop-blur-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Form Progress</span>
            <span className="text-sm font-bold text-blue-600">{getProgress()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-700 h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${getProgress()}%` }}
            ></div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {sections.map((section, index) => {
            const Icon = section.icon;
            const isComplete = isSectionComplete(index);
            const isActive = activeSection === index;

            return (
              <div
                key={index}
                className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(index)}
                  className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-gray-800 text-sm md:text-base">{section.title}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {isComplete ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300" />
                    )}
                    {isActive ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                </button>

                {isActive && (
                  <div className="px-6 py-6 border-t border-gray-100 bg-white">
                    {section.fields}
                  </div>
                )}
              </div>
            );
          })}

          {/* Submit Button */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <button
              type="submit"
              disabled={getProgress() !== 100 || isSubmitting}
              className={`w-full py-4 rounded-lg font-semibold text-white text-base md:text-lg transition-all duration-300 ${
                getProgress() === 100 && !isSubmitting
                  ? "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  : "bg-gray-300 cursor-not-allowed"
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Submitting...
                </span>
              ) : getProgress() === 100 ? (
                "Submit Report"
              ) : (
                `Complete Form to Submit (${getProgress()}%)`
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default StudentReportSubmission;
