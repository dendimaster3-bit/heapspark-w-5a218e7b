/**
 * Mobile bottom tab bar for phones (sticky bottom, hidden on md+).
 * 5 tabs: Home, Search, Write a review (orange star in center), Jobs, Account.
 */
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Search, Star, Briefcase, User } from "lucide-react";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useState } from "react";
import { AuthDialog } from "@/components/auth/AuthDialog";

export function MobileTabBar() {
  const { session } = useAuthSession();
  const [authOpen, setAuthOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border px-2 py-1.5 flex items-center justify-around shadow-lg"
      >
        <Link
          to="/"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium transition-colors py-1 px-2 ${
            pathname === "/"
              ? "text-primary font-semibold"
              : "text-muted-foreground"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          to="/directory"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium transition-colors py-1 px-2 ${
            pathname.startsWith("/directory")
              ? "text-primary font-semibold"
              : "text-muted-foreground"
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </Link>

        {/* Center action: Write a review (orange circular star) */}
        <Link
          to="/directory"
          search={{ write: "1" } as never}
          className="flex flex-col items-center -mt-4 group"
          aria-label="Write a review"
        >
          <div className="w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg group-active:scale-95 transition-transform">
            <Star className="w-5 h-5 fill-current" />
          </div>
          <span className="text-[10px] text-muted-foreground mt-0.5 font-medium">
            Review
          </span>
        </Link>

        <Link
          to="/jobs"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium transition-colors py-1 px-2 ${
            pathname.startsWith("/jobs")
              ? "text-primary font-semibold"
              : "text-muted-foreground"
          }`}
        >
          <Briefcase className="w-5 h-5" />
          <span>Jobs</span>
        </Link>

        {session ? (
          <Link
            to="/account/profile"
            className={`flex flex-col items-center gap-0.5 text-[11px] font-medium transition-colors py-1 px-2 ${
              pathname.startsWith("/account")
                ? "text-primary font-semibold"
                : "text-muted-foreground"
            }`}
          >
            <User className="w-5 h-5" />
            <span>Account</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-muted-foreground py-1 px-2 transition-colors"
          >
            <User className="w-5 h-5" />
            <span>Sign in</span>
          </button>
        )}
      </nav>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
