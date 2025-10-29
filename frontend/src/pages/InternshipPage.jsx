import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";

function InternshipPage() {
  const [student, setStudent] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) setStudent(user);
    else navigate("/student-login");
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  if (!student) return <p className="text-center mt-20">Loading...</p>;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-100 text-black">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex flex-col md:flex-row justify-between items-center px-4 md:px-6 py-4 shadow-md relative">
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">Internship Portal</h1>

        <div className="flex items-center gap-4">
           <button
            onClick={() => navigate("/student-dashboard")}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow transition"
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

      {/* Main Container */}
      <div className="flex flex-col items-center justify-center flex-grow px-4">
        <div className="bg-white/90 backdrop-blur-md p-6 md:p-10 rounded-2xl border border-gray-300 shadow-md hover:shadow-xl hover:scale-[1.02] transition-transform duration-300 w-full max-w-3xl text-center mt-6">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent drop-shadow-lg">
            Internship Dashboard
          </h2>

          {/* Student Info Box */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 md:p-6 rounded-xl border border-blue-200 shadow-md hover:shadow-xl hover:scale-[1.02] transition-transform duration-300 mb-6 text-center">
            <h3 className="text-xl md:text-2xl font-bold text-gray-800">{student.name}</h3>
            <p className="text-sm md:text-base text-gray-600">Department: {student.department}</p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 justify-center">
            <button
              onClick={() => navigate("/student/application")}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-800 hover:scale-105 transition"
            >
              Apply
            </button>
            <button
              onClick={() => navigate("/studentreportsubmission")}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-800 hover:scale-105 transition"
            >
              Report Submission
            </button>
            <button
              onClick={() => navigate("/studentview")}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-800 hover:scale-105 transition"
            >
              View
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InternshipPage;
