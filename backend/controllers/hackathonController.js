// hackathonController.js
const db = require("../config/db");

const getHackathonEvents = (req, res) => {
  const sql = `
    SELECT h.id, h.event_name, h.poster, h.reg_link, h.end_date, 
           f.fullname AS faculty_name, f.department AS faculty_department
    FROM hackathon_events h
    JOIN faculty f ON h.faculty_id = f.id
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database Error", error: err });
    res.json(results);
  });
};

module.exports = { getHackathonEvents };
