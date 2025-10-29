import React from 'react';

const DepartmentIndicator = ({ user }) => {
  if (!user) return null;

  const { role, department } = user;

  // IR (vadmin) has college-wide access
  const isIR = role === 'vadmin';
  const isHOD = role === 'hod';
  const isFaculty = role === 'faculty';

  // Determine access level
  const accessLevel = isIR ? 'College-wide Access' : 'Department-level Access';
  
  // Color scheme based on role
  const bgColor = isIR 
    ? 'bg-gradient-to-r from-purple-500 to-indigo-600' 
    : isHOD 
    ? 'bg-gradient-to-r from-green-500 to-teal-600'
    : 'bg-gradient-to-r from-blue-500 to-cyan-600';

  const textColor = 'text-white';
  const iconColor = isIR ? 'text-yellow-300' : 'text-green-200';

  return (
    <div className={`${bgColor} ${textColor} rounded-lg shadow-lg p-4 mb-6`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Icon */}
          <div className={`${iconColor}`}>
            {isIR ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            )}
          </div>

          {/* Text Info */}
          <div>
            <h3 className="text-lg font-bold">
              {isIR ? 'All Departments' : department}
            </h3>
            <p className="text-sm opacity-90">{accessLevel}</p>
          </div>
        </div>

        {/* Access Badge */}
        <div className="flex flex-col items-end">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            isIR 
              ? 'bg-yellow-300 text-purple-900' 
              : 'bg-white bg-opacity-30 text-white'
          }`}>
            {isIR ? 'Full Access' : 'Restricted'}
          </span>
          {!isIR && (
            <p className="text-xs mt-1 opacity-75">
              {isHOD ? 'HOD Access' : 'Faculty Access'}
            </p>
          )}
        </div>
      </div>

      {/* Additional Info Bar */}
      <div className="mt-3 pt-3 border-t border-white border-opacity-30">
        <div className="flex items-center text-xs opacity-90">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {isIR 
            ? 'You can view and manage data from all departments across the college' 
            : `You can only view and manage data from the ${department} department`
          }
        </div>
      </div>
    </div>
  );
};

export default DepartmentIndicator;
