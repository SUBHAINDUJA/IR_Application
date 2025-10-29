const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Simple test route
router.get('/test', (req, res) => {
  res.json({ message: 'Faculty profile routes working' });
});

// Test database schema - Check if profile columns exist
router.get('/test-schema', (req, res) => {
  const query = `
    SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = 'industry_db' 
    AND TABLE_NAME = 'users'
    AND COLUMN_NAME IN ('phd_status', 'phd_completion_year', 'phd_domain', 'phd_project_title', 
                        'domains_known', 'trl_enabled', 'trl_level', 'profile_completed', 'profile_updated_at')
    ORDER BY COLUMN_NAME
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error checking schema:', err);
      return res.status(500).json({ 
        error: 'Database error', 
        details: err.sqlMessage 
      });
    }
    
    const missingColumns = [];
    const requiredColumns = [
      'phd_status', 'phd_completion_year', 'phd_domain', 'phd_project_title',
      'domains_known', 'trl_enabled', 'trl_level', 'profile_completed', 'profile_updated_at'
    ];
    
    const foundColumns = results.map(r => r.COLUMN_NAME);
    requiredColumns.forEach(col => {
      if (!foundColumns.includes(col)) {
        missingColumns.push(col);
      }
    });
    
    res.json({
      message: 'Schema check complete',
      columnsFound: results.length,
      totalRequired: requiredColumns.length,
      allColumnsExist: missingColumns.length === 0,
      missingColumns: missingColumns,
      columns: results
    });
  });
});

// Get faculty profile
router.get('/profile/:id', (req, res) => {
  const facultyId = req.params.id;
  
  console.log('Fetching profile for faculty ID:', facultyId);
  
  const query = `
    SELECT id, username, name, designation, department, role, facultyDomain, email,
           phd_status, phd_completion_year, phd_domain, phd_project_title,
           domains_known, trl_enabled, trl_level, profile_completed, profile_updated_at
    FROM users 
    WHERE id = ? AND role = 'faculty'
  `;
  
  db.query(query, [facultyId], (err, results) => {
    if (err) {
      console.error('Error fetching faculty profile:', err);
      console.error('SQL Error:', err.sqlMessage);
      return res.status(500).json({ 
        error: 'Database error',
        details: err.sqlMessage || err.message 
      });
    }
    
    if (results.length === 0) {
      console.log('Faculty not found with ID:', facultyId);
      return res.status(404).json({ error: 'Faculty not found' });
    }
    
    console.log('Profile fetched successfully for:', results[0].name);
    
    // Ensure boolean fields are properly returned
    const profile = results[0];
    profile.trl_enabled = !!profile.trl_enabled;
    profile.profile_completed = !!profile.profile_completed;
    
    res.json(profile);
  });
});

// Update faculty profile
router.put('/profile/:id', (req, res) => {
  const facultyId = req.params.id;
  const {
    phd_status,
    phd_completion_year,
    phd_domain,
    phd_project_title,
    domains_known,
    trl_enabled,
    trl_level,
    profile_completed
  } = req.body;
  
  console.log('Updating profile for faculty ID:', facultyId);
  console.log('Request body:', req.body);
  
  const query = `
    UPDATE users SET 
      phd_status = ?,
      phd_completion_year = ?,
      phd_domain = ?,
      phd_project_title = ?,
      domains_known = ?,
      trl_enabled = ?,
      trl_level = ?,
      profile_completed = ?,
      profile_updated_at = NOW()
    WHERE id = ? AND role = 'faculty'
  `;
  
  const values = [
    phd_status || 'None',
    phd_completion_year || null,
    phd_domain || null,
    phd_project_title || null,
    domains_known || null,
    trl_enabled ? 1 : 0,
    trl_level || null,
    profile_completed ? 1 : 0,
    facultyId
  ];
  
  console.log('SQL values:', values);
  
  db.query(query, values, (err, results) => {
    if (err) {
      console.error('Error updating faculty profile:', err);
      console.error('SQL Error Code:', err.code);
      console.error('SQL Error Message:', err.sqlMessage);
      return res.status(500).json({ 
        error: 'Database error', 
        details: err.sqlMessage || err.message,
        code: err.code 
      });
    }
    
    if (results.affectedRows === 0) {
      console.log('No rows affected - faculty not found or not a faculty role');
      return res.status(404).json({ error: 'Faculty not found or not authorized' });
    }
    
    console.log('Profile updated successfully, affected rows:', results.affectedRows);
    res.json({ 
      message: 'Profile updated successfully',
      affectedRows: results.affectedRows
    });
  });
});

// Search faculties with filters
router.get('/search', (req, res) => {
  const { domain, department, phd_status, trl_level } = req.query;
  
  let query = `
    SELECT id, username, name, designation, department, role, facultyDomain, email,
           phd_status, phd_completion_year, phd_domain, phd_project_title,
           domains_known, trl_enabled, trl_level, profile_completed
    FROM users 
    WHERE role = 'faculty'
  `;
  
  const conditions = [];
  const values = [];
  
  if (domain) {
    conditions.push('domains_known LIKE ?');
    values.push(`%${domain}%`);
  }
  
  if (department) {
    conditions.push('department LIKE ?');
    values.push(`%${department}%`);
  }
  
  if (phd_status) {
    conditions.push('phd_status = ?');
    values.push(phd_status);
  }
  
  if (trl_level) {
    conditions.push('trl_level = ?');
    values.push(trl_level);
  }
  
  if (conditions.length > 0) {
    query += ' AND ' + conditions.join(' AND ');
  }
  
  query += ' ORDER BY name ASC';
  
  db.query(query, values, (err, results) => {
    if (err) {
      console.error('Error searching faculties:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    res.json(results);
  });
});

// Get all faculties for search (no filters)
router.get('/all', (req, res) => {
  const query = `
    SELECT id, username, name, designation, department, role, facultyDomain, email,
           phd_status, phd_completion_year, phd_domain, phd_project_title,
           domains_known, trl_enabled, trl_level, profile_completed
    FROM users 
    WHERE role = 'faculty'
    ORDER BY name ASC
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching all faculties:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    
    res.json(results);
  });
});

// Get faculty statistics
router.get('/stats', (req, res) => {
  const queries = {
    total: 'SELECT COUNT(*) as count FROM users WHERE role = "faculty"',
    withPhd: 'SELECT COUNT(*) as count FROM users WHERE role = "faculty" AND phd_status IN ("Completed", "Pursuing")',
    withTrl: 'SELECT COUNT(*) as count FROM users WHERE role = "faculty" AND trl_enabled = true',
    profileCompleted: 'SELECT COUNT(*) as count FROM users WHERE role = "faculty" AND profile_completed = true'
  };
  
  const promises = Object.keys(queries).map(key => {
    return new Promise((resolve, reject) => {
      db.query(queries[key], (err, results) => {
        if (err) reject(err);
        else resolve({ [key]: results[0].count });
      });
    });
  });
  
  Promise.all(promises)
    .then(results => {
      const stats = results.reduce((acc, curr) => ({ ...acc, ...curr }), {});
      res.json(stats);
    })
    .catch(err => {
      console.error('Error fetching faculty stats:', err);
      res.status(500).json({ error: 'Database error' });
    });
});

module.exports = router;
