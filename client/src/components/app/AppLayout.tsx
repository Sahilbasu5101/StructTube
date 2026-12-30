import { Outlet } from "react-router-dom";
import { AppNavbar } from "./AppNavbar";
import type { AuthUser } from "../../types/landing";

interface AppLayoutProps {
  user: AuthUser;
  streakDays: number;
  onSignOut: () => void;
}

export function AppLayout({ user, streakDays, onSignOut }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppNavbar user={user} streakDays={streakDays} onSignOut={onSignOut} />
      <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}