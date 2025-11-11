import React, { useEffect, useState } from "react";
import { getUserBookings, cancelBooking } from "./BookingService";
import { toast } from "react-toastify"; 

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  // ✅ Decode userId from JWT
  function getUserIdFromToken(token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
    } catch {
      return null;
    }
  }

  const userId = getUserIdFromToken(token);

  useEffect(() => {
    fetchMyBookings();
  }, [userId]);

  const fetchMyBookings = async () => {
    try {
      const res = await getUserBookings(userId);
      setBookings(res.data);
    } catch (err) {
      console.error("Error loading bookings:", err);
      setError("Failed to load your booking history.");
      toast.error(" Failed to load your booking history.", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      }); // ✅ Added error toast
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await cancelBooking(id);
      toast.success(" Booking cancelled successfully!", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      }); // ✅ Success toast
      fetchMyBookings();
    } catch (err) {
      if (err.response?.status === 403) {
        toast.warn(" You are not authorized to cancel this booking.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      } else {
        toast.error(" Something went wrong. Please try again.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      }
    }
  };

  if (loading) return <h5 className="text-center mt-5">Loading your bookings...</h5>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="container mt-4">
      <h3 className="text-center text-black fw-bold mb-4">
        My Meeting Room Bookings
      </h3>

      {bookings.length === 0 ? (
        <p className="text-center text-muted">No booking history found.</p>
      ) : (
        <table className="table table-striped table-hover shadow-sm">
          <thead className="table-dark text-center">
            <tr>
              <th>#</th>
              <th>Room</th>
              <th>Purpose</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody className="text-center">
            {bookings.map((b, index) => (
              <tr key={b.id}>
                <td>{index + 1}</td>
                <td>{b.roomName}</td>
                <td>{b.purpose}</td>
                <td>
                  {new Date(b.startTime).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}
                </td>
                <td>
                  {new Date(b.endTime).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}
                </td>
                <td>
                  <span
                    className={`badge ${
                      b.status === "Approved"
                        ? "bg-success"
                        : b.status === "Pending"
                        ? "bg-warning text-dark"
                        : b.status === "Cancelled"
                        ? "bg-secondary"
                        : "bg-info"
                    }`}
                  >
                    {b.status}
                  </span>
                </td>
                <td>
                  {b.status === "Pending" || b.status === "Approved" ? (
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleCancel(b.id)}
                    >
                      Cancel
                    </button>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MyBookings;
