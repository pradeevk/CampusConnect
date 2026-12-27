
import { FiMenu, FiBell, FiLogOut, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContextDefinition.jsx";

const Navbar = ({ onMenuClick }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const profileRoutes = {
        STUDENT: "/student/profile",
        FACULTY: "/faculty/profile",
        ADMIN: "/admin/profile"
    };

    const handleProfile = () => {
        navigate(profileRoutes[user?.role] || "/unauthorized");
    };

    const handleLogout = () => {
        logout();
        window.location.href = "/login";
    };

    return (
        <header className="app-navbar">
            <button className="menu-toggle" onClick={onMenuClick}>
                <FiMenu />
            </button>

            <div className="navbar-heading">
                <span>Welcome back,</span>
                <strong>{user?.name || "User"}</strong>
            </div>

            <div className="navbar-actions">
                <button className="notification-button" title="Notifications">
                    <FiBell />
                </button>

                <div className="navbar-user">
                    <div className="user-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="navbar-user-info">
                        <strong>{user?.name}</strong>
                        <span>{user?.role}</span>
                    </div>
                </div>

                <button
                    className="logout-button"
                    onClick={handleProfile}
                    title="View Profile"
                >
                    <FiUser />
                    <span>Profile</span>
                </button>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                    title="Logout"
                >
                    <FiLogOut />
                    <span>Logout</span>
                </button>
            </div>
        </header>
    );
};

export default Navbar;
