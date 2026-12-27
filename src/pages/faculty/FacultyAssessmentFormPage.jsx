
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPlus, FiTrash2, FiArrowLeft } from "react-icons/fi";
import facultyAssessmentService from "../../services/facultyAssessmentService";
import "../../styles/faculty-assessment.css";

const createQuestion = () => ({
    questionText: "",
    options: ["", "", "", ""],
    correctOptionIndex: 0,
    marks: 1
});

const initialForm = {
    title: "",
    description: "",
    subject: "",
    department: "",
    durationMinutes: 30,
    deadline: "",
    questions: [createQuestion()]
};

function FacultyAssessmentFormPage() {
    const { assessmentId } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(assessmentId);

    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(isEditing);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isEditing) return;

        const fetchAssessment = async () => {
            try {
                const data = await facultyAssessmentService.getAssessmentById(
                    assessmentId
                );

                setForm({
                    title: data.title || "",
                    description: data.description || "",
                    subject: data.subject || "",
                    department: data.department || "",
                    durationMinutes: data.durationMinutes || 30,
                    deadline: data.deadline
                        ? new Date(data.deadline).toISOString().slice(0, 16)
                        : "",
                    questions: data.questions?.length
                        ? data.questions.map((question) => ({
                            questionText: question.questionText || "",
                            options: question.options?.length
                                ? [...question.options]
                                : ["", ""],
                            correctOptionIndex: question.correctOptionIndex ?? 0,
                            marks: question.marks || 1
                        }))
                        : [createQuestion()]
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load assessment details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAssessment();
    }, [assessmentId, isEditing]);

    const updateField = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value
        }));
    };

    const updateQuestion = (questionIndex, field, value) => {
        setForm((previous) => ({
            ...previous,
            questions: previous.questions.map((question, index) =>
                index === questionIndex
                    ? { ...question, [field]: value }
                    : question
            )
        }));
    };

    const updateOption = (questionIndex, optionIndex, value) => {
        setForm((previous) => ({
            ...previous,
            questions: previous.questions.map((question, index) =>
                index === questionIndex
                    ? {
                        ...question,
                        options: question.options.map((option, currentIndex) =>
                            currentIndex === optionIndex ? value : option
                        )
                    }
                    : question
            )
        }));
    };

    const addQuestion = () => {
        setForm((previous) => ({
            ...previous,
            questions: [...previous.questions, createQuestion()]
        }));
    };

    const removeQuestion = (questionIndex) => {
        if (form.questions.length === 1) {
            toast.error("At least one question is required");
            return;
        }

        setForm((previous) => ({
            ...previous,
            questions: previous.questions.filter(
                (_, index) => index !== questionIndex
            )
        }));
    };

    const addOption = (questionIndex) => {
        setForm((previous) => ({
            ...previous,
            questions: previous.questions.map((question, index) =>
                index === questionIndex
                    ? { ...question, options: [...question.options, ""] }
                    : question
            )
        }));
    };

    const removeOption = (questionIndex, optionIndex) => {
        const question = form.questions[questionIndex];

        if (question.options.length <= 2) {
            toast.error("At least two options are required");
            return;
        }

        setForm((previous) => ({
            ...previous,
            questions: previous.questions.map((item, index) => {
                if (index !== questionIndex) return item;

                const options = item.options.filter(
                    (_, currentIndex) => currentIndex !== optionIndex
                );

                let correctOptionIndex = item.correctOptionIndex;

                if (correctOptionIndex === optionIndex) {
                    correctOptionIndex = 0;
                } else if (correctOptionIndex > optionIndex) {
                    correctOptionIndex -= 1;
                }

                return {
                    ...item,
                    options,
                    correctOptionIndex
                };
            })
        }));
    };

    const validateForm = () => {
        if (!form.deadline) {
            return "Please select an assessment deadline.";
        }

        if (new Date(form.deadline).getTime() <= Date.now()) {
            return "Assessment deadline must be in the future.";
        }

        if (!form.questions.length) {
            return "Add at least one question.";
        }

        for (let index = 0; index < form.questions.length; index += 1) {
            const question = form.questions[index];

            if (!question.questionText.trim()) {
                return `Enter the question text for Question ${index + 1}.`;
            }

            if (question.options.length < 2) {
                return `Question ${index + 1} must have at least two options.`;
            }

            if (question.options.some((option) => !option.trim())) {
                return `Complete all options in Question ${index + 1}.`;
            }

            if (
                question.correctOptionIndex < 0 ||
                question.correctOptionIndex >= question.options.length
            ) {
                return `Select the correct answer for Question ${index + 1}.`;
            }

            if (Number(question.marks) < 1) {
                return `Question ${index + 1} must have at least one mark.`;
            }
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            toast.error(validationError);
            return;
        }

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            subject: form.subject.trim(),
            department: form.department.trim(),
            durationMinutes: Number(form.durationMinutes),
            deadline: new Date(form.deadline).toISOString(),
            questions: form.questions.map((question) => ({
                questionText: question.questionText.trim(),
                options: question.options.map((option) => option.trim()),
                correctOptionIndex: Number(question.correctOptionIndex),
                marks: Number(question.marks)
            }))
        };

        try {
            setSaving(true);

            if (isEditing) {
                await facultyAssessmentService.updateAssessment(
                    assessmentId,
                    payload
                );
                toast.success("Assessment updated successfully");
            } else {
                await facultyAssessmentService.createAssessment(payload);
                toast.success("Assessment created successfully");
            }

            navigate("/faculty/assessments");
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Unable to save assessment."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="faculty-assessment-empty">
                Loading assessment...
            </div>
        );
    }

    return (
        <div className="faculty-assessment">
            <div className="faculty-assessment-heading">
                <div>
                    <h2>{isEditing ? "Edit Assessment" : "Create Assessment"}</h2>
                    <p>Enter assessment details and configure your questions.</p>
                </div>

                <Link
                    to="/faculty/assessments"
                    className="faculty-assessment-secondary"
                >
                    <FiArrowLeft />
                    Back
                </Link>
            </div>

            {error && (
                <div className="faculty-assessment-error">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
                <section className="faculty-assessment-form-section">
                    <h3>Assessment Details</h3>

                    <div className="faculty-assessment-form-grid">
                        <label>
                            Assessment Title
                            <input
                                type="text"
                                required
                                value={form.title}
                                onChange={(event) => updateField("title", event.target.value)}
                                placeholder="Enter assessment title"
                            />
                        </label>

                        <label>
                            Subject
                            <input
                                type="text"
                                required
                                value={form.subject}
                                onChange={(event) => updateField("subject", event.target.value)}
                                placeholder="Enter subject"
                            />
                        </label>

                        <label>
                            Department
                            <input
                                type="text"
                                required
                                value={form.department}
                                onChange={(event) => updateField("department", event.target.value)}
                                placeholder="Enter department"
                            />
                        </label>

                        <label>
                            Duration (minutes)
                            <input
                                type="number"
                                min="1"
                                max="600"
                                required
                                value={form.durationMinutes}
                                onChange={(event) => updateField("durationMinutes", event.target.value)}
                            />
                        </label>

                        <label className="full-width">
                            Description
                            <textarea
                                required
                                rows="4"
                                value={form.description}
                                onChange={(event) => updateField("description", event.target.value)}
                                placeholder="Describe the assessment"
                            />
                        </label>

                        <label>
                            Submission Deadline
                            <input
                                type="datetime-local"
                                required
                                value={form.deadline}
                                min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                                    .toISOString().slice(0, 16)}
                                onChange={(event) => updateField("deadline", event.target.value)}
                            />
                        </label>
                    </div>
                </section>

                <section className="faculty-assessment-form-section">
                    <div className="faculty-assessment-question-heading">
                        <div>
                            <h3>Assessment Questions</h3>
                            <p>Add MCQ questions and select the correct answer.</p>
                        </div>

                        <button
                            type="button"
                            className="faculty-assessment-primary"
                            onClick={addQuestion}
                        >
                            <FiPlus />
                            Add Question
                        </button>
                    </div>

                    {form.questions.map((question, questionIndex) => (
                        <div className="faculty-question-card" key={questionIndex}>
                            <div className="faculty-question-header">
                                <h4>Question {questionIndex + 1}</h4>

                                <button
                                    type="button"
                                    className="faculty-question-remove"
                                    onClick={() => removeQuestion(questionIndex)}
                                >
                                    <FiTrash2 />
                                    Remove
                                </button>
                            </div>

                            <label>
                                Question
                                <textarea
                                    rows="3"
                                    required
                                    value={question.questionText}
                                    onChange={(event) =>
                                        updateQuestion(
                                            questionIndex,
                                            "questionText",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter your question"
                                />
                            </label>

                            <div className="faculty-option-heading">
                                <strong>Answer Options</strong>
                                <span>Select the radio button for the correct answer.</span>
                            </div>

                            {question.options.map((option, optionIndex) => (
                                <div className="faculty-option-row" key={optionIndex}>
                                    <input
                                        type="radio"
                                        name={`correct-${questionIndex}`}
                                        checked={Number(question.correctOptionIndex) === optionIndex}
                                        onChange={() =>
                                            updateQuestion(
                                                questionIndex,
                                                "correctOptionIndex",
                                                optionIndex
                                            )
                                        }
                                    />

                                    <input
                                        type="text"
                                        required
                                        value={option}
                                        onChange={(event) =>
                                            updateOption(
                                                questionIndex,
                                                optionIndex,
                                                event.target.value
                                            )
                                        }
                                        placeholder={`Option ${optionIndex + 1}`}
                                    />

                                    <button
                                        type="button"
                                        className="faculty-option-remove"
                                        onClick={() => removeOption(questionIndex, optionIndex)}
                                    >
                                        <FiTrash2 />
                                    </button>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="faculty-add-option"
                                onClick={() => addOption(questionIndex)}
                            >
                                <FiPlus />
                                Add Option
                            </button>

                            <label className="faculty-question-marks">
                                Marks
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    value={question.marks}
                                    onChange={(event) =>
                                        updateQuestion(
                                            questionIndex,
                                            "marks",
                                            event.target.value
                                        )
                                    }
                                />
                            </label>
                        </div>
                    ))}
                </section>

                <div className="faculty-assessment-form-actions">
                    <Link
                        to="/faculty/assessments"
                        className="faculty-assessment-secondary"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="faculty-assessment-primary"
                        disabled={saving}
                    >
                        {saving
                            ? "Saving..."
                            : isEditing
                                ? "Update Assessment"
                                : "Create Assessment"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default FacultyAssessmentFormPage;
