// src/components/MeetingRooms/MeetingRoomService.js
import axios from "axios";
import API_BASE_URL from "../../config/apiConfig";

const API_BASE = `${API_BASE_URL}/MeetingRoom`; // Change port if needed

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      alert("Session expired. Please log in again.");
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const getRooms = async () => {
  const res = await api.get("/");
  return res.data;
};

export const createRoom = async (room) => {
  const res = await api.post("/", room);
  return res.data;
};

export const updateRoom = async (id, room) => {
  const res = await api.put(`/${id}`, room);
  return res.data;
};

export const deleteRoom = async (id) => {
  const res = await api.delete(`/${id}`);
  return res.data;
};
