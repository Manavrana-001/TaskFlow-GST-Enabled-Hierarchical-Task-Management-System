import axios from "axios";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
const apiBase = !apiBaseUrl
  ? "/api"
  : apiBaseUrl.endsWith("/api")
    ? apiBaseUrl
    : `${apiBaseUrl}/api`;

const api = axios.create({
  baseURL: apiBase,
  withCredentials: true
});

export default api;
