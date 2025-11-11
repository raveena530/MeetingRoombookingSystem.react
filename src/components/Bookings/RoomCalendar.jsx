import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import bootstrap5Plugin from "@fullcalendar/bootstrap5";
import {
  getBookingsForRoom,
  createBooking,
  cancelBooking,
  updateBookingStatus,
  autoMarkCompleted,
} from "./BookingService";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import { toast } from "react-toastify"; 
import "bootstrap/dist/css/bootstrap.min.css";

const RoomCalendar = () => {
  const { roomId } = useParams();
  const location = useLocation();
  const roomName = location.state?.roomName || "Meeting Room";

  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [purpose, setPurpose] = useState("");
  const [filter, setFilter] = useState("active");
  const [lastUpdated, setLastUpdated] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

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
    fetchBookings();

    if (role === "Admin") {
      autoMarkCompleted();
    }

    const interval = setInterval(() => {
      fetchBookings();
    }, role === "Admin" ? 30000 : 60000);

    return () => clearInterval(interval);
  }, [roomId, filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await getBookingsForRoom(roomId);
      let data = res.data;

      if (filter === "active") {
        data = data.filter(
          (b) => b.status !== "Cancelled" && b.status !== "Completed"
        );
      } else if (filter === "completed") {
        data = data.filter((b) => b.status === "Completed");
      } else if (filter === "cancelled") {
        data = data.filter((b) => b.status === "Cancelled");
      }

      const formatted = data.map((b) => ({
        id: b.id,
        title: `${b.purpose} (${b.userName})`,
        start: b.startTime,
        end: b.endTime,
        extendedProps: { ...b },
        backgroundColor:
          b.status === "Cancelled"
            ? "#6c757d"
            : b.status === "Completed"
            ? "#0d6efd"
            : b.status === "Approved"
            ? "#198754"
            : "#ffc107",
        borderColor: "#000",
      }));

      setEvents(formatted);
      setLastUpdated(new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
      }));
    } catch (err) {
      console.error("Failed to load bookings", err);
      toast.error(" Failed to load bookings. Please try again later.", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (info) => {
    const start = new Date(info.startStr);
    const end = new Date(info.endStr);

    if (start.getHours() < 9 || end.getHours() > 21) {
      toast.warn(" Bookings allowed only between 9 AM and 9 PM (IST).", {
        position: "top-center",
        autoClose: 3000,
        theme: "colored",
      });
      return;
    }

    setSelectedSlot({ start, end });
    setShowModal(true);
  };

  const handleBook = async () => {
  try {
    const payload = {
      roomId,
      userId: role === "Admin" ? userId : 0,
      startTime: selectedSlot.start.toISOString(),
      endTime: selectedSlot.end.toISOString(),
      purpose,
    };

    const res = await createBooking(payload);

    toast.success(" " + res.data.message, {
      position: "top-right",
      autoClose: 2500,
      theme: "colored",
    });

    setShowModal(false);
    setPurpose("");
    fetchBookings();
  } catch (err) {
    const message =
      err.response?.data?.message ||
      err.response?.data?.Message ||
      "Booking failed. Please try again.";

    // 🕒 Handle specific backend validation cases professionally
    if (message.toLowerCase().includes("past")) {
      toast.warning("Cannot create a booking in the past. Please select a future slot.", {
        position: "top-center",
        autoClose: 3500,
        theme: "colored",
      });
    } else if (message.toLowerCase().includes("booked")) {
      toast.error(" This room is already booked for that time.", {
        position: "top-center",
        autoClose: 3500,
        theme: "colored",
      });
    } else if (message.toLowerCase().includes("9 am") || message.toLowerCase().includes("9 pm")) {
      toast.info(" Bookings are only allowed between 9 AM and 9 PM (IST).", {
        position: "top-center",
        autoClose: 3500,
        theme: "colored",
      });
    } else {
      toast.error(" " + message, {
        position: "top-center",
        autoClose: 3500,
        theme: "colored",
      });
    }
  }
};


  const handleEventClick = async (info) => {
    const booking = info.event.extendedProps;

    try {
      if (role === "Admin") {
        setSelectedBooking(booking);
      } else {
        if (booking.userId !== parseInt(userId)) {
          toast.warn(" You can only cancel your own meetings.", {
            position: "top-center",
            autoClose: 2500,
            theme: "colored",
          });
          return;
        }

        if (window.confirm("Cancel your meeting?")) {
          await cancelBooking(booking.id);
          toast.success("Your booking has been cancelled.", {
            position: "top-right",
            autoClose: 2500,
            theme: "colored",
          });
          fetchBookings();
        }
      }
    } catch (err) {
      toast.error(" Something went wrong. Please try again later.", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      });
    }
  };

  const handleAdminAction = async (action) => {
    try {
      if (!selectedBooking) return;
      if (action === "approve") {
        await updateBookingStatus(selectedBooking.id, "Approved");
        toast.success(" Meeting approved successfully.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      } else {
        await cancelBooking(selectedBooking.id);
        toast.info(" Meeting cancelled successfully.", {
          position: "top-right",
          autoClose: 2500,
          theme: "colored",
        });
      }
      setSelectedBooking(null);
      fetchBookings();
    } catch (err) {
      toast.error("Action failed. Please try again.", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      });
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center text-black fw-bold mb-3">
        {roomName} — Meeting Schedule
      </h3>

      {role === "Admin" && (
        <div className="d-flex justify-content-center mb-3 gap-3">
          <Button
            variant={filter === "active" ? "success" : "outline-success"}
            onClick={() => setFilter("active")}
          >
            Active
          </Button>
          <Button
            variant={filter === "completed" ? "primary" : "outline-primary"}
            onClick={() => setFilter("completed")}
          >
            Completed
          </Button>
          <Button
            variant={filter === "cancelled" ? "secondary" : "outline-secondary"}
            onClick={() => setFilter("cancelled")}
          >
            Cancelled
          </Button>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex gap-3">
          <span className="badge bg-success">Approved</span>
          <span className="badge bg-warning text-dark">Pending</span>
          <span className="badge bg-secondary">Cancelled</span>
          <span className="badge bg-primary">Completed</span>
        </div>

        <div className="d-flex align-items-center gap-2 text-muted">
          {loading && <Spinner animation="border" size="sm" />}
          <small>🔄 Auto-refresh active (Last updated: {lastUpdated})</small>
        </div>
      </div>

      <FullCalendar
        plugins={[timeGridPlugin, interactionPlugin, bootstrap5Plugin]}
        initialView="timeGridWeek"
        selectable={role === "Employee" || role === "Admin"}
        events={events}
        select={handleSelect}
        eventClick={handleEventClick}
        slotMinTime="09:00:00"
        slotMaxTime="21:00:00"
        allDaySlot={false}
        height="auto"
        themeSystem="bootstrap5"
      />

      {/* Booking Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Book {roomName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Purpose</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handleBook}>
            Confirm Booking
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Admin Manage Modal */}
      <Modal show={!!selectedBooking} onHide={() => setSelectedBooking(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Manage Booking</Modal.Title>
        </Modal.Header>
        {selectedBooking && (
          <Modal.Body>
            <p><strong>Purpose:</strong> {selectedBooking.purpose}</p>
            <p><strong>Booked By:</strong> {selectedBooking.userName}</p>
            <p>
              <strong>Time:</strong>{" "}
              {new Date(selectedBooking.startTime).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
              -{" "}
              {new Date(selectedBooking.endTime).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <span className="badge bg-info text-dark">{selectedBooking.status}</span>
            </p>
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="danger" onClick={() => handleAdminAction("cancel")}>
            Cancel 
          </Button>
          <Button variant="success" onClick={() => handleAdminAction("approve")}>
            Approve 
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default RoomCalendar;
