
import { Link } from "react-router-dom";
import {
    FiClipboard,
    FiCalendar,
    FiBookOpen,
    FiArrowRight
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContextDefinition.jsx";

const FacultyDashboard = () => {
    const { user } = useAuth();

    const modules = [
        {
            title: "Assessment Management",
            description: "Create assessments and review student submissions.",
            icon: FiClipboard,
            path: "/faculty/assessments"
        },
        {
            title: "Event Management",
            description: "Create campus events and manage registrations.",
            icon: FiCalendar,
            path: "/faculty/events"
        },
        {
            title: "Learning Resources",
            description: "Upload and manage learning materials.",
            icon: FiBookOpen,
            path: "/faculty/resources"
        }
    ];

    return (
        <div>
            <div className="dashboard-welcome">
                <div>
                    <span className="eyebrow">FACULTY WORKSPACE</span>
                    <h1>Welcome, {user?.name}!</h1>
                    <p>Manage your academic activities from one workspace.</p>
                </div>
                <div className="welcome-decoration">CC</div>
            </div>

            <div className="section-heading">
                <div>
                    <h2>Faculty workspace</h2>
                    <p>Manage assessments, events and learning resources.</p>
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
        </div>
    );
};

export default FacultyDashboard;
