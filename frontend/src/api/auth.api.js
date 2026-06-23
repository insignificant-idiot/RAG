import api from "../api/axios";

export const loginRequest = async (credentials) => {
  const response = await api.post("/api/login/", credentials);
  return response.data;
};

export const logoutRequest = async () => {
  const response = await api.post("/api/logout/");
  return response.data;
};

export const getCurrentUser = async (config = {}) => {
  const response = await api.get("/api/me", config);
  return response.data;
};

export const registerRequest = async (userData) => {
  const response = await api.post("/api/register/", userData);
  return response.data;
};
