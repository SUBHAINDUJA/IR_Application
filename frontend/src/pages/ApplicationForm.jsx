import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, CheckCircle, Circle } from "lucide-react";

const today = new Date();
const formattedToday = today.toISOString().split("T")[0];

const ApplicationForm = () => {
  const [formData, setFormData] = useState({
    appType: "",
    subAppType: "",
    companyName: "",
    location: "",
    noOfDays: "",
    fromDate: "",
    toDate: "",
    appliedThrough: "",
    placementPerson: "",
    irPerson: "",
    paymentOpt: "",
    technology: "",
    purpose: "",
    alumniName: "",
    alumniBatch: "",
    alumniDept: "",
    alumniDesignation: "",
    alumniEmail: "",
    alumniMobile: "",
  });

  const [faculty, setFaculty] = useState(null);
  const [activeSection, setActiveSection] = useState(0);
  const [completedSections, setCompletedSections] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setFaculty(user);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleSection = (index) => {
    setActiveSection(activeSection === index ? -1 : index);
  };

  const isSectionComplete = (sectionIndex) => {
    switch (sectionIndex) {
      case 0: // Basic Information
        return formData.appType && formData.companyName && formData.location;
      case 1: // Duration
        return formData.noOfDays && formData.fromDate && formData.toDate;
      case 2: // Application Details
        return formData.appliedThrough && 
          (formData.appliedThrough !== 'Placement' || formData.placementPerson) &&
          (formData.appliedThrough !== 'IR' || formData.irPerson);
      case 3: // Alumni Details (only if Alumni selected)
        if (formData.appliedThrough !== 'Alumni') return true;
        return formData.alumniName && formData.alumniBatch && formData.alumniDept && 
               formData.alumniDesignation && formData.alumniEmail && formData.alumniMobile;
      case 4: // Additional Details
        return formData.paymentOpt && formData.technology && formData.purpose;
      default:
        return false;
    }
  };

  const getProgress = () => {
    const totalSections = formData.appliedThrough === 'Alumni' ? 5 : 4;
    const completed = [0, 1, 2, 3, 4].filter(i => isSectionComplete(i)).length;
    return Math.round((completed / totalSections) * 100);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!faculty) {
      Swal.fire("Error", "User not logged in", "error");
      return;
    }

    const from = new Date(formData.fromDate);
    const to = new Date(formData.toDate);

    const diffDays = Math.floor((to - from) / (1000 * 60 * 60 * 24)) + 1;

    if (diffDays !== parseInt(formData.noOfDays, 10)) {
      Swal.fire(
        "Invalid Days",
        `No. of Days must be ${diffDays} (based on From-To dates).`,
        "error"
      );
      return;
    }

    try {
      const dataToSend = { ...formData, faculty_id: faculty.id };

      await axios.post("http://localhost:5000/api/applications", dataToSend);

      Swal.fire({
        icon: "success",
        title: "Submitted Successfully",
        text: "Your application has been recorded.",
        timer: 2000,
        showConfirmButton: false,
      });

      setTimeout(() => {
        navigate("/faculty-dashboard");
      }, 2000);
    } catch (err) {
      console.error("Error submitting:", err);
      Swal.fire(
        "Error",
        err.response?.data?.error || "Failed to submit application",
        "error"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-green-500 to-green-700 text-white flex flex-col md:flex-row justify-between items-center px-4 md:px-6 py-4 shadow-md">
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">Faculty Application Portal</h1>
        <div className="flex gap-2 md:gap-3">
          <button
            onClick={() => navigate("/faculty")}
            className="px-3 md:px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow text-sm md:text-base transition"
          >
            Back
          </button>
          <button
            onClick={handleLogout}
            className="px-3 md:px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow text-sm md:text-base transition"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Faculty Info */}
      <div className="flex justify-center mt-4 md:mt-6 px-4">
        <div className="bg-white border border-gray-200 shadow-md rounded-xl p-4 md:p-6 text-center w-full max-w-2xl">
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">{faculty?.name}</h3>
          <p className="text-sm md:text-base text-gray-600">{faculty?.designation}</p>
          <p className="text-sm md:text-base text-gray-500">Department: {faculty?.department}</p>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="flex justify-center mt-6 px-4">
        <div className="w-full max-w-3xl bg-white rounded-lg shadow-md p-4 md:p-6">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-base md:text-lg font-bold text-gray-800">Form Progress</h3>
            <span className="text-sm md:text-base font-semibold text-blue-600">{getProgress()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 md:h-4">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-700 h-3 md:h-4 rounded-full transition-all duration-500"
              style={{ width: `${getProgress()}%` }}
            ></div>
          </div>
          <p className="text-xs md:text-sm text-gray-500 mt-2">
            Complete all sections to submit your application
          </p>
        </div>
      </div>

      {/* Application Form */}
      <div className="flex justify-center mt-6 mb-10 px-4">
        <form
          className="bg-white shadow-lg rounded-2xl p-4 md:p-8 w-full max-w-3xl space-y-4"
          onSubmit={handleSubmit}
        >
          <h2 className="text-2xl md:text-3xl font-bold text-center text-pink-500 mb-4 md:mb-6">
            Application Form
          </h2>

          {/* Section 1: Basic Information */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection(0)}
              className="w-full flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition"
            >
              <div className="flex items-center gap-3">
                {isSectionComplete(0) ? (
                  <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
                )}
                <span className="text-base md:text-lg font-bold text-gray-800">
                  1. Basic Information
                </span>
              </div>
              {activeSection === 0 ? (
                <ChevronUp className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              ) : (
                <ChevronDown className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              )}
            </button>
            
            {activeSection === 0 && (
              <div className="p-4 space-y-4 bg-white">
                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">Application Type:</label>
                  <select
                    name="appType"
                    value={formData.appType}
                    onChange={handleChange}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  >
                    <option value="">Select</option>
                    <option value="Industry Know How">Industry Know How</option>
                    <option value="Industrial Visit">Industrial Visit</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">
                    Company/Organization Name:
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">Location:</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Duration */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection(1)}
              className="w-full flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition"
            >
              <div className="flex items-center gap-3">
                {isSectionComplete(1) ? (
                  <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
                )}
                <span className="text-base md:text-lg font-bold text-gray-800">
                  2. Duration Details
                </span>
              </div>
              {activeSection === 1 ? (
                <ChevronUp className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              ) : (
                <ChevronDown className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              )}
            </button>
            
            {activeSection === 1 && (
              <div className="p-4 space-y-4 bg-white">
                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">No. of Days:</label>
                  <input
                    type="number"
                    name="noOfDays"
                    value={formData.noOfDays}
                    onChange={handleChange}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">From Date:</label>
                  <input
                    type="date"
                    name="fromDate"
                    value={formData.fromDate}
                    onChange={handleChange}
                    min={formattedToday}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">To Date:</label>
                  <input
                    type="date"
                    name="toDate"
                    value={formData.toDate}
                    onChange={handleChange}
                    min={formData.fromDate || formattedToday}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Application Details */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection(2)}
              className="w-full flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition"
            >
              <div className="flex items-center gap-3">
                {isSectionComplete(2) ? (
                  <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
                )}
                <span className="text-base md:text-lg font-bold text-gray-800">
                  3. Application Details
                </span>
              </div>
              {activeSection === 2 ? (
                <ChevronUp className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              ) : (
                <ChevronDown className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              )}
            </button>
            
            {activeSection === 2 && (
              <div className="p-4 space-y-4 bg-white">
                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">Applied Through:</label>
                  <select
                    name="appliedThrough"
                    value={formData.appliedThrough}
                    onChange={handleChange}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  >
                    <option value="">Select</option>
                    <option value="Self">Self</option>
                    <option value="Dept">Dept</option>
                    <option value="Placement">Placement</option>
                    <option value="Alumni">Alumni</option>
                    <option value="IR">IR</option>
                  </select>
                </div>

                {formData.appliedThrough === "Placement" && (
                  <div>
                    <label className="block font-semibold mb-1 text-sm md:text-base">
                      Placement Person:
                    </label>
                    <select
                      name="placementPerson"
                      value={formData.placementPerson}
                      onChange={handleChange}
                      className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                      required
                    >
                      <option value="">Select</option>
                      <option value="Dr.V.Manimaran Asso.Professor/IT">Dr.V.Manimaran Asso.Professor/IT</option>
                      <option value="Dr.D.Vigneshkumar Asso.Professor/MECH">Dr.D.Vigneshkumar Asso.Professor/MECH</option>
                      <option value="Mr.M.Satishkumar AP(SG)/ECE">Mr.M.Satishkumar AP(SG)/ECE</option>
                    </select>
                  </div>
                )}

                {formData.appliedThrough === "IR" && (
                  <div>
                    <label className="block font-semibold mb-1 text-sm md:text-base">IR Person:</label>
                    <select
                      name="irPerson"
                      value={formData.irPerson}
                      onChange={handleChange}
                      className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                      required
                    >
                      <option value="">Select</option>
                      <option value="Dr.K.G.Srinivasagan, Prof.&Head/IT">Dr.K.G.Srinivasagan, Prof.&Head/IT</option>
                      <option value="Dr.I.Padmanaban, Prof.&Head/CIVIL">Dr.I.Padmanaban, Prof.&Head/CIVIL</option>
                      <option value="Dr.V.Suresh,Asso.Prof/ECE-(HACKATHONS)">Dr.V.Suresh,Asso.Prof/ECE-(HACKATHONS)</option>
                      <option value="Mr.K.Karthikkumar,AP(SG)/EEE">Mr.K.Karthikkumar,AP(SG)/EEE</option>
                      <option value="Mr.S.Gangadhara T Venkadesh, Instructor">Mr.S.Gangadhara T Venkadesh, Instructor</option>
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 4: Alumni Details (conditional) */}
          {formData.appliedThrough === "Alumni" && (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection(3)}
                className="w-full flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition"
              >
                <div className="flex items-center gap-3">
                  {isSectionComplete(3) ? (
                    <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
                  ) : (
                    <Circle className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
                  )}
                  <span className="text-base md:text-lg font-bold text-gray-800">
                    4. Alumni Details
                  </span>
                </div>
                {activeSection === 3 ? (
                  <ChevronUp className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
                )}
              </button>
              
              {activeSection === 3 && (
                <div className="p-4 space-y-4 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1 text-sm md:text-base">Name:</label>
                      <input
                        type="text"
                        name="alumniName"
                        value={formData.alumniName}
                        onChange={handleChange}
                        className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1 text-sm md:text-base">Batch:</label>
                      <input
                        type="text"
                        name="alumniBatch"
                        value={formData.alumniBatch}
                        onChange={handleChange}
                        className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1 text-sm md:text-base">Department:</label>
                      <input
                        type="text"
                        name="alumniDept"
                        value={formData.alumniDept}
                        onChange={handleChange}
                        className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1 text-sm md:text-base">Designation:</label>
                      <input
                        type="text"
                        name="alumniDesignation"
                        value={formData.alumniDesignation}
                        onChange={handleChange}
                        className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1 text-sm md:text-base">Email:</label>
                      <input
                        type="email"
                        name="alumniEmail"
                        value={formData.alumniEmail}
                        onChange={handleChange}
                        className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1 text-sm md:text-base">Mobile No:</label>
                      <input
                        type="text"
                        name="alumniMobile"
                        value={formData.alumniMobile}
                        onChange={handleChange}
                        className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Section 5: Additional Details */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection(4)}
              className="w-full flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition"
            >
              <div className="flex items-center gap-3">
                {isSectionComplete(4) ? (
                  <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
                )}
                <span className="text-base md:text-lg font-bold text-gray-800">
                  {formData.appliedThrough === 'Alumni' ? '5' : '4'}. Additional Details
                </span>
              </div>
              {activeSection === 4 ? (
                <ChevronUp className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              ) : (
                <ChevronDown className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
              )}
            </button>
            
            {activeSection === 4 && (
              <div className="p-4 space-y-4 bg-white">
                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">Payment Option:</label>
                  <select
                    name="paymentOpt"
                    value={formData.paymentOpt}
                    onChange={handleChange}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  >
                    <option value="">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">Technology:</label>
                  <input
                    type="text"
                    name="technology"
                    value={formData.technology}
                    onChange={handleChange}
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-sm md:text-base">Purpose:</label>
                  <textarea
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleChange}
                    rows="4"
                    className="w-full border border-blue-400 p-2 md:p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                    required
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 md:py-4 mt-6 rounded-lg bg-gradient-to-r from-green-400 to-teal-500 text-white font-semibold text-base md:text-lg shadow-lg hover:scale-105 hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={getProgress() < 100}
          >
            {getProgress() < 100 ? `Complete Form (${getProgress()}%)` : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplicationForm;
