import {
  createFileRoute,
  redirect,
  Outlet,
  Link,
  useRouterState,
} from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { User, Building2, Gift, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile } from "@/lib/profiles.functions";
import { getMyBusinesses } from "@/lib/directory.functions";

export const Route = createFileRoute("/account")({
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/" });
    return { user: data.user };
  },
  component: AccountLayout,
});

const navItems = [
  { to: "/account/profile", label: "Profile", icon: User },
  { to: "/account/business", label: "Business profile", icon: Building2 },
  { to: "/account/referrals", label: "Referrals & credit", icon: Gift },
  { to: "/account/settings", label: "Settings", icon: Settings },
];

function AccountLayout() {
  const getProfile = useServerFn(getMyProfile);
  const getBusinesses = useServerFn(getMyBusinesses);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });

  const { data: businesses } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => getBusinesses(),
  });

  const ownsBusiness =
    (businesses ?? []).filter((b) => b.status === "approved").length > 0;

  const name =
    profile?.full_name ||
    (profile?.email ? profile.email.split("@")[0] : "there");

  return (
    <div className="min-h-screen bg-muted/20 pb-20 md:pb-0">
      <div className="container mx-auto flex flex-col md:flex-row gap-6 py-8 px-4">
        {/* Left menu (sidebar on desktop, bottom tabs on mobile) */}
        <aside className="hidden md:flex flex-col w-60 shrink-0">
          <div className="mb-4 px-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Account
            </p>
            <p className="text-sm font-bold mt-1 truncate">{name}</p>
            {profile?.email && (
              <p className="text-xs text-muted-foreground truncate">
                {profile.email}
              </p>
            )}
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.to;
              const disabled = item.to === "/account/business" && !ownsBusiness;
              return (
                <Button
                  key={item.to}
                  asChild={!disabled}
                  variant={isActive ? "secondary" : "ghost"}
                  className={`w-full justify-start gap-2.5 font-medium ${
                    isActive ? "bg-secondary text-foreground" : ""
                  } ${disabled ? "opacity-40 pointer-events-none" : ""}`}
                >
                  {disabled ? (
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" /> {item.label}
                    </span>
                  ) : (
                    <Link to={item.to}>
                      <Icon className="w-4 h-4" /> {item.label}
                    </Link>
                  )}
                </Button>
              );
            })}
          </nav>
          <div className="mt-auto pt-4 px-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2.5 text-muted-foreground hover:text-destructive"
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.href = "/";
              }}
            >
              <LogOut className="w-4 h-4" /> Sign out
            </Button>
          </div>
        </aside>

        {/* Content area */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom tabs for account */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border px-2 py-1.5 flex items-center justify-around shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.to;
          const disabled = item.to === "/account/business" && !ownsBusiness;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-medium py-1 px-2 transition-colors ${
                disabled ? "opacity-40 pointer-events-none" : ""
              } ${
                isActive
                  ? "text-primary font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
