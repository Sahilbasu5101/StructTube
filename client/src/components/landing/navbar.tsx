import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { Button } from "../ui/button";
import { EASE_CALM } from "./reveal";
import type { AuthModalMode, AuthUser } from "../../types/landing";

const NAV_LINKS = [
  { label: "Features", href: "#features", id: "features" },
  { label: "How it works", href: "#how-it-works", id: "how-it-works" },
  { label: "Workspace", href: "#workspace", id: "workspace" },
  { label: "Benefits", href: "#benefits", id: "benefits" },
];

interface NavbarProps {
  user: AuthUser | null;
  onOpenAuth: (mode: AuthModalMode) => void;
  onSignOut: () => void;
}

export function Navbar({ user, onOpenAuth, onSignOut }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    const sections = NAV_LINKS.map((link) =>
      document.getElementById(link.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div
        className={`relative mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-border bg-card/85 px-4 py-2.5 backdrop-blur-md transition-shadow duration-300 sm:px-5 ${
          scrolled
            ? "shadow-[0_12px_32px_-16px_rgb(52_22_94/0.35)]"
            : "shadow-[0_8px_24px_-16px_rgb(52_22_94/0.22)]"
        }`}
      >
        <a
          href="#top"
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label="StructTube home"
        >
          <Logo />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className="relative rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-lavender-deep"
                  />
                )}
                <span className={isActive ? "text-foreground" : ""}>
                  {link.label}
                </span>
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <span className="rounded-full bg-mint px-3 py-1.5 text-sm font-medium text-mint-deep">
                Hi, {user.name.split(" ")[0]}
              </span>
              <Button variant="ghost" size="sm" onClick={onSignOut}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onOpenAuth("login")}
              >
                Log in
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onOpenAuth("signup")}
              >
                Get started free
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="pointer-events-none absolute right-3 bottom-0 left-3 h-[2px] rounded-full bg-primary/70"
          />
        )}
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_CALM }}
            className="mx-auto mt-2 flex max-w-6xl flex-col gap-2 rounded-2xl border border-border bg-card/95 p-4 shadow-card backdrop-blur-md md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={handleLinkClick}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {user ? (
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    onSignOut();
                    setMobileOpen(false);
                  }}
                >
                  Log out ({user.name.split(" ")[0]})
                </Button>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      onOpenAuth("login");
                      setMobileOpen(false);
                    }}
                  >
                    Log in
                  </Button>
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => {
                      onOpenAuth("signup");
                      setMobileOpen(false);
                    }}
                  >
                    Get started free
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
