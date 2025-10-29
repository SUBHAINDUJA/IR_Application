const db = require("../config/db");

/**
 * Audit Logging Middleware
 * Logs all data access attempts to the access_audit_log table
 */

// Log access attempt
const logAccess = async (userId, userRole, resource, action, department = null, success = true, details = null) => {
  try {
    const sql = `
      INSERT INTO access_audit_log 
      (user_id, user_role, resource_accessed, action_performed, department, success, details)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    await db.query(sql, [
      userId,
      userRole,
      resource,
      action,
      department,
      success,
      details ? JSON.stringify(details) : null
    ]);
  } catch (error) {
    console.error("Error logging access:", error);
    // Don't throw error - audit logging should not break the application
  }
};

// Middleware to audit all requests
const auditMiddleware = (resource) => {
  return async (req, res, next) => {
    const user = req.user;
    
    if (!user) {
      // No user in request - skip audit logging
      return next();
    }

    const action = `${req.method} ${req.path}`;
    const department = user.department || null;

    // Store original send function
    const originalSend = res.send;

    // Override send to capture response
    res.send = function (data) {
      const success = res.statusCode >= 200 && res.statusCode < 400;
      
      // Log the access
      logAccess(
        user.id,
        user.role,
        resource,
        action,
        department,
        success,
        {
          statusCode: res.statusCode,
          method: req.method,
          path: req.path,
          query: req.query,
          params: req.params
        }
      ).catch(err => console.error("Audit log error:", err));

      // Call original send
      originalSend.call(this, data);
    };

    next();
  };
};

// Audit specific action
const auditAction = async (req, actionName, additionalDetails = {}) => {
  const user = req.user;
  
  if (!user) return;

  await logAccess(
    user.id,
    user.role,
    actionName,
    req.method,
    user.department || null,
    true,
    {
      ...additionalDetails,
      ip: req.ip,
      userAgent: req.get('user-agent')
    }
  );
};

// Get audit logs with filters (for IR/HOD to view)
const getAuditLogs = async (req, res) => {
  const { role, department } = req.user;
  const { startDate, endDate, userRole, resource, userId } = req.query;

  // Only IR and HOD can view audit logs
  if (role !== 'vadmin' && role !== 'hod') {
    return res.status(403).json({ error: "Access denied: Insufficient permissions" });
  }

  let conditions = [];
  let params = [];

  // HOD can only view logs from their department
  if (role === 'hod') {
    conditions.push('department = ?');
    params.push(department);
  }

  if (startDate && endDate) {
    conditions.push('accessed_at BETWEEN ? AND ?');
    params.push(startDate, endDate);
  }

  if (userRole) {
    conditions.push('user_role = ?');
    params.push(userRole);
  }

  if (resource) {
    conditions.push('resource_accessed LIKE ?');
    params.push(`%${resource}%`);
  }

  if (userId) {
    conditions.push('user_id = ?');
    params.push(userId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT 
      aal.*,
      u.name AS user_name,
      u.email AS user_email
    FROM access_audit_log aal
    LEFT JOIN users u ON aal.user_id = u.id
    ${whereClause}
    ORDER BY aal.accessed_at DESC
    LIMIT 1000
  `;

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("Error fetching audit logs:", err);
      return res.status(500).json({ error: "Database error", details: err.message });
    }

    // Parse JSON details
    const processedResults = results.map(log => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null
    }));

    res.json(processedResults);
  });
};

// Get audit summary/statistics
const getAuditSummary = async (req, res) => {
  const { role, department } = req.user;

  if (role !== 'vadmin' && role !== 'hod') {
    return res.status(403).json({ error: "Access denied: Insufficient permissions" });
  }

  const departmentFilter = role === 'hod' ? `WHERE department = '${department}'` : '';

  const sql = `
    SELECT 
      user_role,
      resource_accessed,
      COUNT(*) as access_count,
      SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) as successful_attempts,
      SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) as failed_attempts,
      MAX(accessed_at) as last_access
    FROM access_audit_log
    ${departmentFilter}
    GROUP BY user_role, resource_accessed
    ORDER BY access_count DESC
    LIMIT 100
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching audit summary:", err);
      return res.status(500).json({ error: "Database error", details: err.message });
    }

    res.json(results);
  });
};

module.exports = {
  auditMiddleware,
  auditAction,
  getAuditLogs,
  getAuditSummary,
  logAccess
};
