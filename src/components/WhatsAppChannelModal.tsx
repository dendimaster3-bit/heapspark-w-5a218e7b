import { useState, useEffect, useCallback, useRef } from "react";
import { X, Sparkles, Bell, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const WHATSAPP_CHANNEL_URL =
  "https://whatsapp.com/channel/0029VbB7nUkAYlUHnC5MI52J";
const OPEN_EVENT = "heapspark:open-wa-channel";

export function openWhatsAppChannelModal() {
  if (typeof window !== "undefined") {
    window.open(WHATSAPP_CHANNEL_URL, "_blank", "noopener,noreferrer");
    window.dispatchEvent(new CustomEvent(OPEN_EVENT));
  }
}

export function WhatsAppChannelModal() {
  const [isOpen, setIsOpen] = useState(false);
  const autoDismissTimerRef = useRef<NodeJS.Timeout | null>(null);
  const retriggerTimerRef = useRef<NodeJS.Timeout | null>(null);

  const open = useCallback(() => {
    setIsOpen(true);
    // When opened manually or automatically, schedule auto-hide after 15 seconds
    if (autoDismissTimerRef.current) clearTimeout(autoDismissTimerRef.current);
    autoDismissTimerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 15000);
  }, []);

  useEffect(() => {
    // Listen for manual re-open requests (top bar, footer, etc.)
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, [open]);

  useEffect(() => {
    // 1. As soon as the website opens: pop-up appears immediately
    // Show for 15 seconds
    setIsOpen(true);
    autoDismissTimerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 15000);

    // 2. If customer is still on the website for more than 1 minute (60 seconds):
    // Reappear for another 15 seconds
    retriggerTimerRef.current = setTimeout(() => {
      open();
    }, 60000);

    return () => {
      if (autoDismissTimerRef.current)
        clearTimeout(autoDismissTimerRef.current);
      if (retriggerTimerRef.current) clearTimeout(retriggerTimerRef.current);
    };
  }, [open]);

  const handleDismiss = () => {
    setIsOpen(false);
    if (autoDismissTimerRef.current) {
      clearTimeout(autoDismissTimerRef.current);
      autoDismissTimerRef.current = null;
    }
  };

  const handleJoin = () => {
    window.open(WHATSAPP_CHANNEL_URL, "_blank", "noopener,noreferrer");
    handleDismiss();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-[380px] sm:bottom-6 sm:right-6 animate-in slide-in-from-bottom-5 fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div className="relative rounded-2xl bg-[#0d111d] text-slate-100 p-5 sm:p-6 border border-primary/40 shadow-2xl shadow-primary/20 overflow-hidden">
        {/* Glow accents */}
        <div className="absolute -top-12 -left-12 w-36 h-36 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors z-10"
          aria-label="Close dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3 mb-3 relative">
          <div className="relative shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20 border border-emerald-400/30">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="white"
                aria-hidden="true"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center text-white shadow">
              <Sparkles className="w-3 h-3 fill-current" />
            </div>
          </div>

          <div className="pt-0.5 pr-6">
            <h2
              id="wa-modal-title"
              className="text-base sm:text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5"
            >
              Be First to Know in Mauritius
            </h2>
            <p className="text-[11px] text-primary font-semibold flex items-center gap-1 mt-0.5">
              <Bell className="w-3 h-3" /> Official WhatsApp Channel
            </p>
          </div>
        </div>

        {/* Value proposition */}
        <p className="relative text-[11px] sm:text-xs text-slate-300 leading-relaxed mb-3">
          Real-time alerts inside WhatsApp. Zero spam — only high-value
          Mauritian updates:
        </p>

        {/* Bullet points */}
        <ul className="relative space-y-1.5 mb-5 text-[11px] sm:text-xs text-slate-200">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              <strong>New businesses</strong> & top local gems listed
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              <strong>Fresh job openings</strong> across all 9 districts
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              <strong>Businesses for sale</strong> & new tech launches
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              <strong>Exclusive member promos</strong> & discounts
            </span>
          </li>
        </ul>

        {/* Join CTA */}
        <Button
          onClick={handleJoin}
          className="relative w-full h-11 text-sm font-bold text-white bg-gradient-to-r from-[#fc6602] via-[#e55902] to-[#25D366] hover:opacity-95 shadow-lg shadow-primary/30 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Join Free on WhatsApp</span>
          <ArrowRight className="w-4 h-4" />
        </Button>

        {/* Footer */}
        <p className="relative text-[10px] text-center text-slate-400 mt-3">
          Join hundreds of smart Mauritians. Just saying 🤫
        </p>
      </div>
    </div>
  );
}
