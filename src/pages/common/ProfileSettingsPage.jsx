
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import userService from "../../services/userService";
import "../../styles/profile.css";

const getErrorMessage = (error) => {
    const data = error.response?.data;

    if (typeof data === "string") return data;
    if (data?.message) return data.message;
    if (data?.errors && typeof data.errors === "object") {
        return Object.values(data.errors).join(", ");
    }

    return "Something went wrong. Please try again.";
};

const ProfileSettingsPage = () => {
    const [profile, setProfile] = useState(null);
    const [profileForm, setProfileForm] = useState({
        name: "",
        email: ""
    });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: ""
    });

    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const data = await userService.getMyProfile();

            setProfile(data);
            setProfileForm({
                name: data.name || "",
                email: data.email || ""
            });
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const handleProfileChange = (event) => {
        const { name, value } = event.target;

        setProfileForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handlePasswordChange = (event) => {
        const { name, value } = event.target;

        setPasswordForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleProfileSubmit = async (event) => {
        event.preventDefault();

        const name = profileForm.name.trim();
        const email = profileForm.email.trim().toLowerCase();

        if (!name || !email) {
            toast.error("Name and email are required.");
            return;
        }

        if (name.length > 100) {
            toast.error("Name cannot exceed 100 characters.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        try {
            setSavingProfile(true);

            const updatedProfile = await userService.updateMyProfile({
                name,
                email
            });

            setProfile(updatedProfile);
            setProfileForm({
                name: updatedProfile.name,
                email: updatedProfile.email
            });

            const authData = JSON.parse(
                localStorage.getItem("campusconnect_auth") || "null"
            );

            if (authData) {
                localStorage.setItem(
                    "campusconnect_auth",
                    JSON.stringify({
                        ...authData,
                        userId: updatedProfile.id,
                        name: updatedProfile.name,
                        email: updatedProfile.email,
                        role: updatedProfile.role
                    })
                );
            }

            toast.success("Profile updated successfully.");
            window.location.reload();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();

        if (!passwordForm.currentPassword || !passwordForm.newPassword) {
            toast.error("Please fill in both password fields.");
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            toast.error("New password must contain at least 8 characters.");
            return;
        }

        if (passwordForm.newPassword.length > 72) {
            toast.error("New password cannot exceed 72 characters.");
            return;
        }

        if (passwordForm.currentPassword === passwordForm.newPassword) {
            toast.error("New password must be different from the current password.");
            return;
        }

        try {
            setChangingPassword(true);

            const response = await userService.changePassword(passwordForm);

            toast.success(response.message || "Password changed successfully.");

            setPasswordForm({
                currentPassword: "",
                newPassword: ""
            });
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p>Loading profile...</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="profile-error">
                <h5>Unable to load profile</h5>
                <button className="btn btn-primary" onClick={loadProfile}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="profile-page-header">
                <div>
                    <h2>Account Settings</h2>
                    <p>Manage your personal information and account security.</p>
                </div>
            </div>

            <div className="profile-content">
                <section className="profile-card">
                    <div className="profile-card-header">
                        <div className="profile-avatar">
                            {profile.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div>
                            <h4>{profile.name}</h4>
                            <span className="profile-role">
                                {profile.role}
                            </span>
                        </div>
                    </div>

                    <div className="profile-account-details">
                        <div>
                            <span>Account ID</span>
                            <strong>{profile.id}</strong>
                        </div>

                        <div>
                            <span>Account Status</span>
                            <strong className={profile.enabled ? "status-enabled" : "status-disabled"}>
                                {profile.enabled ? "Active" : "Disabled"}
                            </strong>
                        </div>
                    </div>
                </section>

                <section className="profile-card">
                    <div className="profile-section-heading">
                        <h4>Personal Information</h4>
                        <p>Update your name and email address.</p>
                    </div>

                    <form onSubmit={handleProfileSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Full Name</label>
                            <input
                                type="text"
                                className="form-control"
                                name="name"
                                value={profileForm.name}
                                onChange={handleProfileChange}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                className="form-control"
                                name="email"
                                value={profileForm.email}
                                onChange={handleProfileChange}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={savingProfile}
                        >
                            {savingProfile ? "Saving..." : "Save Changes"}
                        </button>
                    </form>
                </section>

                <section className="profile-card">
                    <div className="profile-section-heading">
                        <h4>Change Password</h4>
                        <p>Use your current password to set a new password.</p>
                    </div>

                    <form onSubmit={handlePasswordSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Current Password</label>
                            <input
                                type="password"
                                className="form-control"
                                name="currentPassword"
                                value={passwordForm.currentPassword}
                                onChange={handlePasswordChange}
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">New Password</label>
                            <input
                                type="password"
                                className="form-control"
                                name="newPassword"
                                value={passwordForm.newPassword}
                                onChange={handlePasswordChange}
                                minLength={8}
                                maxLength={72}
                                autoComplete="new-password"
                                required
                            />
                            <small className="text-muted">
                                Password must contain 8 to 72 characters.
                            </small>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={changingPassword}
                        >
                            {changingPassword ? "Updating..." : "Change Password"}
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
};

export default ProfileSettingsPage;
