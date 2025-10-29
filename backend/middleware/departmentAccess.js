const db = require("../config/db");
const util = require("util");
const dbQuery = util.promisify(db.query).bind(db);

/**
 * Middleware to enforce department-level access control
 * Faculty and HOD can only access their own department data
 * IR (vadmin) has access to all departments
 */
const checkDepartmentAccess = async (req, res, next) => {
  try {
    // Try to get user from req.user (set by auth middleware) or from headers
    let user = req.user;
    
    // If not in req.user, try to parse from headers
    if (!user && req.headers.user) {
      try {
        user = JSON.parse(req.headers.user);
        req.user = user; // Set it for downstream use
      } catch (parseError) {
        console.error("Error parsing user from headers:", parseError);
        return res.status(401).json({ error: "Invalid user data in headers" });
      }
    }
    
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    console.log('🔐 Authenticated user:', { id: user.id, name: user.name, role: user.role, department: user.department });
    
    // IR (vadmin) has access to everything
    if (user.role === "vadmin") {
      req.departmentFilter = null; // No filter - access all
      req.canAccessAllDepartments = true;
      return next();
    }
    
    // Faculty and HOD are restricted to their department
    if (user.role === "faculty" || user.role === "hod") {
      req.departmentFilter = user.department;
      req.canAccessAllDepartments = false;
      return next();
    }
    
    // Student access (if needed)
    if (user.role === "student") {
      req.studentFilter = user.id;
      req.departmentFilter = user.department;
      req.canAccessAllDepartments = false;
      return next();
    }
    
    // Unknown role
    res.status(403).json({ error: "Unauthorized role" });
  } catch (error) {
    console.error("Department access control error:", error);
    res.status(500).json({ error: "Access control check failed" });
  }
};

/**
 * Validate if user has access to specific department data
 * @param {string} userDepartment - User's department
 * @param {string} userRole - User's role
 * @param {string} targetDepartment - Department being accessed
 * @returns {boolean} - True if access allowed
 */
const validateDepartmentAccess = (userDepartment, userRole, targetDepartment) => {
  // IR can access any department
  if (userRole === "vadmin") return true;
  
  // Faculty/HOD can only access their own department
  if (userRole === "faculty" || userRole === "hod") {
    return userDepartment === targetDepartment;
  }
  
  // Students can only access their own department
  if (userRole === "student") {
    return userDepartment === targetDepartment;
  }
  
  return false;
};

/**
 * Middleware to log access attempts for audit purposes
 * Use this after checkDepartmentAccess for sensitive operations
 */
const logAccess = async (req, res, next) => {
  try {
    const user = req.user;
    const { resourceType, resourceId, targetDepartment } = req.body;
    
    // Only log if user is authenticated
    if (user) {
      const logEntry = {
        user_id: user.id,
        user_role: user.role,
        user_department: user.department || null,
        action: req.method,
        resource_type: resourceType || 'unknown',
        resource_id: resourceId || 0,
        target_department: targetDepartment || null,
        access_granted: true,
        ip_address: req.ip || req.connection.remoteAddress,
        user_agent: req.get('user-agent') || null
      };
      
      // Log asynchronously, don't wait for completion
      dbQuery(
        `INSERT INTO access_audit_log SET ?`,
        logEntry
      ).catch(err => console.error("Audit log error:", err));
    }
    
    next();
  } catch (error) {
    // Don't block request if logging fails
    console.error("Access logging error:", error);
    next();
  }
};

/**
 * Apply department filter to SQL query
 * @param {string} baseQuery - Base SQL query
 * @param {object} user - User object from req.user
 * @param {string} departmentColumn - Column name for department (default: 'department')
 * @returns {object} - { query, params }
 */
const applyDepartmentFilter = (baseQuery, user, departmentColumn = 'department') => {
  let query = baseQuery;
  const params = [];
  
  // IR can access all departments
  if (user.role === "vadmin") {
    return { query, params };
  }
  
  // Add department filter for Faculty/HOD/Student
  if (user.role === "faculty" || user.role === "hod" || user.role === "student") {
    // Check if WHERE clause already exists
    if (query.toLowerCase().includes('where')) {
      query += ` AND ${departmentColumn} = ?`;
    } else {
      query += ` WHERE ${departmentColumn} = ?`;
    }
    params.push(user.department);
  }
  
  return { query, params };
};

/**
 * Check if user can access specific resource
 * @param {number} userId - User ID
 * @param {string} resourceType - Type of resource (application, student, report)
 * @param {number} resourceId - Resource ID
 * @returns {Promise<boolean>}
 */
const canAccessResource = async (userId, resourceType, resourceId) => {
  try {
    // Get user details
    const userResult = await dbQuery(
      "SELECT id, role, department FROM users WHERE id = ?",
      [userId]
    );
    
    if (!userResult || userResult.length === 0) {
      return false;
    }
    
    const user = userResult[0];
    
    // IR can access everything
    if (user.role === "vadmin") {
      return true;
    }
    
    // Check resource-specific access
    switch (resourceType) {
      case 'application':
        const appResult = await dbQuery(
          `SELECT a.*, u.department 
           FROM applications a 
           JOIN users u ON a.faculty_id = u.id 
           WHERE a.id = ?`,
          [resourceId]
        );
        if (appResult && appResult.length > 0) {
          return appResult[0].department === user.department;
        }
        break;
        
      case 'student_application':
        const studentAppResult = await dbQuery(
          `SELECT sa.*, s.department 
           FROM student_applications sa 
           JOIN users s ON sa.student_id = s.id 
           WHERE sa.id = ?`,
          [resourceId]
        );
        if (studentAppResult && studentAppResult.length > 0) {
          return studentAppResult[0].department === user.department;
        }
        break;
        
      case 'student':
        const studentResult = await dbQuery(
          "SELECT department FROM users WHERE id = ? AND role = 'student'",
          [resourceId]
        );
        if (studentResult && studentResult.length > 0) {
          return studentResult[0].department === user.department;
        }
        break;
        
      default:
        return false;
    }
    
    return false;
  } catch (error) {
    console.error("Resource access check error:", error);
    return false;
  }
};

module.exports = {
  checkDepartmentAccess,
  validateDepartmentAccess,
  logAccess,
  applyDepartmentFilter,
  canAccessResource
};
