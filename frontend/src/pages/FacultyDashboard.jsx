import React, { useEffect, useState } from "react";
import axios from "axios";
import ActionButtons from "../components/ActionButtons";
import { ChevronRight, Menu, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

function FacultyDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [applications, setApplications] = useState([]);
  const [latestApp, setLatestApp] = useState(null);
  const [myWardOpen, setMyWardOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch applications
  useEffect(() => {
    if (user?.id) {
      axios
        .get(`http://localhost:5000/api/faculty/report-data/${user.id}`)
        .then((res) => {
          if (res.data.applications.length > 0) {
            const sortedApps = res.data.applications.sort(
              (a, b) => new Date(b.fromDate) - new Date(a.fromDate)
            );
            setApplications(sortedApps);
            setLatestApp(sortedApps[0]);
          } else {
            setApplications([]);
            setLatestApp(null);
          }
        })
        .catch((err) => console.error("Error fetching applications:", err));
    }
  }, [user?.id]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-100 text-black">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white px-4 md:px-6 py-4 shadow-md">
        <div className="flex justify-between items-center">
          <h1 className="text-lg md:text-xl font-bold">Faculty Dashboard</h1>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md hover:bg-blue-600 transition"
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {/* Profile Registration */}
            <button
              onClick={() => navigate("/profile-registration")}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow transition"
            >
              Profile Registration
            </button>

            {/* My Ward Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMyWardOpen(!myWardOpen)}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow transition flex items-center gap-2"
              >
                My Ward
                <ChevronRight
                  className={`transition-transform ${myWardOpen ? "rotate-90" : ""}`}
                  size={18}
                />
              </button>

              {myWardOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white text-black rounded-lg shadow-lg border border-gray-200 z-10">
                  <ul className="flex flex-col">
                    <li
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded-t-lg"
                      onClick={() => {
                        navigate("/my-ward");
                        setMyWardOpen(false);
                      }}
                    >
                      Internship
                    </li>
                    <li
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded-b-lg"
                      onClick={() => {
                        navigate("/my-ward-hackathon");
                        setMyWardOpen(false);
                      }}
                    >
                      Hackathon
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Mentees */}
            <button
              onClick={() => navigate("/my-mentee")}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow transition"
            >
              Mentees
            </button>

            {/* Reports Dashboard */}
            <button
              onClick={() => navigate("/faculty-reports")}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow transition"
            >
              Reports Dashboard
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 bg-white/10 backdrop-blur-md rounded-lg p-4">
            <ul className="flex flex-col gap-2">
              {/* Profile Registration */}
              <li>
                <button
                  onClick={() => {
                    navigate("/profile-registration");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
                >
                  Profile Registration
                </button>
              </li>

              {/* My Ward */}
              <li>
                <button
                  onClick={() => setMyWardOpen(!myWardOpen)}
                  className="w-full text-left px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition flex justify-between items-center"
                >
                  My Ward
                  <ChevronRight
                    className={`transition-transform ${myWardOpen ? "rotate-90" : ""}`}
                    size={18}
                  />
                </button>
                {myWardOpen && (
                  <ul className="ml-4 mt-2 flex flex-col gap-2">
                    <li>
                      <button
                        onClick={() => {
                          navigate("/my-ward");
                          setMobileMenuOpen(false);
                          setMyWardOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                      >
                        Internship
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={() => {
                          navigate("/my-ward-hackathon");
                          setMobileMenuOpen(false);
                          setMyWardOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                      >
                        Hackathon
                      </button>
                    </li>
                  </ul>
                )}
              </li>

              {/* Mentees */}
              <li>
                <button
                  onClick={() => {
                    navigate("/my-mentee");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
                >
                  Mentees
                </button>
              </li>

              {/* Reports Dashboard */}
              <li>
                <button
                  onClick={() => {
                    navigate("/faculty-reports");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
                >
                  Reports Dashboard
                </button>
              </li>

              {/* Logout */}
              <li>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition"
                >
                  Logout
                </button>
              </li>
            </ul>
          </div>
        )}
      </nav>

      {/* Main Container */}
      <div className="flex flex-col items-center justify-center flex-grow px-4">
        <div className="bg-white/90 backdrop-blur-md p-6 md:p-10 rounded-2xl border border-gray-300 shadow-md hover:shadow-xl hover:scale-[1.02] transition-transform duration-300 w-full max-w-3xl text-center mt-6">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent drop-shadow-lg">
            Faculty Dashboard
          </h2>

          {/* Faculty Info Box */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 md:p-6 rounded-xl border border-blue-200 shadow-md hover:shadow-xl hover:scale-[1.02] transition-transform duration-300 mb-6 text-center">
            <h3 className="text-xl md:text-2xl font-bold text-gray-800">{user?.name}</h3>
            <p className="text-base md:text-lg font-semibold text-gray-700">
              {user?.designation}
            </p>
            <p className="text-sm md:text-base text-gray-600">Department: {user?.department}</p>
          </div>

          {/* Latest Application Buttons */}
          <div>
            <ActionButtons application={latestApp} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default FacultyDashboard;
