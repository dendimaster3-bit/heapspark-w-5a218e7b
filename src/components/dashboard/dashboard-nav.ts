import {
  Home,
  Star,
  MessageSquare,
  Briefcase,
  Bookmark,
  Rocket,
  Settings,
  LayoutDashboard,
  User,
  Store,
  MessageCircle,
  Award,
  ShoppingBag,
  Megaphone,
  CreditCard,
  Users,
  Shield,
  ScrollText,
  Layers,
  Map,
  Gift,
  Handshake,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type DashboardMode = "customer" | "business" | "admin";

export type NavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
};

export const CUSTOMER_NAV: NavItem[] = [
  { label: "Home", to: "/dashboard", icon: Home },
  { label: "Creator dashboard", to: "/dashboard/creator", icon: Sparkles },
  { label: "My reviews", to: "/dashboard/my-reviews", icon: Star },
  { label: "My feedback", to: "/dashboard/my-feedback", icon: MessageSquare },
  {
    label: "Job applications",
    to: "/dashboard/job-applications",
    icon: Briefcase,
  },
  { label: "Saved & enquiries", to: "/dashboard/saved", icon: Bookmark },
  { label: "My launches & upvotes", to: "/dashboard/launches", icon: Rocket },
  { label: "Referrals", to: "/dashboard/referrals", icon: Gift },
  { label: "Settings", to: "/dashboard/settings", icon: Settings },
];

export const BUSINESS_NAV: NavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Business profile", to: "/dashboard/business-profile", icon: Store },
  { label: "Reviews", to: "/dashboard/reviews", icon: Star },
  {
    label: "Feedback board",
    to: "/dashboard/feedback-board",
    icon: MessageSquare,
  },
  { label: "Roadmap", to: "/dashboard/roadmap", icon: Map },
  { label: "Review showcase", to: "/dashboard/review-showcase", icon: Award },
  { label: "Jobs", to: "/dashboard/jobs", icon: Briefcase },
  { label: "For sale listing", to: "/dashboard/for-sale", icon: ShoppingBag },
  { label: "Launchpad", to: "/dashboard/launchpad", icon: Rocket },
  { label: "Referrals", to: "/dashboard/business-referrals", icon: Gift },
  { label: "Ad spots", to: "/dashboard/ad-spots", icon: Megaphone },
  { label: "Billing", to: "/dashboard/billing", icon: CreditCard },
];

export const ADMIN_NAV: NavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Users", to: "/dashboard/users", icon: Users },
  { label: "Businesses", to: "/dashboard/businesses", icon: Store },
  { label: "Creators", to: "/dashboard/admin-creators", icon: Sparkles },
  { label: "Moderation", to: "/dashboard/moderation", icon: Shield },
  { label: "Jobs", to: "/dashboard/admin-jobs", icon: Briefcase },
  { label: "For sale", to: "/dashboard/admin-for-sale", icon: ShoppingBag },
  { label: "Launchpad", to: "/dashboard/admin-launchpad", icon: Rocket },
  { label: "Referrals", to: "/dashboard/admin-referrals", icon: Gift },
  { label: "Partners", to: "/dashboard/admin-partners", icon: Handshake },
  { label: "Ad spots", to: "/dashboard/admin-ad-spots", icon: Megaphone },
  { label: "Payments", to: "/dashboard/payments", icon: CreditCard },
  {
    label: "Pricing & settings",
    to: "/dashboard/pricing-settings",
    icon: Settings,
  },
  { label: "Plans", to: "/dashboard/plans", icon: Layers },
  { label: "Audit log", to: "/dashboard/audit-log", icon: ScrollText },
];

export const MODE_NAV: Record<DashboardMode, NavItem[]> = {
  customer: CUSTOMER_NAV,
  business: BUSINESS_NAV,
  admin: ADMIN_NAV,
};

export const MODE_LABEL: Record<DashboardMode, string> = {
  customer: "Customer",
  business: "Business",
  admin: "Admin",
};
