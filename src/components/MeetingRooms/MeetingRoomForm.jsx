import React, { useState, useEffect } from "react";
import { createRoom, updateRoom, getRooms } from "./MeetingRoomService";
import { toast } from "react-toastify"; // ✅ Toastify import

const MeetingRoomForm = ({ room, onCancel, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: room?.name || "",
    location: room?.location || "",
    capacity: room?.capacity || "",
    equipments: room?.equipments || "",
    status: room?.status || "Active",
  });

  const [existingRooms, setExistingRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await getRooms();
        setExistingRooms(response?.data || []);
      } catch (err) {
        console.error("Failed to fetch meeting rooms", err);
        setExistingRooms([]);
        toast.error(" Failed to fetch meeting rooms.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (loading) {
        toast.info(" Please wait, loading meeting rooms...", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
        return;
      }

      if (!Array.isArray(existingRooms)) {
        toast.error(" Meeting room data not loaded. Try again later.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
        return;
      }

      // ✅ Validate max 2 rooms
      if (!room && existingRooms.length >= 2) {
        toast.warn(" Cannot create more than 2 meeting rooms (A & B only).", {
          position: "top-center",
          autoClose: 3000,
          theme: "colored",
        });
        return;
      }

      // ✅ Validate duplicate name
      const duplicate = existingRooms.some(
        (r) =>
          r.name?.toLowerCase().trim() === formData.name.trim().toLowerCase() &&
          r.id !== room?.id
      );
      if (duplicate) {
        toast.error(` Meeting room '${formData.name}' already exists.`, {
          position: "top-center",
          autoClose: 3000,
          theme: "colored",
        });
        return;
      }

      // ✅ Create or Update
      if (room) {
        const response = await updateRoom(room.id, formData);
        toast.success(
          response.data?.Message || "Meeting room updated successfully!",
          { position: "top-right", autoClose: 2500, theme: "colored" }
        );
      } else {
        const response = await createRoom(formData);
        toast.success(
          response.data?.Message || " Meeting room created successfully!",
          { position: "top-right", autoClose: 2500, theme: "colored" }
        );
      }

      onSuccess();
    } catch (err) {
      console.error("Error saving meeting room:", err);
      const backendMessage =
        err.response?.data?.Message ||
        err.response?.data?.message ||
        err.message ||
        "An unexpected error occurred.";

      toast.error(` ${backendMessage}`, {
        position: "top-right",
        autoClose: 3000,
        theme: "colored",
      });
    }
  };

  return (
    <div className="card p-4 shadow">
      <h4>{room ? "Edit Meeting Room" : "Add New Meeting Room"}</h4>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label>Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label>Capacity</label>
          <input
            type="number"
            name="capacity"
            value={formData.capacity}
            className="form-control"
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label>Equipments</label>
          <input
            type="text"
            name="equipments"
            value={formData.equipments}
            className="form-control"
            onChange={handleChange}
          />
        </div>
        <div className="mb-3">
          <label>Status</label>
          <select
            name="status"
            className="form-select"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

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

export default MeetingRoomForm;
