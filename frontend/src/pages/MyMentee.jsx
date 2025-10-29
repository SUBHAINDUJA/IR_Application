import React, { useEffect, useState } from "react";
import axios from "axios";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

function MyMentee() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [menuOpen, setMenuOpen] = useState(false);
  const [mentees, setMentees] = useState([]);
  const [tutorFilter, setTutorFilter] = useState("All");
  const [hodFilter, setHodFilter] = useState("All");
  const [irFilter, setIrFilter] = useState("All");
  const [searchName, setSearchName] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  // Fetch mentees who applied under this faculty
  useEffect(() => {
    const fetchMentees = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/faculty/my-mentees/${user.name}/${user.department}`
        );
        setMentees(res.data);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch mentees", "error");
      }
    };
    fetchMentees();
  }, [user.name, user.department]);

  // Filter mentees based on Tutor, HOD, IR status and name
  const filteredMentees = mentees.filter((app) => {
    const tutorMatch =
      tutorFilter === "All" || (app.tutor_status || "Pending") === tutorFilter;
    const hodMatch =
      hodFilter === "All" || (app.hod_status || "Pending") === hodFilter;
    const irMatch =
      irFilter === "All" || (app.ir_status || "Pending") === irFilter;
    const nameMatch = app.fullname
      .toLowerCase()
      .includes(searchName.toLowerCase());

    return tutorMatch && hodMatch && irMatch && nameMatch;
  });

  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":
        return "bg-green-500 text-white";
      case "Rejected":
        return "bg-red-500 text-white";
      default:
        return "bg-orange-400 text-white";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center text-black">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md relative">
        <h1 className="text-xl font-bold">Faculty Dashboard</h1>

        <div className="flex items-center gap-4">
           <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow"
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
      <div className="flex justify-center mt-6">
        <div className="bg-white/90 border border-black shadow-md rounded-xl p-6 text-center w-[90%] max-w-2xl hover:shadow-lg hover:scale-[1.01] transition">
          <h3 className="text-2xl font-bold text-gray-800">{user?.name}</h3>
          <p className="text-lg font-semibold text-gray-700">{user?.designation}</p>
          <p className="text-gray-600">Department: {user?.department}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mt-8 mb-6 justify-center items-center">
        <select
          value={tutorFilter}
          onChange={(e) => setTutorFilter(e.target.value)}
          className="border px-4 py-2 rounded-lg shadow focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Tutor Status</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Pending">Pending</option>
        </select>

        <select
          value={hodFilter}
          onChange={(e) => setHodFilter(e.target.value)}
          className="border px-4 py-2 rounded-lg shadow focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All HOD Status</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Pending">Pending</option>
        </select>

        <select
          value={irFilter}
          onChange={(e) => setIrFilter(e.target.value)}
          className="border px-4 py-2 rounded-lg shadow focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All IR Status</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Pending">Pending</option>
        </select>

        <input
          type="text"
          placeholder="Search by Student Name..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          className="border px-4 py-2 rounded-lg shadow focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Mentees Table */}
      <div className="overflow-x-auto mt-2 w-[95%] max-w-6xl mx-auto mb-10">
        <table className="min-w-full border border-black text-center">
          <thead>
            <tr className="bg-gray-100 border border-black">
              <th className="border border-black px-4 py-2">ID</th>
              <th className="border border-black px-4 py-2">Student Name</th>
              <th className="border border-black px-4 py-2">Reg No</th>
              <th className="border border-black px-4 py-2">Department</th>
              <th className="border border-black px-4 py-2">Year</th>
              <th className="border border-black px-4 py-2">Tutor Status</th>
              <th className="border border-black px-4 py-2">HOD Status</th>
              <th className="border border-black px-4 py-2">IR Status</th>
              <th className="border border-black px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMentees.length > 0 ? (
              filteredMentees.map((app) => (
                <tr key={app.id}>
                  <td className="border border-black px-4 py-2">{app.id}</td>
                  <td className="border border-black px-4 py-2">{app.fullname}</td>
                  <td className="border border-black px-4 py-2">{app.regno}</td>
                  <td className="border border-black px-4 py-2">{app.department}</td>
                  <td className="border border-black px-4 py-2">{app.year}</td>
                  <td className={`border border-black px-4 py-2 ${getStatusClass(app.tutor_status || "Pending")}`}>
                    {app.tutor_status || "Pending"}
                  </td>
                  <td className={`border border-black px-4 py-2 ${getStatusClass(app.hod_status || "Pending")}`}>
                    {app.hod_status || "Pending"}
                  </td>
                  <td className={`border border-black px-4 py-2 ${getStatusClass(app.ir_status || "Pending")}`}>
                    {app.ir_status || "Pending"}
                  </td>
                  <td className="border border-black px-4 py-2">
                    <button
                      disabled={app.tutor_status !== "Approved"}
                      className={`px-4 py-1 rounded text-white ${
                        app.tutor_status === "Approved"
                          ? "bg-blue-500 hover:bg-blue-600 cursor-pointer"
                          : "bg-gray-400 cursor-not-allowed"
                      }`}
                      onClick={() =>
                        app.tutor_status === "Approved" &&
                        navigate("/mentee-student-page", { state: { application: app } })
                      }
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="border border-black px-4 py-2 text-center"
                  colSpan={9}
                >
                  No mentees found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MyMentee;
