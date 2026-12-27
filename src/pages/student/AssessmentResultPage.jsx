
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    FiCheckCircle,
    FiAward,
    FiCalendar,
    FiArrowLeft
} from "react-icons/fi";
import assessmentService from "../../services/assessmentService";

const AssessmentResultPage = () => {
    const { assessmentId } = useParams();

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const data = await assessmentService.getMySubmission(assessmentId);
                setResult(data);
            } catch (error) {
                setError(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to load your result."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchResult();
    }, [assessmentId]);

    if (loading) {
        return <div className="assessment-state">Loading your result...</div>;
    }

    if (error) {
        return <div className="assessment-error">{error}</div>;
    }

    if (!result) return null;

    const percentage = result.totalMarks > 0
        ? (result.score / result.totalMarks) * 100
        : 0;

    return (
        <div className="assessment-page">
            <Link to="/student/assessments" className="assessment-back">
                <FiArrowLeft /> Back to assessments
            </Link>

            <div className="result-card">
                <div className="result-success-icon">
                    <FiCheckCircle />
                </div>

                <span className="eyebrow">ASSESSMENT COMPLETED</span>
                <h1>Submission successful!</h1>
                <p>Your assessment has been submitted and evaluated.</p>

                <div className="result-score">
                    <FiAward />
                    <strong>{result.score}</strong>
                    <span>/ {result.totalMarks}</span>
                </div>

                <div className="result-percentage">
                    {percentage.toFixed(1)}%
                </div>

                <div className="result-progress">
                    <div style={{ width: `${Math.min(percentage, 100)}%` }} />
                </div>

                <div className="result-information">
                    <div>
                        <span>Student</span>
                        <strong>{result.studentName}</strong>
                    </div>

                    <div>
                        <span>Submitted on</span>
                        <strong>
                            <FiCalendar />
                            {new Date(result.submittedAt).toLocaleString()}
                        </strong>
                    </div>

                    <div>
                        <span>Submission ID</span>
                        <strong>{result.id}</strong>
                    </div>
                </div>

                <Link to="/student/assessments" className="assessment-primary-button">
                    Back to assessments
                </Link>
            </div>
        </div>
    );
};

export default AssessmentResultPage;
