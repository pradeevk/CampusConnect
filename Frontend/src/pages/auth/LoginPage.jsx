import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaGraduationCap } from "react-icons/fa";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContextDefinition";
import "../../styles/auth.css";

const LoginPage = () => {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const getDashboardPath = (role) => {
        const paths = {
            STUDENT: "/student/dashboard",
            FACULTY: "/faculty/dashboard",
            ADMIN: "/admin/dashboard"
        };

        return paths[role] || "/unauthorized";
    };

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.email.trim() || !formData.password) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setLoading(true);

            const response = await login({
                email: formData.email.trim(),
                password: formData.password
            });

            toast.success("Login successful");

            navigate(getDashboardPath(response.role), {
                replace: true
            });
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Invalid email or password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-brand-panel">
                <div className="brand-content">
                    <div className="brand-logo">
                        <FaGraduationCap />
                        <span>CampusConnect</span>
                    </div>

                    <h1>Connect. Learn. Grow.</h1>

                    <p>
                        Your campus, your community, your opportunities.
                        Everything you need for a better learning experience
                        in one place.
                    </p>

                    <div className="brand-decoration">
                        <div className="decoration-circle circle-one"></div>
                        <div className="decoration-circle circle-two"></div>
                        <div className="decoration-circle circle-three"></div>
                    </div>
                </div>
            </div>

            <div className="auth-form-panel">
                <div className="auth-form-wrapper">
                    <div className="auth-mobile-logo">
                        <FaGraduationCap />
                        <span>CampusConnect</span>
                    </div>

                    <div className="auth-heading">
                        <span className="auth-eyebrow">WELCOME BACK</span>
                        <h2>Sign in to your account</h2>
                        <p>Enter your credentials to continue.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label htmlFor="email">Email address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password">Password</label>

                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Don't have an account?
                        <Link to="/register"> Create account</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;