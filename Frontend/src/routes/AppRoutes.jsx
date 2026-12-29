
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContextDefinition.jsx";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import UnauthorizedPage from "../pages/common/UnauthorizedPage";
import NotFoundPage from "../pages/common/NotFoundPage";
import ModulePlaceholderPage from "../pages/common/ModulePlaceholderPage";

import StudentDashboard from "../pages/student/StudentDashboard";
import FacultyDashboard from "../pages/faculty/FacultyDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";

import AssessmentListPage from "../pages/student/AssessmentListPage";
import AssessmentDetailsPage from "../pages/student/AssessmentDetailsPage";
import AssessmentAttemptPage from "../pages/student/AssessmentAttemptPage";
import AssessmentResultPage from "../pages/student/AssessmentResultPage";

import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

import FacultyAssessmentListPage from "../pages/faculty/FacultyAssessmentListPage.jsx";
import FacultyAssessmentFormPage from "../pages/faculty/FacultyAssessmentFormPage.jsx";
import FacultyAssessmentSubmissionsPage from "../pages/faculty/FacultyAssessmentSubmissionsPage.jsx";

import StudentEventsPage from "../pages/student/StudentEventsPage.jsx";
import FacultyEventsPage from "../pages/faculty/FacultyEventsPage.jsx";
import FacultyEventFormPage from "../pages/faculty/FacultyEventFormPage.jsx";
import FacultyEventParticipantsPage from "../pages/faculty/FacultyEventParticipantsPage.jsx";

import ResourceLibraryPage from "../pages/common/ResourceLibraryPage.jsx";
import ResourceFormPage from "../pages/faculty/ResourceFormPage.jsx";

import AdminUserManagementPage from "../pages/admin/AdminUserManagementPage.jsx";
import ProfileSettingsPage from "../pages/common/ProfileSettingsPage.jsx";

const RoleDashboard = ({ role, children }) => (
    <ProtectedRoute allowedRoles={[role]}>
        <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
);

const ModuleRoute = ({ role }) => (
    <ProtectedRoute allowedRoles={[role]}>
        <DashboardLayout>
            <ModulePlaceholderPage />
        </DashboardLayout>
    </ProtectedRoute>
);

const HomeRedirect = () => {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const dashboardRoutes = {
        STUDENT: "/student/dashboard",
        FACULTY: "/faculty/dashboard",
        ADMIN: "/admin/dashboard"
    };

    return <Navigate to={dashboardRoutes[user?.role] || "/unauthorized"} replace />;
};

const AppRoutes = () => (
    <Routes>
        <Route path="/" element={<HomeRedirect />} />

        <Route
            path="/login"
            element={
                <GuestRoute>
                    <LoginPage />
                </GuestRoute>
            }
        />

        <Route
            path="/register"
            element={
                <GuestRoute>
                    <RegisterPage />
                </GuestRoute>
            }
        />

        <Route
            path="/student/dashboard"
            element={
                <RoleDashboard role="STUDENT">
                    <StudentDashboard />
                </RoleDashboard>
            }
        />

        <Route
            path="/student/assessments"
            element={
                <RoleDashboard role="STUDENT">
                    <AssessmentListPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/student/assessments/:assessmentId"
            element={
                <RoleDashboard role="STUDENT">
                    <AssessmentDetailsPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/student/assessments/:assessmentId/attempt"
            element={
                <RoleDashboard role="STUDENT">
                    <AssessmentAttemptPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/student/assessments/:assessmentId/result"
            element={
                <RoleDashboard role="STUDENT">
                    <AssessmentResultPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/student/events"
            element={
                <RoleDashboard role="STUDENT">
                    <StudentEventsPage />
                </RoleDashboard>
            }
        />

 <Route
    path="/student/resources"
    element={
        <RoleDashboard role="STUDENT">
            <ResourceLibraryPage />
        </RoleDashboard>
    }
/>

<Route
    path="/faculty/resources"
    element={
        <RoleDashboard role="FACULTY">
            <ResourceLibraryPage />
        </RoleDashboard>
    }
/>

<Route
    path="/faculty/resources/create"
    element={
        <RoleDashboard role="FACULTY">
            <ResourceFormPage />
        </RoleDashboard>
    }
/>

<Route
    path="/faculty/resources/:resourceId/edit"
    element={
        <RoleDashboard role="FACULTY">
            <ResourceFormPage />
        </RoleDashboard>
    }
/>

        <Route
            path="/faculty/dashboard"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyDashboard />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/assessments"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyAssessmentListPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/assessments/create"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyAssessmentFormPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/assessments/:assessmentId/edit"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyAssessmentFormPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/assessments/:assessmentId/submissions"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyAssessmentSubmissionsPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/events"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyEventsPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/events/create"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyEventFormPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/events/:eventId/edit"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyEventFormPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/faculty/events/:eventId/participants"
            element={
                <RoleDashboard role="FACULTY">
                    <FacultyEventParticipantsPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/admin/dashboard"
            element={
                <RoleDashboard role="ADMIN">
                    <AdminDashboard />
                </RoleDashboard>
            }
        />

      <Route
    path="/admin/users"
    element={
        <RoleDashboard role="ADMIN">
            <AdminUserManagementPage />
        </RoleDashboard>
    }
/>

        <Route
            path="/admin/assessments"
            element={<ModuleRoute role="ADMIN" />}
        />

        <Route
            path="/admin/events"
            element={
                <RoleDashboard role="ADMIN">
                    <FacultyEventsPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/admin/events/create"
            element={
                <RoleDashboard role="ADMIN">
                    <FacultyEventFormPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/admin/events/:eventId/edit"
            element={
                <RoleDashboard role="ADMIN">
                    <FacultyEventFormPage />
                </RoleDashboard>
            }
        />

        <Route
            path="/admin/events/:eventId/participants"
            element={
                <RoleDashboard role="ADMIN">
                    <FacultyEventParticipantsPage />
                </RoleDashboard>
            }
        />

   <Route
    path="/admin/resources"
    element={
        <RoleDashboard role="ADMIN">
            <ResourceLibraryPage />
        </RoleDashboard>
    }
/>

<Route
    path="/admin/resources/create"
    element={
        <RoleDashboard role="ADMIN">
            <ResourceFormPage />
        </RoleDashboard>
    }
/>

<Route
    path="/admin/resources/:resourceId/edit"
    element={
        <RoleDashboard role="ADMIN">
            <ResourceFormPage />
        </RoleDashboard>
    }
/>

<Route
    path="/student/profile"
    element={
        <RoleDashboard role="STUDENT">
            <ProfileSettingsPage />
        </RoleDashboard>
    }
/>

<Route
    path="/faculty/profile"
    element={
        <RoleDashboard role="FACULTY">
            <ProfileSettingsPage />
        </RoleDashboard>
    }
/>

<Route
    path="/admin/profile"
    element={
        <RoleDashboard role="ADMIN">
            <ProfileSettingsPage />
        </RoleDashboard>
    }
/>

        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
    </Routes>
);

export default AppRoutes;
