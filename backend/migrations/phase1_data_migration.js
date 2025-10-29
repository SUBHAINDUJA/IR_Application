// Populate semester and academic_year for existing records
const db = require("../config/db");
const util = require("util");
const dbQuery = util.promisify(db.query).bind(db);

function calculateSemester(date) {
  const month = new Date(date).getMonth() + 1;
  return (month >= 6 && month <= 11) ? "Odd" : "Even";
}

function calculateAcademicYear(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  return month >= 6 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
}

async function migrateExistingData() {
  try {
    console.log("Starting Phase 1 data migration...");
    
    // Update applications table
    console.log("Updating applications table...");
    const apps = await dbQuery("SELECT id, fromDate FROM applications WHERE semester IS NULL");
    console.log(`Found ${apps.length} applications to update`);
    
    for (const app of apps) {
      if (app.fromDate) {
        const semester = calculateSemester(app.fromDate);
        const academicYear = calculateAcademicYear(app.fromDate);
        await dbQuery(
          "UPDATE applications SET semester = ?, academic_year = ? WHERE id = ?",
          [semester, academicYear, app.id]
        );
      }
    }
    console.log(`✓ Updated ${apps.length} applications`);
    
    // Update student_applications table
    console.log("Updating student_applications table...");
    const studentApps = await dbQuery("SELECT id, start_date FROM student_applications WHERE semester IS NULL");
    console.log(`Found ${studentApps.length} student applications to update`);
    
    for (const app of studentApps) {
      if (app.start_date) {
        const semester = calculateSemester(app.start_date);
        const academicYear = calculateAcademicYear(app.start_date);
        await dbQuery(
          "UPDATE student_applications SET semester = ?, academic_year = ? WHERE id = ?",
          [semester, academicYear, app.id]
        );
      }
    }
    console.log(`✓ Updated ${studentApps.length} student applications`);
    
    // Update student_hack_apply table
    console.log("Updating student_hack_apply table...");
    const hackApps = await dbQuery("SELECT id, from_date FROM student_hack_apply WHERE semester IS NULL");
    console.log(`Found ${hackApps.length} hackathon applications to update`);
    
    for (const app of hackApps) {
      if (app.from_date) {
        const semester = calculateSemester(app.from_date);
        const academicYear = calculateAcademicYear(app.from_date);
        await dbQuery(
          "UPDATE student_hack_apply SET semester = ?, academic_year = ? WHERE id = ?",
          [semester, academicYear, app.id]
        );
      }
    }
    console.log(`✓ Updated ${hackApps.length} hackathon applications`);
    
    console.log("\n✓ Phase 1 data migration completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during data migration:", error);
    process.exit(1);
  }
}

// Run migration if executed directly
if (require.main === module) {
  migrateExistingData();
}

module.exports = { migrateExistingData, calculateSemester, calculateAcademicYear };
