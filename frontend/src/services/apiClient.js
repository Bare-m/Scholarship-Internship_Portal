import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.DEV
    ? "/api"
    : import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    if (
      typeof window !== "undefined" &&
      (status === 401 || code === "ACCOUNT_SUSPENDED")
    ) {
      window.dispatchEvent(new Event("portal:auth-invalid"));
    }
    return Promise.reject(error);
  },
);

export default apiClient;
