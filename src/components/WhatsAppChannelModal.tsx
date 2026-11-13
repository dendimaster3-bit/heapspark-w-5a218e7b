import { useState, useEffect } from "react";
import { X, Sparkles, Bell, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const WHATSAPP_CHANNEL_URL =
  "https://whatsapp.com/channel/0029VbB7nUkAYlUHnC5MI52J";
const STORAGE_KEY = "heapspark_wa_channel_dismissed_until";

export function WhatsAppChannelModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if dismissed recently (e.g. within 3 days)
    try {
      const dismissedUntil = localStorage.getItem(STORAGE_KEY);
      if (dismissedUntil && Date.now() < Number(dismissedUntil)) {
        return;
      }
    } catch {
      // localStorage may fail in private mode
    }

    // Delay modal appearance so the user experiences the page first (4.5 seconds)
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 4500);

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    try {
      // Dismiss for 3 days
      const expire = Date.now() + 3 * 24 * 60 * 60 * 1000;
      localStorage.setItem(STORAGE_KEY, expire.toString());
    } catch {
      /* ignore */
    }
  };

  const handleJoin = () => {
    window.open(WHATSAPP_CHANNEL_URL, "_blank", "noopener,noreferrer");
    handleDismiss();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div className="relative w-full max-w-[440px] rounded-2xl bg-[#0d111d] text-slate-100 p-6 sm:p-7 border border-primary/40 shadow-2xl shadow-primary/20 animate-in zoom-in-95 duration-200">
        {/* Glow accent */}
        <div className="absolute -top-12 -left-12 w-36 h-36 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with App/Channel Icon */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20 border border-emerald-400/30">
              <span className="text-2xl select-none">🇲🇺</span>
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center text-white shadow">
              <Sparkles className="w-3 h-3 fill-current" />
            </div>
          </div>

          <div className="pt-0.5">
            <h2
              id="wa-modal-title"
              className="text-lg sm:text-xl font-extrabold tracking-tight text-white flex items-center gap-1.5"
            >
              Be First to Know in Mauritius
            </h2>
            <p className="text-xs text-primary font-semibold flex items-center gap-1 mt-0.5">
              <Bell className="w-3 h-3" /> Official WhatsApp Channel
            </p>
          </div>
        </div>

        {/* Value Proposition Description */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
          Get real-time alerts right inside WhatsApp. Zero spam — only
          high-value Mauritian updates:
        </p>

        {/* Bullet Points */}
        <ul className="space-y-2 mb-6 text-xs sm:text-sm text-slate-200">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>New businesses</strong> & top local gems listed
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Fresh job openings</strong> across all 9 districts
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Businesses for sale</strong> & new tech launches
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Exclusive member promos</strong> & discounts
            </span>
          </li>
        </ul>

        {/* Join CTA Button */}
        <Button
          onClick={handleJoin}
          className="w-full h-12 text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#fc6602] via-[#e55902] to-[#25D366] hover:opacity-95 shadow-lg shadow-primary/30 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Join Free on WhatsApp</span>
          <ArrowRight className="w-4 h-4" />
        </Button>

        {/* Social Proof Footer */}
        <p className="text-[11px] text-center text-slate-400 mt-3.5 flex items-center justify-center gap-1">
          <span>Join hundreds of smart Mauritians. Just saying</span>
          <span className="text-base select-none">🤫</span>
        </p>
      </div>
    </div>
  );
}
