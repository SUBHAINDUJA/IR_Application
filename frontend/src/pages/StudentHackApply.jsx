import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronDown, ChevronUp, CheckCircle, Circle, User, Users, Calendar, Code, Link as LinkIcon, UserCheck } from "lucide-react";

export default function StudentApplication() {
  const today = new Date();
const minDate = today.toISOString().split("T")[0];
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [eventInfo, setEventInfo] = useState({});
  const [facultyList, setFacultyList] = useState([]);
  const [teamSize, setTeamSize] = useState(0);
  const [teamMembers, setTeamMembers] = useState([]);
  const [activeSection, setActiveSection] = useState(0);
  const [formData, setFormData] = useState({
    fullname: "",
    department: "",
    year: "",
    college_name: "",
    location: "",
    no_of_days: "",
    from_date: "",
    to_date: "",
    accompany_person: "",
    accommodation: "No",
    event_name: "",
    event_link: "",
    vertical: "",
    dc: "",
    dt: "",
    programs_solved: "",
    medals_count: "",
    leetcode: "",
    github_link: "",
    ctf_problems: "",
    tutor: "",
  });

  const verticalOptions = [
    "Computational Intelligence",
    "Network Security",
    "Full Stack",
    "Business Analytics",
    "AR/VR",
    "AI in Industry",
    "Blockchain",
  ];

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      navigate("/student-login");
      return;
    }
    setStudent(user);
    setFormData((prev) => ({
      ...prev,
      fullname: user.name,
      department: user.department,
    }));

    axios
      .get(`http://localhost:5000/api/hackathon/${eventId}`)
      .then((res) => {
        setEventInfo(res.data);
        setFormData((prev) => ({
          ...prev,
          event_name: res.data.event_name,
          event_link: res.data.reg_link,
        }));
      })
      .catch((err) => console.error(err));

    axios
      .get(`http://localhost:5000/api/faculty/by-department/${user.department}`)
      .then((res) => setFacultyList(res.data))
      .catch((err) => console.error(err));
  }, [navigate, eventId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTeamSizeChange = (e) => {
    const size = parseInt(e.target.value) || 0;
    setTeamSize(size);
    const updated = Array.from({ length: size }, (_, i) => {
      return teamMembers[i] || { name: "", year: "", dept: "", email: "" };
    });
    setTeamMembers(updated);
  };

  const handleMemberChange = (index, field, value) => {
    const updated = [...teamMembers];
    updated[index][field] = value;
    setTeamMembers(updated);
  };

  const toggleSection = (index) => {
    setActiveSection(activeSection === index ? -1 : index);
  };

  const isSectionComplete = (sectionIndex) => {
    switch (sectionIndex) {
      case 0: // Personal Information
        return formData.fullname && formData.department && formData.year;
      case 1: // Team Details
        return teamSize >= 0 && teamMembers.every(m => m.name && m.year && m.dept && m.email);
      case 2: // Event & Project Info
        return formData.college_name && formData.event_name && formData.location && formData.no_of_days && formData.from_date && formData.to_date && formData.accompany_person && formData.vertical;
      case 3: // Technical Skills
        return formData.dc && formData.dt && formData.programs_solved && formData.medals_count && formData.leetcode;
      case 4: // Portfolio Links
        return formData.github_link;
      case 5: // Tutor Selection
        return formData.tutor;
      default:
        return false;
    }
  };

  const getProgress = () => {
    const totalSections = 6;
    const completed = [0, 1, 2, 3, 4, 5].filter(i => isSectionComplete(i)).length;
    return Math.round((completed / totalSections) * 100);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/student-hack-apply", {
        student_id: student.id,
        ...formData,
        teamMembers,
      });
      Swal.fire("Success", "Hackathon application submitted!", "success");
      navigate("/student/hackathon");
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.error || "Something went wrong",
        "error"
      );
    }
  };

  const handleBack = () => navigate("/student/hackathon");
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  if (!student) return <p>Loading...</p>;

  const sections = [
    {
      title: "Personal Information",
      icon: User,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              name="fullname"
              value={formData.fullname}
              readOnly
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md bg-gray-100 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Department
            </label>
            <input
              name="department"
              value={formData.department}
              readOnly
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md bg-gray-100 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Year <span className="text-red-500">*</span>
            </label>
            <input
              name="year"
              placeholder="Year (e.g., 2nd Year)"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )
    },
    {
      title: "Team Details",
      icon: Users,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Team Size (excluding you)
            </label>
            <input
              type="number"
              min="0"
              value={teamSize}
              onChange={handleTeamSizeChange}
              placeholder="Enter team size"
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {teamMembers.map((member, index) => (
            <div key={index} className="border border-gray-300 p-4 rounded-md bg-blue-50">
              <h4 className="font-semibold text-blue-700 mb-3">Team Member {index + 1}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={member.name}
                  onChange={(e) => handleMemberChange(index, "name", e.target.value)}
                  className="w-full border border-blue-300 p-2 rounded-md"
                  required
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={member.year}
                  onChange={(e) => handleMemberChange(index, "year", e.target.value)}
                  className="w-full border border-blue-300 p-2 rounded-md"
                  required
                />
                <input
                  type="text"
                  placeholder="Department"
                  value={member.dept}
                  onChange={(e) => handleMemberChange(index, "dept", e.target.value)}
                  className="w-full border border-blue-300 p-2 rounded-md"
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={member.email}
                  onChange={(e) => handleMemberChange(index, "email", e.target.value)}
                  className="w-full border border-blue-300 p-2 rounded-md"
                  required
                />
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      title: "Event & Project Information",
      icon: Calendar,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              College Name <span className="text-red-500">*</span>
            </label>
            <input
              name="college_name"
              placeholder="Participating College Name"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Event Name <span className="text-red-500">*</span>
            </label>
            <input
              name="event_name"
              placeholder="Participating Event Name"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Location <span className="text-red-500">*</span>
            </label>
            <input
              name="location"
              placeholder="Location"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Number of Days <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="no_of_days"
              placeholder="Number of Days"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
                From Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="from_date"
                onChange={handleChange}
                required
                className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
                min={minDate}
              />
            </div>
            <div>
              <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
                To Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="to_date"
                onChange={handleChange}
                required
                className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
                min={formData.from_date || minDate}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Accompanying Person <span className="text-red-500">*</span>
            </label>
            <input
              name="accompany_person"
              placeholder="Accompanying Person Name"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Accommodation Required
            </label>
            <select
              name="accommodation"
              onChange={handleChange}
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Vertical <span className="text-red-500">*</span>
            </label>
            <select
              name="vertical"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Vertical</option>
              {verticalOptions.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
      )
    },
    {
      title: "Technical Skills",
      icon: Code,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              DC <span className="text-red-500">*</span>
            </label>
            <input
              name="dc"
              placeholder="DC Score"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              DT <span className="text-red-500">*</span>
            </label>
            <input
              name="dt"
              placeholder="DT Score"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Programs Solved <span className="text-red-500">*</span>
            </label>
            <input
              name="programs_solved"
              placeholder="Number of Programs Solved"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Medals Count <span className="text-red-500">*</span>
            </label>
            <input
              name="medals_count"
              placeholder="Number of Medals Earned"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              LeetCode Problems Solved <span className="text-red-500">*</span>
            </label>
            <input
              name="leetcode"
              placeholder="Number of LeetCode Problems Solved"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              CTF Problems Solved (Optional)
            </label>
            <input
              name="ctf_problems"
              placeholder="Number of CTF Problems Solved"
              onChange={handleChange}
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )
    },
    {
      title: "Portfolio Links",
      icon: LinkIcon,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              GitHub Link <span className="text-red-500">*</span>
            </label>
            <input
              name="github_link"
              placeholder="https://github.com/yourusername"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )
    },
    {
      title: "Tutor Selection & Confirmation",
      icon: UserCheck,
      fields: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              Select Tutor <span className="text-red-500">*</span>
            </label>
            <select
              name="tutor"
              onChange={handleChange}
              required
              className="w-full border border-blue-400 p-2 md:p-3 rounded-md focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Tutor</option>
              {facultyList.map((fac) => (
                <option key={fac.id} value={fac.name}>
                  {fac.name} ({fac.designation})
                </option>
              ))}
            </select>
          </div>
          <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Review Your Application</h4>
            <p className="text-sm text-gray-600">
              Please review all sections before submitting. Ensure all required fields are filled accurately.
            </p>
            <div className="mt-3">
              <p className="text-sm font-medium">Progress: {getProgress()}%</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-700 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getProgress()}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex flex-col md:flex-row justify-between items-center px-4 md:px-6 py-4 shadow-md">
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">Hackathon Application Portal</h1>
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

      {/* Progress Bar */}
      <div className="bg-white shadow-sm py-3 px-4 md:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs md:text-sm font-medium text-gray-700">Application Progress</span>
            <span className="text-xs md:text-sm font-bold text-blue-600">{getProgress()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-700 h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Student Info */}
      <div className="flex justify-center mt-4 md:mt-6 px-4">
        <div className="bg-white/90 border border-gray-300 shadow-md rounded-xl p-4 md:p-6 text-center w-full max-w-2xl 
                        hover:shadow-lg hover:scale-[1.01] transition">
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">{student.name}</h3>
          <p className="text-sm md:text-base text-gray-500">{student.regno}</p>
          <p className="text-sm md:text-base text-gray-600">{student.department}</p>
        </div>
      </div>

      {/* Application Form */}
      <div className="flex justify-center mt-4 md:mt-8 mb-6 md:mb-10 px-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white/80 backdrop-blur-md border border-gray-300 shadow-md rounded-2xl p-4 md:p-8 w-full max-w-3xl space-y-4
                     hover:shadow-lg transition"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-center bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent mb-4 md:mb-6">
            Hackathon Application
          </h2>

          {sections.map((section, index) => {
            const Icon = section.icon;
            const isComplete = isSectionComplete(index);
            const isActive = activeSection === index;

            return (
              <div key={index} className="border border-gray-300 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleSection(index)}
                  className={`w-full flex items-center justify-between p-3 md:p-4 text-left transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-blue-700 text-white'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isComplete ? (
                      <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
                    ) : (
                      <Circle className="w-4 h-4 md:w-5 md:h-5" />
                    )}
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
                    {section.fields}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="submit"
            disabled={getProgress() < 100}
            className={`w-full py-3 mt-4 md:mt-6 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 text-white text-sm md:text-base font-semibold shadow-lg hover:from-blue-600 hover:to-blue-800 hover:scale-105 hover:shadow-xl transition ${
              getProgress() < 100 ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {getProgress() < 100 ? `Complete All Sections (${getProgress()}%)` : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
}
