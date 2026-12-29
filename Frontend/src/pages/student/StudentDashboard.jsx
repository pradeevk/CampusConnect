
import { Link } from "react-router-dom";
import {
    FiClipboard,
    FiCalendar,
    FiBookOpen,
    FiArrowRight
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContextDefinition.jsx";

const StudentDashboard = () => {
    const { user } = useAuth();

    const modules = [
        {
            title: "Assessments",
            description: "View and complete your available assessments.",
            icon: FiClipboard,
            path: "/student/assessments"
        },
        {
            title: "Campus Events",
            description: "Discover events and manage your registrations.",
            icon: FiCalendar,
            path: "/student/events"
        },
        {
            title: "Learning Resources",
            description: "Access study materials shared by faculty.",
            icon: FiBookOpen,
            path: "/student/resources"
        }
    ];

    return (
        <div>
            <div className="dashboard-welcome">
                <div>
                    <span className="eyebrow">STUDENT WORKSPACE</span>
                    <h1>Hello, {user?.name}!</h1>
                    <p>Welcome to CampusConnect. Your campus activities start here.</p>
                </div>
                <div className="welcome-decoration">CC</div>
            </div>

            <div className="section-heading">
                <div>
                    <h2>Your workspace</h2>
                    <p>Access your academic activities and campus updates.</p>
                </div>
            </div>

            <div className="module-grid">
                {modules.map(({ title, description, icon: Icon, path }) => (
                    <Link to={path} className="module-card" key={title}>
                        <div className="module-icon">
                            <Icon />
                        </div>
                        <h3>{title}</h3>
                        <p>{description}</p>
                        <span className="module-action">
                            Open module <FiArrowRight />
                        </span>
                    </Link>
                ))}
            </div>

            <div className="dashboard-info-panel">
                <h3>Stay connected with your campus</h3>
                <p>
                    Keep track of assessments, participate in campus events
                    and explore learning materials from one place.
                </p>
            </div>
        </div>
    );
};

export default StudentDashboard;
