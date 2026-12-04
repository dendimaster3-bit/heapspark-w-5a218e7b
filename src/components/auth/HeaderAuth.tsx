import { useState, useEffect } from "react";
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
import { LogOut, LayoutDashboard, Settings, User, Wallet } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useAuthSession, useSignOut } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { NotificationBell } from "@/components/NotificationBell";
import { toast } from "sonner";
import { getMyCreditBalance } from "@/lib/credit.functions";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/lib/profiles.functions";

export function HeaderAuth() {
  const { user, loading } = useAuthSession();
  const signOut = useSignOut();
  const [authOpen, setAuthOpen] = useState(false);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const fetchProfile = useServerFn(getMyProfile);
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => fetchProfile(),
    enabled: !!user,
  });
  const isAdmin = profile?.role === "superadmin";

  useEffect(() => {
    if (!user) {
      setCreditBalance(null);
      return;
    }
    let active = true;
    getMyCreditBalance()
      .then((bal) => {
        if (active) setCreditBalance(bal);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return <div className="h-8 w-16 rounded-md bg-muted/40 animate-pulse" />;
  }

  if (!user) {
    return (
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setAuthOpen(true)}
          className="text-foreground/90 hover:text-foreground text-xs font-semibold h-8 px-2.5 cursor-pointer"
        >
          Sign in
        </Button>
        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      </div>
    );
  }

  const initials = (user.email ?? "U").charAt(0).toUpperCase();

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <NotificationBell />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex rounded-full outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
          {creditBalance !== null && creditBalance > 0 && (
            <div className="px-2 py-1.5 text-sm flex items-center gap-2 text-primary font-medium">
              <Wallet className="w-4 h-4" /> Rs {creditBalance.toFixed(0)}{" "}
              credit
            </div>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            {isAdmin ? (
              <Link to="/dashboard">
                <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
              </Link>
            ) : (
              <Link to="/account/profile">
                <User className="mr-2 h-4 w-4" /> My account
              </Link>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to={isAdmin ? "/dashboard/settings" : "/account/settings"}>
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
    </div>
  );
}

export { User };
