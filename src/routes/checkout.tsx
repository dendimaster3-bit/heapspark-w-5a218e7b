import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PaymentCheckoutBlock } from "@/integrations/payments";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Heapspark Business Membership" },
      {
        name: "description",
        content:
          "Complete your Heapspark business membership payment securely and activate your directory listing.",
      },
      {
        property: "og:title",
        content: "Checkout — Heapspark Business Membership",
      },
      {
        property: "og:description",
        content:
          "Complete your Heapspark business membership payment securely and activate your directory listing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  useEffect(() => {
    let prefillData: {
      fullName?: string;
      email?: string;
      phone?: string;
      address?: string;
      city?: string;
      country?: string;
    } | null = null;

    try {
      const stored = localStorage.getItem("vibe.checkout.contact_prefill.v1");
      if (stored) {
        prefillData = JSON.parse(stored);
      }
    } catch {
      // Ignore parse/storage issues
    }

    if (!prefillData) return;

    const setNativeValue = (el: HTMLInputElement, val: string) => {
      const proto = Object.getPrototypeOf(el);
      const set = Object.getOwnPropertyDescriptor(proto, "value")?.set;
      if (set) {
        set.call(el, val);
      } else {
        el.value = val;
      }
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };

    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (attempts > 60) {
        clearInterval(interval);
        return;
      }

      const root = document.querySelector(".checkout-container");
      if (!root) return;

      const fullNameInput = root.querySelector<HTMLInputElement>(
        'input[id$="-fullName"], input[name="fullName"], input[autocomplete="name"]',
      );
      const emailInput = root.querySelector<HTMLInputElement>(
        'input[id$="-email"], input[type="email"], input[name="email"]',
      );
      const phoneInput = root.querySelector<HTMLInputElement>(
        'input[id$="-phone"], input[type="tel"], input[name="phone"]',
      );
      const addressInput = root.querySelector<HTMLInputElement>(
        'input[id$="-addressLine1"], input[id$="-address"], input[name="addressLine1"]',
      );
      const cityInput = root.querySelector<HTMLInputElement>(
        'input[id$="-city"], input[name="city"]',
      );

      let applied = false;
      if (fullNameInput && prefillData?.fullName && !fullNameInput.value) {
        setNativeValue(fullNameInput, prefillData.fullName);
        applied = true;
      }
      if (emailInput && prefillData?.email && !emailInput.value) {
        setNativeValue(emailInput, prefillData.email);
        applied = true;
      }
      if (phoneInput && prefillData?.phone && !phoneInput.value) {
        setNativeValue(phoneInput, prefillData.phone);
        applied = true;
      }
      if (addressInput && prefillData?.address && !addressInput.value) {
        setNativeValue(addressInput, prefillData.address);
        applied = true;
      }
      if (cityInput && prefillData?.city && !cityInput.value) {
        setNativeValue(cityInput, prefillData.city);
        applied = true;
      }

      if (
        fullNameInput &&
        emailInput &&
        fullNameInput.value &&
        emailInput.value
      ) {
        clearInterval(interval);
      }
    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">
          Activate your membership
        </h1>
        <p className="text-muted-foreground">
          Complete your payment to list your business on Heapspark.
        </p>
      </div>
      <div className="checkout-container">
        <PaymentCheckoutBlock />
      </div>
    </div>
  );
}
