import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, CheckCircle, Circle, User, Trophy, MapPin, Calendar, Upload } from "lucide-react";

export default function StudentHackCertificate() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    student_id: 0,
    name: "",
    department: "",
    year: "",
    college_name: "",
    event_name: "",
    location: "",
    from_date: "",
    to_date: "",
    achievement: "Participation",
  });
  const [certificate, setCertificate] = useState(null);
  const [student, setStudent] = useState(null);
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setStudent(user);
      setFormData((prev) => ({
        ...prev,
        student_id: user.id || 0,
        name: user.name || "",
        department: user.department || "",
      }));
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setCertificate(e.target.files[0]);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const toggleSection = (index) => {
    setActiveSection(activeSection === index ? -1 : index);
  };

  const isSectionComplete = (sectionIndex) => {
    switch (sectionIndex) {
      case 0: // Personal Info
        return formData.name && formData.department && formData.year && formData.college_name;
      case 1: // Event Details
        return formData.event_name && formData.location && formData.achievement;
      case 2: // Dates & Certificate
        return formData.from_date && formData.to_date && certificate;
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
    if (!student) {
      Swal.fire("Error", "User not logged in", "error");
      return;
    }

    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    if (certificate) data.append("certificate", certificate);

    try {
      await axios.post("http://localhost:5000/api/student-certificates", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Swal.fire({
        icon: "success",
        title: "Submitted Successfully",
        text: "Your certificate has been recorded.",
        timer: 2000,
        showConfirmButton: false,
      });

      setTimeout(() => {
        navigate("/student/hackathon");
      }, 2000);
    } catch (err) {
      console.error(err);
      Swal.fire(
        "Error",
        err.response?.data?.error || "Failed to submit certificate",
        "error"
      );
    }
  };

  if (!student) return <p>Loading...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex justify-between items-center px-6 py-4 shadow-lg">
        <h1 className="text-xl font-bold">Hackathon Certificate Submission</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/student/hackathon")}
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Student Info */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">{student.name}</h3>
          <p className="text-gray-600 text-sm md:text-base">{student.regno}</p>
          <p className="text-gray-500 text-sm md:text-base">Department: {student.department}</p>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Form Progress</span>
            <span className="text-sm font-bold text-blue-600">{getProgress()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${getProgress()}%` }}
            ></div>
          </div>
        </div>

        {/* Certificate Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Section 1: Personal Information */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleSection(0)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-800 text-sm md:text-base">Personal Information</span>
              </div>
              <div className="flex items-center gap-3">
                {isSectionComplete(0) ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300" />
                )}
                {activeSection === 0 ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </div>
            </button>

            {activeSection === 0 && (
              <div className="px-6 py-6 border-t border-gray-100 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      readOnly
                      className="w-full border border-gray-300 p-3 rounded-lg bg-gray-100 text-gray-600 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      readOnly
                      className="w-full border border-gray-300 p-3 rounded-lg bg-gray-100 text-gray-600 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
                    <input
                      type="text"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      placeholder="Enter your year"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">College Name *</label>
                    <input
                      type="text"
                      name="college_name"
                      value={formData.college_name}
                      onChange={handleChange}
                      placeholder="Enter college name"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Event Details */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleSection(1)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Trophy className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-800 text-sm md:text-base">Event Details</span>
              </div>
              <div className="flex items-center gap-3">
                {isSectionComplete(1) ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300" />
                )}
                {activeSection === 1 ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </div>
            </button>

            {activeSection === 1 && (
              <div className="px-6 py-6 border-t border-gray-100 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Name *</label>
                    <input
                      type="text"
                      name="event_name"
                      value={formData.event_name}
                      onChange={handleChange}
                      placeholder="Enter event name"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter location"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Achievement *</label>
                    <select
                      name="achievement"
                      value={formData.achievement}
                      onChange={handleChange}
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    >
                      <option>Winner</option>
                      <option>Runner Up</option>
                      <option>Third Prize</option>
                      <option>Consolation Prize</option>
                      <option>Participation</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Dates & Certificate Upload */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleSection(2)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-800 text-sm md:text-base">Dates & Certificate Upload</span>
              </div>
              <div className="flex items-center gap-3">
                {isSectionComplete(2) ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300" />
                )}
                {activeSection === 2 ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </div>
            </button>

            {activeSection === 2 && (
              <div className="px-6 py-6 border-t border-gray-100 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">From Date *</label>
                    <input
                      type="date"
                      name="from_date"
                      value={formData.from_date}
                      onChange={handleChange}
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">To Date *</label>
                    <input
                      type="date"
                      name="to_date"
                      value={formData.to_date}
                      onChange={handleChange}
                      min={formData.from_date}
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload Certificate *</label>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {certificate && (
                      <p className="mt-2 text-sm text-green-600">
                        ✓ Selected: {certificate.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <button
              type="submit"
              disabled={getProgress() !== 100}
              className={`w-full py-4 rounded-lg font-semibold text-white text-base md:text-lg transition-all duration-300 ${
                getProgress() === 100
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  : "bg-gray-300 cursor-not-allowed"
              }`}
            >
              {getProgress() === 100 ? "🚀 Submit Certificate" : `Complete Form to Submit (${getProgress()}%)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
