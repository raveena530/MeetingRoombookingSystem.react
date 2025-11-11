import React, { useEffect, useState } from "react";
import { getRooms } from "./BookingService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify"; 

const AvailableRooms = () => {
  const [rooms, setRooms] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await getRooms();
      setRooms(res.data);
    } catch (err) {
      console.error("Error fetching rooms:", err);
      toast.error(" Failed to load meeting rooms.", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      }); // ✅ Replaced alert() with toast
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="text-center text-black fw-bold mb-4">
        Available Meeting Rooms
      </h2>

      <div className="row">
        {rooms.map((room) => (
          <div className="col-md-6 mb-4" key={room.id}>
            <div className="card shadow-lg border-0 h-100">
              <div className="card-body">
                <h4 className="card-title text-dark fw-bold">{room.name}</h4>
                <p className="text-muted mb-1">📍 Location: {room.location}</p>
                <p className="text-muted mb-1">👥 Capacity: {room.capacity}</p>
                <p className="text-muted mb-3">
                  🧰 Equipments: {room.equipments || "None"}
                </p>
                <button
                  className="btn btn-primary w-100"
                  onClick={() =>
                    navigate(`/book/${room.id}`, {
                      state: { roomName: room.name },
                    })
                  }
                >
                  View Calendar & Book
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AvailableRooms;
