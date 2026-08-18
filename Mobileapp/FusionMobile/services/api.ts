import axios from "axios";
import { getToken } from "./storage.service";

const API = axios.create({
  baseURL: "http://192.168.1.102:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

// =====================================================
// Add JWT to every request
// =====================================================

API.interceptors.request.use(
  async (config) => {

    const token = await getToken();

    if (token) {

      config.headers.Authorization =
        `Bearer ${token}`;

    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

export default API;