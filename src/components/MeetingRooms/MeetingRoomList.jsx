// src/components/MeetingRooms/MeetingRoomList.jsx
import React, { useEffect, useState } from "react";
import { getRooms, deleteRoom } from "./MeetingRoomService";
import MeetingRoomForm from "./MeetingRoomForm";
import { toast } from "react-toastify"; 

const MeetingRoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const fetchRooms = async () => {
    try {
      const data = await getRooms();
      setRooms(data);
      toast.success("Meeting rooms loaded successfully.", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
    } catch (err) {
      console.error("Error fetching rooms:", err);
      toast.error(" Failed to load meeting rooms.", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      });
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this room?")) {
      try {
        await deleteRoom(id);
        toast.info(" Meeting room deleted successfully.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
        fetchRooms();
      } catch (err) {
        console.error("Error deleting room:", err);
        toast.error(" Failed to delete room. Try again later.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      }
    } else {
      toast.warn("Deletion cancelled.", {
        position: "top-right",
        autoClose: 2000,
        theme: "colored",
      });
    }
  };

  const handleEdit = (room) => {
    setSelectedRoom(room);
    setShowForm(true);
  };

  const handleAdd = () => {
    setSelectedRoom(null);
    setShowForm(true);
  };

  return (
    <div className="meeting-room-container">
      <h2 className="mb-4">Meeting Room Management</h2>

      {!showForm ? (
        <>
          <button className="btn btn-success mb-3" onClick={handleAdd}>
            + Add Room
          </button>

          <table className="table table-striped table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Name</th>
                <th>Location</th>
                <th>Capacity</th>
                <th>Equipments</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.length > 0 ? (
                rooms.map((room) => (
                  <tr key={room.id}>
                    <td>{room.name}</td>
                    <td>{room.location}</td>
                    <td>{room.capacity}</td>
                    <td>{room.equipments}</td>
                    <td>{room.status}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-warning me-2"
                        onClick={() => handleEdit(room)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(room.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">
                    No rooms found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      ) : (
        <MeetingRoomForm
          room={selectedRoom}
          onCancel={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            fetchRooms();
            toast.success(" Room saved successfully!", {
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

export default MeetingRoomList;
