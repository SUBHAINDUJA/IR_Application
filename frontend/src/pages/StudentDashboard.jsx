import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Menu } from "lucide-react";

function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      navigate("/student-login");
      return;
    }

    axios
      .get(`http://localhost:5000/api/student/${user.id}`)
      .then((res) => setStudent(res.data))
      .catch((err) => console.error(err));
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
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">Student Dashboard</h1>

        <div className="flex items-center gap-4">
          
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
          
          {/* Student Info Box with Welcome */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 md:p-6 rounded-xl border border-blue-200 shadow-md hover:shadow-xl hover:scale-[1.02] transition-transform duration-300 mb-6 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent drop-shadow-lg">
              Welcome, {student.fullname}
            </h2>
            <p className="text-base md:text-lg text-gray-700">
              Department: {student.department}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 justify-center">
            <button
              onClick={() => navigate("/student/internship")}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition"
            >
              Internship
            </button>
            <button
              onClick={() => navigate("/student/hackathon")}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition"
            >
              Hackathon
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;