import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookieConsent");
    if (!consent) {
      // Small delay to let the page load first
      const timer = setTimeout(() => setShow(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookieConsent", "true");
    setShow(false);
  };

  const decline = () => {
    localStorage.setItem("cookieConsent", "false");
    setShow(false);
  };

  if (!show) return null;

  return (
    <>
      {/* Mobile: slim bar at the bottom, never covers hero */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-[100] bg-card border-t shadow-2xl px-4 py-3 animate-in slide-in-from-bottom-10 fade-in duration-500">
        <div className="flex items-center gap-3">
          <p className="text-xs text-muted-foreground leading-snug flex-1">
            We use cookies to enhance your experience. By continuing you consent
            to our use of cookies.
          </p>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" variant="outline" onClick={decline}>
              Decline
            </Button>
            <Button size="sm" onClick={accept}>
              Accept
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop: card in the corner */}
      <div className="hidden md:block fixed bottom-4 right-4 md:max-w-sm z-[100] bg-card border shadow-2xl rounded-xl p-6 animate-in slide-in-from-bottom-10 fade-in duration-500">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-lg">We value your privacy</h3>
          <button
            onClick={decline}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          We use cookies to enhance your browsing experience, serve personalized
          content, and analyze our traffic. By clicking "Accept", you consent to
          our use of cookies.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={decline} className="sm:w-auto">
            Decline
          </Button>
          <Button onClick={accept} className="sm:w-auto">
            Accept
          </Button>
        </div>
      </div>
    </>
  );
}
