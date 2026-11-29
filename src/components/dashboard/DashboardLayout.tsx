import { useState, useMemo } from "react";
import { Link, Outlet, useLocation } from "@/lib/router-compat";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile } from "@/lib/profiles.functions";
import { getNewFormSubmissionsCount } from "@/lib/form-submissions.functions";
import { ADMIN_NAV } from "@/components/dashboard/dashboard-nav";

function SidebarItem({
  item,
  active,
  onClick,
  badge,
}: {
  item: { label: string; to: string; icon: any };
  active: boolean;
  onClick?: () => void;
  badge?: number;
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
      <span className="truncate flex-1">{item.label}</span>
      {!!badge && badge > 0 && (
        <span className="inline-flex items-center justify-center rounded-md bg-[#fc6602] px-1.5 py-0.5 text-[11px] font-bold text-white shrink-0">
          {badge}
        </span>
      )}
    </Link>
  );
}

export function DashboardLayout() {
  const getProfile = useServerFn(getMyProfile);
  const getNewCount = useServerFn(getNewFormSubmissionsCount);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });

  const { data: newCount } = useQuery({
    queryKey: ["admin-form-submissions-new-count"],
    queryFn: () => getNewCount(),
    staleTime: 1000 * 60,
  });

  const isAdmin =
    profile?.role === "superadmin" || profile?.active_mode === "admin";
  const nav = useMemo(() => ADMIN_NAV, []);

  const path = location.pathname;
  const isActive = (to: string) =>
    to === "/dashboard" ? path === "/dashboard" : path.startsWith(to);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  // Non-admin users should not see the dashboard layout.
  if (!isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            This area is for administrators.
          </p>
          <Button asChild className="mt-4">
            <Link to="/account/profile">Go to your account</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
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
                  {nav.map((item) => (
                    <SidebarItem
                      key={item.to}
                      item={item}
                      active={isActive(item.to)}
                      onClick={() => setMobileOpen(false)}
                      badge={
                        item.to === "/dashboard/admin-forms"
                          ? (newCount ?? 0)
                          : undefined
                      }
                    />
                  ))}
                </div>
              </SheetContent>
            </Sheet>
            <h1 className="font-bold text-lg">Admin Dashboard</h1>
          </div>
        </div>
      </header>

      <div className="container py-6">
        <div className="flex gap-6">
          <aside className="hidden md:block w-60 shrink-0">
            <nav className="sticky top-20 flex flex-col gap-1">
              {nav.map((item) => (
                <SidebarItem
                  key={item.to}
                  item={item}
                  active={isActive(item.to)}
                  badge={
                    item.to === "/dashboard/admin-forms"
                      ? (newCount ?? 0)
                      : undefined
                  }
                />
              ))}
            </nav>
          </aside>
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
