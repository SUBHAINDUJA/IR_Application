import React from "react";
import { useNavigate } from "react-router-dom";

function ActionButtons({ application }) {
  const navigate = useNavigate();

  // Get status from application, trying both snake_case and camelCase
  const hodStatus = application?.hod_status || application?.hodStatus;
  const irStatus = application?.ir_status || application?.irStatus;

  // Check if both statuses are approved (case and space insensitive)
  const isReportEnabled =
    hodStatus?.trim().toLowerCase() === "approved" &&
    irStatus?.trim().toLowerCase() === "approved";

  return (
    <div className="mt-8 flex flex-col md:flex-row gap-4 justify-center">
      <button
        onClick={() => navigate("/apply")}
        className="px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold shadow-lg hover:scale-105 hover:shadow-xl transition"
      >
        Apply
      </button>

      <button
        onClick={() => navigate("/reportsubmission")}
        disabled={!isReportEnabled}
        className={`px-6 py-3 rounded-xl text-white font-semibold shadow-lg transition ${
          isReportEnabled
            ? "bg-gradient-to-r from-green-400 to-teal-500 hover:scale-105 hover:shadow-xl"
            : "bg-gray-400 cursor-not-allowed"
        }`}
      >
        Report Submission
      </button>

      <button
        onClick={() => navigate("/view")}
        className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold shadow-lg hover:scale-105 hover:shadow-xl transition"
      >
        View
      </button>
    </div>
  );
}

export default ActionButtons;