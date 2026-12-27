
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContextDefinition.jsx";
import resourceService from "../../services/resourceService";
import { toast } from "react-toastify";
import { FiSearch, FiDownload, FiUpload, FiEdit2, FiTrash2, FiFileText } from "react-icons/fi";
import "../../styles/resources.css";

const ResourceLibraryPage = () => {
    const { user } = useAuth();

    const role = user?.role;
    const isAdmin = role === "ADMIN";
    const isFaculty = role === "FACULTY";
    const canManage = isAdmin || isFaculty;

    const basePath = isAdmin ? "/admin/resources" : isFaculty ? "/faculty/resources" : "/student/resources";

    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [keywordInput, setKeywordInput] = useState("");
    const [filters, setFilters] = useState({
        keyword: "",
        department: "",
        category: ""
    });

    const loadResources = useCallback(async () => {
        try {
            setLoading(true);

            const data = await resourceService.getResources({
                ...filters,
                page,
                size: 10,
                sortBy: "createdAt",
                direction: "DESC"
            });

            setResources(data.content || []);
            setTotalPages(data.totalPages || 0);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load resources");
        } finally {
            setLoading(false);
        }
    }, [filters, page]);

    useEffect(() => {
        loadResources();
    }, [loadResources]);

    const handleSearch = (event) => {
        event.preventDefault();
        setPage(0);
        setFilters((previous) => ({
            ...previous,
            keyword: keywordInput.trim()
        }));
    };

    const handleFilterChange = (event) => {
        const { name, value } = event.target;

        setPage(0);
        setFilters((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleDownload = async (resource) => {
        try {
            setDownloadingId(resource.id);
            await resourceService.downloadResource(resource.id);
            toast.success("Download started");
        } catch (error) {
            toast.error(error.response?.data?.message || "Download failed");
        } finally {
            setDownloadingId(null);
        }
    };

    const handleDelete = async (resource) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${resource.title}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(resource.id);
            await resourceService.deleteResource(resource.id);
            toast.success("Resource deleted successfully");
            loadResources();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete resource");
        } finally {
            setDeletingId(null);
        }
    };

    const canEditResource = (resource) => {
        if (isAdmin) return true;

        const currentUserId = user?.userId || user?.id;
        return isFaculty && currentUserId && resource.uploadedBy === currentUserId;
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return "0 KB";

        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(1)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="resource-page">
            <div className="resource-header">
                <div>
                    <span className="resource-eyebrow">CAMPUSCONNECT</span>
                    <h1>Learning Resources</h1>
                    <p>Discover and download study materials shared by your campus.</p>
                </div>

                {canManage && (
                    <Link to={`${basePath}/create`} className="resource-primary-btn">
                        <FiUpload />
                        Upload Resource
                    </Link>
                )}
            </div>

            <form className="resource-filter-panel" onSubmit={handleSearch}>
                <div className="resource-search">
                    <FiSearch />
                    <input
                        type="text"
                        placeholder="Search by title, subject or description..."
                        value={keywordInput}
                        onChange={(event) => setKeywordInput(event.target.value)}
                    />
                    <button type="submit">Search</button>
                </div>

                <div className="resource-filter-row">
                    <select
                        name="department"
                        value={filters.department}
                        onChange={handleFilterChange}
                    >
                        <option value="">All Departments</option>
                        <option value="CSE">Computer Science</option>
                        <option value="IT">Information Technology</option>
                        <option value="ECE">Electronics and Communication</option>
                        <option value="EEE">Electrical and Electronics</option>
                        <option value="MECH">Mechanical</option>
                        <option value="CIVIL">Civil</option>
                        <option value="AI_DS">AI and Data Science</option>
                    </select>

                    <select
                        name="category"
                        value={filters.category}
                        onChange={handleFilterChange}
                    >
                        <option value="">All Categories</option>
                        <option value="Notes">Notes</option>
                        <option value="Question Papers">Question Papers</option>
                        <option value="Tutorials">Tutorials</option>
                        <option value="Presentations">Presentations</option>
                        <option value="Books">Books</option>
                        <option value="Other">Other</option>
                    </select>

                    <button
                        type="button"
                        className="resource-reset-btn"
                        onClick={() => {
                            setKeywordInput("");
                            setFilters({
                                keyword: "",
                                department: "",
                                category: ""
                            });
                            setPage(0);
                        }}
                    >
                        Clear Filters
                    </button>
                </div>
            </form>

            <div className="resource-results-heading">
                <h2>Available Resources</h2>
                <span>{resources.length} resources on this page</span>
            </div>

            {loading ? (
                <div className="resource-state">Loading resources...</div>
            ) : resources.length === 0 ? (
                <div className="resource-empty">
                    <FiFileText />
                    <h3>No resources found</h3>
                    <p>Try changing your search or filters.</p>
                </div>
            ) : (
                <div className="resource-grid">
                    {resources.map((resource) => (
                        <div className="resource-card" key={resource.id}>
                            <div className="resource-card-top">
                                <div className="resource-file-icon">
                                    <FiFileText />
                                </div>
                                <span className="resource-category">
                                    {resource.category || "General"}
                                </span>
                            </div>

                            <h3>{resource.title}</h3>
                            <p className="resource-description">
                                {resource.description}
                            </p>

                            <div className="resource-metadata">
                                {resource.subject && (
                                    <span>Subject: {resource.subject}</span>
                                )}
                                {resource.department && (
                                    <span>Department: {resource.department}</span>
                                )}
                            </div>

                            <div className="resource-file-details">
                                <span>{resource.originalFileName}</span>
                                <span>{formatFileSize(resource.fileSize)}</span>
                            </div>

                            <div className="resource-upload-info">
                                <span>Uploaded by {resource.uploadedByName || "Unknown"}</span>
                                <span>{formatDate(resource.createdAt)}</span>
                            </div>

                            <div className="resource-card-actions">
                                <button
                                    type="button"
                                    className="resource-download-btn"
                                    disabled={downloadingId === resource.id}
                                    onClick={() => handleDownload(resource)}
                                >
                                    <FiDownload />
                                    {downloadingId === resource.id ? "Downloading..." : "Download"}
                                </button>

                                {canManage && canEditResource(resource) && (
                                    <>
                                        <Link
                                            to={`${basePath}/${resource.id}/edit`}
                                            className="resource-icon-btn"
                                            title="Edit resource"
                                        >
                                            <FiEdit2 />
                                        </Link>

                                        <button
                                            type="button"
                                            className="resource-icon-btn danger"
                                            title="Delete resource"
                                            disabled={deletingId === resource.id}
                                            onClick={() => handleDelete(resource)}
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && totalPages > 1 && (
                <div className="resource-pagination">
                    <button
                        disabled={page === 0}
                        onClick={() => setPage((current) => current - 1)}
                    >
                        Previous
                    </button>

                    <span>Page {page + 1} of {totalPages}</span>

                    <button
                        disabled={page + 1 >= totalPages}
                        onClick={() => setPage((current) => current + 1)}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default ResourceLibraryPage;
