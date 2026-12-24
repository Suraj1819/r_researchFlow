
import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from 'react-router-dom';

import {
  AuthProvider,
  useAuth,
} from './features/auth/AuthContext';

import { ThemeProvider } from './lib/ThemeContext';
import ProtectedRoute from './features/auth/ProtectedRoute';

/* =========================================================
   PUBLIC PAGES
========================================================= */

import LandingPage from './pages/public/LandingPage';
import AuthPage from './pages/public/AuthPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import ResetPasswordPage from './pages/public/ResetPasswordPage';
import VerifyEmailPage from './pages/public/VerifyEmailPage';
import IdeasPage from './pages/public/IdeasPage';

/* =========================================================
   STUDENT WORKSPACE
========================================================= */

import AppLayout from './components/layout/AppLayout';

import StudentDashboard from './pages/student/Dashboard';
import ProfilePage from './pages/student/ProfilePage';
import ProjectsPage from './pages/student/ProjectsPage';
import ProjectWizard from './pages/student/ProjectWizard';
import ProjectWorkspace from './pages/student/ProjectWorkspace';
import InvitationsPage from './pages/student/InvitationsPage';
import JoinProjectPage from './pages/student/JoinProjectPage';
import SettingsPage from './pages/student/SettingsPage';
import MyTasksPage from './pages/student/MyTasksPage';
import MeetingRoomPage from './pages/student/MeetingRoomPage';
import MeetingRoomDetailsPage from './pages/student/MeetingRoomDetailsPage';
import NotificationsPage from './pages/student/NotificationsPage';
import StudentGroupsPage from './pages/student/StudentGroupsPage';
import GroupSubmitPage from './pages/student/GroupSubmitPage';

/* =========================================================
   FACULTY WORKSPACE
========================================================= */

import FacultyLayout from './components/layout/FacultyLayout';

import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyProfile from './pages/faculty/FacultyProfile';
import StudentLookup from './pages/faculty/StudentLookup';
import GroupsPage from './pages/faculty/GroupsPage';
import CreateGroupPage from './pages/faculty/CreateGroupPage';
import GroupDetailPage from './pages/faculty/GroupDetailPage';
import ReviewDetailPage from './pages/faculty/ReviewDetailPage';
import MeetingsPage from './pages/faculty/MeetingsPage';

/* =========================================================
   ADMIN WORKSPACE
========================================================= */

import AdminDashboard from './pages/admin/AdminDashboard';

/* =========================================================
   ROLE CONFIGURATION
========================================================= */

const FACULTY_ROLES = [
  'faculty',
  'reviewer',
  'coordinator',
  'admin',
];

function getWorkspacePath(user, profile) {
  const role = String(
    profile?.role ||
    user?.app_metadata?.role ||
    'student'
  ).trim().toLowerCase();

  if (FACULTY_ROLES.includes(role)) {
    return '/faculty/dashboard';
  }

  return '/app/dashboard';
}

/* =========================================================
   APPLICATION LOADING SCREEN
========================================================= */

function AppLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="
        flex min-h-[100dvh] w-full
        items-center justify-center
        bg-white px-5
        dark:bg-zinc-950
      "
    >
      <div className="flex flex-col items-center">

        <div
          className="
            flex h-16 w-16 items-center
            justify-center rounded-full
            bg-black text-white
            dark:bg-white dark:text-black
          "
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"
              fill="currentColor"
            />

            <path
              d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          className="
            mt-6 h-6 w-6 animate-spin
            rounded-full border-2
            border-zinc-200 border-t-zinc-950
            dark:border-zinc-800
            dark:border-t-white
          "
        />

        <h2
          className="
            mt-5 text-sm font-semibold
            text-zinc-900 dark:text-white
          "
        >
          Research Flow Workspace
        </h2>

        <p
          className="
            mt-1.5 text-xs text-zinc-500
            dark:text-zinc-400
          "
        >
          Preparing your workspace...
        </p>

      </div>
    </div>
  );
}

/* =========================================================
   PUBLIC ONLY ROUTE

   Prevent authenticated users from accessing
   landing, login and registration pages.
========================================================= */

function PublicOnlyRoute({ children }) {
  const {
    user,
    profile,
    loading,
  } = useAuth();

  // Wait for authentication initialization.
  if (loading) {
    return <AppLoadingScreen />;
  }

  // Authenticated users remain inside their workspace.
  if (user) {
    return (
      <Navigate
        to={getWorkspacePath(user, profile)}
        replace
      />
    );
  }

  // Public pages are accessible to logged-out users.
  return children;
}

/* =========================================================
   NOT FOUND PAGE
========================================================= */

function NotFoundPage({
  backTo,
  backLabel,
}) {
  const location = useLocation();

  const {
    user,
    profile,
    loading,
  } = useAuth();

  if (loading) {
    return <AppLoadingScreen />;
  }

  const destination =
    backTo ||
    (user
      ? getWorkspacePath(user, profile)
      : '/');

  const buttonLabel =
    backLabel ||
    (user
      ? 'Back to workspace'
      : 'Back to home');

  return (
    <div
      className="
        flex min-h-[70vh] w-full
        items-center justify-center
        px-5 py-12 sm:px-8
      "
    >
      <div className="mx-auto w-full max-w-md text-center">

        {/* Error icon */}

        <div
          className="
            mx-auto mb-6 flex h-20 w-20
            items-center justify-center
            rounded-[26px]
            border border-zinc-200
            bg-zinc-100 text-zinc-700
            dark:border-zinc-800
            dark:bg-zinc-900
            dark:text-zinc-200
          "
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />

            <path d="M14 2v6h6" />

            <path d="m9 13 6 6" />

            <path d="m15 13-6 6" />
          </svg>
        </div>

        {/* Error status */}

        <span
          className="
            inline-flex items-center gap-2
            rounded-full
            border border-zinc-200
            bg-zinc-50 px-3.5 py-1.5
            text-[11px] font-semibold
            tracking-wider text-zinc-600
            dark:border-zinc-800
            dark:bg-zinc-900
            dark:text-zinc-400
          "
        >
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />

          ERROR 404
        </span>

        {/* Heading */}

        <h1
          className="
            mt-5 text-3xl font-bold
            tracking-tight text-zinc-950
            dark:text-white sm:text-4xl
          "
        >
          Page not found
        </h1>

        {/* Description */}

        <p
          className="
            mx-auto mt-3 max-w-sm
            text-sm leading-7
            text-zinc-500
            dark:text-zinc-400
          "
        >
          The page you are looking for does not exist
          or is currently unavailable. Return to your
          workspace to continue.
        </p>

        {/* Requested URL */}

        <div
          className="
            mx-auto mt-5 inline-flex max-w-full
            items-center gap-2 rounded-full
            border border-zinc-200
            bg-zinc-50 px-4 py-2
            dark:border-zinc-800
            dark:bg-zinc-900
          "
        >
          <span
            className="
              truncate font-mono text-xs
              text-zinc-500 dark:text-zinc-400
            "
          >
            {location.pathname}
          </span>
        </div>

        {/* Navigation button */}

        <div className="mt-7">

          <Link
            to={destination}
            replace
            className="
              inline-flex min-h-11
              items-center justify-center gap-2
              rounded-full bg-zinc-950
              px-6 py-3 text-sm font-semibold
              text-white transition-colors
              hover:bg-zinc-800
              active:scale-[0.98]
              dark:bg-white
              dark:text-zinc-950
              dark:hover:bg-zinc-200
            "
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 19-7-7 7-7" />
              <path d="M19 12H5" />
            </svg>

            {buttonLabel}

          </Link>

        </div>

        <p
          className="
            mt-8 text-xs font-medium
            text-zinc-400 dark:text-zinc-500
          "
        >
          Research Flow Workspace
        </p>

      </div>
    </div>
  );
}

/* =========================================================
   APPLICATION ROUTER
========================================================= */

function AppRoutes() {
  return (
    <Routes>

      {/* ==================================================
          PUBLIC ROUTES
      ================================================== */}

      <Route
        path="/"
        element={
          <PublicOnlyRoute>
            <LandingPage />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/auth"
        element={
          <PublicOnlyRoute>
            <AuthPage />
          </PublicOnlyRoute>
        }
      />

      {/* Login redirect */}

      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Navigate
              to="/auth?tab=student-login"
              replace
            />
          </PublicOnlyRoute>
        }
      />

      {/* Registration redirect */}

      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Navigate
              to="/auth?tab=student-register"
              replace
            />
          </PublicOnlyRoute>
        }
      />

      {/* Password recovery */}

      <Route
        path="/forgot-password"
        element={
          <PublicOnlyRoute>
            <ForgotPasswordPage />
          </PublicOnlyRoute>
        }
      />

      {/* Keep recovery routes accessible */}

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      <Route
        path="/verify-email"
        element={<VerifyEmailPage />}
      />

      {/* ==================================================
          STUDENT WORKSPACE
      ================================================== */}

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >

        {/* Default workspace route */}

        <Route
          index
          element={
            <Navigate
              to="dashboard"
              replace
            />
          }
        />

        {/* Dashboard */}

        <Route
          path="dashboard"
          element={<StudentDashboard />}
        />

        {/* Account */}

        <Route
          path="profile"
          element={<ProfilePage />}
        />

        <Route
          path="settings"
          element={<SettingsPage />}
        />

        {/* Billing is currently unavailable */}

        <Route
          path="billing"
          element={
            <NotFoundPage
              backTo="/app/dashboard"
              backLabel="Back to overview"
            />
          }
        />

        {/* Ideas library */}

        <Route
          path="ideas"
          element={<IdeasPage />}
        />

        {/* Projects */}

        <Route
          path="projects"
          element={<ProjectsPage />}
        />

        <Route
          path="projects/new"
          element={<ProjectWizard />}
        />

        <Route
          path="projects/join"
          element={<JoinProjectPage />}
        />

        <Route
          path="projects/:projectId"
          element={<ProjectWorkspace />}
        />

        <Route
          path="projects/:projectId/setup"
          element={<ProjectWizard />}
        />

        {/* Student groups */}

        <Route
          path="groups"
          element={<StudentGroupsPage />}
        />

        <Route
          path="groups/:groupId"
          element={<GroupSubmitPage />}
        />

        {/* Tasks */}

        <Route
          path="tasks"
          element={<MyTasksPage />}
        />

        {/* Invitations */}

        <Route
          path="invitations"
          element={<InvitationsPage />}
        />

        {/* Meeting room */}

        <Route
          path="meetings"
          element={<MeetingRoomPage />}
        />

        <Route
          path="meetings/:meetingId"
          element={<MeetingRoomDetailsPage />}
        />

        {/* Notifications */}

        <Route
          path="notifications"
          element={<NotificationsPage />}
        />

        {/* Unknown student workspace routes */}

        <Route
          path="*"
          element={
            <NotFoundPage
              backTo="/app/dashboard"
              backLabel="Back to overview"
            />
          }
        />

      </Route>

      {/* ==================================================
          FACULTY WORKSPACE
      ================================================== */}

      <Route
        path="/faculty"
        element={
          <ProtectedRoute
            allowedRoles={FACULTY_ROLES}
          >
            <FacultyLayout />
          </ProtectedRoute>
        }
      >

        {/* Default faculty route */}

        <Route
          index
          element={
            <Navigate
              to="dashboard"
              replace
            />
          }
        />

        {/* Faculty dashboard */}

        <Route
          path="dashboard"
          element={<FacultyDashboard />}
        />

        {/* Student lookup */}

        <Route
          path="student-lookup"
          element={<StudentLookup />}
        />

        {/* Faculty meetings */}

        <Route
          path="meetings"
          element={<MeetingsPage />}
        />

        {/* Faculty profile */}

        <Route
          path="profile"
          element={<FacultyProfile />}
        />

        {/* Submission groups */}

        <Route
          path="groups"
          element={<GroupsPage />}
        />

        <Route
          path="groups/new"
          element={<CreateGroupPage />}
        />

        <Route
          path="groups/:groupId"
          element={<GroupDetailPage />}
        />

        {/* Project reviews */}

        <Route
          path="reviews/:projectId"
          element={<ReviewDetailPage />}
        />

        {/* Unknown faculty workspace routes */}

        <Route
          path="*"
          element={
            <NotFoundPage
              backTo="/faculty/dashboard"
              backLabel="Back to overview"
            />
          }
        />

      </Route>

      {/* ==================================================
          ADMIN / COORDINATOR WORKSPACE
      ================================================== */}

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={[
              'coordinator',
              'admin',
            ]}
          >
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/*"
        element={
          <Navigate
            to="/admin/dashboard"
            replace
          />
        }
      />

      {/* ==================================================
          LEGACY ROUTES
      ================================================== */}

      <Route
        path="/ideas"
        element={
          <Navigate
            to="/app/ideas"
            replace
          />
        }
      />

      {/* ==================================================
          GLOBAL NOT FOUND

          Never redirect unknown routes to landing page.
      ================================================== */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
}

/* =========================================================
   ROOT APPLICATION
========================================================= */

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  );
}
