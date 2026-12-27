
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    FiUsers,
    FiUserCheck,
    FiUserX,
    FiShield,
    FiBookOpen,
    FiCalendar,
    FiFolder,
    FiArrowRight
} from "react-icons/fi";
import { toast } from "react-toastify";
import adminService from "../../services/adminService";
import "../../styles/admin.css";

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const data = await adminService.getDashboardStats();
                setStats(data);
            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to load dashboard statistics"
                );
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    const statistics = [
        {
            title: "Total Users",
            value: stats?.totalUsers ?? 0,
            icon: <FiUsers />,
            description: "All registered accounts"
        },
        {
            title: "Students",
            value: stats?.totalStudents ?? 0,
            icon: <FiUserCheck />,
            description: "Student accounts"
        },
        {
            title: "Faculty",
            value: stats?.totalFaculty ?? 0,
            icon: <FiShield />,
            description: "Faculty accounts"
        },
        {
            title: "Administrators",
            value: stats?.totalAdmins ?? 0,
            icon: <FiUsers />,
            description: "Admin accounts"
        },
        {
            title: "Active Users",
            value: stats?.activeUsers ?? 0,
            icon: <FiUserCheck />,
            description: "Enabled accounts"
        },
        {
            title: "Disabled Users",
            value: stats?.disabledUsers ?? 0,
            icon: <FiUserX />,
            description: "Disabled accounts"
        },
        {
            title: "Assessments",
            value: stats?.totalAssessments ?? 0,
            icon: <FiBookOpen />,
            description: "Created assessments"
        },
        {
            title: "Events",
            value: stats?.totalEvents ?? 0,
            icon: <FiCalendar />,
            description: "Created campus events"
        },
        {
            title: "Resources",
            value: stats?.totalResources ?? 0,
            icon: <FiFolder />,
            description: "Shared learning resources"
        }
    ];

    if (loading) {
        return <div className="admin-loading">Loading dashboard...</div>;
    }

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <div>
                    <span className="admin-eyebrow">CAMPUSCONNECT</span>
                    <h1>Admin Dashboard</h1>
                    <p>Monitor and manage your campus platform.</p>
                </div>

                <Link to="/admin/users" className="admin-primary-btn">
                    Manage Users
                    <FiArrowRight />
                </Link>
            </div>

            <div className="admin-section-heading">
                <h2>Platform Overview</h2>
                <span>Live statistics</span>
            </div>

            <div className="admin-stats-grid">
                {statistics.map((item) => (
                    <div className="admin-stat-card" key={item.title}>
                        <div className="admin-stat-top">
                            <div className="admin-stat-icon">
                                {item.icon}
                            </div>
                        </div>

                        <h3>{item.value}</h3>
                        <p className="admin-stat-title">{item.title}</p>
                        <span className="admin-stat-description">
                            {item.description}
                        </span>
                    </div>
                ))}
            </div>

            <div className="admin-section-heading admin-quick-heading">
                <h2>Quick Management</h2>
            </div>

            <div className="admin-quick-grid">
                <Link to="/admin/users" className="admin-quick-card">
                    <FiUsers />
                    <div>
                        <h3>User Management</h3>
                        <p>Manage accounts, roles and access.</p>
                    </div>
                    <FiArrowRight />
                </Link>

                <Link to="/admin/events" className="admin-quick-card">
                    <FiCalendar />
                    <div>
                        <h3>Event Management</h3>
                        <p>Manage campus events and participants.</p>
                    </div>
                    <FiArrowRight />
                </Link>

                <Link to="/admin/resources" className="admin-quick-card">
                    <FiFolder />
                    <div>
                        <h3>Resource Management</h3>
                        <p>Manage shared learning materials.</p>
                    </div>
                    <FiArrowRight />
                </Link>
            </div>
        </div>
    );
};

export default AdminDashboard;
