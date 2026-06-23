import api from "../api/axios";

export async function getWsToken() {
  const response = await api.get("/api/ws-token/");
  return response.data.token;
}
