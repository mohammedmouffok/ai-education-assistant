import axios from "axios";

// Set NEXT_PUBLIC_API_URL to connect this client to your backend.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});
