import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080",
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use(
    (config) => {

        const token =
            sessionStorage.getItem("accessToken");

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

// refresh token logic

api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;
        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/auth/oauth2/tokens")
        ) {
            originalRequest._retry = true;
            try {
                const refreshToken = sessionStorage.getItem("refreshToken");
                if (!refreshToken) {
                    sessionStorage.clear();
                    window.location.href = "/login";
                    return Promise.reject(error);
                }
                const response = await axios.post("http://localhost:8080/auth/refresh", { refreshToken: refreshToken });
                const newAccessToken = response.data.accessToken;
                sessionStorage.setItem("accessToken", newAccessToken);
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                sessionStorage.clear();
                window.location.href = "/login";
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }

);
export default api;