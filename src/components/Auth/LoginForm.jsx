import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify"; 

function LoginForm() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("https://localhost:7177/api/Auth/login", formData);
      const token = response.data.token || response.data.Token;

      // ✅ Decode token to extract role
      const decoded = jwtDecode(token);
      const role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

      // ✅ Store token and role
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      // 🔥 Trigger navbar update
      window.dispatchEvent(new Event("storage"));

      // ✅ Toast instead of alert
      toast.success(`Login successful as ${role}!`, {
        position: "top-right",
        autoClose: 2500,
      });

      // ✅ Redirect based on role (with slight delay for toast)
      setTimeout(() => {
        if (role === "Admin") navigate("/users");
        else navigate("/roomss");
      }, 1000);
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid credentials";
      toast.error(msg, {
        position: "top-right",
        autoClose: 2500,
      });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card shadow-lg p-4">
        <h3 className="text-center mb-4 text-black fw-bold">LOGIN</h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100">
            Login
          </button>
        </form>

        <p className="text-center mt-3">
          Don’t have an account?{" "}
          <Link
            to="/register"
            className="text-decoration-none text-primary fw-semibold"
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginForm;
