
import api from "./api";

const userService = {
    getMyProfile: async () => {
        const response = await api.get("/users/me");
        return response.data;
    },

    updateMyProfile: async (profileData) => {
        const response = await api.put("/users/me", profileData);
        return response.data;
    },

    changePassword: async (passwordData) => {
        const response = await api.patch("/users/me/password", passwordData);
        return response.data;
    }
};

export default userService;
