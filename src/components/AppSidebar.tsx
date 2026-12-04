import React, { useState, useEffect } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import {
  ExploreBot,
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
} from "@/components/NavigationBots";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  PlusCircle,
  MessageCircle,
  Star,
  Mail,
  PanelLeftClose,
  PanelLeft,
  X as CloseIcon,
} from "lucide-react";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { useNavigate } from "@/lib/router-compat";

export interface NavItem {
  id: string;
  label: string;
  to: string;
  bot: React.FC<{ size?: number; className?: string }>;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { id: "explore", label: "Explore", to: "/directory", bot: ExploreBot },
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
  {
    id: "categories",
    label: "Categories",
    to: "/categories",
    bot: CategoriesBot,
  },
  { id: "location", label: "Location", to: "/locations", bot: LocationBot },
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
];

export const SECONDARY_NAV_ITEMS = [
  { id: "reviews", label: "Reviews", to: "/reviews", icon: Star },
  { id: "contact", label: "Contact", to: "/contact", icon: Mail },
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
  const navigate = useNavigate();
  const [listAuthOpen, setListAuthOpen] = useState(false);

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

  return (
    <>
      <aside
        className={cn(
          "h-full flex flex-col bg-background/95 backdrop-blur-md border-r border-border/60 transition-[width] duration-300 ease-in-out select-none z-40",
          collapsed ? "w-[72px]" : "w-[248px]",
        )}
      >
        {/* Top Header: Brand + Collapse Toggle */}
        <div className="h-16 flex items-center justify-between px-3.5 border-b border-border/50 shrink-0">
          <Link
            to="/"
            onClick={onCloseMobile}
            className={cn(
              "flex items-center gap-2.5 overflow-hidden transition-opacity group",
              collapsed ? "justify-center w-full" : "justify-start",
            )}
            title="HeapSpark Home"
          >
            {/* Spark + Logo */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-amber-400 text-lg font-black leading-none group-hover:scale-110 transition-transform">
                ✦
              </span>
              {!collapsed && (
                <span className="font-bold text-lg tracking-tight text-foreground flex items-center">
                  <span>Heap</span>
                  <span className="text-primary">Spark</span>
                </span>
              )}
            </div>
          </Link>

          {/* Collapse/Expand Panel Button (hidden in mobile drawer) */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors cursor-pointer"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {/* Custom Panel toggle icon matching user's Image 1 */}
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform"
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
              className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/60"
              aria-label="Close menu"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scrollable Navigation List */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2.5 space-y-1 scrollbar-thin">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            const BotComponent = item.bot;

            if (collapsed) {
              return (
                <Tooltip key={item.id} delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Link
                      to={item.to}
                      onClick={onCloseMobile}
                      className={cn(
                        "w-full h-11 flex items-center justify-center rounded-xl transition-all duration-150 group relative cursor-pointer",
                        active
                          ? "bg-primary/15 text-primary font-bold shadow-xs"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/60",
                      )}
                      aria-label={item.label}
                    >
                      <div className="transition-transform group-hover:scale-110">
                        <BotComponent size={26} />
                      </div>
                      {active && (
                        <span className="absolute left-1 w-1 h-5 rounded-full bg-primary" />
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

            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={onCloseMobile}
                className={cn(
                  "w-full h-11 flex items-center gap-3.5 px-3 rounded-xl transition-all duration-150 group cursor-pointer text-[14px]",
                  active
                    ? "bg-slate-100 dark:bg-slate-800/90 text-foreground font-semibold shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-slate-100/70 dark:hover:bg-slate-800/50 font-normal",
                )}
              >
                <div className="shrink-0 transition-transform group-hover:scale-110">
                  <BotComponent size={24} />
                </div>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}

          {/* Subtle separator for secondary links */}
          <div className="my-2 border-t border-border/40" />

          {SECONDARY_NAV_ITEMS.map((sec) => {
            const active =
              pathname === sec.to || pathname.startsWith(`${sec.to}/`);
            const SecIcon = sec.icon;

            if (collapsed) {
              return (
                <Tooltip key={sec.id} delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Link
                      to={sec.to}
                      onClick={onCloseMobile}
                      className={cn(
                        "w-full h-10 flex items-center justify-center rounded-xl transition-all duration-150 group cursor-pointer",
                        active
                          ? "bg-primary/15 text-primary font-bold"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/60",
                      )}
                      aria-label={sec.label}
                    >
                      <SecIcon className="w-4 h-4 transition-transform group-hover:scale-110" />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    sideOffset={12}
                    className="text-xs"
                  >
                    {sec.label}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return (
              <Link
                key={sec.id}
                to={sec.to}
                onClick={onCloseMobile}
                className={cn(
                  "w-full h-9 flex items-center gap-3 px-3 rounded-xl transition-all duration-150 text-[13px] cursor-pointer",
                  active
                    ? "bg-slate-100 dark:bg-slate-800/90 text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-slate-100/60 dark:hover:bg-slate-800/40",
                )}
              >
                <SecIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">{sec.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Footer Actions: List your business + WhatsApp + Auth */}
        <div className="p-2.5 border-t border-border/50 space-y-2 shrink-0 bg-background/50">
          {/* List Your Business Button */}
          {collapsed ? (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={handleListClick}
                  className="w-full h-10 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer shadow-xs"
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
              className="w-full h-10 font-semibold bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl cursor-pointer shadow-xs flex items-center justify-center gap-2 text-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List your business</span>
            </Button>
          )}

          {/* User Auth & WhatsApp */}
          <div
            className={cn(
              "flex items-center pt-1",
              collapsed
                ? "flex-col gap-2 justify-center"
                : "justify-between px-1",
            )}
          >
            {/* HeaderAuth contains avatar/sign in menu */}
            <HeaderAuth />

            {/* WhatsApp direct chat */}
            {collapsed ? (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <a
                    href="https://wa.me/23058957813"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-8 w-8 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:scale-105 transition-transform"
                    aria-label="Chat on WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  sideOffset={12}
                  className="text-xs"
                >
                  Chat on WhatsApp
                </TooltipContent>
              </Tooltip>
            ) : (
              <a
                href="https://wa.me/23058957813"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-[#25D366] transition-colors py-1 px-1.5 rounded-lg hover:bg-accent/40"
                title="Chat with us on WhatsApp"
              >
                <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
                <span>WhatsApp</span>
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
    </>
  );
};
