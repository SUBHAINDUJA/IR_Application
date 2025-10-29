import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function PostHackathonEvent() {
  const [poster, setPoster] = useState(null);
  const [regLink, setRegLink] = useState("");
  const [eventName, setEventName] = useState("");
  const [endDate, setEndDate] = useState("");
  const [faculty, setFaculty] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) setFaculty(user);
  }, []);

  const handleFileChange = (e) => setPoster(e.target.files[0]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!poster || !regLink || !eventName || !endDate) {
      Swal.fire("Error", "Please fill all fields", "error");
      return;
    }

    const formData = new FormData();
    formData.append("eventName", eventName);
    formData.append("poster", poster);
    formData.append("regLink", regLink);
    formData.append("endDate", endDate);
    formData.append("facultyName", faculty?.name);
    formData.append("department", faculty?.department);
    formData.append("designation", faculty?.designation);

    try {
      await axios.post(
        "http://localhost:5000/api/faculty/post-hackathon-event",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      Swal.fire("Success", "Event posted successfully!", "success");
      navigate("/my-ward-hackathon");
    } catch (err) {
      console.error(err);
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to post event",
        "error"
      );
    }
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="w-full bg-blue-600 text-white flex justify-between items-center px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">Faculty Dashboard</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow"
          >
            Back
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Faculty Info */}
      {faculty && (
        <div className="flex justify-center mt-6">
          <div className="bg-white/90 border border-black shadow-md rounded-xl p-6 text-center w-[90%] max-w-2xl hover:shadow-lg hover:scale-[1.01] transition">
            <h2 className="text-2xl font-bold text-gray-800">{faculty.name}</h2>
            <p className="text-gray-600">{faculty.designation}</p>
            <p className="text-gray-500">Department: {faculty.department}</p>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="flex justify-center mt-8 mb-10">
        <form
          onSubmit={handleSubmit}
          className="bg-white/80 backdrop-blur-md border border-black shadow-md rounded-2xl p-8 w-[90%] max-w-3xl space-y-4 hover:shadow-lg hover:scale-[1.01] transition"
        >
          <h2 className="text-3xl font-bold text-center text-pink-500 mb-6">
            Post Hackathon Event
          </h2>

          <div>
            <label className="block font-semibold mb-1">Event Name</label>
            <input
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              className="w-full border border-blue-400 p-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Upload Poster</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full border border-blue-400 p-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Registration Link</label>
            <input
              type="url"
              value={regLink}
              onChange={(e) => setRegLink(e.target.value)}
              className="w-full border border-blue-400 p-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Registration End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-blue-400 p-2 rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mt-8 flex justify-center gap-6 flex-wrap">
          
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-green-400 to-teal-500 text-white rounded-lg font-semibold shadow-lg hover:scale-105 hover:shadow-xl transition"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
