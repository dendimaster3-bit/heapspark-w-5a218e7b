import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useAuthSession, useSignOut } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";

/**
 * Mobile-only auth block for the hamburger sheet. Shows Dashboard + Sign out
 * when signed in, or Sign in / Sign up buttons (opening the auth dialog) when
 * not. Calls onNavigate so the sheet closes on action.
 */
export function MobileAuthSheet({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const { user, loading } = useAuthSession();
  const signOut = useSignOut();
  const [authOpen, setAuthOpen] = useState(false);

  if (loading) return null;

  if (user) {
    return (
      <>
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="px-3 py-2 rounded-md hover:bg-muted font-semibold flex items-center gap-2 mt-2"
        >
          <LayoutDashboard className="w-4 h-4" /> Dashboard
        </Link>
        <button
          onClick={async () => {
            onNavigate();
            await signOut();
            toast.success("Signed out");
          }}
          className="px-3 py-2 rounded-md hover:bg-muted flex items-center gap-2 text-left"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </>
    );
  }

  return (
    <>
      <div className="flex gap-2 mt-4">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => setAuthOpen(true)}
        >
          Sign in
        </Button>
        <Button
          className="flex-1"
          onClick={() => setAuthOpen(true)}
        >
          Sign up
        </Button>
      </div>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
