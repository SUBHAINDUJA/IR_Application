import React, { useEffect, useState } from "react";
import axios from "axios";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

function MyWardPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [menuOpen, setMenuOpen] = useState(false);
  const [myWardApplications, setMyWardApplications] = useState([]);
  const [tutorFilter, setTutorFilter] = useState("All");
  const [hodFilter, setHodFilter] = useState("All");
  const [irFilter, setIrFilter] = useState("All");
  const [searchName, setSearchName] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  useEffect(() => {
    const fetchMyWard = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/faculty/my-ward/${user.name}`
        );
        setMyWardApplications(res.data);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch students", "error");
      }
    };
    fetchMyWard();
  }, [user.name]);

  const updateStatus = async (appId, action) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/faculty/my-ward/${appId}/${action}`,
        { remarks: `${action} by tutor`, username: user.name }
      );
      Swal.fire("Success", res.data.message, "success");
      setMyWardApplications((prev) =>
        prev.map((a) =>
          a.id === appId
            ? {
                ...a,
                tutor_status: action === "Approve" ? "Approved" : "Rejected",
              }
            : a
        )
      );
    } catch (err) {
      console.error(err);
      Swal.fire(
        "Error",
        err.response?.data?.error || "Failed to update",
        "error"
      );
    }
  };

  const filteredApplications = myWardApplications.filter((app) => {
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
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-100 text-black">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex flex-col md:flex-row justify-between items-center px-4 md:px-6 py-4 shadow-md relative">
        <h1 className="text-lg md:text-xl font-bold mb-2 md:mb-0">My Ward - Internships</h1>

         <div className="flex gap-3">
          {/* Back Button */}
          <button
            onClick={() => navigate("/faculty-dashboard")}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow transition"
          >
            Back
          </button>

          {/* Logout Button */}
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

      {/* My Ward Table */}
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
            {filteredApplications.length > 0 ? (
              filteredApplications.map((app) => (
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
                      className="px-4 py-1 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded hover:from-blue-600 hover:to-blue-800 transition"
                      onClick={() =>
                        navigate("/faculty-tutor-approval", {
                          state: { application: app },
                        })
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
                  No students found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MyWardPage;
