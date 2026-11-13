import React from "react";
import { Link } from "@/lib/router-compat";
import { Bell } from "lucide-react";
import { openWhatsAppChannelModal } from "@/components/WhatsAppChannelModal";

export function SiteFooter() {
  return (
    <footer className="border-t bg-black text-white py-16">
      <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4 md:col-span-1">
          <h3 className="font-bold text-lg">Heapspark</h3>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Mauritius' local business directory &amp; growth platform. Discover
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
          <h3 className="font-bold text-lg">Company &amp; Legal</h3>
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
                Terms &amp; Conditions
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
  );
}
