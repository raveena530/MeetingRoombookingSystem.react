// src/components/UserManagement/UserList.jsx
import React, { useEffect, useState } from "react";
import { getUsers, deleteUser } from "./UserService";
import UserForm from "./UserForm";
import { toast } from "react-toastify"; // ✅ Added Toastify import

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchUsers = async () => {
    try {
      const response = await getUsers();
       setUsers(response.data);
      toast.success("Users loaded successfully!", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
    } catch (err) {
      console.error("Error fetching users:", err);
      toast.error(" Failed to load users. Please try again.", {
        position: "top-right",
        autoClose: 3000,
        theme: "colored",
      });
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id);
        toast.info("User deleted successfully.", {
          position: "top-right",
          autoClose: 2000,
          theme: "colored",
        });
        fetchUsers();
      } catch (err) {
        console.error("Error deleting user:", err);
        toast.error("Failed to delete user. Try again later.", {
          position: "top-right",
          autoClose: 3000,
          theme: "colored",
        });
      }
    } else {
      toast.warn(" Deletion cancelled.", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
    }
  };

  const handleAdd = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleFormSubmit = () => {
    setShowForm(false);
    fetchUsers();
    toast.success("User details saved successfully!", {
      position: "top-right",
      autoClose: 2000,
      theme: "colored",
    });
  };

  return (
    <div className="management-container mt-4">
      <h3 className="text-black mb-3">User Management</h3>

      {!showForm ? (
        <>
          <button className="btn btn-success mb-3" onClick={handleAdd}>
            + Add User
          </button>

          <table className="table table-bordered table-striped">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.department}</td>
                    <td>{u.role}</td>
                    <td>
                      <button
                        className="btn btn-primary btn-sm me-2"
                        onClick={() => handleEdit(u)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      ) : (
        <UserForm
          user={editingUser}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            toast.info("↩ Action cancelled.", {
              position: "top-right",
              autoClose: 2000,
              theme: "colored",
            });
          }}
        />
      )}
    </div>
  );
};

export default UserList;
