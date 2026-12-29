
import api from "./api";

const adminService = {
    getDashboardStats: async () => {
        const response = await api.get("/admin/dashboard");
        return response.data;
    },

    getAllUsers: async (keyword = "", page = 0, size = 10) => {
        const response = await api.get("/admin/users", {
            params: { keyword, page, size }
        });
        return response.data;
    },

    updateUserRole: async (userId, role) => {
        const response = await api.patch(`/admin/users/${userId}/role`, {
            role
        });
        return response.data;
    },

    updateUserStatus: async (userId, enabled) => {
        const response = await api.patch(`/admin/users/${userId}/status`, {
            enabled
        });
        return response.data;
    }
};

export default adminService;
