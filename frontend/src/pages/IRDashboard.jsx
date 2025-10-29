import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { User, GraduationCap, Menu, X } from "lucide-react";
import axios from "axios";

function IRDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);

  // Filters
  const [irFilter, setIrFilter] = useState("All");
  const [hodFilter, setHodFilter] = useState("All");
  const [facultySearch, setFacultySearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [departments, setDepartments] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Logout
  const handleLogout = () => {
    if (user && user.role === "vadmin") {
      localStorage.removeItem("user");
      window.location.href = "/";
    } else {
      console.error("Unauthorized access: User is not an IR");
      window.location.href = "/";
    }
  };

  // Fetch user & departments
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser && storedUser.role === "vadmin") setUser(storedUser);

    axios
      .get("http://localhost:5000/api/applications/departments")
      .then((res) => setDepartments(res.data))
      .catch((err) => console.error(err));

    // Check if navigated with selectedRole
    if (location.state?.selectedRole) setSelectedRole(location.state.selectedRole);
  }, [location]);

  // Fetch applications based on role
  useEffect(() => {
    if (!selectedRole) return;

    let url = "";
    if (selectedRole === "faculty") url = "http://localhost:5000/api/applications?role=faculty";
    else if (selectedRole === "student")
      url = "http://localhost:5000/api/student-applications/applications";

    axios
      .get(url)
      .then((res) => setApplications(res.data))
      .catch((err) => console.error("Error fetching applications:", err));
  }, [selectedRole]);

  if (!user || user.role !== "vadmin") {
    return <div className="p-8 text-center">Unauthorized access. Redirecting...</div>;
  }

  const handleRoleClick = (role) => setSelectedRole(role);

 const filteredApplications = applications
  .filter((app) => app.hod_status === "Approved") // only approved by HOD
  .filter((app) => {
    const irMatch = irFilter === "All" || (app.ir_status || "Pending") === irFilter;
    const hodMatch = hodFilter === "All" || (app.hod_status || "Pending") === hodFilter;
    const facultyMatch = app.facultyName
      ? app.facultyName.toLowerCase().includes(facultySearch.toLowerCase())
      : true;
    const deptMatch = departmentFilter === "All" || app.department === departmentFilter;
    return irMatch && hodMatch && facultyMatch && deptMatch;
  });


  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":
        return "bg-green-500 text-white font-semibold";
      case "Rejected":
        return "bg-red-500 text-white font-semibold";
      default:
        return "bg-orange-300 text-black font-semibold";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-100 text-black">
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-4 shadow-md">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">IR Dashboard</h1>
          
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md hover:bg-blue-600 transition"
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => navigate("/ir-reports")}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow"
            >
              Reports Dashboard
            </button>
            <button
              onClick={() => navigate("/faculty-search")}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow"
            >
              Domain Expert
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 bg-white/10 backdrop-blur-md rounded-lg p-4">
            <ul className="flex flex-col gap-2">
              <li>
                <button
                  onClick={() => {
                    navigate("/ir-reports");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
                >
                  Reports Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    navigate("/faculty-search");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition"
                >
                  Domain Expert
                </button>
              </li>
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

      {/* User Info */}
      <div className="flex justify-center mt-6">
        <div className="bg-white/90 border border-black shadow-md rounded-xl p-6 text-center w-[90%] max-w-2xl 
                        hover:shadow-lg hover:scale-[1.01] transition">
          <h3 className="text-2xl font-bold text-gray-800">{user?.name}</h3>
          <p className="text-gray-600">{user?.designation}</p>
          <p className="text-gray-500">Department: {user?.department}</p>
        </div>
      </div>

      {/* Role Selection */}
      {!selectedRole && (
        <div className="flex justify-center mt-12 gap-8">
          <div
            className="cursor-pointer p-10 rounded-2xl shadow-2xl text-center bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold text-xl transform transition hover:scale-105"
            onClick={() => handleRoleClick("student")}
          >
            <div className="p-4 bg-white/20 rounded-full mb-4">
              <GraduationCap className="w-12 h-12 mx-auto" />
            </div>
            Student
          </div>

          <div
            className="cursor-pointer p-10 rounded-2xl shadow-2xl text-center bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold text-xl transform transition hover:scale-105"
            onClick={() => handleRoleClick("faculty")}
          >
            <div className="p-4 bg-white/20 rounded-full mb-4">
              <User className="w-12 h-12 mx-auto" />
            </div>
            Faculty
          </div>
        </div>
      )}

      {/* Applications Table */}
      {selectedRole && (
        <div className="flex flex-col items-center flex-grow mt-8">
          <div className="bg-white/90 border border-black shadow-md rounded-xl mb-8 p-6 w-[95%] max-w-6xl
                          hover:shadow-lg transition">
            <h2 className="text-3xl font-bold mb-6 text-pink-500 drop-shadow-lg text-center">
              {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Applications
            </h2>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6 justify-center items-center">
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
                placeholder="Search By Name..."
                value={facultySearch}
                onChange={(e) => setFacultySearch(e.target.value)}
                className="border px-4 py-2 rounded-lg shadow focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="border px-4 py-2 rounded-lg shadow focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Departments</option>
                {departments.map((dept, idx) => (
                  <option key={idx} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full border border-black text-center">
                <thead>
                  <tr className="bg-gray-100 border border-black">
                    <th className="border border-black px-4 py-2">ID</th>
                    {selectedRole === "faculty" && <th className="border border-black px-4 py-2">Faculty ID</th>}
                    {selectedRole === "student" && <th className="border border-black px-4 py-2">Student ID</th>}
                    <th className="border border-black px-4 py-2">Name</th>
                    {selectedRole === "faculty" && <th className="border border-black px-4 py-2">Domain</th>}
                    <th className="border border-black px-4 py-2">Department</th>
                    {selectedRole === "student" && <th className="border border-black px-4 py-2">Year</th>}
                    <th className="border border-black px-4 py-2">HOD Status</th>
                    <th className="border border-black px-4 py-2">IR Status</th>
                    <th className="border border-black px-4 py-2">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.length > 0 ? (
                    filteredApplications.map((app) => (
                      <tr key={app.id} className="border border-black">
                        <td className="border border-black px-4 py-2">{app.id}</td>
                        {selectedRole === "faculty" && <td className="border border-black px-4 py-2">{app.faculty_id}</td>}
                        {selectedRole === "student" && <td className="border border-black px-4 py-2">{app.student_id}</td>}
                        <td className="border border-black px-4 py-2">{selectedRole === "faculty" ? app.facultyName : app.fullname}</td>
                        {selectedRole === "faculty" && <td className="border border-black px-4 py-2">{app.facultyDomain}</td>}
                        <td className="border border-black px-4 py-2">{app.department}</td>
                        {selectedRole === "student" && <td className="border border-black px-4 py-2">{app.year}</td>}

                        <td className={`border border-black px-4 py-2 ${getStatusClass(app.hod_status || "Pending")}`}>
                          {app.hod_status || "Pending"}
                        </td>
                        <td className={`border border-black px-4 py-2 ${getStatusClass(app.ir_status || "Pending")}`}>
                          {app.ir_status || "Pending"}
                        </td>

                        <td className="border border-black px-4 py-2">
                          <button
                            className={`px-4 py-1 rounded text-white ${
                              app.hod_status === "Approved" || app.hod_status === "Rejected"
                                ? "bg-blue-500 hover:bg-blue-600"
                                : "bg-gray-400 cursor-not-allowed"
                            }`}
                            disabled={!(app.hod_status === "Approved" || app.hod_status === "Rejected")}
                            onClick={() =>
                              navigate(
                                selectedRole === "faculty" ? "/ir-approval" : "/student-ir-approval",
                                { state: { application: app } }
                              )
                            }
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="border border-black px-4 py-2 text-center" colSpan={selectedRole === "faculty" ? 8 : 9}>
                        No applications found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default IRDashboard;
