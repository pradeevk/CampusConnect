
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import eventService from "../../services/eventService";
import { formatDateTime, getErrorMessage } from "../common/EventPageUtils";
import "../../styles/events.css";

const FacultyEventParticipantsPage = () => {
    const { eventId } = useParams();
    const [event, setEvent] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            setLoading(true);

            const [eventData, participantData] = await Promise.all([
                eventService.getEventById(eventId),
                eventService.getParticipants(eventId, page, 10)
            ]);

            setEvent(eventData);
            setParticipants(participantData.content || []);
            setTotalPages(participantData.totalPages || 0);
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [eventId, page]);

    const handleAttendance = async (participant, attended) => {
        try {
            await eventService.markAttendance(
                eventId,
                participant.id,
                attended
            );

            toast.success("Attendance updated");
            await loadData();
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    if (loading) {
        return <div className="event-loading">Loading participants...</div>;
    }

    return (
        <div className="events-page">
            <div className="events-header">
                <div>
                    <h2>Event Participants</h2>
                    <p>{event?.title}</p>
                </div>

                <Link to="/faculty/events" className="event-button secondary">
                    Back to Events
                </Link>
            </div>

            {event && (
                <div className="event-summary">
                    <div>
                        <strong>Venue</strong>
                        <span>{event.venue}</span>
                    </div>
                    <div>
                        <strong>Start</strong>
                        <span>{formatDateTime(event.startAt)}</span>
                    </div>
                    <div>
                        <strong>Registered</strong>
                        <span>{event.registeredCount}/{event.capacity}</span>
                    </div>
                </div>
            )}

            {participants.length === 0 ? (
                <div className="event-empty">
                    <h3>No participants yet</h3>
                    <p>Registered students will appear here.</p>
                </div>
            ) : (
                <div className="event-table-wrapper">
                    <table className="event-table">
                        <thead>
                            <tr>
                                <th>Student Name</th>
                                <th>Email</th>
                                <th>Registered At</th>
                                <th>Attendance</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {participants.map(participant => (
                                <tr key={participant.id}>
                                    <td>{participant.studentName}</td>
                                    <td>{participant.studentEmail}</td>
                                    <td>{formatDateTime(participant.registeredAt)}</td>
                                    <td>
                                        <span className={`event-status ${participant.attended ? "published" : "draft"}`}>
                                            {participant.attended ? "Present" : "Not Marked"}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="event-button small"
                                            disabled={new Date(event?.startAt) > new Date()}
                                            onClick={() => handleAttendance(
                                                participant,
                                                !participant.attended
                                            )}
                                        >
                                            {participant.attended
                                                ? "Mark Absent"
                                                : "Mark Present"}
                                        </button>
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

export default FacultyEventParticipantsPage;
