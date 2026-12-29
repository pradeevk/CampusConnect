
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    FiArrowLeft,
    FiClock,
    FiClipboard,
    FiCalendar,
    FiCheckCircle
} from "react-icons/fi";
import assessmentService from "../../services/assessmentService";

const AssessmentDetailsPage = () => {
    const { assessmentId } = useParams();

    const [assessment, setAssessment] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await assessmentService.getAssessmentById(assessmentId);
                setAssessment(data);

                try {
                    const result = await assessmentService.getMySubmission(assessmentId);
                    setSubmission(result);
                } catch (submissionError) {
                    if (submissionError.response?.status !== 404) {
                        throw submissionError;
                    }
                }
            } catch (error) {
                setError(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to load assessment details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [assessmentId]);

    if (loading) {
        return <div className="assessment-state">Loading assessment...</div>;
    }

    if (error) {
        return <div className="assessment-error">{error}</div>;
    }

    if (!assessment) {
        return null;
    }

    const expired =
        assessment.deadline &&
        new Date(assessment.deadline).getTime() < Date.now();

    return (
        <div className="assessment-page">
            <Link to="/student/assessments" className="assessment-back">
                <FiArrowLeft /> Back to assessments
            </Link>

            <div className="assessment-detail-card">
                <span className="eyebrow">ASSESSMENT DETAILS</span>

                <h1>{assessment.title}</h1>

                <p>{assessment.description}</p>

                <div className="assessment-detail-meta">
                    <div>
                        <FiClipboard />
                        <span>
                            <strong>{assessment.totalMarks}</strong>
                            Total marks
                        </span>
                    </div>

                    <div>
                        <FiClock />
                        <span>
                            <strong>{assessment.durationMinutes} minutes</strong>
                            Duration
                        </span>
                    </div>

                    <div>
                        <FiCalendar />
                        <span>
                            <strong>
                                {assessment.deadline
                                    ? new Date(assessment.deadline).toLocaleString()
                                    : "No deadline"}
                            </strong>
                            Deadline
                        </span>
                    </div>
                </div>

                <div className="assessment-instructions">
                    <h3>Instructions</h3>
                    <ul>
                        <li>Read each question carefully.</li>
                        <li>Select one option for every question.</li>
                        <li>All questions must be answered before submission.</li>
                        <li>You can submit this assessment only once.</li>
                        <li>After submission, your score will be available.</li>
                    </ul>
                </div>

                <div className="assessment-question-summary">
                    <strong>{assessment.questions?.length || 0} Questions</strong>
                    <span>{assessment.totalMarks} Total marks</span>
                </div>

                {submission ? (
                    <div className="assessment-submitted">
                        <FiCheckCircle />
                        <div>
                            <strong>Assessment already submitted</strong>
                            <p>Your answers have been submitted successfully.</p>
                        </div>
                        <Link to={`/student/assessments/${assessmentId}/result`}>
                            View result
                        </Link>
                    </div>
                ) : (
                    <div className="assessment-start-section">
                        {expired ? (
                            <p className="assessment-error">
                                The deadline for this assessment has passed.
                            </p>
                        ) : (
                            <Link
                                to={`/student/assessments/${assessmentId}/attempt`}
                                className="assessment-primary-button"
                            >
                                Start assessment
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssessmentDetailsPage;
