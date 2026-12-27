
import api from "./api";

const resourceService = {
    getResources: async (params = {}) => {
        const response = await api.get("/resources", {
            params: {
                page: params.page ?? 0,
                size: params.size ?? 10,
                sortBy: params.sortBy ?? "createdAt",
                direction: params.direction ?? "DESC",
                ...(params.keyword && { keyword: params.keyword }),
                ...(params.department && { department: params.department }),
                ...(params.category && { category: params.category })
            }
        });

        return response.data;
    },

    getResourceById: async (id) => {
        const response = await api.get(`/resources/${id}`);
        return response.data;
    },

    uploadResource: async (formData) => {
        const response = await api.post("/resources", formData);
        return response.data;
    },

    updateResource: async (id, resourceData) => {
        const response = await api.put(`/resources/${id}`, resourceData);
        return response.data;
    },

    deleteResource: async (id) => {
        await api.delete(`/resources/${id}`);
    },

    downloadResource: async (id) => {
        const response = await api.get(`/resources/${id}/download`, {
            responseType: "blob"
        });

        const disposition = response.headers["content-disposition"];
        let fileName = "resource";

        if (disposition) {
            const encodedMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
            const normalMatch = disposition.match(/filename="?([^";]+)"?/i);

            if (encodedMatch) {
                fileName = decodeURIComponent(encodedMatch[1]);
            } else if (normalMatch) {
                fileName = normalMatch[1];
            }
        }

        const blob = new Blob([response.data], {
            type: response.headers["content-type"] || "application/octet-stream"
        });

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();

        window.URL.revokeObjectURL(url);
    }
};

export default resourceService;
