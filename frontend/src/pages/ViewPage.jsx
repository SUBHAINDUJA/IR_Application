import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { Building2, ClipboardList, UserCheck } from "lucide-react";

function ViewPage() {
  const [applications, setApplications] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch Applications
  const fetchApplications = async () => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);

    if (!storedUser) {
      Swal.fire("Error", "User not logged in", "error");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(
        `http://localhost:5000/api/applications/faculty/${storedUser.id}`
      );

      if (Array.isArray(res.data)) {
        setApplications(res.data);
      } else if (Array.isArray(res.data.applications)) {
        setApplications(res.data.applications);
      } else {
        setApplications([]);
      }
    } catch (err) {
      console.error("Error fetching applications:", err);
      Swal.fire("Error", "Failed to fetch applications", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    const interval = setInterval(fetchApplications, 5000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toISOString().split("T")[0];
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleBack = () => {
    navigate("/faculty");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-xl font-semibold">
        Loading applications...
      </div>
    );
  }

  return (
    <div>
      {/* Navbar */}
      <nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">Faculty Dashboard</h1>
        <div className="flex gap-3">
          <button
            onClick={handleBack}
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
      {user && (
        <div className="flex justify-center mt-6">
          <div className="bg-white/90 border border-gray-400 shadow-md rounded-xl p-6 text-center w-[90%] max-w-2xl hover:shadow-lg hover:scale-[1.01] transition">
            <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
            <p className="text-gray-600">{user.designation}</p>
            <p className="text-gray-500">Department: {user.department}</p>
          </div>
        </div>
      )}

      {/* Applications */}
      <div className="flex flex-col items-center mt-8 space-y-10 mb-10">
        {applications.length === 0 ? (
          <p className="text-center text-gray-500 text-lg">
            No applications submitted yet.
          </p>
        ) : (
          applications.map((app, index) => (
            <div
              key={app.id}
              className={`relative border-4 rounded-2xl shadow-xl p-8 w-[90%] max-w-4xl transition transform hover:scale-[1.01] ${
                index % 2 === 0
                  ? "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-400"
                  : "bg-gradient-to-br from-purple-50 to-purple-100 border-purple-400"
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between mb-6 border-b pb-3">
                <div className="flex items-center gap-3">
                  <Building2 className="text-blue-700" />
                  <h2 className="text-xl font-bold text-gray-800">
                    {app.companyName || "Unknown Company"}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-gray-700 font-semibold">
                  <ClipboardList className="text-gray-600" />
                  <span>{app.appType || "Application"}</span>
                </div>
              </div>

              {/* Application Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: "Location", value: app.location },
                  { label: "No. of Days", value: app.noOfDays },
                  { label: "From Date", value: formatDate(app.fromDate) },
                  { label: "To Date", value: formatDate(app.toDate) },
                  { label: "Payment Option", value: app.paymentOpt },
                  { label: "Technology", value: app.technology },
                ].map((field, idx) => (
                  <div key={idx}>
                    <label className="block font-semibold text-gray-700">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={field.value || ""}
                      disabled
                      className="w-full border border-gray-300 p-2 rounded-md bg-gray-100"
                    />
                  </div>
                ))}

                {/* Purpose */}
                <div className="md:col-span-2">
                  <label className="block font-semibold text-gray-700">
                    Purpose
                  </label>
                  <textarea
                    value={app.purpose || ""}
                    disabled
                    className="w-full border border-gray-300 p-2 rounded-md bg-gray-100"
                  />
                </div>
              </div>

              {/* Status Section */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    title: "HOD",
                    status: app.hod_status,
                    remarks: app.hod_remarks,
                  },
                  {
                    title: "IR",
                    status: app.ir_status,
                    remarks: app.ir_remarks,
                  },
                ].map((section, i) => (
                  <div
                    key={i}
                    className="bg-white/80 rounded-xl shadow p-4 border border-gray-300 hover:shadow-md transition"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                        <UserCheck className="text-blue-500" />
                        {section.title} Status
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-lg font-bold text-sm ${
                          section.status === "Approved" ||
                          section.status === "Verified"
                            ? "bg-green-500 text-white"
                            : section.status === "Rejected"
                            ? "bg-red-500 text-white"
                            : "bg-orange-400 text-white"
                        }`}
                      >
                        {section.status || "Pending"}
                      </span>
                    </div>
                    <p className="text-gray-600">
                      Remarks: {section.remarks || "No remarks yet"}
                    </p>
                  </div>
                ))}
              </div>

             
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ViewPage;
