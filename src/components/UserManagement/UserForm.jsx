import React, { useState, useEffect } from "react";
import { createUser, updateUser } from "./UserService";
import { toast } from "react-toastify"; 

const UserForm = ({ user, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    role: "",
    password: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        department: user.department,
        role: user.role,
        password: "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (user) {
        await updateUser(user.id, formData);
        toast.success("User updated successfully!", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      } else {
        await createUser(formData);
        toast.success(" User created successfully!", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      }
      onSubmit();
    } catch (error) {
      console.error("Error saving user:", error);
      const message =
        error.response?.data?.Message ||
        error.response?.data?.message ||
        " Something went wrong. Please try again.";

      toast.error(message, {
        position: "top-right",
        autoClose: 3000,
        theme: "colored",
      });
    }
  };

  return (
    <div className="card p-4 shadow">
      <h4 className="mb-3 text-black">{user ? "Edit User" : "Add User"}</h4>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Name</label>
          <input
            type="text"
            name="name"
            className="form-control"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label>Email</label>
          <input
            type="email"
            name="email"
            className="form-control"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label>Department</label>
          <input
            type="text"
            name="department"
            className="form-control"
            value={formData.department}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label>Role</label>
          <select
            name="role"
            className="form-select"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="">Select Role</option>
            <option value="Admin">Admin</option>
            <option value="Employee">Employee</option>
          </select>
        </div>

        {/* ✅ Only show password field when creating a new user */}
        {!user && (
          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
        )}

        <button type="submit" className="btn btn-success me-2">
          Save
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
};

export default UserForm;
