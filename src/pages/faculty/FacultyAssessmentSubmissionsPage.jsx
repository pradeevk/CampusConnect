
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import facultyAssessmentService from "../../services/facultyAssessmentService";
import "../../styles/faculty-assessment.css";

const formatDate = (value) => {
    if (!value) return "Not specified";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
};

function FacultyAssessmentSubmissionsPage() {
    const { assessmentId } = useParams();

    const [assessment, setAssessment] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchData = async (pageNumber = page) => {
        try {
            setLoading(true);
            setError("");

            const [assessmentData, submissionData] = await Promise.all([
                facultyAssessmentService.getAssessmentById(assessmentId),
                facultyAssessmentService.getSubmissions(
                    assessmentId,
                    pageNumber,
                    10
                )
            ]);

            setAssessment(assessmentData);
            setSubmissions(submissionData.content || []);
            setTotalPages(submissionData.totalPages || 0);
            setPage(submissionData.number ?? pageNumber);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load assessment submissions."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(0);
    }, [assessmentId]);

    const getPercentage = (submission) => {
        if (!submission.totalMarks) return 0;

        return Math.round(
            (submission.score / submission.totalMarks) * 100
        );
    };

    if (loading) {
        return (
            <div className="faculty-assessment-empty">
                Loading submissions...
            </div>
        );
    }

    if (error) {
        return (
            <div className="faculty-assessment">
                <div className="faculty-assessment-error">{error}</div>

                <button
                    className="faculty-assessment-secondary"
                    onClick={() => fetchData(page)}
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="faculty-assessment">
            <div className="faculty-assessment-heading">
                <div>
                    <h2>Assessment Submissions</h2>
                    <p>{assessment?.title}</p>
                </div>

                <Link
                    to="/faculty/assessments"
                    className="faculty-assessment-secondary"
                >
                    <FiArrowLeft />
                    Back to Assessments
                </Link>
            </div>

            <div className="faculty-assessment-summary">
                <div>
                    <span>Subject</span>
                    <strong>{assessment?.subject}</strong>
                </div>

                <div>
                    <span>Total Marks</span>
                    <strong>{assessment?.totalMarks}</strong>
                </div>

                <div>
                    <span>Duration</span>
                    <strong>{assessment?.durationMinutes} minutes</strong>
                </div>

                <div>
                    <span>Questions</span>
                    <strong>{assessment?.questions?.length || 0}</strong>
                </div>
            </div>

            <div className="faculty-submission-toolbar">
                <h3>Submitted Students</h3>

                <button
                    className="faculty-assessment-secondary"
                    onClick={() => fetchData(page)}
                >
                    <FiRefreshCw />
                    Refresh
                </button>
            </div>

            <div className="faculty-assessment-table-wrapper">
                <table className="faculty-assessment-table">
                    <thead>
                        <tr>
                            <th>Student Name</th>
                            <th>Student ID</th>
                            <th>Score</th>
                            <th>Percentage</th>
                            <th>Submitted At</th>
                        </tr>
                    </thead>

                    <tbody>
                        {submissions.map((submission) => (
                            <tr key={submission.id}>
                                <td>
                                    <strong>{submission.studentName}</strong>
                                </td>

                                <td>{submission.studentId}</td>

                                <td>
                                    <strong>
                                        {submission.score} / {submission.totalMarks}
                                    </strong>
                                </td>

                                <td>
                                    <span className={`faculty-score ${
                                        getPercentage(submission) >= 40
                                            ? "score-pass"
                                            : "score-low"
                                    }`}>
                                        {getPercentage(submission)}%
                                    </span>
                                </td>

                                <td>{formatDate(submission.submittedAt)}</td>
                            </tr>
                        ))}

                        {submissions.length === 0 && (
                            <tr>
                                <td colSpan="5">
                                    <div className="faculty-assessment-empty">
                                        No submissions received yet.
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
                    onClick={() => fetchData(page - 1)}
                >
                    Previous
                </button>

                <span>
                    Page {page + 1} of {Math.max(totalPages, 1)}
                </span>

                <button
                    disabled={page + 1 >= totalPages}
                    onClick={() => fetchData(page + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export default FacultyAssessmentSubmissionsPage;
