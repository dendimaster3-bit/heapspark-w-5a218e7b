import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "@/lib/router-compat";
import {
  ExploreBot,
  ReviewsBot,
  JobsBot,
  ForSaleBot,
  LaunchpadBot,
  ForBusinessesBot,
  SmartWebsiteBot,
  CategoriesBot,
  LocationBot,
  PartnersBot,
  ReferralsBot,
  AdvertisersBot,
  ContactBot,
} from "@/components/NavigationBots";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  PlusCircle,
  MessageCircle,
  X as CloseIcon,
  LogIn,
  UserPlus,
  User as UserIcon,
  LogOut,
  Settings,
  LayoutDashboard,
  Wallet,
} from "lucide-react";
import { useAuthSession, useSignOut } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { HeapsparkLogo } from "@/components/HeapsparkLogo";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile } from "@/lib/profiles.functions";
import { getMyCreditBalance } from "@/lib/credit.functions";
import { getWhatsAppChannelStats } from "@/lib/whatsapp-channel.functions";
import { getNavCounts } from "@/lib/nav-counts.functions";
import { toast } from "sonner";

export interface NavItem {
  id: string;
  label: string;
  to: string;
  bot: React.FC<{ size?: number; className?: string }>;
}

// 13 Navigation Items: Categories and Locations right after Explore
export const MAIN_NAV_ITEMS: NavItem[] = [
  { id: "explore", label: "Explore", to: "/directory", bot: ExploreBot },
  {
    id: "categories",
    label: "Categories",
    to: "/categories",
    bot: CategoriesBot,
  },
  { id: "location", label: "Location", to: "/locations", bot: LocationBot },
  { id: "reviews", label: "Reviews", to: "/reviews", bot: ReviewsBot },
  { id: "jobs", label: "Jobs", to: "/jobs", bot: JobsBot },
  {
    id: "for-sale",
    label: "For sale",
    to: "/business-for-sale",
    bot: ForSaleBot,
  },
  { id: "launchpad", label: "Launchpad", to: "/launchpad", bot: LaunchpadBot },
  {
    id: "for-businesses",
    label: "For businesses",
    to: "/for-businesses",
    bot: ForBusinessesBot,
  },
  {
    id: "smart-website",
    label: "Smart website",
    to: "/offer/smart-website",
    bot: SmartWebsiteBot,
  },
  { id: "partners", label: "Partners", to: "/partner", bot: PartnersBot },
  {
    id: "referrals",
    label: "Referrals",
    to: "/referral-program",
    bot: ReferralsBot,
  },
  {
    id: "advertisers",
    label: "Advertisers",
    to: "/advertise",
    bot: AdvertisersBot,
  },
  { id: "contact", label: "Contact", to: "/contact", bot: ContactBot },
];

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { pathname } = useLocation();
  const { user } = useAuthSession();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const [listAuthOpen, setListAuthOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  const fetchProfile = useServerFn(getMyProfile);
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => fetchProfile(),
    enabled: !!user,
  });
  const isAdmin = profile?.role === "superadmin";

  const fetchWaStats = useServerFn(getWhatsAppChannelStats);
  const { data: waStats } = useQuery({
    queryKey: ["wa-channel-stats"],
    queryFn: () => fetchWaStats(),
    refetchInterval: 60000,
  });
  const memberMilestone =
    !!waStats && waStats.members > 0 && waStats.members % 100 === 0;

  const { data: creditBalance } = useQuery({
    queryKey: ["my-credit-balance"],
    queryFn: () => getMyCreditBalance(),
    enabled: !!user,
  });

  const fetchNavCounts = useServerFn(getNavCounts);
  const { data: navCounts } = useQuery({
    queryKey: ["nav-counts"],
    queryFn: () => fetchNavCounts(),
    refetchInterval: 60000,
  });

  const badgeFor = (id: string): number | null => {
    if (!navCounts) return null;
    if (id === "jobs") return navCounts.jobs;
    if (id === "for-sale") return navCounts.forSale;
    if (id === "launchpad") return navCounts.launchpad;
    return null;
  };

  const isActive = (to: string) => {
    if (to === "/directory") {
      return (
        pathname === "/" ||
        pathname === "/directory" ||
        pathname.startsWith("/directory")
      );
    }
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  const handleListClick = () => {
    if (user) {
      navigate("/for-businesses");
      onCloseMobile?.();
    } else {
      setListAuthOpen(true);
    }
  };

  const handleOpenAuth = (mode: "signin" | "signup") => {
    setAuthMode(mode);
    setAuthDialogOpen(true);
  };

  const initials = (user?.email ?? "U").charAt(0).toUpperCase();

  return (
    <>
      <aside
        className={cn(
          "h-full flex flex-col bg-background/95 backdrop-blur-md border-r border-border/70 transition-[width] duration-300 ease-in-out select-none relative z-50",
          collapsed ? "w-[72px]" : "w-[248px]",
        )}
      >
        {/* Top Header: Brand (transparent logo) + Collapse Toggle */}
        <div className="h-16 flex items-center justify-between px-3 border-b border-border/50 shrink-0">
          <Link
            to="/"
            onClick={onCloseMobile}
            className={cn(
              "flex items-center overflow-hidden transition-opacity group",
              collapsed ? "justify-center w-full" : "justify-start gap-2",
            )}
            title="Heapspark Home"
          >
            <HeapsparkLogo
              iconOnly={collapsed}
              size={collapsed ? "sm" : "md"}
              celebrate={memberMilestone}
            />
          </Link>

          {/* Collapse/Expand Panel Button (hidden on mobile sheet) */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors cursor-pointer"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="3" rx="4" />
                <path d="M9 3v18" />
              </svg>
            </button>
          </div>

          {/* Close button for mobile sheet */}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/60 cursor-pointer"
              aria-label="Close menu"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scrollable Navigation List */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-2.5 px-2 space-y-1 scrollbar-thin">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            const BotComponent = item.bot;

            if (collapsed) {
              const badge = badgeFor(item.id);
              return (
                <Tooltip key={item.id} delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Link
                      to={item.to}
                      onClick={onCloseMobile}
                      className={cn(
                        "w-full h-11 flex items-center justify-center rounded-xl transition-all duration-150 group relative cursor-pointer",
                        active
                          ? "bg-primary/20 text-primary font-bold shadow-xs border border-primary/30"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/60",
                      )}
                      aria-label={item.label}
                    >
                      <div className="transition-transform group-hover:scale-110 nav-bot-hover">
                        <BotComponent size={26} />
                      </div>
                      {active && (
                        <span className="absolute left-1 w-1 h-5 rounded-full bg-primary" />
                      )}
                      {badge !== null && badge > 0 && (
                        <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center leading-none">
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    sideOffset={12}
                    className="font-semibold text-xs"
                  >
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              );
            }

            const badge = badgeFor(item.id);
            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={onCloseMobile}
                className={cn(
                  "w-full h-10 flex items-center gap-3 px-3 rounded-xl transition-all duration-150 group cursor-pointer text-[13.5px]",
                  active
                    ? "bg-slate-100 dark:bg-slate-800/90 text-foreground font-semibold shadow-xs border border-border/60"
                    : "text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-slate-100/70 dark:hover:bg-slate-800/50 font-normal",
                )}
              >
                <div className="shrink-0 transition-transform group-hover:scale-110 nav-bot-hover">
                  <BotComponent size={22} />
                </div>
                <span className="truncate flex-1">{item.label}</span>
                {badge !== null && badge > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-md bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center leading-none">
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer Actions: List your business + Auth + WhatsApp */}
        <div className="p-2.5 border-t border-border/70 space-y-2 shrink-0 bg-background/95 backdrop-blur-md">
          {/* List Your Business Button */}
          {collapsed ? (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={handleListClick}
                  className="w-full h-10 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer shadow-sm hover:scale-105"
                  aria-label="List your business"
                >
                  <PlusCircle className="w-5 h-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                sideOffset={12}
                className="font-semibold text-xs"
              >
                List your business
              </TooltipContent>
            </Tooltip>
          ) : (
            <Button
              type="button"
              onClick={handleListClick}
              className="w-full h-10 font-bold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl cursor-pointer shadow-sm flex items-center justify-center gap-2 text-xs uppercase tracking-wide"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List your business</span>
            </Button>
          )}

          {/* User Auth Section (Sign In / Sign Up OR User Profile Card) */}
          {!user ? (
            collapsed ? (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => handleOpenAuth("signin")}
                    className="w-full h-10 flex items-center justify-center rounded-xl bg-accent/60 hover:bg-accent text-foreground transition-all cursor-pointer border border-border/60"
                    aria-label="Sign in or Sign up"
                  >
                    <UserIcon className="w-4 h-4 text-primary" />
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  sideOffset={12}
                  className="font-semibold text-xs"
                >
                  Sign in / Sign up
                </TooltipContent>
              </Tooltip>
            ) : (
              <div className="flex items-center gap-1.5 pt-0.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenAuth("signin")}
                  className="flex-1 h-8 text-[11px] font-semibold rounded-lg hover:bg-accent cursor-pointer"
                >
                  <LogIn className="w-3 h-3 mr-1" />
                  Sign in
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleOpenAuth("signup")}
                  className="flex-1 h-8 text-[11px] font-bold rounded-lg bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 cursor-pointer"
                >
                  <UserPlus className="w-3 h-3 mr-1" />
                  Sign up
                </Button>
              </div>
            )
          ) : /* Signed-in user card / dropdown */
          collapsed ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="w-full h-10 flex items-center justify-center rounded-xl hover:bg-accent transition-colors cursor-pointer"
                  aria-label="Account options"
                >
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src={undefined} alt={user.email ?? "User"} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="end" className="w-56">
                <DropdownMenuLabel className="truncate font-semibold">
                  {user.email}
                </DropdownMenuLabel>
                {typeof creditBalance === "number" && creditBalance > 0 && (
                  <div className="px-2 py-1 text-xs flex items-center gap-1.5 text-primary font-semibold">
                    <Wallet className="w-3.5 h-3.5" /> Rs{" "}
                    {creditBalance.toFixed(0)} credit
                  </div>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={isAdmin ? "/dashboard" : "/account/profile"}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    {isAdmin ? "Admin Dashboard" : "My Account"}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    to={isAdmin ? "/dashboard/settings" : "/account/settings"}
                  >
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
          ) : (
            <div className="flex items-center justify-between p-1.5 rounded-xl bg-accent/40 border border-border/40">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 min-w-0 text-left hover:opacity-80 transition-opacity cursor-pointer flex-1"
                  >
                    <Avatar className="h-7 w-7 border border-border shrink-0">
                      <AvatarFallback className="bg-primary/20 text-primary text-[11px] font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {user.email?.split("@")[0]}
                      </p>
                      {typeof creditBalance === "number" &&
                      creditBalance > 0 ? (
                        <p className="text-[10px] text-primary font-bold">
                          Rs {creditBalance.toFixed(0)} credit
                        </p>
                      ) : (
                        <p className="text-[10px] text-muted-foreground capitalize truncate">
                          {isAdmin ? "Admin" : "Member"}
                        </p>
                      )}
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="truncate text-xs">
                    {user.email}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to={isAdmin ? "/dashboard" : "/account/profile"}>
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      {isAdmin ? "Admin Dashboard" : "My Account"}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      to={isAdmin ? "/dashboard/settings" : "/account/settings"}
                    >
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

              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  toast.success("Signed out");
                }}
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* WhatsApp Direct Chat */}
          <div className="pt-0.5">
            {collapsed ? (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <a
                    href="https://wa.me/23058957813"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-8 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-[#25D366] flex items-center justify-center transition-colors"
                    aria-label="Chat on WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                  </a>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  sideOffset={12}
                  className="text-xs font-semibold"
                >
                  Chat on WhatsApp
                </TooltipContent>
              </Tooltip>
            ) : (
              <a
                href="https://wa.me/23058957813"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-8 flex items-center justify-center gap-1.5 px-2 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-[#25D366] text-xs font-semibold transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp: +230 5895 7813</span>
              </a>
            )}
          </div>
        </div>
      </aside>

      <AuthDialog
        open={listAuthOpen}
        onOpenChange={setListAuthOpen}
        defaultMode="signup"
      />
      <AuthDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
        defaultMode={authMode}
      />
    </>
  );
};
