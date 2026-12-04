import React, { useState, useEffect } from "react";
import { Link, Outlet } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Bell } from "lucide-react";
import { MobileAdTicker } from "@/components/SidebarAdRails";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { MobileTabBar } from "@/components/MobileTabBar";
import { openWhatsAppChannelModal } from "@/components/WhatsAppChannelModal";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { useNavigate } from "@/lib/router-compat";
import { AppSidebar } from "@/components/AppSidebar";

const Layout = ({ children }: { children?: React.ReactNode } = {}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [listAuthOpen, setListAuthOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const { user } = useAuthSession();
  const navigate = useNavigate();

  // Load sidebar collapsed preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem("heapspark_sidebar_collapsed");
      if (saved !== null) {
        setSidebarCollapsed(saved === "true");
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("heapspark_sidebar_collapsed", String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleListBusiness = () => {
    if (user) {
      navigate("/for-businesses");
    } else {
      setListAuthOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-row">
      {/* Desktop Left Sidebar (Sticky, Dashboard Style like X / Grok) */}
      <div className="hidden md:block shrink-0 sticky top-0 h-screen z-40">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
        />
      </div>

      {/* Mobile Drawer (Sheet) with the same AppSidebar */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="left"
          className="p-0 w-[260px] border-r border-border"
        >
          <AppSidebar
            collapsed={false}
            onToggleCollapse={() => setMobileMenuOpen(false)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Slim Top Announcement Bar */}
        <div className="bg-gradient-to-r from-[#0d111d] via-[#161f36] to-[#0d111d] text-white text-xs border-b border-primary/20 py-2 px-3 sm:px-4">
          <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 truncate">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="truncate font-medium text-slate-200">
                🇲🇺 Be first to know about new Mauritian businesses, jobs &amp;
                launches.
              </span>
            </div>
            <button
              type="button"
              onClick={openWhatsAppChannelModal}
              className="shrink-0 inline-flex items-center gap-1.5 font-bold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer group"
            >
              <span>Get first alerts on WhatsApp</span>
              <span className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Header Bar (hidden on desktop where left sidebar is visible) */}
        <header className="md:hidden sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="px-4 flex h-14 items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="shrink-0"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <Link to="/" className="flex items-center gap-2">
                <span className="text-amber-400 font-black text-lg">✦</span>
                <span className="font-bold text-base tracking-tight uppercase">
                  HEAP<span className="text-primary">S</span>PARK
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <HeaderAuth />
              <Button
                size="sm"
                onClick={handleListBusiness}
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs px-2.5 h-8 font-semibold cursor-pointer"
              >
                List
              </Button>
            </div>
          </div>
        </header>

        {/* Top Ticker */}
        <MobileAdTicker position="top" />

        {/* Dynamic Route Content */}
        <main className="flex-1 w-full transition-all pb-16 md:pb-0">
          {children ?? <Outlet />}
        </main>

        {/* Bottom Ticker */}
        <MobileAdTicker position="bottom" />

        {/* Footer */}
        <footer className="border-t bg-black text-white py-16 px-4 sm:px-6 lg:px-8 mt-auto">
          <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-2">
                <span className="text-amber-400 text-lg font-black">✦</span>
                <h3 className="font-bold text-lg">Heapspark</h3>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Mauritius' local business directory & growth platform. Discover
                local. Grow local.
              </p>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-lg">Discover</h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>
                  <Link
                    to="/directory"
                    className="hover:text-white transition-colors"
                  >
                    Directory
                  </Link>
                </li>
                <li>
                  <Link
                    to="/categories"
                    className="hover:text-white transition-colors"
                  >
                    Categories
                  </Link>
                </li>
                <li>
                  <Link
                    to="/locations"
                    className="hover:text-white transition-colors"
                  >
                    Locations
                  </Link>
                </li>
                <li>
                  <Link
                    to="/jobs"
                    className="hover:text-white transition-colors"
                  >
                    Jobs
                  </Link>
                </li>
                <li>
                  <Link
                    to="/business-for-sale"
                    className="hover:text-white transition-colors"
                  >
                    Businesses For Sale
                  </Link>
                </li>
                <li>
                  <Link
                    to="/launchpad"
                    className="hover:text-white transition-colors"
                  >
                    Launchpad
                  </Link>
                </li>
                <li>
                  <Link
                    to="/directory#write-review"
                    className="hover:text-white transition-colors"
                  >
                    Write a review
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-lg">For Businesses</h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>
                  <Link
                    to="/for-businesses"
                    className="hover:text-white transition-colors"
                  >
                    List Your Business
                  </Link>
                </li>
                <li>
                  <Link
                    to="/for-businesses#plans"
                    className="hover:text-white transition-colors"
                  >
                    Plans &amp; pricing
                  </Link>
                </li>
                <li>
                  <Link
                    to="/advertise"
                    className="text-primary hover:underline font-semibold transition-colors flex items-center gap-1"
                  >
                    Advertise With Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/offer/smart-website"
                    className="hover:text-white transition-colors"
                  >
                    Smart Website
                  </Link>
                </li>
                <li>
                  <Link
                    to="/partner"
                    className="hover:text-white transition-colors"
                  >
                    Partner Network
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="hover:text-white transition-colors"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-lg">Company & Legal</h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>
                  <Link
                    to="/referral-program"
                    className="hover:text-white transition-colors"
                  >
                    Referral Program
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy-policy"
                    className="hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/refund-policy"
                    className="hover:text-white transition-colors"
                  >
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms-conditions"
                    className="hover:text-white transition-colors"
                  >
                    Terms & Conditions
                  </Link>
                </li>
                <li>contact@heapspark.com</li>
                <li>+230 5895 7813</li>
                <li>
                  <button
                    type="button"
                    onClick={openWhatsAppChannelModal}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Get alerts on WhatsApp
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </footer>

        {/* Mobile Tab Bar */}
        <MobileTabBar />

        <AuthDialog
          open={listAuthOpen}
          onOpenChange={setListAuthOpen}
          defaultMode="signup"
        />
      </div>
    </div>
  );
};

export default Layout;
