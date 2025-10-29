import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function StudentHackathon() {
  const [student, setStudent] = useState(null);
  const [hackathons, setHackathons] = useState([]);
  const [events, setEvents] = useState([]);
  const [yearFilter, setYearFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [filteredEvents, setFilteredEvents] = useState([]);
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

    axios
      .get(`http://localhost:5000/api/student/${user.id}/hackathons`)
      .then((res) => setHackathons(res.data))
      .catch((err) => console.error(err));

    axios
      .get("http://localhost:5000/api/hackathons")
      .then((res) => {
        setEvents(res.data);
        setFilteredEvents(res.data);
      })
      .catch((err) => console.error(err));
  }, [navigate]);

  useEffect(() => {
    let filtered = events;

    if (yearFilter !== "") {
      filtered = filtered.filter(
        (e) => new Date(e.end_date).getFullYear().toString() === yearFilter
      );
    }

    if (dateFilter !== "") {
      filtered = filtered.filter(
        (e) => new Date(e.end_date).toISOString().split("T")[0] === dateFilter
      );
    }

    setFilteredEvents(filtered);
  }, [yearFilter, dateFilter, events]);

  if (!student) return <p className="text-center mt-20">Loading...</p>;

  // ✅ Navbar actions
  const handleBack = () => navigate("/student-dashboard");
  const handleLogout = () => navigate("/");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex flex-col md:flex-row justify-between items-center px-4 md:px-6 py-4 shadow-md">
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">Student Hackathons</h1>
        <div className="flex gap-3">
          <button
            onClick={handleBack}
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

      <div className="flex flex-col md:flex-row">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-gradient-to-b from-blue-600 to-blue-800 text-white flex flex-col py-6 px-4">
          <h2 className="text-xl md:text-2xl font-bold mb-6 text-center">Menu</h2>
          <button
            onClick={() => navigate("/student-hack-apply")}
            className="mb-3 px-4 py-2 bg-blue-500 rounded-lg hover:bg-blue-400 text-left transition"
          >
            Apply for an Event
          </button>
          <button
            onClick={() => navigate("/certificate-upload")}
            className="mb-3 px-4 py-2 bg-blue-500 rounded-lg hover:bg-blue-400 text-left transition"
          >
            Certificate Upload
          </button>
          <button
            onClick={() => navigate("/view-status")}
            className="mb-3 px-4 py-2 bg-blue-500 rounded-lg hover:bg-blue-400 text-left transition"
          >
            View Status
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center py-8 px-4">
          <div className="bg-white shadow-lg rounded-2xl p-6 md:p-8 w-full max-w-6xl">
            {/* Student Info */}
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">
                {student.fullname}'s Hackathons
              </h2>
              <p className="text-base md:text-lg text-gray-700">
                Department: {student.department}
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 justify-center mb-6">
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="border border-gray-400 p-2 rounded-md focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Years</option>
                <option value="2023">2023</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>

              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="border border-gray-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
              />
            </div>

            {/* Hackathon Events */}
            <h3 className="text-2xl font-semibold mb-6 text-center">
              Upcoming Hackathon Events
            </h3>
            {filteredEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredEvents.map((event) => (
  <div
    key={event.id}
    className="bg-white rounded-xl shadow-md p-4 flex flex-col items-center hover:shadow-xl transition border border-black"
  >
    <h4 className="text-xl font-bold mb-1">{event.event_name}</h4>
    <p className="text-gray-600 mb-1">
      Ends: {new Date(event.end_date).toLocaleDateString()}
    </p>
    <p className="text-gray-600 mb-1">
      Posted by: {event.faculty_name}
    </p>
    <p className="text-gray-600 mb-2">
      Department: {event.department}
    </p>

    {event.reg_link && (
      <a
        href={event.reg_link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline mb-3"
      >
        Event Link
      </a>
    )}

    <button
      onClick={() => navigate(`/student-hack-apply`)}
      className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg hover:from-blue-600 hover:to-blue-800 transition shadow-lg"
    >
      Apply
    </button>
  </div>
))}
              </div>
            ) : (
              <p className="text-center mb-8 text-gray-600">
                No upcoming events found for this selection.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentHackathon;
