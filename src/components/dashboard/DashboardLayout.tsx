import { useState, useEffect, useMemo } from "react";
import { Link, Outlet, useLocation, useNavigate } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, ChevronDown } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile, setActiveMode } from "@/lib/profiles.functions";
import {
  MODE_NAV,
  MODE_LABEL,
  type DashboardMode,
} from "@/components/dashboard/dashboard-nav";
import { useAuthSession } from "@/hooks/use-auth-session";

/**
 * Segmented pill toggle: Customer | Business | Admin.
 * Admin segment only renders for superadmins.
 */
function ModeToggle({
  mode,
  setMode,
  isAdmin,
}: {
  mode: DashboardMode;
  setMode: (m: DashboardMode) => void;
  isAdmin: boolean;
}) {
  const segments: DashboardMode[] = isAdmin
    ? ["customer", "business", "admin"]
    : ["customer", "business"];
  return (
    <div className="inline-flex items-center rounded-xl border bg-muted p-1">
      {segments.map((s) => (
        <button
          key={s}
          onClick={() => setMode(s)}
          className={cn(
            "px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors",
            mode === s
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {MODE_LABEL[s]}
        </button>
      ))}
    </div>
  );
}

function SidebarItem({
  item,
  active,
  onClick,
}: {
  item: { label: string; to: string; icon: any };
  active: boolean;
  onClick?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
      )}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export function DashboardLayout() {
  const { user, loading: authLoading } = useAuthSession();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const getProfile = useServerFn(getMyProfile);
  const saveMode = useServerFn(setActiveMode);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
    enabled: !!user,
  });

  const isAdmin = profile?.role === "superadmin";
  const [mode, setModeState] = useState<DashboardMode>("customer");

  // Sync mode from profile once loaded.
  useEffect(() => {
    if (profile?.active_mode) {
      const m = profile.active_mode as DashboardMode;
      setModeState(m === "admin" && !isAdmin ? "customer" : m);
    }
  }, [profile?.active_mode, isAdmin]);

  const setMode = async (m: DashboardMode) => {
    setModeState(m);
    try {
      await saveMode({ data: { active_mode: m } });
      queryClient.invalidateQueries({ queryKey: ["my-profile"] });
    } catch {
      // revert on failure
      setModeState(mode);
    }
  };

  const nav = useMemo(() => MODE_NAV[mode], [mode]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const path = location.pathname;
  const isActive = (to: string) =>
    to === "/dashboard" ? path === "/dashboard" : path.startsWith(to);

  if (authLoading || profileLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <div className="flex flex-col gap-1 p-4">
                  <div className="px-3 py-2 mb-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase">
                      {MODE_LABEL[mode]}
                    </span>
                  </div>
                  {nav.map((item) => (
                    <SidebarItem
                      key={item.to}
                      item={item}
                      active={isActive(item.to)}
                      onClick={() => setMobileOpen(false)}
                    />
                  ))}
                </div>
              </SheetContent>
            </Sheet>
            <h1 className="font-bold text-lg">Dashboard</h1>
          </div>
          <ModeToggle mode={mode} setMode={setMode} isAdmin={isAdmin} />
        </div>
      </header>

      <div className="container py-6">
        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <aside className="hidden md:block w-60 shrink-0">
            <nav className="sticky top-20 flex flex-col gap-1">
              <div className="px-3 py-2 mb-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  {MODE_LABEL[mode]}
                </span>
              </div>
              {nav.map((item) => (
                <SidebarItem
                  key={item.to}
                  item={item}
                  active={isActive(item.to)}
                />
              ))}
            </nav>
          </aside>

          {/* Content */}
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
