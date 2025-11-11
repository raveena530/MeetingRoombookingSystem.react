import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimeGridPlugin from "@fullcalendar/resource-timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import bootstrap5Plugin from "@fullcalendar/bootstrap5";
import { getRooms, getTodayMeetings } from "./BookingService";
import { Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";

const TodayMeetings = () => {
  const [events, setEvents] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [roomsRes, meetingsRes] = await Promise.all([
        getRooms(),
        getTodayMeetings(),
      ]);

      const roomsData = roomsRes.data;
      const meetingsData = meetingsRes.data.filter(
        (m) => m.status !== "Cancelled" // ✅ Hide cancelled meetings
      );

      // ✅ Convert rooms into calendar resources
      const formattedRooms = roomsData.map((r) => ({
        id: r.name,
        title: r.name,
      }));
      setResources(formattedRooms);

      // ✅ Convert meetings into events
      const formattedEvents = meetingsData.map((m) => ({
        id: `${m.roomName}-${m.startTime}`,
        title: `${m.purpose} (${m.userName})`,
        start: m.startTime,
        end: m.endTime,
        resourceId: m.roomName, // ✅ tie event to room
        backgroundColor:
          m.status === "Completed"
            ? "#0d6efd"
            : m.status === "Approved"
            ? "#198754"
            : "#ffc107",
        borderColor: "#000",
      }));

      setEvents(formattedEvents);
      setLastUpdated(
        new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })
      );
    } catch (err) {
      console.error("Error loading today’s meetings:", err);
      toast.error("Failed to load today's meetings.", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center text-black fw-bold mb-3">
         Today’s Meetings —{" "}
        {new Date().toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        })}
      </h3>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex gap-3">
          <span className="badge bg-success">Approved</span>
          <span className="badge bg-warning text-dark">Pending</span>
          <span className="badge bg-primary">Completed</span>
        </div>
        <div className="d-flex align-items-center gap-2 text-muted">
          {loading && <Spinner animation="border" size="sm" />}
          <small>🔄 Auto-refresh (Last updated: {lastUpdated})</small>
        </div>
      </div>

      <FullCalendar
        plugins={[
          resourceTimeGridPlugin,
          interactionPlugin,
          bootstrap5Plugin,
        ]}
        initialView="resourceTimeGridDay"
        resources={resources}
        events={events}
        slotMinTime="09:00:00"
        slotMaxTime="21:00:00"
        allDaySlot={false}
        height="auto"
        themeSystem="bootstrap5"
        nowIndicator={true}
        selectable={false}
        eventOverlap={false}
        resourceAreaHeaderContent="Meeting Rooms"
      />
    </div>
  );
};

export default TodayMeetings;
