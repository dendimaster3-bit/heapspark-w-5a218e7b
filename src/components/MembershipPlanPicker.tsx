import { Rocket } from "lucide-react";
import { isFoundingAvailable, foundingSlotsLeft } from "@/data/directory";

interface MembershipPlanPickerProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Full-width, larger membership plan selector.
 * Shows founding plans while spots remain; auto-switches to standard
 * once the 100 founding memberships are activated.
 */
export default function MembershipPlanPicker({
  value,
  onChange,
}: MembershipPlanPickerProps) {
  const foundingAvailable = isFoundingAvailable();
  const slotsLeft = foundingSlotsLeft();

  const plans = foundingAvailable
    ? [
        {
          value: "founding-monthly",
          title: "Founding — Monthly",
          price: "Rs 250",
          period: "/month",
          badge: "Save 50%",
          note: "NFC/QR Review Stand included",
        },
        {
          value: "founding-yearly",
          title: "Founding — Yearly",
          price: "Rs 2,500",
          period: "/year",
          badge: "Save Rs 500",
          note: "NFC/QR Review Stand included",
        },
      ]
    : [
        {
          value: "standard-monthly",
          title: "Standard — Monthly",
          price: "Rs 500",
          period: "/month",
          badge: null,
          note: "NFC/QR Review Stand included",
        },
        {
          value: "standard-yearly",
          title: "Standard — Yearly",
          price: "Rs 5,000",
          period: "/year",
          badge: "Save Rs 1,000",
          note: "Save Rs 1,000 · Stand included",
        },
      ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold">Membership Plan *</span>
        {foundingAvailable ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-bold">
            <Rocket className="w-3.5 h-3.5" />
            {slotsLeft} founding spots left
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-muted text-muted-foreground px-3 py-1 text-xs font-semibold">
            Founding allocation filled
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {plans.map((p) => (
          <label
            key={p.value}
            className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
              value === p.value
                ? "border-primary bg-primary/5 shadow-md"
                : "border-border hover:border-primary/40"
            }`}
          >
            <input
              type="radio"
              name="planRadio"
              value={p.value}
              checked={value === p.value}
              onChange={(e) => onChange(e.target.value)}
              className="sr-only"
            />
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-sm">{p.title}</span>
              {p.badge && (
                <span className="inline-flex items-center rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-[10px] font-bold">
                  {p.badge}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-primary">
                {p.price}
              </span>
              <span className="text-sm text-muted-foreground">{p.period}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{p.note}</p>
          </label>
        ))}
      </div>

      {foundingAvailable && (
        <p className="text-xs text-muted-foreground">
          Founding pricing is available to the first 100 activated Heapspark
          Business memberships only.
        </p>
      )}
    </div>
  );
}
