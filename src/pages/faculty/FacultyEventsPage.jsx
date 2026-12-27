
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import eventService from "../../services/eventService";
import { formatDateTime, getErrorMessage } from "../common/EventPageUtils";
import "../../styles/events.css";

const FacultyEventsPage = () => {
    const [events, setEvents] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);

    const loadEvents = async () => {
        try {
            setLoading(true);
            const data = await eventService.getAllEvents(page, 10);
            setEvents(data.content || []);
            setTotalPages(data.totalPages || 0);
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();
    }, [page]);

    const handlePublish = async (event) => {
        try {
            await eventService.updatePublishStatus(
                event.id,
                !event.published
            );

            toast.success(
                event.published ? "Event unpublished" : "Event published"
            );

            await loadEvents();
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this event?")) {
            return;
        }

        try {
            await eventService.cancelEvent(id);
            toast.success("Event cancelled successfully");
            await loadEvents();
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this event?")) {
            return;
        }

        try {
            await eventService.deleteEvent(id);
            toast.success("Event deleted successfully");
            await loadEvents();
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    if (loading) {
        return <div className="event-loading">Loading events...</div>;
    }

    return (
        <div className="events-page">
            <div className="events-header">
                <div>
                    <h2>Event Management</h2>
                    <p>Create, publish and manage campus events.</p>
                </div>

                <Link to="create" className="event-button">
                    Create Event
                </Link>
            </div>

            {events.length === 0 ? (
                <div className="event-empty">
                    <h3>No events created</h3>
                    <p>Create your first campus event.</p>
                </div>
            ) : (
                <div className="event-table-wrapper">
                    <table className="event-table">
                        <thead>
                            <tr>
                                <th>Event</th>
                                <th>Venue</th>
                                <th>Start Date</th>
                                <th>Registrations</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {events.map(event => (
                                <tr key={event.id}>
                                    <td>
                                        <strong>{event.title}</strong>
                                        <small>{event.category}</small>
                                    </td>
                                    <td>{event.venue}</td>
                                    <td>{formatDateTime(event.startAt)}</td>
                                    <td>
                                        {event.registeredCount}/{event.capacity}
                                    </td>
                                    <td>
                                        <span className={`event-status ${event.cancelled ? "cancelled" : event.published ? "published" : "draft"}`}>
                                            {event.cancelled
                                                ? "Cancelled"
                                                : event.published
                                                    ? "Published"
                                                    : "Draft"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="event-actions">
                                            <Link to={`${event.id}/participants`}>
                                                Participants
                                            </Link>

                                            <Link to={`${event.id}/edit`}>
                                                Edit
                                            </Link>

                                            {!event.cancelled && (
                                                <button onClick={() => handlePublish(event)}>
                                                    {event.published ? "Unpublish" : "Publish"}
                                                </button>
                                            )}

                                            {!event.cancelled && (
                                                <button
                                                    className="text-danger"
                                                    onClick={() => handleCancel(event.id)}
                                                >
                                                    Cancel
                                                </button>
                                            )}

                                            <button
                                                className="text-danger"
                                                onClick={() => handleDelete(event.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {totalPages > 1 && (
                <div className="event-pagination">
                    <button
                        disabled={page === 0}
                        onClick={() => setPage(current => current - 1)}
                    >
                        Previous
                    </button>

                    <span>Page {page + 1} of {totalPages}</span>

                    <button
                        disabled={page + 1 >= totalPages}
                        onClick={() => setPage(current => current + 1)}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default FacultyEventsPage;
