import { useEffect, useState } from "react";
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
import { DEFAULT_LANDING_DATA } from "./data/landingData";
import { fetchLandingData } from "./lib/api";
import type { AuthModalMode, AuthUser, LandingData } from "./types/landing";

export function App() {
  const [landingData, setLandingData] =
    useState<LandingData>(DEFAULT_LANDING_DATA);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>("signup");
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let active = true;
    fetchLandingData()
      .then((data) => {
        if (active && data?.featuredLecture) {
          setLandingData(data);
        }
      })
      .catch(() => {
        // Gracefully keep default static landing content if API isn't started yet
      });
    return () => {
      active = false;
    };
  }, []);

  const openAuth = (mode: AuthModalMode) => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-background text-foreground">
        <Navbar
          user={user}
          onOpenAuth={openAuth}
          onSignOut={() => setUser(null)}
        />

        <main>
          <Hero
            featuredLecture={landingData.featuredLecture}
            onGetStarted={() => openAuth("signup")}
          />
          <CourseMarquee courses={landingData.marqueeCourses} />
          <Problems />
          <Features />
          <HowItWorks />
          <WorkspaceShowcase />
          <Benefits />
          <FinalCta onGetStarted={() => openAuth("signup")} />
        </main>

        <Footer />

        <AuthModal
          open={authModalOpen}
          mode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSwitchMode={setAuthModalMode}
          onAuthenticated={(authenticatedUser) => setUser(authenticatedUser)}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
