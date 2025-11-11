// src/components/Bookings/BookingService.js
import axios from "axios";
import API_BASE_URL from "../../config/apiConfig";

const API_URL = `${API_BASE_URL}/Booking`;

// ✅ Common Authorization Header
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: `Bearer ${token}` } };
};

// ✅ Get all bookings for a specific room
export const getBookingsForRoom = async (roomId) => {
  return axios.get(`${API_URL}/room/${roomId}`, getAuthHeader());
};

// ✅ Create a new booking
export const createBooking = async (bookingData) => {
  return axios.post(API_URL, bookingData, getAuthHeader());
};

// ✅ Cancel booking
export const cancelBooking = async (bookingId) => {
  return axios.put(`${API_URL}/cancel/${bookingId}`, {}, getAuthHeader());
};

// ✅ Approve or Reject booking (Admin only)
export const updateBookingStatus = async (id, status) => {
  return axios.put(`${API_URL}/status/${id}`, { status }, getAuthHeader());
};

// ✅ Auto mark completed meetings (Admin only)
export const autoMarkCompleted = async () => {
  return axios.put(`${API_URL}/auto-complete`, {}, getAuthHeader());
};

// ✅ Get completed meetings (Admin only)
export const getCompletedMeetings = async () => {
  return axios.get(`${API_URL}/completed`, getAuthHeader());
};

// ✅ Get bookings of the logged-in user (Employee/Admin)
export const getUserBookings = async (userId) => {
  return axios.get(`${API_URL}/user/${userId}`, getAuthHeader());
};

// ✅ Get all meeting rooms
export const getRooms = async () => {
  return axios.get(`${API_BASE_URL}/MeetingRoom`, getAuthHeader());
};

export const getTodayMeetings = async () => {
  return axios.get(`${API_URL}/today`, getAuthHeader());
};
