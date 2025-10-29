import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const ReportSubmission = () => {
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState(null);
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [persons, setPersons] = useState([
    { name: "", email: "", mobile: "", company: "", designation: "" },
  ]);
  const [reportFile, setReportFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // new states for payment fields
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      axios
        .get(`http://localhost:5000/api/faculty/report-data/${user.id}`)
        .then((res) => {
          console.log("Fetched applications:", res.data.applications);
          setFaculty(res.data.faculty);

          if (res.data.applications.length > 0) {
            const sortedApps = res.data.applications.sort(
              (a, b) => new Date(b.fromDate) - new Date(a.fromDate)
            );
            setApplications(sortedApps);
            setSelectedApp(sortedApps[0]);
          } else {
            setApplications([]);
            setSelectedApp(null);
          }
        })
        .catch((err) => {
          console.error("Error fetching report data:", err);
          Swal.fire("Error", "Failed to fetch report data", "error");
        });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handlePersonChange = (index, field, value) => {
    const updated = [...persons];
    updated[index][field] = value;
    setPersons(updated);
  };

  const addPerson = () => {
    setPersons([
      ...persons,
      { name: "", email: "", mobile: "", company: "", designation: "" },
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedApp) {
      Swal.fire("Error", "Please select an application", "error");
      return;
    }

    if (!reportFile) {
      Swal.fire("Error", "Please upload a report file", "error");
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("faculty_id", faculty.id);
    formData.append("application_id", selectedApp.id);
    formData.append("reportFile", reportFile);
    formData.append("persons", JSON.stringify(persons));

    // ✅ payment fields
    formData.append("paymentOpt", selectedApp.paymentOpt);
    if (selectedApp.paymentOpt?.toLowerCase() === "yes") {
      formData.append("amount", amount);
      formData.append("paymentDate", paymentDate);
    } else {
      formData.append("amount", "0");
      formData.append("paymentDate", ""); // send empty string
    }

    axios
      .post("http://localhost:5000/api/faculty/submit-report", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then(() => {
        Swal.fire({
          icon: "success",
          title: "Report Submitted Successfully",
          text: "Your report has been submitted successfully!",
          timer: 2000,
          showConfirmButton: false,
        });

        setApplications((prevApps) =>
          prevApps.filter((app) => app.id !== selectedApp.id)
        );
        setSelectedApp(null);
        setReportFile(null);
        setAmount("");
        setPaymentDate("");
        setPersons([{ name: "", email: "", mobile: "", company: "", designation: "" }]);

        setTimeout(() => {
          navigate("/faculty-dashboard");
        }, 2000);
      })
      .catch((err) => {
        console.error("Error submitting report:", err);
        Swal.fire(
          "Error",
          err.response?.data?.error || "Failed to submit report",
          "error"
        );
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-blue-100"
     
    >
      {/* Navbar */}
<nav className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white flex justify-between items-center px-6 py-4 shadow-md">
  <h1 className="text-xl font-bold">Faculty Report Portal</h1>
  <div className="flex gap-3">
    {/* Back Button */}
    <button
      onClick={() => navigate("/faculty-dashboard")}
      className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg shadow"
    >
      Back
    </button>

    {/* Logout Button */}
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
      <h3 className="text-2xl font-bold text-gray-800">{faculty.name}</h3>
      <p className="text-gray-600">{faculty.designation}</p>
      <p className="text-gray-500">Department: {faculty.department}</p>
    </div>
  </div>
)}


      {/* Application Selection */}
      <div className="mt-6 px-6">
        <label className="block font-semibold mb-2 text-green-700 bg-green-100 px-2 py-1 rounded-md">
          Select Approved Application:
        </label>

        {applications.length > 0 ? (
          <select
            className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
            value={selectedApp ? selectedApp.id : ""}
            onChange={(e) =>
              setSelectedApp(
                applications.find((a) => a.id === parseInt(e.target.value))
              )
            }
          >
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.companyName} (
                {new Date(app.fromDate).toLocaleDateString()} to{" "}
                {new Date(app.toDate).toLocaleDateString()})
              </option>
            ))}
          </select>
        ) : (
          <p className="text-red-600 font-semibold">
            ✅ No pending approved applications for report submission.
          </p>
        )}
      </div>

      {/* Report Submission Form */}
{selectedApp ? (
  <div className="flex justify-center mt-8 mb-10">
    <form
      onSubmit={handleSubmit}
      className="bg-white/80 backdrop-blur-md border border-black shadow-md rounded-2xl p-8 w-[90%] max-w-3xl space-y-4 hover:shadow-lg hover:scale-[1.01] transition"
    >
      <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent mb-6">
        Report Submission
      </h2>

      {/* Selected App Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-black p-4 rounded-md hover:shadow-lg hover:scale-[1.01] transition">
        <div><strong>Company:</strong> {selectedApp.companyName}</div>
        <div><strong>Location:</strong> {selectedApp.location}</div>
        <div><strong>No. of Days:</strong> {selectedApp.noOfDays}</div>
        <div><strong>From:</strong> {new Date(selectedApp.fromDate).toLocaleDateString()}</div>
        <div><strong>To:</strong> {new Date(selectedApp.toDate).toLocaleDateString()}</div>
        <div><strong>Technology:</strong> {selectedApp.technology}</div>
        <div className="md:col-span-2"><strong>Purpose:</strong> {selectedApp.purpose}</div>
        <div className="md:col-span-2"><strong>Payment Option:</strong> {selectedApp.paymentOpt}</div>
      </div>


          {/* ✅ Show payment fields only if paymentOpt = yes */}
{selectedApp.paymentOpt?.toLowerCase() === "yes" && (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
    <div>
      <label className="block font-semibold">Amount</label>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
         className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
        required
      />
    </div>
    <div>
      <label className="block font-semibold">Payment Date</label>
      <input
        type="date"
        value={paymentDate}
        onChange={(e) => setPaymentDate(e.target.value)}
   className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
        required
      />
    </div>
  </div>
)}

{/* Industry Persons */}
<h3 className="text-xl font-semibold mt-6 mb-2">Industry Person Details</h3>
{persons.map((person, index) => (
  <div
    key={index}
   className="w-full border border-black p-2 rounded-md"
  >
    <h4 className="font-semibold mb-2">Person {index + 1}</h4>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input
        type="text"
        placeholder="Name"
        value={person.name}
        onChange={(e) => handlePersonChange(index, "name", e.target.value)}
       className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={person.email}
        onChange={(e) => handlePersonChange(index, "email", e.target.value)}
        className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
        required
      />
      <input
        type="tel"
        placeholder="Mobile"
        value={person.mobile}
        onChange={(e) => handlePersonChange(index, "mobile", e.target.value)}
       className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
        required
      />
      <input
        type="text"
        placeholder="Company"
        value={person.company}
        onChange={(e) => handlePersonChange(index, "company", e.target.value)}
  className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
        required
      />
      <input
        type="text"
        placeholder="Designation"
        value={person.designation}
        onChange={(e) =>
          handlePersonChange(index, "designation", e.target.value)
        }
        className="w-full border border-green-400 p-2 rounded-md focus:ring-2 focus:ring-green-500"
        required
      />
    </div>
  </div>
))}

<button
  type="button"
  onClick={addPerson}
  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg shadow hover:from-blue-600 hover:to-blue-800 transition"
>
  + Add Person
</button>

{/* Upload */}
<div>
  <label className="block font-semibold mb-1">Upload Report</label>
  <input
    type="file"
    onChange={(e) => {
  const file = e.target.files[0];
  if (!file) return;

  // Check file type
  if (file.type !== "application/pdf") {
    return Swal.fire("Error", "Only PDF files are allowed", "error");
  }

  // Check file size (25MB max)
  const maxSize = 25 * 1024 * 1024; // 25 MB
  if (file.size > maxSize) {
    return Swal.fire("Error", "File size must be less than 25MB", "error");
  }

  setReportFile(file);
}}
  />
</div>

<button
  type="submit"
  disabled={isSubmitting}
  className={`w-full py-3 mt-4 rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold shadow-lg hover:from-blue-600 hover:to-blue-800 hover:scale-105 hover:shadow-xl transition ${
    isSubmitting ? "opacity-50 cursor-not-allowed" : ""
  }`}
>
  {isSubmitting ? "Submitting..." : "Submit Report"}
</button>
          </form>
        </div>
      ) : (
        <div className="flex justify-center mt-8 mb-10">
          <div className="bg-white/70 shadow-lg rounded-xl p-6 text-center w-[90%] max-w-2xl">
            <p className="text-gray-700 font-semibold">
              🚫 No application selected. Please wait until you have an approved application.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportSubmission;
