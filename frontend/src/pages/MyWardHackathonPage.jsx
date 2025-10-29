import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

function MyWardHackathonPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [hackathonApplications, setHackathonApplications] = useState([]);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  // Fetch hackathon applications for this faculty's ward students
  useEffect(() => {
    const fetchHackathonApps = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/faculty/my-ward-hackathon/${user.name}`
        );
        setHackathonApplications(res.data);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch hackathon applications", "error");
      }
    };
    fetchHackathonApps();
  }, [user.name]);

  // Show Student Certificate Details in SweetAlert
  const showDetails = async (studentId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/student-certificates/${studentId}`
      );

      const cert = res.data;

      if (!cert) {
        Swal.fire("Info", "No certificate details found for this student.", "info");
        return;
      }

      Swal.fire({
        title: "🎓 Student Certificate Details",
        html: `
          <div style="text-align:left">
            <p><b>Name:</b> ${cert.name}</p>
            <p><b>Department:</b> ${cert.department}</p>
            <p><b>Year:</b> ${cert.year}</p>
            <p><b>College:</b> ${cert.college_name}</p>
            <p><b>Event:</b> ${cert.event_name}</p>
            <p><b>Location:</b> ${cert.location}</p>
            <p><b>From:</b> ${cert.from_date}</p>
            <p><b>To:</b> ${cert.to_date}</p>
            <p><b>Achievement:</b> ${cert.achievement}</p>
            ${
              cert.certificate
                ? `<p><a href="http://localhost:5000/uploads/${cert.certificate}" target="_blank" style="color:blue;text-decoration:underline;">📎 View Certificate</a></p>`
                : `<p><i>No certificate uploaded</i></p>`
            }
          </div>
        `,
        width: 600,
        confirmButtonText: "Close",
        confirmButtonColor: "#2563eb",
      });
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to fetch certificate details", "error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-100 text-black">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex flex-col md:flex-row justify-between items-center px-4 md:px-6 py-4 shadow-md relative">
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">My Ward - Hackathons</h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/faculty-dashboard")}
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

      {/* Faculty Info */}
      <div className="flex justify-center mt-4 md:mt-6 px-4">
        <div className="bg-white/90 border border-gray-300 shadow-md rounded-xl p-4 md:p-6 text-center w-full max-w-2xl hover:shadow-lg hover:scale-[1.01] transition">
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">{user?.name}</h3>
          <p className="text-base md:text-lg font-semibold text-gray-700">{user?.designation}</p>
          <p className="text-sm md:text-base text-gray-600">Department: {user?.department}</p>
        </div>
      </div>

      {/* Post Event Button */}
      <div className="flex justify-end w-[95%] max-w-6xl mx-auto mt-6 px-4">
        <button
          onClick={() => navigate("/post-hackathon-event")}
          className="px-4 md:px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg shadow-lg hover:from-blue-600 hover:to-blue-800 transition"
        >
          + Post Event
        </button>
      </div>

      {/* Hackathon Applications Table */}
      <div className="overflow-x-auto mt-6 w-[95%] max-w-6xl mx-auto">
        <table className="min-w-full border border-black text-center">
          <thead>
            <tr className="bg-gray-100 border border-black">
              <th className="border border-black px-4 py-2">ID</th>
              <th className="border border-black px-4 py-2">Student Name</th>
              <th className="border border-black px-4 py-2">Reg No</th>
              <th className="border border-black px-4 py-2">Department</th>
              <th className="border border-black px-4 py-2">Year</th>
              <th className="border border-black px-4 py-2">Event Name</th>
              <th className="border border-black px-4 py-2">Tutor Status</th>
              <th className="border border-black px-4 py-2">HOD Status</th>
              <th className="border border-black px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {hackathonApplications.map((app) => (
              <tr key={app.id}>
                <td className="border border-black px-4 py-2">{app.id}</td>
                <td className="border border-black px-4 py-2">{app.fullname}</td>
                <td className="border border-black px-4 py-2">{app.regno}</td>
                <td className="border border-black px-4 py-2">{app.department}</td>
                <td className="border border-black px-4 py-2">{app.year}</td>
                <td className="border border-black px-4 py-2">{app.event_name}</td>
                <td
                  className={`border border-black px-4 py-2 ${
                    app.tutor_status === "Approved"
                      ? "bg-green-500 text-white"
                      : app.tutor_status === "Rejected"
                      ? "bg-red-500 text-white"
                      : "bg-orange-400 text-white"
                  }`}
                >
                  {app.tutor_status || "Pending"}
                </td>
                <td
                  className={`border border-black px-4 py-2 ${
                    app.hod_status === "Approved"
                      ? "bg-green-500 text-white"
                      : app.hod_status === "Rejected"
                      ? "bg-red-500 text-white"
                      : "bg-orange-400 text-white"
                  }`}
                >
                  {app.hod_status || "Pending"}
                </td>
                <td className="border border-black px-4 py-2 flex justify-center gap-2">
                  <button
                    className="px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded hover:from-blue-600 hover:to-blue-800 transition"
                    onClick={() =>
                      navigate("/faculty-hackathon-approval", {
                        state: { application: app },
                      })
                    }
                  >
                    View
                  </button>

                  {/* ✅ New Details Button */}
                  <button
                    className="px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded hover:from-blue-600 hover:to-blue-800 transition"
                    onClick={() => showDetails(app.student_id)}
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MyWardHackathonPage;
