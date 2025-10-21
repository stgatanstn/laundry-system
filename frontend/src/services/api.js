axios.post(`${API_BASE_URL}/api/login`, data)
import axios from "axios";

export const API_BASE_URL = "http://localhost:8081";

export const login = (data) => {
  return axios.post(`${API_BASE_URL}/api/login`, data);
};