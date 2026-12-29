
import api from "./api";

const eventService = {
    getPublishedEvents: async (page = 0, size = 10) => {
        const response = await api.get("/events/published", {
            params: { page, size }
        });
        return response.data;
    },

    getAllEvents: async (page = 0, size = 10) => {
        const response = await api.get("/events", {
            params: { page, size }
        });
        return response.data;
    },

    getEventById: async (id) => {
        const response = await api.get(`/events/${id}`);
        return response.data;
    },

    createEvent: async (data) => {
        const response = await api.post("/events", data);
        return response.data;
    },

    updateEvent: async (id, data) => {
        const response = await api.put(`/events/${id}`, data);
        return response.data;
    },

    updatePublishStatus: async (id, published) => {
        const response = await api.patch(`/events/${id}/publish`, null, {
            params: { published }
        });
        return response.data;
    },

    cancelEvent: async (id) => {
        const response = await api.patch(`/events/${id}/cancel`);
        return response.data;
    },

    deleteEvent: async (id) => {
        await api.delete(`/events/${id}`);
    },

    registerForEvent: async (id) => {
        const response = await api.post(`/events/${id}/register`);
        return response.data;
    },

    cancelRegistration: async (id) => {
        const response = await api.delete(`/events/${id}/register`);
        return response.data;
    },

    getMyRegistrations: async (page = 0, size = 50) => {
        const response = await api.get("/events/my-registrations", {
            params: { page, size }
        });
        return response.data;
    },

    getParticipants: async (id, page = 0, size = 10) => {
        const response = await api.get(`/events/${id}/participants`, {
            params: { page, size }
        });
        return response.data;
    },

    markAttendance: async (eventId, registrationId, attended) => {
        const response = await api.patch(
            `/events/${eventId}/participants/${registrationId}/attendance`,
            null,
            { params: { attended } }
        );
        return response.data;
    }
};

export default eventService;
