import api from "../api/axios";

export const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
};
//not used switch to otp
export const register = async (name, email, password) => {
    const response = await api.post("/auth/register", { name, email, password });
    return response.data;
};

export const logout = async (refreshToken) => {
    const response = await api.post("/auth/logout", { refreshToken });
    return response.data;
};

export const requestRegisterOtp = async (email) => {
    const response = await api.post("/auth/register/request-otp", { email });
    return response.data;
};

export const verifyRegisterOtp = async ({ email, otp, name, password }) => {
    const response = await api.post("/auth/register/verify-otp", {
        email,
        otp,
        name,
        password
    });
    return response.data;
};

export const requestPasswordResetOtp = async (email) => {
    const response = await api.post("/auth/password/forgot", { email });
    return response.data;
};

export const resetPassword = async ({ email, otp, newPassword }) => {
    const response = await api.post("/auth/password/reset", {
        email,
        otp,
        newPassword
    });
    return response.data;
};