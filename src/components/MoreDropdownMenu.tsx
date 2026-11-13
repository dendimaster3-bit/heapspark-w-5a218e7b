import React from "react";
import { Link } from "@/lib/router-compat";
import { NavigationMenuLink } from "@/components/ui/navigation-menu";

interface MoreMenuLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

function MoreMenuLink({ to, icon, label }: MoreMenuLinkProps) {
  return (
    <NavigationMenuLink asChild>
      <Link
        to={to}
        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-neutral-300 hover:text-white hover:bg-neutral-800/80 transition-colors group select-none outline-hidden"
      >
        <span className="w-5 h-5 flex items-center justify-center shrink-0 opacity-70 group-hover:opacity-100 group-hover:text-primary transition-all">
          {icon}
        </span>
        <span className="font-medium text-[13.5px] leading-tight truncate">
          {label}
        </span>
      </Link>
    </NavigationMenuLink>
  );
}

export function MoreDropdownMenu() {
  return (
    <div className="w-[540px] p-4 bg-[#1a1b1e] text-neutral-200 border border-neutral-800 rounded-xl shadow-2xl">
      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
        {/* Column 1 */}
        <div className="flex flex-col space-y-0.5">
          <MoreMenuLink
            to="/directory#guidelines"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                <path d="M6 6h10" />
                <path d="M6 10h10" />
              </svg>
            }
            label="Community Rules"
          />

          <MoreMenuLink
            to="/directory"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                <path d="M18 14h-8" />
                <path d="M15 18h-5" />
                <path d="M10 6h8v4h-8V6Z" />
              </svg>
            }
            label="Blog"
          />

          <MoreMenuLink
            to="/offer/smart-website"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                <path d="M9 18h6" />
                <path d="M10 22h4" />
              </svg>
            }
            label="The Build Brief"
          />

          <MoreMenuLink
            to="/#faq"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
              </svg>
            }
            label="How it works"
          />

          <MoreMenuLink
            to="/contact"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
            }
            label="Contact"
          />

          <MoreMenuLink
            to="/software/heapspark-ai"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M12 7v5l4 2" />
              </svg>
            }
            label="Changelog"
          />

          <MoreMenuLink
            to="/partner"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            }
            label="Residency"
          />
        </div>

        {/* Column 2 */}
        <div className="flex flex-col space-y-0.5">
          <MoreMenuLink
            to="/referral-program"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="12" x="2" y="6" rx="2" />
                <circle cx="12" cy="12" r="2" />
                <path d="M6 12h.01M18 12h.01" />
              </svg>
            }
            label="Heapspark affiliate program"
          />

          <MoreMenuLink
            to="/advertise"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            }
            label="Newsletter"
          />

          <MoreMenuLink
            to="/launchpad"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
            }
            label="Leaderboard"
          />

          <MoreMenuLink
            to="/for-businesses"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                <line x1="4" x2="4" y1="22" y2="15" />
              </svg>
            }
            label="Launch Guide"
          />

          <MoreMenuLink
            to="/#faq"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <path d="M12 17h.01" />
              </svg>
            }
            label="FAQs"
          />

          <MoreMenuLink
            to="/categories"
            icon={
              <svg
                className="w-4 h-4 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                <rect width="20" height="14" x="2" y="6" rx="2" />
              </svg>
            }
            label="Free Tools"
          />
        </div>
      </div>
    </div>
  );
}
