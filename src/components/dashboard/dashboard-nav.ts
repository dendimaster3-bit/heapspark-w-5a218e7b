import {
  Home,
  Star,
  MessageSquare,
  Briefcase,
  Bookmark,
  Rocket,
  Settings,
  LayoutDashboard,
  Store,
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

// Customer and business dashboards are deprecated. Only admin nav remains.
export const ADMIN_NAV: NavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Forms inbox", to: "/dashboard/admin-forms", icon: MessageSquare },
  { label: "Users", to: "/dashboard/users", icon: Users },
  { label: "Businesses", to: "/dashboard/businesses", icon: Store },
  { label: "Creators", to: "/dashboard/admin-creators", icon: Sparkles },
  {
    label: "Creator payouts",
    to: "/dashboard/creator-payouts",
    icon: CreditCard,
  },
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
  customer: ADMIN_NAV,
  business: ADMIN_NAV,
  admin: ADMIN_NAV,
};

export const MODE_LABEL: Record<DashboardMode, string> = {
  customer: "Customer",
  business: "Business",
  admin: "Admin",
};

// Kept for backward compatibility with existing imports.
export const CUSTOMER_NAV = ADMIN_NAV;
export const BUSINESS_NAV = ADMIN_NAV;
