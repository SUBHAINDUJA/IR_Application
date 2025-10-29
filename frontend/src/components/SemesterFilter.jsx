import React from 'react';

const SemesterFilter = ({ 
  selectedSemester, 
  selectedAcademicYear, 
  onSemesterChange, 
  onAcademicYearChange,
  showSemester = true,
  showAcademicYear = true 
}) => {
  // Generate academic years (last 5 years + current + next year)
  const generateAcademicYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = -5; i <= 1; i++) {
      const startYear = currentYear + i;
      const endYear = startYear + 1;
      years.push(`${startYear}-${endYear}`);
    }
    return years.reverse(); // Most recent first
  };

  const academicYears = generateAcademicYears();
  const semesters = ['Odd', 'Even'];

  return (
    <div className="flex flex-wrap gap-4 items-center">
      {showSemester && (
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-gray-700 mb-1">
            Semester
          </label>
          <select
            value={selectedSemester}
            onChange={(e) => onSemesterChange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white min-w-[150px]"
          >
            <option value="All">All Semesters</option>
            {semesters.map((sem) => (
              <option key={sem} value={sem}>
                {sem} Semester
              </option>
            ))}
          </select>
        </div>
      )}

      {showAcademicYear && (
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-gray-700 mb-1">
            Academic Year
          </label>
          <select
            value={selectedAcademicYear}
            onChange={(e) => onAcademicYearChange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white min-w-[180px]"
          >
            <option value="All">All Years</option>
            {academicYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Quick Filter Buttons */}
      <div className="flex flex-col">
        <label className="text-sm font-semibold text-gray-700 mb-1">
          Quick Filters
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (showSemester) onSemesterChange('All');
              if (showAcademicYear) onAcademicYearChange('All');
            }}
            className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition"
          >
            Clear All
          </button>
          <button
            onClick={() => {
              // Set to current semester and year
              const currentDate = new Date();
              const currentMonth = currentDate.getMonth() + 1;
              const currentYear = currentDate.getFullYear();
              
              // Calculate current semester
              const semester = (currentMonth >= 6 && currentMonth <= 11) ? 'Odd' : 'Even';
              
              // Calculate academic year
              const academicYear = currentMonth >= 6 
                ? `${currentYear}-${currentYear + 1}` 
                : `${currentYear - 1}-${currentYear}`;
              
              if (showSemester) onSemesterChange(semester);
              if (showAcademicYear) onAcademicYearChange(academicYear);
            }}
            className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition"
          >
            Current Semester
          </button>
        </div>
      </div>
    </div>
  );
};

export default SemesterFilter;
