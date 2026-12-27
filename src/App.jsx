import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/ui/Toast";
import GlobalLayout from "./layouts/GlobalLayout";
import DashboardLayout from "./layouts/DashboardLayout";

// ── Eager loaded (small, fast) ─────────────────────────────────────────────
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AiLoading from "./pages/AiLoading";

// ── Lazy loaded (larger dashboard pages) ───────────────────────────────────
const Explore    = lazy(() => import("./pages/Explore"));
const Planner    = lazy(() => import("./pages/Planner"));
const Dashboard  = lazy(() => import("./pages/Dashboard"));
const CreateTrip = lazy(() => import("./pages/CreateTrip"));
const TripDetails = lazy(() => import("./pages/TripDetails"));
const MyTrips    = lazy(() => import("./pages/MyTrips"));
const ChatAssistant = lazy(() => import("./pages/ChatAssistant"));
const Profile    = lazy(() => import("./pages/Profile"));

// ── Fallback for Suspense ──────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ── Protected Route Guard ─────────────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

// ── Public Route Guard (redirect if already logged in) ────────────────────
function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* ── Auth Pages (public only) ─────────────────────────── */}
                <Route
                  path="/login"
                  element={<PublicOnlyRoute><Login /></PublicOnlyRoute>}
                />
                <Route
                  path="/register"
                  element={<PublicOnlyRoute><Register /></PublicOnlyRoute>}
                />

                {/* ── Protected Dashboard Panel ────────────────────────── */}
                <Route
                  path="/dashboard"
                  element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}
                >
                  <Route index element={<Dashboard />} />
                  <Route path="create" element={<CreateTrip />} />
                  <Route path="loading" element={<AiLoading />} />
                  <Route path="trips" element={<MyTrips />} />
                  <Route path="trip/:id" element={<TripDetails />} />
                  <Route path="chat" element={<ChatAssistant />} />
                  <Route path="profile" element={<Profile />} />
                </Route>

                {/* ── Main Public Layout ───────────────────────────────── */}
                <Route path="/" element={<GlobalLayout />}>
                  <Route index element={<Home />} />
                  <Route path="explore" element={<Explore />} />
                  <Route path="planner" element={<Planner />} />
                  {/* Catch-all */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
