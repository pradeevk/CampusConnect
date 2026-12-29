
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import assessmentService from "../../services/assessmentService";

const AssessmentAttemptPage = () => {
    const { assessmentId } = useParams();
    const navigate = useNavigate();

    const [assessment, setAssessment] = useState(null);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAssessment = async () => {
            try {
                const [data, submission] = await Promise.all([
                    assessmentService.getAssessmentById(assessmentId),
                    assessmentService.getMySubmission(assessmentId).catch((error) => {
                        if (error.response?.status === 404) return null;
                        throw error;
                    })
                ]);

                if (submission) {
                    navigate(`/student/assessments/${assessmentId}/result`, {
                        replace: true
                    });
                    return;
                }

                if (
                    data.deadline &&
                    new Date(data.deadline).getTime() < Date.now()
                ) {
                    setError("The deadline for this assessment has passed.");
                    return;
                }

                setAssessment(data);
            } catch (error) {
                setError(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to load assessment."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAssessment();
    }, [assessmentId, navigate]);

    const handleAnswerChange = (questionId, optionIndex) => {
        setAnswers((previous) => ({
            ...previous,
            [questionId]: optionIndex
        }));
    };

    const handleSubmit = async () => {
        if (!assessment) return;

        if (Object.keys(answers).length !== assessment.questions.length) {
            setError("Please answer every question before submitting.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to submit your assessment? You cannot attempt it again."
        );

        if (!confirmed) return;

        try {
            setSubmitting(true);
            setError("");

            await assessmentService.submitAssessment(assessmentId, answers);

            navigate(`/student/assessments/${assessmentId}/result`, {
                replace: true
            });
        } catch (error) {
            setError(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to submit assessment."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="assessment-state">Loading questions...</div>;
    }

    if (error && !assessment) {
        return (
            <div className="assessment-page">
                <div className="assessment-error">{error}</div>
                <Link to="/student/assessments" className="assessment-back">
                    <FiArrowLeft /> Back to assessments
                </Link>
            </div>
        );
    }

    if (!assessment) return null;

    const totalQuestions = assessment.questions.length;
    const answeredCount = Object.keys(answers).length;

    return (
        <div className="assessment-page">
            <Link
                to={`/student/assessments/${assessmentId}`}
                className="assessment-back"
            >
                <FiArrowLeft /> Back to details
            </Link>

            <div className="attempt-header">
                <div>
                    <span className="eyebrow">ASSESSMENT IN PROGRESS</span>
                    <h1>{assessment.title}</h1>
                    <p>{assessment.subject} · {assessment.totalMarks} marks</p>
                </div>

                <div className="attempt-progress">
                    <strong>{answeredCount}/{totalQuestions}</strong>
                    <span>Questions answered</span>
                </div>
            </div>

            <div className="attempt-progress-bar">
                <div
                    style={{
                        width: `${totalQuestions ? answeredCount / totalQuestions * 100 : 0}%`
                    }}
                />
            </div>

            {error && <div className="assessment-error">{error}</div>}

            <div className="question-list">
                {assessment.questions.map((question, index) => (
                    <div className="question-card" key={question.id}>
                        <div className="question-card-heading">
                            <span>QUESTION {index + 1}</span>
                            <span>{question.marks} marks</span>
                        </div>

                        <h3>{question.questionText}</h3>

                        <div className="question-options">
                            {question.options.map((option, optionIndex) => (
                                <label
                                    className={`question-option ${
                                        answers[question.id] === optionIndex
                                            ? "selected"
                                            : ""
                                    }`}
                                    key={optionIndex}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${question.id}`}
                                        value={optionIndex}
                                        checked={answers[question.id] === optionIndex}
                                        onChange={() =>
                                            handleAnswerChange(question.id, optionIndex)
                                        }
                                    />

                                    <span className="option-letter">
                                        {String.fromCharCode(65 + optionIndex)}
                                    </span>

                                    <span>{option}</span>
                                </label>
                            ))}
                        </div>

                        {answers[question.id] !== undefined && (
                            <div className="question-answered">
                                <FiCheckCircle /> Answer selected
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="attempt-submit-panel">
                <div>
                    <strong>{answeredCount} of {totalQuestions} answered</strong>
                    <p>
                        {totalQuestions - answeredCount} questions remaining
                    </p>
                </div>

                <button
                    className="assessment-primary-button"
                    onClick={handleSubmit}
                    disabled={submitting || answeredCount !== totalQuestions}
                >
                    {submitting ? "Submitting..." : "Submit assessment"}
                </button>
            </div>
        </div>
    );
};

export default AssessmentAttemptPage;
