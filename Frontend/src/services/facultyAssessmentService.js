
import api from "./api";

const facultyAssessmentService = {
    getAllAssessments: async (page = 0, size = 10) => {
        const response = await api.get("/assessments", {
            params: { page, size }
        });
        return response.data;
    },

    getAssessmentById: async (id) => {
        const response = await api.get(`/assessments/${id}`);
        return response.data;
    },

    createAssessment: async (data) => {
        const response = await api.post("/assessments", data);
        return response.data;
    },

    updateAssessment: async (id, data) => {
        const response = await api.put(`/assessments/${id}`, data);
        return response.data;
    },

    deleteAssessment: async (id) => {
        await api.delete(`/assessments/${id}`);
    },

    updatePublishStatus: async (id, published) => {
        const response = await api.patch(
            `/assessments/${id}/publish`,
            null,
            { params: { published } }
        );
        return response.data;
    },

    getSubmissions: async (id, page = 0, size = 10) => {
        const response = await api.get(
            `/assessments/${id}/submissions`,
            { params: { page, size } }
        );
        return response.data;
    }
};

export default facultyAssessmentService;
