
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowLeft, FiUpload } from "react-icons/fi";
import { useAuth } from "../../context/AuthContextDefinition.jsx";
import resourceService from "../../services/resourceService";
import "../../styles/resources.css";

const initialForm = {
    title: "",
    description: "",
    subject: "",
    department: "",
    category: ""
};

const ResourceFormPage = () => {
    const { user } = useAuth();
    const { resourceId } = useParams();
    const navigate = useNavigate();

    const isEdit = Boolean(resourceId);
    const isAdmin = user?.role === "ADMIN";
    const basePath = isAdmin ? "/admin/resources" : "/faculty/resources";

    const [form, setForm] = useState(initialForm);
    const [file, setFile] = useState(null);
    const [existingFileName, setExistingFileName] = useState("");
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!isEdit) return;

        const loadResource = async () => {
            try {
                const resource = await resourceService.getResourceById(resourceId);

                setForm({
                    title: resource.title || "",
                    description: resource.description || "",
                    subject: resource.subject || "",
                    department: resource.department || "",
                    category: resource.category || ""
                });

                setExistingFileName(resource.originalFileName || "");
            } catch (error) {
                toast.error(error.response?.data?.message || "Failed to load resource");
                navigate(basePath);
            } finally {
                setLoading(false);
            }
        };

        loadResource();
    }, [resourceId, isEdit, navigate, basePath]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.title.trim() || !form.description.trim()) {
            toast.error("Title and description are required");
            return;
        }

        if (!isEdit && !file) {
            toast.error("Please select a file to upload");
            return;
        }

        if (file && file.size > 20 * 1024 * 1024) {
            toast.error("File size cannot exceed 20 MB");
            return;
        }

        try {
            setSaving(true);

            if (isEdit) {
                await resourceService.updateResource(resourceId, {
                    ...form,
                    title: form.title.trim(),
                    description: form.description.trim()
                });

                toast.success("Resource updated successfully");
            } else {
                const formData = new FormData();

                Object.entries(form).forEach(([key, value]) => {
                    formData.append(key, value);
                });

                formData.append("file", file);

                await resourceService.uploadResource(formData);

                toast.success("Resource uploaded successfully");
            }

            navigate(basePath);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                `Failed to ${isEdit ? "update" : "upload"} resource`
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="resource-state">Loading resource...</div>;
    }

    return (
        <div className="resource-page">
            <div className="resource-header">
                <div>
                    <span className="resource-eyebrow">CAMPUSCONNECT</span>
                    <h1>{isEdit ? "Edit Resource" : "Upload Resource"}</h1>
                    <p>
                        {isEdit
                            ? "Update the learning resource information."
                            : "Share useful learning materials with your campus."}
                    </p>
                </div>

                <Link to={basePath} className="resource-secondary-btn">
                    <FiArrowLeft />
                    Back to Resources
                </Link>
            </div>

            <form className="resource-form" onSubmit={handleSubmit}>
                <div className="resource-form-grid">
                    <div className="resource-form-group">
                        <label htmlFor="title">Resource Title *</label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            maxLength={100}
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Enter resource title"
                            required
                        />
                    </div>

                    <div className="resource-form-group">
                        <label htmlFor="subject">Subject</label>
                        <input
                            id="subject"
                            name="subject"
                            type="text"
                            value={form.subject}
                            onChange={handleChange}
                            placeholder="Enter subject"
                        />
                    </div>

                    <div className="resource-form-group">
                        <label htmlFor="department">Department</label>
                        <select
                            id="department"
                            name="department"
                            value={form.department}
                            onChange={handleChange}
                        >
                            <option value="">Select department</option>
                            <option value="CSE">Computer Science</option>
                            <option value="IT">Information Technology</option>
                            <option value="ECE">Electronics and Communication</option>
                            <option value="EEE">Electrical and Electronics</option>
                            <option value="MECH">Mechanical</option>
                            <option value="CIVIL">Civil</option>
                            <option value="AI_DS">AI and Data Science</option>
                        </select>
                    </div>

                    <div className="resource-form-group">
                        <label htmlFor="category">Category</label>
                        <select
                            id="category"
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                        >
                            <option value="">Select category</option>
                            <option value="Notes">Notes</option>
                            <option value="Question Papers">Question Papers</option>
                            <option value="Tutorials">Tutorials</option>
                            <option value="Presentations">Presentations</option>
                            <option value="Books">Books</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="resource-form-group full-width">
                        <label htmlFor="description">Description *</label>
                        <textarea
                            id="description"
                            name="description"
                            rows="5"
                            maxLength={1000}
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe the learning resource"
                            required
                        />
                    </div>

                    <div className="resource-form-group full-width">
                        <label htmlFor="file">
                            {isEdit ? "Current File" : "Upload File *"}
                        </label>

                        {isEdit && existingFileName && (
                            <p className="resource-existing-file">
                                Existing file: {existingFileName}
                            </p>
                        )}

                        {!isEdit && (
                            <>
                                <label className="resource-file-picker" htmlFor="file">
                                    <FiUpload />
                                    <span>
                                        {file ? file.name : "Choose a file to upload"}
                                    </span>
                                </label>

                                <input
                                    id="file"
                                    type="file"
                                    className="resource-hidden-file"
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.png,.jpg,.jpeg"
                                    onChange={(event) => setFile(event.target.files?.[0] || null)}
                                />

                                <small>
                                    Maximum file size: 20 MB. Supported formats: PDF,
                                    DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, PNG, JPG, JPEG.
                                </small>
                            </>
                        )}
                    </div>
                </div>

                <div className="resource-form-actions">
                    <Link to={basePath} className="resource-secondary-btn">
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="resource-primary-btn"
                        disabled={saving}
                    >
                        <FiUpload />
                        {saving
                            ? "Saving..."
                            : isEdit
                                ? "Update Resource"
                                : "Upload Resource"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ResourceFormPage;
