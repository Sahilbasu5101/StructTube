import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Flame,
  Home,
  LogOut,
  Menu,
  PlayCircle,
  User,
  X,
} from "lucide-react";
import { Logo } from "../landing/logo";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import type { AuthUser } from "../../types/landing";

const APP_LINKS = [
  { label: "Home", to: "/app/home", icon: Home },
  { label: "Classroom", to: "/app/classroom", icon: PlayCircle },
  { label: "Profile", to: "/app/profile", icon: User },
];

interface AppNavbarProps {
  user: AuthUser;
  streakDays: number;
  onSignOut: () => void;
}

export function AppNavbar({ user, streakDays, onSignOut }: AppNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    setMobileOpen(false);
    onSignOut();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border border-border bg-card/85 px-4 py-2.5 shadow-[0_12px_32px_-16px_rgb(52_22_94/0.28)] backdrop-blur-md sm:px-5">
        {/* Brand Logo */}
        <NavLink
          to="/app/home"
          aria-label="StructTube dashboard"
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Logo />
        </NavLink>

        {/* Desktop Pill Nav */}
        <nav
          aria-label="App navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {APP_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="appNavPill"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 32 }
                        }
                        className="absolute inset-0 -z-10 rounded-full bg-lavender-deep"
                      />
                    )}
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{link.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Desktop Right Controls */}
        <div className="hidden items-center gap-2.5 md:flex">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-peach px-3 py-1.5 text-xs font-semibold text-peach-deep">
            <Flame className="h-3.5 w-3.5" />
            <span>{streakDays}d streak</span>
          </div>

          <button
            type="button"
            onClick={() => navigate("/app/profile")}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-sky text-xs font-semibold text-sky-deep transition-colors hover:bg-lavender-deep"
            title={user.name}
          >
            {initials}
          </button>

          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </Button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground md:hidden"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 flex max-w-7xl flex-col gap-2 rounded-2xl border border-border bg-card/95 p-4 shadow-card backdrop-blur-md md:hidden"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky text-xs font-semibold text-sky-deep">
                  {initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-peach px-2.5 py-1 text-[11px] font-semibold text-peach-deep">
                <Flame className="h-3 w-3" />
                {streakDays}d
              </span>
            </div>

            <nav className="flex flex-col gap-1">
              {APP_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-lavender-deep text-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <Button
              variant="secondary"
              size="sm"
              className="mt-1 w-full"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}