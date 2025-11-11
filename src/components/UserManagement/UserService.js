import axios from "axios";
import API_BASE_URL from "../../config/apiConfig";

const API_URL = `${API_BASE_URL}/User`;

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getUsers = async () => {
  return await axios.get(API_URL, getAuthHeader());
};

export const getUserById = async (id) => {
  return await axios.get(`${API_URL}/${id}`, getAuthHeader());
};

export const createUser = async (user) => {
  return await axios.post(API_URL, user, getAuthHeader());
};

export const updateUser = async (id, user) => {
  return await axios.put(`${API_URL}/${id}`, user, getAuthHeader());
};

export const deleteUser = async (id) => {
  return await axios.delete(`${API_URL}/${id}`, getAuthHeader());
};
