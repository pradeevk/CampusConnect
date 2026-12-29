
export const formatDateTime = (value) => {
    if (!value) return "Not available";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
};

export const toLocalDateTime = (value) => {
    if (!value) return "";

    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset)
        .toISOString()
        .slice(0, 16);
};

export const toISOString = (value) => {
    return value ? new Date(value).toISOString() : null;
};

export const getErrorMessage = (error) => {
    return error.response?.data?.detail
        || error.response?.data?.message
        || error.response?.data?.error
        || "Something went wrong. Please try again.";
};
