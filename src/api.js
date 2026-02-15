import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:9999",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


// -------- USER --------

export const login = async (email, password) => {
  const res = await api.post("/user/login", { email, password });
  return res.data;
};

export const signup = async (data) => {
  const res = await api.post("/user/signup", data);
  return res.data;
};


// -------- URL --------

export const createShortUrl = async (url) => {
  const res = await api.post("/shorten", { url });
  return res.data;
};

export const getCodes = async () => {
  const res = await api.post("/codes");
  return res.data;
};

export const deleteCode = async (id) => {
  const res = await api.delete(`/${id}`);
  return res.data;
};

export default api;
