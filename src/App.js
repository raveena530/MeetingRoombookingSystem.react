import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import LoginForm from "./components/Auth/LoginForm";
import RegisterForm from "./components/Auth/RegisterForm";
import UserList from "./components/UserManagement/UserList";
import MeetingRoomList from "./components/MeetingRooms/MeetingRoomList";
import AvailableRooms from "./components/Bookings/AvailableRooms";
import MyBookings from "./components/Bookings/MyBookings";
import RoomCalendar from "./components/Bookings/RoomCalendar";
import { ToastContainer } from "react-toastify";
import TodayMeetings from "./components/Bookings/TodayMeetings";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

const App = () => {
  return (
    <Router>
      <Navbar />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<h2>Home Page</h2>} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/bookings" element={<h2>Booking Management</h2>} />
          <Route path="/calendar" element={<h2>Schedule Calendar</h2>} />
          <Route path="/roomss" element={<AvailableRooms />} />
         <Route path="/users" element={<UserList />} />
         <Route path="/today-meetings" element={<TodayMeetings />} />
         <Route path="/mybookings" element={<MyBookings />} />
         <Route path="/book/:roomId" element={<RoomCalendar />} />        
        <Route path="/rooms" element={<MeetingRoomList />} />        </Routes>
      </div>
      {/* ✅ Global Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
        limit={1} 
        theme="colored"
      />
    </Router>
  );
};

export default App;
