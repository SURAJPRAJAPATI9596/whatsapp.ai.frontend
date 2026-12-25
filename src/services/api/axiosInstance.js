import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = window.sessionStorage.getItem("conversa-access-token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (config.headers.Authorization) {
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      window.sessionStorage.getItem("conversa-access-token") &&
      !/\/auth\/(?:login|register)/.test(error.config?.url || "")
    ) {
      window.dispatchEvent(new Event("conversa:session-expired"));
    }

    const message =
      error.response?.data?.message ??
      error.message ??
      "An unexpected network error occurred.";

    if (error instanceof Error) {
      error.message = message;
      return Promise.reject(error);
    }

    return Promise.reject(new Error(message, { cause: error }));
  },
);
