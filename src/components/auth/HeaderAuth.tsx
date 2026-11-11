import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { LogOut, LayoutDashboard, Settings, User } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useAuthSession, useSignOut } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { NotificationBell } from "@/components/NotificationBell";
import { toast } from "sonner";

export function HeaderAuth() {
  const { user, loading } = useAuthSession();
  const signOut = useSignOut();
  const [authOpen, setAuthOpen] = useState(false);

  if (loading) {
    return (
      <div className="h-9 w-20 rounded-md bg-muted/40 animate-pulse hidden md:block" />
    );
  }

  if (!user) {
    return (
      <>
        <Button
          variant="ghost"
          className="hidden md:inline-flex"
          onClick={() => setAuthOpen(true)}
        >
          Sign in
        </Button>
        <Button
          className="hidden md:inline-flex"
          onClick={() => setAuthOpen(true)}
        >
          Sign up
        </Button>
        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      </>
    );
  }

  const initials = (user.email ?? "U").charAt(0).toUpperCase();

  return (
    <>
      <div className="hidden md:block">
        <NotificationBell />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="hidden md:flex rounded-full outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label="Account menu"
          >
            <Avatar className="h-9 w-9 border border-border">
              <AvatarImage src={undefined} alt={user.email ?? "Account"} />
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="truncate">
            {user.email}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/dashboard">
              <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/dashboard/settings">
              <Settings className="mr-2 h-4 w-4" /> Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={async () => {
              await signOut();
              toast.success("Signed out");
            }}
          >
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export { User };
