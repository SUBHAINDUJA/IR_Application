import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate, Link } from "react-router-dom";

function StudentLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/student/login", {
        username,
        password,
      });

      const user = res.data.user;

      // ✅ Check role = student
      if (user.role !== "student") {
        Swal.fire("Access Denied", "Only students can login here", "error");
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(user));

      Swal.fire({
        icon: "success",
        title: "Login Successful",
        text: `Welcome ${user.name}!`,
        timer: 2000,
        showConfirmButton: false,
      });

      navigate("/student-dashboard"); // your future page
    } catch (err) {
      Swal.fire(
        "Login Failed",
        err.response?.data?.error || "Something went wrong",
        "error"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
         style={{ backgroundImage: "url('/necs.jpg')" }}>
      {/* Dark overlay for better contrast */}
      <div className="absolute inset-0 bg-black/50"></div>
      
      {/* Login Card with improved visibility */}
      <div className="relative bg-white/90 backdrop-blur-lg p-8 rounded-2xl shadow-2xl w-96 border border-white/20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
          Student Login
        </h2>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Username</label>
            <input 
              type="text" 
              value={username} 
              onChange={e => setUsername(e.target.value)}
              required 
              className="mt-1 w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white shadow-sm transition"
              placeholder="Enter your username"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              required 
              className="mt-1 w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white shadow-sm transition"
              placeholder="Enter your password"
            />
          </div>
          <button 
            type="submit"
            className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-teal-600 text-white font-bold shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            Login
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-gray-700">
          Don't have an account?{" "}
          <Link to="/student-signup" className="text-blue-700 font-semibold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default StudentLogin;