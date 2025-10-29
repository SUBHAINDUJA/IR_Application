/**
 * Utility functions for semester and academic year calculations
 * Used across application controllers to maintain consistency
 */

/**
 * Calculate semester based on date
 * June-November = Odd Semester
 * December-May = Even Semester
 * @param {Date|string} date - Date to calculate semester from
 * @returns {string} - "Odd" or "Even"
 */
function calculateSemester(date) {
  const month = new Date(date).getMonth() + 1; // 1-12
  return (month >= 6 && month <= 11) ? "Odd" : "Even";
}

/**
 * Calculate academic year based on date
 * June onwards = Current Year - Next Year
 * Before June = Previous Year - Current Year
 * @param {Date|string} date - Date to calculate academic year from
 * @returns {string} - Format: "2024-2025"
 */
function calculateAcademicYear(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1; // 1-12
  
  if (month >= 6) {
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
}

/**
 * Get current semester
 * @returns {string} - "Odd" or "Even"
 */
function getCurrentSemester() {
  return calculateSemester(new Date());
}

/**
 * Get current academic year
 * @returns {string} - Format: "2024-2025"
 */
function getCurrentAcademicYear() {
  return calculateAcademicYear(new Date());
}

/**
 * Add semester and academic year to application data
 * @param {object} applicationData - Application object
 * @param {Date|string} referenceDate - Date to calculate from (usually fromDate or start_date)
 * @returns {object} - Application data with semester and academic_year added
 */
function addSemesterInfo(applicationData, referenceDate) {
  return {
    ...applicationData,
    semester: calculateSemester(referenceDate),
    academic_year: calculateAcademicYear(referenceDate)
  };
}

module.exports = {
  calculateSemester,
  calculateAcademicYear,
  getCurrentSemester,
  getCurrentAcademicYear,
  addSemesterInfo
};
