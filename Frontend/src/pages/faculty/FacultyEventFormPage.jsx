
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import eventService from "../../services/eventService";
import { getErrorMessage, toISOString, toLocalDateTime } from "../common/EventPageUtils";
import "../../styles/events.css";

const initialForm = {
    title: "",
    description: "",
    category: "",
    department: "",
    venue: "",
    startAt: "",
    endAt: "",
    registrationDeadline: "",
    capacity: 50
};

const FacultyEventFormPage = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(Boolean(eventId));
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!eventId) return;

        const loadEvent = async () => {
            try {
                const event = await eventService.getEventById(eventId);

                setForm({
                    title: event.title || "",
                    description: event.description || "",
                    category: event.category || "",
                    department: event.department || "",
                    venue: event.venue || "",
                    startAt: toLocalDateTime(event.startAt),
                    endAt: toLocalDateTime(event.endAt),
                    registrationDeadline: toLocalDateTime(event.registrationDeadline),
                    capacity: event.capacity || 1
                });
            } catch (error) {
                toast.error(getErrorMessage(error));
                navigate("/faculty/events");
            } finally {
                setLoading(false);
            }
        };

        loadEvent();
    }, [eventId, navigate]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(current => ({
            ...current,
            [name]: name === "capacity" ? Number(value) : value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (new Date(form.endAt) <= new Date(form.startAt)) {
            toast.error("End date must be after start date");
            return;
        }

        if (new Date(form.registrationDeadline) >= new Date(form.startAt)) {
            toast.error("Registration deadline must be before event start");
            return;
        }

        const payload = {
            ...form,
            startAt: toISOString(form.startAt),
            endAt: toISOString(form.endAt),
            registrationDeadline: toISOString(form.registrationDeadline)
        };

        try {
            setSaving(true);

            if (eventId) {
                await eventService.updateEvent(eventId, payload);
                toast.success("Event updated successfully");
            } else {
                await eventService.createEvent(payload);
                toast.success("Event created successfully");
            }

            navigate("/faculty/events");
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="event-loading">Loading event...</div>;
    }

    return (
        <div className="events-page">
            <div className="events-header">
                <div>
                    <h2>{eventId ? "Edit Event" : "Create Event"}</h2>
                    <p>Enter the event details below.</p>
                </div>

                <Link to="/faculty/events" className="event-button secondary">
                    Back
                </Link>
            </div>

            <form className="event-form" onSubmit={handleSubmit}>
                <div className="event-form-grid">
                    <div className="event-form-group">
                        <label>Event Title</label>
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            maxLength={150}
                            required
                        />
                    </div>

                    <div className="event-form-group">
                        <label>Category</label>
                        <input
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="event-form-group">
                        <label>Department</label>
                        <input
                            name="department"
                            value={form.department}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="event-form-group">
                        <label>Venue</label>
                        <input
                            name="venue"
                            value={form.venue}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="event-form-group full">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            maxLength={2000}
                            rows={5}
                            required
                        />
                    </div>

                    <div className="event-form-group">
                        <label>Start Date and Time</label>
                        <input
                            type="datetime-local"
                            name="startAt"
                            value={form.startAt}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="event-form-group">
                        <label>End Date and Time</label>
                        <input
                            type="datetime-local"
                            name="endAt"
                            value={form.endAt}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="event-form-group">
                        <label>Registration Deadline</label>
                        <input
                            type="datetime-local"
                            name="registrationDeadline"
                            value={form.registrationDeadline}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="event-form-group">
                        <label>Maximum Capacity</label>
                        <input
                            type="number"
                            name="capacity"
                            min="1"
                            value={form.capacity}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="event-form-footer">
                    <button
                        type="submit"
                        className="event-button"
                        disabled={saving}
                    >
                        {saving
                            ? "Saving..."
                            : eventId
                                ? "Update Event"
                                : "Create Event"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FacultyEventFormPage;
