
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContextDefinition.jsx";
import {
    FiSearch,
    FiUsers,
    FiUserCheck,
    FiUserX,
    FiRefreshCw
} from "react-icons/fi";
import { toast } from "react-toastify";
import adminService from "../../services/adminService";
import "../../styles/admin.css";

const AdminUserManagementPage = () => {
    const { user } = useAuth();

    const currentUserId = user?.userId || user?.id;

    const [users, setUsers] = useState([]);
    const [roleChanges, setRoleChanges] = useState({});
    const [keywordInput, setKeywordInput] = useState("");
    const [keyword, setKeyword] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(true);
    const [updatingUserId, setUpdatingUserId] = useState(null);

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);

            const data = await adminService.getAllUsers(keyword, page, 10);

            setUsers(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);
            setRoleChanges({});
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to load users"
            );
        } finally {
            setLoading(false);
        }
    }, [keyword, page]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const handleSearch = (event) => {
        event.preventDefault();
        setPage(0);
        setKeyword(keywordInput.trim());
    };

    const handleRoleSelection = (userId, role) => {
        setRoleChanges((previous) => ({
            ...previous,
            [userId]: role
        }));
    };

    const handleRoleUpdate = async (targetUser) => {
        const newRole = roleChanges[targetUser.id];

        if (!newRole || newRole === targetUser.role) {
            return;
        }

        if (targetUser.id === currentUserId) {
            toast.error("You cannot change your own role");
            return;
        }

        const confirmed = window.confirm(
            `Change ${targetUser.name}'s role from ${targetUser.role} to ${newRole}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingUserId(targetUser.id);

            await adminService.updateUserRole(targetUser.id, newRole);

            toast.success("User role updated successfully");
            await loadUsers();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update user role"
            );
        } finally {
            setUpdatingUserId(null);
        }
    };

    const handleStatusUpdate = async (targetUser) => {
        if (targetUser.id === currentUserId) {
            toast.error("You cannot change your own account status");
            return;
        }

        const newStatus = !targetUser.enabled;

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus ? "enable" : "disable"} ${targetUser.name}'s account?`
        );

        if (!confirmed) return;

        try {
            setUpdatingUserId(targetUser.id);

            await adminService.updateUserStatus(targetUser.id, newStatus);

            toast.success(
                `User account ${newStatus ? "enabled" : "disabled"} successfully`
            );

            await loadUsers();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update account status"
            );
        } finally {
            setUpdatingUserId(null);
        }
    };

    const getInitials = (name) => {
        return (name || "U")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("");
    };

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <div>
                    <span className="admin-eyebrow">CAMPUSCONNECT</span>
                    <h1>User Management</h1>
                    <p>Manage registered users, roles and account access.</p>
                </div>

                <div className="admin-user-total">
                    <FiUsers />
                    <span>{totalElements} Users</span>
                </div>
            </div>

            <form className="admin-search-panel" onSubmit={handleSearch}>
                <div className="admin-search-input">
                    <FiSearch />
                    <input
                        type="text"
                        value={keywordInput}
                        onChange={(event) => setKeywordInput(event.target.value)}
                        placeholder="Search users by name or email..."
                    />
                </div>

                <button type="submit" className="admin-primary-btn">
                    Search
                </button>

                <button
                    type="button"
                    className="admin-refresh-btn"
                    onClick={() => {
                        setKeywordInput("");
                        setKeyword("");
                        setPage(0);
                    }}
                    title="Clear search"
                >
                    <FiRefreshCw />
                </button>
            </form>

            <div className="admin-user-table-container">
                <div className="admin-table-heading">
                    <h2>Registered Users</h2>
                    <span>Page {page + 1} of {Math.max(totalPages, 1)}</span>
                </div>

                {loading ? (
                    <div className="admin-loading">Loading users...</div>
                ) : users.length === 0 ? (
                    <div className="admin-empty">
                        <FiUsers />
                        <h3>No users found</h3>
                        <p>Try searching with another name or email.</p>
                    </div>
                ) : (
                    <div className="admin-table-scroll">
                        <table className="admin-user-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Current Role</th>
                                    <th>Change Role</th>
                                    <th>Status</th>
                                    <th>Account Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((item) => {
                                    const isSelf = item.id === currentUserId;
                                    const selectedRole =
                                        roleChanges[item.id] ?? item.role;
                                    const isUpdating =
                                        updatingUserId === item.id;

                                    return (
                                        <tr key={item.id}>
                                            <td>
                                                <div className="admin-user-identity">
                                                    <div className="admin-user-avatar">
                                                        {getInitials(item.name)}
                                                    </div>
                                                    <div>
                                                        <strong>{item.name}</strong>
                                                        {isSelf && (
                                                            <span className="admin-you-label">
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td>{item.email}</td>

                                            <td>
                                                <span className={`admin-role-badge ${item.role.toLowerCase()}`}>
                                                    {item.role}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-role-control">
                                                    <select
                                                        value={selectedRole}
                                                        disabled={isSelf || isUpdating}
                                                        onChange={(event) =>
                                                            handleRoleSelection(
                                                                item.id,
                                                                event.target.value
                                                            )
                                                        }
                                                    >
                                                        <option value="STUDENT">STUDENT</option>
                                                        <option value="FACULTY">FACULTY</option>
                                                        <option value="ADMIN">ADMIN</option>
                                                    </select>

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            isSelf ||
                                                            isUpdating ||
                                                            selectedRole === item.role
                                                        }
                                                        onClick={() => handleRoleUpdate(item)}
                                                    >
                                                        {isUpdating ? "Saving..." : "Save"}
                                                    </button>
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`admin-status-badge ${item.enabled ? "active" : "disabled"}`}>
                                                    {item.enabled ? "Active" : "Disabled"}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className={`admin-status-action ${item.enabled ? "disable" : "enable"}`}
                                                    disabled={isSelf || isUpdating}
                                                    onClick={() => handleStatusUpdate(item)}
                                                >
                                                    {item.enabled ? (
                                                        <>
                                                            <FiUserX />
                                                            Disable
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FiUserCheck />
                                                            Enable
                                                        </>
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && totalPages > 1 && (
                    <div className="admin-pagination">
                        <button
                            disabled={page === 0}
                            onClick={() => setPage((current) => current - 1)}
                        >
                            Previous
                        </button>

                        <span>
                            Page {page + 1} of {totalPages}
                        </span>

                        <button
                            disabled={page + 1 >= totalPages}
                            onClick={() => setPage((current) => current + 1)}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUserManagementPage;
