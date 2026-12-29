
import { useLocation, Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";

const ModulePlaceholderPage = () => {
    const location = useLocation();

    const moduleName = location.pathname
        .split("/")
        .filter(Boolean)
        .pop()
        .replace(/-/g, " ");

    const title = moduleName.replace(/\b\w/g, char => char.toUpperCase());

    return (
        <div className="placeholder-page">
            <div className="module-icon">
                <FiArrowLeft />
            </div>
            <span className="eyebrow">CAMPUSCONNECT MODULE</span>
            <h1>{title}</h1>
            <p>
                This module will be implemented and connected to the backend
                in the next development milestone.
            </p>
            <Link to=".." className="back-link">
                <FiArrowLeft /> Back to dashboard
            </Link>
        </div>
    );
};

export default ModulePlaceholderPage;
