import React from "react";
import { useNavigate } from "react-router-dom";
import { User, GraduationCap, Briefcase, ShieldCheck } from "lucide-react";

function Signup() {
  const navigate = useNavigate();

  const handleCardClick = (role) => {
  if (role === "student") {
    // 👉 Send student to login page first
    navigate("/student-login");
  } else {
    // 👉 Other roles go to shared login page with role state
    navigate("/login", { state: { role } });
  }
};

  const roles = [
    { 
      name: "Student", 
      color: "from-blue-500 to-blue-700", 
      icon: GraduationCap,
      description: "Access your academic portal, internships, and hackathons"
    },
    { 
      name: "Faculty", 
      color: "from-blue-500 to-blue-700", 
      icon: User,
      description: "Manage applications, mentor students, and submit reports"
    },
    { 
      name: "HOD", 
      color: "from-blue-500 to-blue-700", 
      icon: Briefcase,
      description: "Approve department applications and monitor activities"
    },
    { 
      name: "IR", 
      color: "from-blue-500 to-blue-700", 
      icon: ShieldCheck,
      description: "College-wide oversight and final approvals"
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Enhanced Navbar */}
      <nav className="w-full bg-white/90 backdrop-blur-lg py-4 shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img src="/logo1.jpg" alt="NEC Logo"
              className="w-12 h-12 md:w-16 md:h-16 object-contain rounded-lg shadow-md"
            />
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 tracking-wide">
                NATIONAL ENGINEERING COLLEGE
              </h1>
              <p className="text-sm text-gray-600">Industry Relations Portal</p>
            </div>
          </div>
          <div className="hidden md:block text-sm text-gray-600">
            <p>📧 ir@nec.edu.in</p>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center flex-grow p-6">
        <h2 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-wider text-center
                       bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent
                       animate-pulse drop-shadow-2xl">
          CENTER OF INDUSTRY RELATIONSHIP
        </h2>
        <p className="text-gray-700 mb-12 text-center max-w-2xl font-medium text-lg">
          Select your role to access the Industry Relations portal and manage your academic activities
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-6xl">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.name}
                onClick={() => handleCardClick(role.name.toLowerCase())}
                className={`cursor-pointer group p-8 rounded-2xl shadow-xl text-center 
                            bg-gradient-to-br ${role.color} text-white font-semibold
                            transform transition-all duration-300 hover:scale-110 hover:shadow-2xl 
                            relative overflow-hidden border-2 border-white/20`}
              >
                {/* Animated background effect */}
                <div className="absolute inset-0 bg-white/10 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                {/* Card content */}
                <div className="relative flex flex-col items-center space-y-4">
                  <div className="p-5 bg-white/30 rounded-full mb-2 group-hover:bg-white/40 transition-all duration-300 shadow-lg">
                    <Icon className="w-12 h-12 md:w-14 md:h-14" />
                  </div>
                  <span className="text-2xl font-bold">{role.name}</span>
                  <p className="text-sm text-white/90 leading-relaxed px-2">
                    {role.description}
                  </p>
                </div>

                {/* Pulse animation on hover */}
                <div className="absolute inset-0 rounded-2xl ring-4 ring-white/0 group-hover:ring-white/50 transition-all duration-300"></div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-600">
          <p className="text-sm">© 2025 National Engineering College - Industry Relations Department</p>
        </footer>
      </div>
    </div>
  );
}

export default Signup;