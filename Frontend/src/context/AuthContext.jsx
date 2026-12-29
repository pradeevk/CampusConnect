
import { useState } from "react";
import authService from "../services/authService";
import { AuthContext } from "./AuthContextDefinition.jsx";

const STORAGE_KEY = "campusconnect_auth";

const getStoredAuth = () => {
    try {
        const storedAuth = localStorage.getItem(STORAGE_KEY);
        return storedAuth ? JSON.parse(storedAuth) : null;
    } catch {
        localStorage.removeItem(STORAGE_KEY);
        return null;
    }
};

const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState(getStoredAuth);

    const saveAuth = (data) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        setAuth(data);
    };

    const login = async (credentials) => {
        const data = await authService.login(credentials);
        saveAuth(data);
        return data;
    };

    const register = async (userData) => {
        const data = await authService.register(userData);
        saveAuth(data);
        return data;
    };

    const logout = () => {
        localStorage.removeItem(STORAGE_KEY);
        setAuth(null);
    };

    const updateUser = (updatedUser) => {
        if (!auth) return;

        saveAuth({
            ...auth,
            ...updatedUser
        });
    };

    const value = {
        auth,
        user: auth
            ? {
                id: auth.userId,
                name: auth.name,
                email: auth.email,
                role: auth.role
            }
            : null,
        token: auth?.accessToken || null,
        isAuthenticated: Boolean(auth?.accessToken),
        login,
        register,
        logout,
        updateUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;
