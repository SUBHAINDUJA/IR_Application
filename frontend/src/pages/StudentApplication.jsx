import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, CheckCircle, Circle, User, Building, Calendar, DollarSign, BookOpen } from "lucide-react";

export default function StudentApplication() {
  const today = new Date();
const minDate = today.toISOString().split("T")[0]; 
  const [student, setStudent] = useState(null);
  const [facultyList, setFacultyList] = useState([]);
  const [formData, setFormData] = useState({
    fullname: "",
    department: "",
    year: "",
    semester: "",
    company_name: "",
    location: "",
    no_of_month: "",
    start_date: "",
    end_date: "",
    mode: "",
    stipend: "",
    payment: "",
    verticals: "",
    cgpa: "",
    technology: "",
    tutor: "",
    mentor_department: "",
    mentor_name: "",
  });

  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setStudent(user);
      setFormData((prev) => ({
        ...prev,
        fullname: user.name,
        department: user.department,
      }));
      fetchFaculty(user.department);
    }
  }, []);

  const fetchFaculty = async (department) => {
    try {
      const res = await axios.get(
  `http://localhost:5000/api/faculty/by-department/${department}`
);

      setFacultyList(res.data);
    } catch (err) {
      console.error("Error fetching faculty:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

const validateDates = () => {
  const start = new Date(formData.start_date);
  const end = new Date(formData.end_date);
  const months = parseInt(formData.no_of_month);

  // Calculate expected end date by adding months
  const expectedEnd = new Date(start);
  expectedEnd.setMonth(expectedEnd.getMonth() + months);

  // The end date can be same day of the month
  const isValid =
    expectedEnd.getFullYear() === end.getFullYear() &&
    expectedEnd.getMonth() === end.getMonth() &&
    expectedEnd.getDate() === end.getDate();

  return isValid;
};


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateDates()) {
      Swal.fire(
        "Error",
        "No. of months does not match start & end dates",
        "error"
      );
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/student-applications", {
        student_id: student.id,
        ...formData,
      });
      Swal.fire(
        "Success",
        "Application submitted successfully",
        "success"
      );
      navigate("/student-dashboard");
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.error || "Something went wrong",
        "error"
      );
    }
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
        return formData.fullname && formData.department && formData.year && formData.semester;
      case 1: // Company Details
        return formData.company_name && formData.location && formData.mode;
      case 2: // Duration & Dates
        return formData.no_of_month && formData.start_date && formData.end_date;
      case 3: // Payment & Academic
        return formData.stipend && formData.payment && formData.cgpa && formData.verticals;
      case 4: // Mentorship
        return formData.technology && formData.tutor && formData.mentor_department && formData.mentor_name;
      default:
        return false;
    }
  };

  const getProgress = () => {
    const totalSections = 5;
    const completed = [0, 1, 2, 3, 4].filter(i => isSectionComplete(i)).length;
    return Math.round((completed / totalSections) * 100);
  };

  if (!student) return <p>Loading...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex justify-between items-center px-6 py-4 shadow-lg">
        <h1 className="text-xl font-bold">Student Application</h1>
        <div className="flex gap-3">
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Student Info */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">{student?.name}</h3>
          <p className="text-gray-600 text-sm md:text-base">Department: {student?.department}</p>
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

        {/* Application Form */}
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                    <input
                      name="fullname"
                      value={formData.fullname}
                      readOnly
                      className="w-full border border-gray-300 p-3 rounded-lg bg-gray-100 text-gray-600 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                    <input
                      name="department"
                      value={formData.department}
                      readOnly
                      className="w-full border border-gray-300 p-3 rounded-lg bg-gray-100 text-gray-600 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
                    <select
                      name="year"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.year}
                      required
                    >
                      <option value="">Select Year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Semester *</label>
                    <select
                      name="semester"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.semester}
                      required
                    >
                      <option value="">Select Semester</option>
                      <option value="1">Semester 1</option>
                      <option value="2">Semester 2</option>
                      <option value="3">Semester 3</option>
                      <option value="4">Semester 4</option>
                      <option value="5">Semester 5</option>
                      <option value="6">Semester 6</option>
                      <option value="7">Semester 7</option>
                      <option value="8">Semester 8</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Company Details */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleSection(1)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Building className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-800 text-sm md:text-base">Company Details</span>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                    <input
                      name="company_name"
                      placeholder="Company Name"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.company_name}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                    <input
                      name="location"
                      placeholder="Location"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.location}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mode *</label>
                    <select
                      name="mode"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.mode}
                    >
                      <option value="">Select Mode</option>
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Duration & Dates */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleSection(2)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-800 text-sm md:text-base">Duration & Dates</span>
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">No. of Months *</label>
                    <input
                      type="number"
                      name="no_of_month"
                      placeholder="No. of Months"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.no_of_month}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                    <input
                      type="date"
                      name="start_date"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.start_date}
                      min={minDate}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                    <input
                      type="date"
                      name="end_date"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.end_date}
                      min={formData.start_date || minDate}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Payment & Academic */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleSection(3)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-800 text-sm md:text-base">Payment & Academic Details</span>
              </div>
              <div className="flex items-center gap-3">
                {isSectionComplete(3) ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300" />
                )}
                {activeSection === 3 ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </div>
            </button>

            {activeSection === 3 && (
              <div className="px-6 py-6 border-t border-gray-100 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Stipend *</label>
                    <div className="flex gap-6">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="stipend"
                          value="Yes"
                          onChange={handleChange}
                          checked={formData.stipend === "Yes"}
                          className="mr-2 w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm">Yes</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="stipend"
                          value="No"
                          onChange={handleChange}
                          checked={formData.stipend === "No"}
                          className="mr-2 w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm">No</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment Amount *</label>
                    <input
                      type="number"
                      step="0.01"
                      name="payment"
                      placeholder="Payment"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.payment}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CGPA *</label>
                    <input
                      type="number"
                      step="0.01"
                      name="cgpa"
                      placeholder="CGPA"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.cgpa}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Verticals *</label>
                    <input
                      name="verticals"
                      placeholder="Verticals"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.verticals}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 5: Mentorship */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleSection(4)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-purple-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-800 text-sm md:text-base">Mentorship Details</span>
              </div>
              <div className="flex items-center gap-3">
                {isSectionComplete(4) ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-300" />
                )}
                {activeSection === 4 ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </div>
            </button>

            {activeSection === 4 && (
              <div className="px-6 py-6 border-t border-gray-100 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Technology *</label>
                    <input
                      name="technology"
                      placeholder="Technology"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.technology}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tutor *</label>
                    <select
                      name="tutor"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.tutor}
                    >
                      <option value="">Select Tutor</option>
                      {facultyList.map((fac) => (
                        <option key={fac.id} value={fac.name}>
                          {fac.name} ({fac.designation})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mentor Department *</label>
                    <select
                      name="mentor_department"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.mentor_department}
                    >
                      <option value="">Select Mentor Department</option>
                      <option value="IT">IT</option>
                      <option value="CSE">CSE</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                      <option value="MECH">MECH</option>
                      <option value="CIVIL">CIVIL</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mentor Name *</label>
                    <input
                      name="mentor_name"
                      placeholder="Mentor Name"
                      className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={formData.mentor_name}
                    />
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
              {getProgress() === 100 ? "Submit Application" : `Complete Form to Submit (${getProgress()}%)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}