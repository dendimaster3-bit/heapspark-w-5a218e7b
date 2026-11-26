import { Link, Outlet } from "@/lib/router-compat";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, TrendingUp, Bell, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import React, { useState } from "react";
import { SidebarAdRails, MobileAdTicker } from "@/components/SidebarAdRails";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { MobileAuthSheet } from "@/components/auth/MobileAuthSheet";
import { MobileTabBar } from "@/components/MobileTabBar";
import { openWhatsAppChannelModal } from "@/components/WhatsAppChannelModal";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { useNavigate } from "@/lib/router-compat";

const Layout = ({ children }: { children?: React.ReactNode } = {}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [listAuthOpen, setListAuthOpen] = useState(false);
  const { user } = useAuthSession();
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col">
      {/* Slim Top Announcement Bar */}
      <div className="bg-gradient-to-r from-[#0d111d] via-[#161f36] to-[#0d111d] text-white text-xs border-b border-primary/20 py-2 px-3 sm:px-4">
        <div className="container flex items-center justify-between gap-2">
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
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-6 md:gap-10">
            <Link to="/" className="flex items-center space-x-2">
              <img
                src="https://vibe.filesafe.space/1777481850115067753/attachments/c8c767da-520b-4a77-90f2-2d5734f49f28.png"
                alt="Heapspark Logo"
                className="h-8 w-auto"
              />
              <span className="font-bold text-xl tracking-widest uppercase">
                HEAP<span className="text-primary">S</span>PARK
              </span>
            </Link>
            <div className="hidden md:flex">
              <NavigationMenu>
                <NavigationMenuList>
                  <NavigationMenuItem>
                    <Link to="/directory">
                      <NavigationMenuLink
                        className={navigationMenuTriggerStyle()}
                      >
                        Explore
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <Link to="/reviews">
                      <NavigationMenuLink
                        className={navigationMenuTriggerStyle()}
                      >
                        Reviews
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <Link to="/jobs">
                      <NavigationMenuLink
                        className={navigationMenuTriggerStyle()}
                      >
                        Jobs
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <Link to="/business-for-sale">
                      <NavigationMenuLink
                        className={navigationMenuTriggerStyle()}
                      >
                        For Sale
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <Link to="/black-friday">
                      <NavigationMenuLink
                        className={`${navigationMenuTriggerStyle()} text-[#fc6602] font-bold`}
                      >
                        BFCM
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <Link to="/launchpad">
                      <NavigationMenuLink
                        className={navigationMenuTriggerStyle()}
                      >
                        Launchpad
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <Link to="/for-businesses">
                      <NavigationMenuLink
                        className={navigationMenuTriggerStyle()}
                      >
                        For Businesses
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                  <NavigationMenuItem>
                    <NavigationMenuTrigger>More</NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] lg:w-[560px]">
                        <ListItem
                          to="/invite-business"
                          title="Invite a Business"
                        >
                          Add a business and invite the owner to claim. Earn
                          rewards when they upgrade.
                        </ListItem>
                        <ListItem to="/categories" title="Categories">
                          Browse all 17 local business categories across
                          Mauritius.
                        </ListItem>
                        <ListItem to="/locations" title="Locations">
                          Explore businesses across all 9 districts and 150+
                          localities.
                        </ListItem>
                        <ListItem to="/advertise" title="Advertise">
                          Main ad spots, featured placements and category spots.
                        </ListItem>
                        <ListItem
                          to="/offer/smart-website"
                          title="Smart Website"
                        >
                          Unlimited-page fast business websites.
                        </ListItem>
                        <ListItem
                          to="/software/heapspark-ai"
                          title="Heapspark AI"
                        >
                          AI solutions to automate and scale.
                        </ListItem>
                        <ListItem to="/partner" title="Partner Network">
                          Become a Heapspark partner.
                        </ListItem>
                        <ListItem to="/creator" title="Creator Program">
                          Get paid to create for local businesses.
                        </ListItem>
                        <ListItem
                          to="/referral-program"
                          title="Referral Program"
                        >
                          Earn discounts for referrals.
                        </ListItem>
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="outline"
              className="hidden lg:inline-flex border-input"
            >
              <Link to="/directory#write-review">Write a review</Link>
            </Button>
            <HeaderAuth />
            <Button
              type="button"
              onClick={() => {
                if (user) {
                  navigate("/for-businesses");
                } else {
                  setListAuthOpen(true);
                }
              }}
              className="hidden md:inline-flex bg-primary text-primary-foreground hover:bg-primary/90 font-semibold cursor-pointer"
            >
              List your business
            </Button>
            <a
              href="https://wa.me/23058957813"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-transform hover:scale-110 focus:outline-hidden focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
              aria-label="Chat on WhatsApp"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
            </a>
            <div className="md:hidden">
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <div className="flex flex-col gap-1 mt-8 overflow-y-auto max-h-[calc(100vh-4rem)] pb-8">
                    <Link
                      to="/directory"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted font-semibold"
                    >
                      Directory
                    </Link>
                    <Link
                      to="/categories"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted"
                    >
                      Categories
                    </Link>
                    <Link
                      to="/locations"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted"
                    >
                      Locations
                    </Link>
                    <Link
                      to="/jobs"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted"
                    >
                      Jobs
                    </Link>
                    <Link
                      to="/business-for-sale"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted font-semibold"
                    >
                      For Sale
                    </Link>
                    <Link
                      to="/black-friday"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted font-bold text-[#fc6602] flex items-center gap-1.5"
                    >
                      <Zap className="w-4 h-4" />
                      BFCM Offer
                    </Link>
                    <Link
                      to="/launchpad"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted font-semibold"
                    >
                      Launchpad
                    </Link>
                    <Link
                      to="/for-businesses"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted font-semibold"
                    >
                      For Businesses
                    </Link>
                    <Link
                      to="/advertise"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted font-semibold text-primary flex items-center gap-1.5"
                    >
                      <TrendingUp className="w-4 h-4" />
                      Advertise With Us
                    </Link>
                    <div className="px-3 py-1 mt-2 text-xs font-semibold text-muted-foreground uppercase">
                      More
                    </div>
                    <Link
                      to="/offer/smart-website"
                      onClick={() => setIsOpen(false)}
                      className="pl-6 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                      Smart Website
                    </Link>
                    <Link
                      to="/software/heapspark-ai"
                      onClick={() => setIsOpen(false)}
                      className="pl-6 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                      Heapspark AI
                    </Link>
                    <Link
                      to="/partner"
                      onClick={() => setIsOpen(false)}
                      className="pl-6 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                      Partner Network
                    </Link>
                    <Link
                      to="/creator"
                      onClick={() => setIsOpen(false)}
                      className="pl-6 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                      Creator Program
                    </Link>
                    <Link
                      to="/referral-program"
                      onClick={() => setIsOpen(false)}
                      className="pl-6 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                      Referral Program
                    </Link>
                    <Link
                      to="/invite-business"
                      onClick={() => setIsOpen(false)}
                      className="pl-6 py-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                      Invite a Business
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setIsOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-muted font-semibold mt-2"
                    >
                      Contact
                    </Link>
                    <MobileAuthSheet onNavigate={() => setIsOpen(false)} />
                    <Button asChild className="mt-4">
                      <Link
                        to="/for-businesses"
                        onClick={() => setIsOpen(false)}
                      >
                        List Your Business
                      </Link>
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
      <MobileAdTicker position="top" />
      <SidebarAdRails />
      <main className="flex-1 w-full 2xl:px-64 transition-all lg:pb-0 pb-16">
        {children ?? <Outlet />}
      </main>
      <MobileAdTicker position="bottom" />
      <footer className="border-t bg-black text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4 md:col-span-1">
            <h3 className="font-bold text-lg">Heapspark</h3>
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
                <Link to="/jobs" className="hover:text-white transition-colors">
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
              <li>
                <Link
                  to="/for-businesses#how-reviews"
                  className="hover:text-white transition-colors"
                >
                  How reviews work
                </Link>
              </li>
              <li>
                <Link
                  to="/invite-business"
                  className="hover:text-white transition-colors"
                >
                  Invite a Business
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
                  to="/for-businesses#showcase"
                  className="hover:text-white transition-colors"
                >
                  Review showcase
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
                  to="/software/heapspark-ai"
                  className="hover:text-white transition-colors"
                >
                  Heapspark AI
                </Link>
              </li>
              <li>
                <Link
                  to="/creator"
                  className="hover:text-white transition-colors"
                >
                  Creator Program
                </Link>
              </li>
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
                  className="mt-1 inline-flex items-center gap-1.5 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Get alerts on WhatsApp
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>
      <MobileTabBar />
      <AuthDialog
        open={listAuthOpen}
        onOpenChange={setListAuthOpen}
        defaultMode="signup"
      />
    </div>
  );
};

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a"> & { to: string }
>(({ className, title, children, to, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          to={to}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className,
          )}
          {...(props as any)}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground mt-1">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";

export default Layout;
