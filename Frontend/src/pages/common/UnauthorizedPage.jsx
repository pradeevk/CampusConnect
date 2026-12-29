import { Link } from "react-router-dom";

const UnauthorizedPage = () => {
    return (
        <div className="status-page">
            <h1>403</h1>
            <h2>Access Denied</h2>
            <p>You don't have permission to access this page.</p>
            <Link to="/">Go to Home</Link>
        </div>
    );
};

export default UnauthorizedPage;