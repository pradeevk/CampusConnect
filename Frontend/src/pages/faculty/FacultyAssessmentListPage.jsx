
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
    FiPlus,
    FiEdit,
    FiTrash2,
    FiEye,
    FiRefreshCw
} from "react-icons/fi";
import facultyAssessmentService from "../../services/facultyAssessmentService";
import "../../styles/faculty-assessment.css";

const formatDate = (value) => {
    if (!value) return "Not specified";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
};

function FacultyAssessmentListPage() {
    const [assessments, setAssessments] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [error, setError] = useState("");

    const fetchAssessments = async (pageNumber = page) => {
        try {
            setLoading(true);
            setError("");

            const data = await facultyAssessmentService.getAllAssessments(
                pageNumber,
                10
            );

            setAssessments(data.content || []);
            setTotalPages(data.totalPages || 0);
            setPage(data.number ?? pageNumber);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load assessments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAssessments(0);
    }, []);

    const handlePublish = async (assessment) => {
        const action = assessment.published ? "unpublish" : "publish";

        if (!window.confirm(`Are you sure you want to ${action} this assessment?`)) {
            return;
        }

        try {
            setProcessingId(assessment.id);

            await facultyAssessmentService.updatePublishStatus(
                assessment.id,
                !assessment.published
            );

            toast.success(
                `Assessment ${assessment.published ? "unpublished" : "published"} successfully`
            );

            await fetchAssessments(page);
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                `Unable to ${action} assessment`
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleDelete = async (assessment) => {
        if (!window.confirm(
            `Delete "${assessment.title}"? This action cannot be undone.`
        )) {
            return;
        }

        try {
            setProcessingId(assessment.id);

            await facultyAssessmentService.deleteAssessment(assessment.id);

            toast.success("Assessment deleted successfully");

            const nextPage = assessments.length === 1 && page > 0
                ? page - 1
                : page;

            await fetchAssessments(nextPage);
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Unable to delete assessment"
            );
        } finally {
            setProcessingId(null);
        }
    };

    const filteredAssessments = assessments.filter((assessment) => {
        const searchValue = search.toLowerCase();

        const matchesSearch = [
            assessment.title,
            assessment.subject,
            assessment.department
        ].some((value) => value?.toLowerCase().includes(searchValue));

        const matchesStatus =
            status === "ALL" ||
            (status === "PUBLISHED" && assessment.published) ||
            (status === "DRAFT" && !assessment.published);

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="faculty-assessment">
            <div className="faculty-assessment-heading">
                <div>
                    <h2>Assessment Management</h2>
                    <p>Create, manage, publish and review assessments.</p>
                </div>

                <Link
                    to="/faculty/assessments/create"
                    className="faculty-assessment-primary"
                >
                    <FiPlus />
                    Create Assessment
                </Link>
            </div>

            <div className="faculty-assessment-toolbar">
                <input
                    type="text"
                    placeholder="Search by title, subject or department"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />

                <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                >
                    <option value="ALL">All Assessments</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Drafts</option>
                </select>

                <button
                    className="faculty-assessment-secondary"
                    onClick={() => fetchAssessments(page)}
                >
                    <FiRefreshCw />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="faculty-assessment-error">{error}</div>
            )}

            {loading ? (
                <div className="faculty-assessment-empty">
                    Loading assessments...
                </div>
            ) : (
                <>
                    <div className="faculty-assessment-table-wrapper">
                        <table className="faculty-assessment-table">
                            <thead>
                                <tr>
                                    <th>Assessment</th>
                                    <th>Subject</th>
                                    <th>Questions</th>
                                    <th>Total Marks</th>
                                    <th>Duration</th>
                                    <th>Deadline</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAssessments.map((assessment) => (
                                    <tr key={assessment.id}>
                                        <td>
                                            <strong>{assessment.title}</strong>
                                            <small>{assessment.department}</small>
                                        </td>

                                        <td>{assessment.subject}</td>

                                        <td>{assessment.questions?.length || 0}</td>

                                        <td>{assessment.totalMarks}</td>

                                        <td>{assessment.durationMinutes} min</td>

                                        <td>{formatDate(assessment.deadline)}</td>

                                        <td>
                                            <span className={`faculty-assessment-status ${
                                                assessment.published
                                                    ? "published"
                                                    : "draft"
                                            }`}>
                                                {assessment.published
                                                    ? "Published"
                                                    : "Draft"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="faculty-assessment-actions">
                                                <Link
                                                    to={`/faculty/assessments/${assessment.id}/edit`}
                                                    title="Edit assessment"
                                                >
                                                    <FiEdit />
                                                </Link>

                                                <Link
                                                    to={`/faculty/assessments/${assessment.id}/submissions`}
                                                    title="View submissions"
                                                >
                                                    <FiEye />
                                                </Link>

                                                <button
                                                    title={assessment.published ? "Unpublish" : "Publish"}
                                                    disabled={processingId === assessment.id}
                                                    onClick={() => handlePublish(assessment)}
                                                >
                                                    {assessment.published ? "Unpublish" : "Publish"}
                                                </button>

                                                <button
                                                    className="delete-action"
                                                    title="Delete assessment"
                                                    disabled={processingId === assessment.id}
                                                    onClick={() => handleDelete(assessment)}
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredAssessments.length === 0 && (
                                    <tr>
                                        <td colSpan="8">
                                            <div className="faculty-assessment-empty">
                                                No assessments found.
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="faculty-assessment-pagination">
                        <button
                            disabled={page === 0}
                            onClick={() => fetchAssessments(page - 1)}
                        >
                            Previous
                        </button>

                        <span>
                            Page {page + 1} of {Math.max(totalPages, 1)}
                        </span>

                        <button
                            disabled={page + 1 >= totalPages}
                            onClick={() => fetchAssessments(page + 1)}
                        >
                            Next
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default FacultyAssessmentListPage;
