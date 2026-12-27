
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import eventService from "../../services/eventService";
import { formatDateTime, getErrorMessage } from "../common/EventPageUtils";
import "../../styles/events.css";

const StudentEventsPage = () => {
    const [events, setEvents] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);

    const loadEvents = async () => {
        try {
            setLoading(true);

            const [eventData, registrationData] = await Promise.all([
                eventService.getPublishedEvents(page, 10),
                eventService.getMyRegistrations(0, 100)
            ]);

            setEvents(eventData.content || []);
            setRegistrations(registrationData.content || []);
            setTotalPages(eventData.totalPages || 0);
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();
    }, [page]);

    const isRegistered = (eventId) => {
        return registrations.some(
            registration => registration.eventId === eventId
        );
    };

    const isRegistrationOpen = (event) => {
        return new Date(event.registrationDeadline) > new Date()
            && new Date(event.startAt) > new Date()
            && event.availableSeats > 0;
    };

    const handleRegister = async (eventId) => {
        try {
            await eventService.registerForEvent(eventId);
            toast.success("Successfully registered for the event");
            await loadEvents();
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    const handleCancelRegistration = async (eventId) => {
        if (!window.confirm("Are you sure you want to cancel your registration?")) {
            return;
        }

        try {
            await eventService.cancelRegistration(eventId);
            toast.success("Registration cancelled successfully");
            await loadEvents();
        } catch (error) {
            toast.error(getErrorMessage(error));
        }
    };

    const registeredEvents = registrations.map(registration => ({
        ...registration,
        event: events.find(event => event.id === registration.eventId)
    }));

    const displayedEvents = activeTab === "all"
        ? events
        : registeredEvents;

    if (loading) {
        return <div className="event-loading">Loading events...</div>;
    }

    return (
        <div className="events-page">
            <div className="events-header">
                <div>
                    <h2>Campus Events</h2>
                    <p>Discover and participate in campus activities.</p>
                </div>
            </div>

            <div className="event-tabs">
                <button
                    className={activeTab === "all" ? "active" : ""}
                    onClick={() => setActiveTab("all")}
                >
                    All Events
                </button>

                <button
                    className={activeTab === "registered" ? "active" : ""}
                    onClick={() => setActiveTab("registered")}
                >
                    My Registrations ({registrations.length})
                </button>
            </div>

            {displayedEvents.length === 0 ? (
                <div className="event-empty">
                    <h3>No events found</h3>
                    <p>Check back later for upcoming campus events.</p>
                </div>
            ) : (
                <div className="event-grid">
                    {displayedEvents.map(item => {
                        const event = item.event || item;
                        const registered = isRegistered(event.id);
                        const open = isRegistrationOpen(event);

                        return (
                            <div className="event-card" key={event.id}>
                                <div className="event-card-top">
                                    <span className="event-category">
                                        {event.category}
                                    </span>

                                    <span className={`event-status ${event.cancelled ? "cancelled" : registered ? "registered" : "published"}`}>
                                        {event.cancelled
                                            ? "Cancelled"
                                            : registered
                                                ? "Registered"
                                                : "Published"}
                                    </span>
                                </div>

                                <h3>{event.title}</h3>
                                <p className="event-description">
                                    {event.description}
                                </p>

                                <div className="event-information">
                                    <p><strong>Department:</strong> {event.department}</p>
                                    <p><strong>Venue:</strong> {event.venue}</p>
                                    <p><strong>Starts:</strong> {formatDateTime(event.startAt)}</p>
                                    <p><strong>Ends:</strong> {formatDateTime(event.endAt)}</p>
                                    <p><strong>Registration deadline:</strong> {formatDateTime(event.registrationDeadline)}</p>
                                    <p><strong>Available seats:</strong> {event.availableSeats}</p>
                                </div>

                                {activeTab === "registered" ? (
                                    <button
                                        className="event-button danger"
                                        disabled={!event.id || new Date(event.startAt) <= new Date()}
                                        onClick={() => handleCancelRegistration(event.id)}
                                    >
                                        Cancel Registration
                                    </button>
                                ) : registered ? (
                                    <button
                                        className="event-button secondary"
                                        disabled
                                    >
                                        Already Registered
                                    </button>
                                ) : (
                                    <button
                                        className="event-button"
                                        disabled={!open}
                                        onClick={() => handleRegister(event.id)}
                                    >
                                        {open ? "Register Now" : "Registration Closed"}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {activeTab === "all" && totalPages > 1 && (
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

export default StudentEventsPage;
