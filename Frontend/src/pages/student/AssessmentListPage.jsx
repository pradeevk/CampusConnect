
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    FiClipboard,
    FiClock,
    FiCalendar,
    FiArrowRight,
    FiRefreshCw
} from "react-icons/fi";
import assessmentService from "../../services/assessmentService";

const AssessmentListPage = () => {
    const [assessments, setAssessments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAssessments = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await assessmentService.getPublishedAssessments();
            setAssessments(data.content || []);
        } catch (error) {
            setError(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to load assessments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAssessments();
    }, []);

    const isExpired = (deadline) =>
        deadline && new Date(deadline).getTime() < Date.now();

    return (
        <div className="assessment-page">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">STUDENT WORKSPACE</span>
                    <h1>Assessments</h1>
                    <p>View and complete your available assessments.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={fetchAssessments}
                    disabled={loading}
                >
                    <FiRefreshCw /> Refresh
                </button>
            </div>

            {loading && <div className="assessment-state">Loading assessments...</div>}

            {!loading && error && (
                <div className="assessment-error">{error}</div>
            )}

            {!loading && !error && assessments.length === 0 && (
                <div className="assessment-empty">
                    <FiClipboard />
                    <h3>No assessments available</h3>
                    <p>Published assessments will appear here.</p>
                </div>
            )}

            {!loading && !error && assessments.length > 0 && (
                <div className="assessment-grid">
                    {assessments.map((assessment) => {
                        const expired = isExpired(assessment.deadline);

                        return (
                            <div className="assessment-card" key={assessment.id}>
                                <div className="assessment-card-top">
                                    <div className="assessment-card-icon">
                                        <FiClipboard />
                                    </div>

                                    <span className={`assessment-status ${expired ? "expired" : "available"}`}>
                                        {expired ? "Expired" : "Available"}
                                    </span>
                                </div>

                                <h3>{assessment.title}</h3>

                                <p className="assessment-description">
                                    {assessment.description || "No description provided."}
                                </p>

                                <div className="assessment-subject">
                                    {assessment.subject}
                                    {assessment.department && ` · ${assessment.department}`}
                                </div>

                                <div className="assessment-meta">
                                    <span>
                                        <FiClock />
                                        {assessment.durationMinutes} mins
                                    </span>

                                    <span>
                                        <FiClipboard />
                                        {assessment.totalMarks} marks
                                    </span>

                                    <span>
                                        <FiCalendar />
                                        {assessment.deadline
                                            ? new Date(assessment.deadline).toLocaleString()
                                            : "No deadline"}
                                    </span>
                                </div>

                                <Link
                                    to={`/student/assessments/${assessment.id}`}
                                    className={`assessment-open-link ${expired ? "disabled" : ""}`}
                                    onClick={(event) => expired && event.preventDefault()}
                                >
                                    {expired ? "Deadline passed" : "View assessment"}
                                    {!expired && <FiArrowRight />}
                                </Link>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AssessmentListPage;
