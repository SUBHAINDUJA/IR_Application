import React, { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

function StudentSignup() {
  const [form, setForm] = useState({
    fullname: "",
    regno: "",
    department: "",
    email: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/student/signup", form);

      Swal.fire({
        icon: "success",
        title: "Signup Successful",
        text: "You can now login",
        timer: 2000,
        showConfirmButton: false,
      });

      navigate("/student-login");
    } catch (err) {
      Swal.fire(
        "Signup Failed",
        err.response?.data?.error || "Something went wrong",
        "error"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cover bg-center"
         style={{ backgroundImage: "url('/necs.jpg')" }}>
      <div className="bg-white/30 backdrop-blur-md p-8 rounded-2xl shadow-lg w-96">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
          Student Signup
        </h2>
        <form onSubmit={handleSignup} className="space-y-4">
          <input name="fullname" placeholder="Full Name" value={form.fullname} onChange={handleChange} required className="w-full px-4 py-2 rounded-lg border"/>
          <input name="regno" placeholder="Register Number" value={form.regno} onChange={handleChange} required className="w-full px-4 py-2 rounded-lg border"/>
          <input name="department" placeholder="Department" value={form.department} onChange={handleChange} required className="w-full px-4 py-2 rounded-lg border"/>
          <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required className="w-full px-4 py-2 rounded-lg border"/>
          <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required className="w-full px-4 py-2 rounded-lg border"/>
          <button type="submit"
            className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow-lg hover:scale-105 transition">
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
}

export default StudentSignup;
