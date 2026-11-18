import { useEffect, useState } from "react";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { PaymentCheckoutBlock } from "@/integrations/payments";
import { toast } from "sonner";
import { Wallet } from "lucide-react";
import { getMyCreditBalance } from "@/lib/credit.functions";

export const Route = createFileRoute("/checkout")({
  validateSearch: (search: Record<string, unknown>) => ({
    payment: (search.payment as string) || undefined,
    token: (search.token as string) || undefined,
    price: (search.price as string) || undefined,
  }),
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
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const search = useSearch({ from: "/checkout" }) as {
    payment?: string;
    token?: string;
    price?: string;
  };

  // When a partner payment link is used (?payment=&token=&price=),
  // store the pending payment + checkout selection before the block mounts.
  useEffect(() => {
    if (search.payment && search.token) {
      try {
        localStorage.setItem(
          "vibe.pending_payment.v1",
          JSON.stringify({
            paymentId: search.payment,
            token: search.token,
          }),
        );
        if (search.price) {
          localStorage.setItem(
            "vibe.checkout.selection.v1",
            JSON.stringify({ items: [{ priceId: search.price, quantity: 1 }] }),
          );
        }
      } catch {
        /* ignore storage issues */
      }
    }
  }, [search.payment, search.token, search.price]);

  useEffect(() => {
    let active = true;
    getMyCreditBalance()
      .then((b) => {
        if (active) setCreditBalance(b);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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

      if (fullNameInput && prefillData?.fullName && !fullNameInput.value) {
        setNativeValue(fullNameInput, prefillData.fullName);
      }
      if (emailInput && prefillData?.email && !emailInput.value) {
        setNativeValue(emailInput, prefillData.email);
      }
      if (phoneInput && prefillData?.phone && !phoneInput.value) {
        setNativeValue(phoneInput, prefillData.phone);
      }
      if (addressInput && prefillData?.address && !addressInput.value) {
        setNativeValue(addressInput, prefillData.address);
      }
      if (cityInput && prefillData?.city && !cityInput.value) {
        setNativeValue(cityInput, prefillData.city);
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
          Complete Your Order
        </h1>
        <p className="text-muted-foreground">
          Complete your payment securely on Heapspark.
        </p>
      </div>
      {creditBalance != null && creditBalance > 0 && (
        <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 flex items-center gap-3">
          <Wallet className="w-5 h-5 text-primary shrink-0" />
          <div className="text-sm flex-1">
            <span className="font-medium">
              Use Heapspark credit (Rs {creditBalance.toFixed(0)} available)
            </span>
            <p className="text-xs text-muted-foreground mt-0.5">
              Credit is used first and applied automatically when your payment
              completes. If it covers the total, no card payment is needed.
            </p>
          </div>
          <span className="text-xs font-medium text-primary shrink-0">
            Applied at checkout
          </span>
        </div>
      )}
      <div className="checkout-container">
        <PaymentCheckoutBlock
          onSuccess={async (order) => {
            // After a successful checkout, notify our callback endpoint so the
            // pending payment row is marked paid. The paymentId + token were
            // stored by the List Your Business form before redirecting here.
            try {
              const pendingRaw = localStorage.getItem(
                "vibe.pending_payment.v1",
              );
              if (!pendingRaw) return;
              const pending = JSON.parse(pendingRaw) as {
                paymentId: string;
                token: string;
              };
              if (!pending.paymentId || !pending.token) return;

              await fetch("/api/payments/callback", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  paymentId: pending.paymentId,
                  orderId: order.orderId,
                  token: pending.token,
                }),
              });
              localStorage.removeItem("vibe.pending_payment.v1");
              toast.success(
                "Payment received — your listing is pending review.",
              );
            } catch {
              // Non-fatal: the order is still paid in the CRM; admin can reconcile.
              console.error("[checkout] callback failed");
            }
          }}
        />
      </div>
    </div>
  );
}
