
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
});

api.interceptors.request.use((config) => {
    const authData = JSON.parse(
        localStorage.getItem("campusconnect_auth") || "null"
    );

    if (authData?.accessToken) {
        config.headers.Authorization = `${authData.tokenType || "Bearer"} ${authData.accessToken}`;
    }

    return config;
});

export default api;
