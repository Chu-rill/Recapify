import { lazy, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuthStore } from "@/lib/store";

// Layout components
import Layout from "@/components/layout/Layout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

// Pages
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
// Home and Log in load with the app; every other page loads when first visited.
const SignupPage = lazy(() => import("@/pages/SignupPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const DocumentDetailPage = lazy(() => import("@/pages/DocumentDetailPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const GoogleOAuthCallback = lazy(() => import("@/components/auth/GoogleOAuthCallback"));
const Otp = lazy(() => import("@/pages/Otp"));
import { Analytics } from "@vercel/analytics/react";

function App() {
  const { isAuthenticated, fetchUser } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchUser();
    }
  }, [isAuthenticated, fetchUser]);

  return (
    <ThemeProvider defaultTheme="system" storageKey="recapify-theme">
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* Public routes */}
            <Route index element={<HomePage />} />
            <Route
              path="login"
              element={
                isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />
              }
            />
            <Route
              path="signup"
              element={
                isAuthenticated ? <Navigate to="/dashboard" /> : <SignupPage />
              }
            />
            <Route path="/oauth-redirect" element={<GoogleOAuthCallback />} />
            <Route path="/otp" element={<Otp />} />

            {/* Protected routes */}
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="documents/:documentId"
              element={
                <ProtectedRoute>
                  <DocumentDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* 404 route */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        <Analytics/>
        <Toaster position="top-right" />
      </Router>
    </ThemeProvider>
  );
}

export default App;
