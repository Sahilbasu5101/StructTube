import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Navbar } from "./components/landing/navbar";
import { Hero } from "./components/landing/hero";
import { CourseMarquee } from "./components/landing/course-marquee";
import { Problems } from "./components/landing/problems";
import { Features } from "./components/landing/features";
import { HowItWorks } from "./components/landing/how-it-works";
import { WorkspaceShowcase } from "./components/landing/workspace-showcase";
import { Benefits } from "./components/landing/benefits";
import { FinalCta } from "./components/landing/final-cta";
import { Footer } from "./components/landing/footer";
import { AuthModal } from "./components/landing/auth-modal";
import { AppLayout } from "./components/app/AppLayout";
import { DEFAULT_LANDING_DATA } from "./data/landingData";
import { MOCK_USER_PROFILE } from "./data/mockAppData";
import { fetchCurrentUser, fetchLandingData, setAuthToken } from "./lib/api";
import type { AuthModalMode, AuthUser, LandingData } from "./types/landing";

const HomePage = lazy(() =>
  import("./pages/HomePage").then((m) => ({ default: m.HomePage }))
);
const ClassroomPage = lazy(() =>
  import("./pages/ClassroomPage").then((m) => ({ default: m.ClassroomPage }))
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage }))
);

function RouteLoadingFallback() {
  return (
    <div className="surface-card flex min-h-[260px] items-center justify-center p-8">
      <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
        <span className="h-3 w-3 animate-pulse rounded-full bg-primary" />
        <span>Loading workspace...</span>
      </div>
    </div>
  );
}

const USER_STORAGE_KEY = "structtube_auth_user";

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function App() {
  const [landingData, setLandingData] =
    useState<LandingData>(DEFAULT_LANDING_DATA);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>("signup");
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchLandingData()
      .then((data) => {
        if (active && data?.featuredLecture) {
          setLandingData(data);
        }
      })
      .catch(() => {
        // Keep static landing content if API isn't running
      });
    return () => {
      active = false;
    };
  }, []);

  // Re-verify stored JWT session with backend when server is reachable
  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((verifiedUser) => {
        if (!active) return;
        if (verifiedUser) {
          setUser(verifiedUser);
          try {
            localStorage.setItem(
              USER_STORAGE_KEY,
              JSON.stringify(verifiedUser)
            );
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {
        // Keep cached user if backend is temporarily offline
      });
    return () => {
      active = false;
    };
  }, []);

  const openAuth = (mode: AuthModalMode) => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthenticated = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authenticatedUser));
    } catch {
      // Ignore storage errors
    }
    setAuthModalOpen(false);
    navigate("/app/home");
  };

  const handleSignOut = () => {
    setUser(null);
    setAuthToken(null);
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        {/* Public Landing Page */}
        <Route
          path="/"
          element={
            <div className="min-h-screen bg-background text-foreground">
              <Navbar
                user={user}
                onOpenAuth={openAuth}
                onSignOut={handleSignOut}
              />
              <main>
                <Hero
                  featuredLecture={landingData.featuredLecture}
                  onGetStarted={() =>
                    user ? navigate("/app/home") : openAuth("signup")
                  }
                />
                <CourseMarquee courses={landingData.marqueeCourses} />
                <Problems />
                <Features />
                <HowItWorks />
                <WorkspaceShowcase />
                <Benefits />
                <FinalCta
                  onGetStarted={() =>
                    user ? navigate("/app/home") : openAuth("signup")
                  }
                />
              </main>
              <Footer />
              <AuthModal
                open={authModalOpen}
                mode={authModalMode}
                onClose={() => setAuthModalOpen(false)}
                onSwitchMode={setAuthModalMode}
                onAuthenticated={handleAuthenticated}
              />
            </div>
          }
        />

        {/* Protected App Routes */}
        <Route
          path="/app"
          element={
            user ? (
              <AppLayout
                user={user}
                streakDays={MOCK_USER_PROFILE.currentStreak}
                onSignOut={handleSignOut}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        >
          <Route index element={<Navigate to="/app/home" replace />} />
          <Route
            path="home"
            element={
              user ? (
                <Suspense fallback={<RouteLoadingFallback />}>
                  <HomePage user={user} />
                </Suspense>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="classroom"
            element={
              user ? (
                <Suspense fallback={<RouteLoadingFallback />}>
                  <ClassroomPage userId={user.id} />
                </Suspense>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="profile"
            element={
              user ? (
                <Suspense fallback={<RouteLoadingFallback />}>
                  <ProfilePage userId={user.id} />
                </Suspense>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Route>

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  );
}

export default App;