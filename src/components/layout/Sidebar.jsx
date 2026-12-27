
import { NavLink } from "react-router-dom";
import {
    FiHome,
    FiClipboard,
    FiCalendar,
    FiBookOpen,
    FiUsers,
    FiUser,
    FiX
} from "react-icons/fi";

const menus = {
    STUDENT: [
        { label: "Dashboard", path: "/student/dashboard", icon: FiHome },
        { label: "Assessments", path: "/student/assessments", icon: FiClipboard },
        { label: "Events", path: "/student/events", icon: FiCalendar },
        { label: "Resources", path: "/student/resources", icon: FiBookOpen },
        { label: "Profile", path: "/student/profile", icon: FiUser }
    ],
    FACULTY: [
        { label: "Dashboard", path: "/faculty/dashboard", icon: FiHome },
        { label: "Assessments", path: "/faculty/assessments", icon: FiClipboard },
        { label: "Events", path: "/faculty/events", icon: FiCalendar },
        { label: "Resources", path: "/faculty/resources", icon: FiBookOpen },
        { label: "Profile", path: "/faculty/profile", icon: FiUser }
    ],
    ADMIN: [
        { label: "Dashboard", path: "/admin/dashboard", icon: FiHome },
        { label: "User Management", path: "/admin/users", icon: FiUsers },
        { label: "Assessments", path: "/admin/assessments", icon: FiClipboard },
        { label: "Events", path: "/admin/events", icon: FiCalendar },
        { label: "Resources", path: "/admin/resources", icon: FiBookOpen },
        { label: "Profile", path: "/admin/profile", icon: FiUser }
    ]
};

const Sidebar = ({ role, open, onClose }) => {
    const items = menus[role] || [];

    return (
        <>
            {open && <div className="sidebar-overlay" onClick={onClose} />}

            <aside className={`app-sidebar ${open ? "sidebar-open" : ""}`}>
                <div className="sidebar-brand">
                    <div className="brand-logo">C</div>
                    <span>CampusConnect</span>
                    <button className="sidebar-close" onClick={onClose}>
                        <FiX />
                    </button>
                </div>

                <div className="sidebar-section-label">WORKSPACE</div>

                <nav className="sidebar-nav">
                    {items.map(({ label, path, icon: Icon }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end
                            onClick={onClose}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                        >
                            <Icon />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-role">{role} ACCOUNT</div>
                    <div className="sidebar-version">CampusConnect v1.0</div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
