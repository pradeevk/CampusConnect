
import api from "./api";

const assessmentService = {
    getPublishedAssessments: async (page = 0, size = 50) => {
        const response = await api.get("/assessments/published", {
            params: { page, size }
        });
        return response.data;
    },

    getAssessmentById: async (id) => {
        const response = await api.get(`/assessments/published/${id}`);
        return response.data;
    },

    submitAssessment: async (id, answers) => {
        const response = await api.post(
            `/assessments/${id}/submissions`,
            { answers }
        );
        return response.data;
    },

    getMySubmission: async (id) => {
        const response = await api.get(
            `/assessments/${id}/submissions/me`
        );
        return response.data;
    }
};

export default assessmentService;
