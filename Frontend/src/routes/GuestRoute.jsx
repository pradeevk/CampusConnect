
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContextDefinition.jsx";

const GuestRoute = ({ children }) => {
    const { isAuthenticated, user } = useAuth();

    if (isAuthenticated) {
        const dashboardRoutes = {
            STUDENT: "/student/dashboard",
            FACULTY: "/faculty/dashboard",
            ADMIN: "/admin/dashboard"
        };

        return <Navigate to={dashboardRoutes[user?.role] || "/unauthorized"} replace />;
    }

    return children;
};

export default GuestRoute;
