/**
 * Client hooks for Phase 2B live data: districts, localities, ad products,
 * active ad bookings, service plans, referral code, my referrals.
 * Also a helper to stash a pending payment + token then redirect to /checkout.
 */
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@/lib/router-compat";
import {
  adminGetContactMessages,
  adminGetPartnerApplications,
  adminGetReferrals,
  adminGetServiceOrders,
  createReferralCode,
  getActiveAdBookings,
  getAdProducts,
  getDistricts,
  getLocalities,
  getMyReferralCode,
  getMyReferrals,
  getServicePlans,
  type AdBookingRow,
  type AdProductRow,
  type ContactMessageRow,
  type DistrictRow,
  type LocalityRow,
  type PartnerApplicationRow,
  type ReferralRow,
  type ServicePlanRow,
} from "@/lib/phase2b.functions";

export function useDistricts() {
  const fn = useServerFn(getDistricts);
  return useQuery({
    queryKey: ["districts"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 30,
  });
}
export function useLocalities() {
  const fn = useServerFn(getLocalities);
  return useQuery({
    queryKey: ["localities"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 30,
  });
}
export function useAdProducts() {
  const fn = useServerFn(getAdProducts);
  return useQuery({
    queryKey: ["ad-products"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 10,
  });
}
export function useActiveAdBookings() {
  const fn = useServerFn(getActiveAdBookings);
  return useQuery({
    queryKey: ["ad-bookings", "active"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 2,
  });
}
export function useServicePlans() {
  const fn = useServerFn(getServicePlans);
  return useQuery({
    queryKey: ["service-plans"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 10,
  });
}
export function useMyReferralCode() {
  const fn = useServerFn(getMyReferralCode);
  return useQuery({
    queryKey: ["my-referral-code"],
    queryFn: () => fn(),
    staleTime: 1000 * 60,
  });
}
export function useMyReferrals() {
  const fn = useServerFn(getMyReferrals);
  return useQuery({
    queryKey: ["my-referrals"],
    queryFn: () => fn(),
    staleTime: 1000 * 30,
  });
}
export function useEnsureReferralCode() {
  const fn = useServerFn(createReferralCode);
  return fn;
}

// Admin lead reads
export function useAdminServiceOrders() {
  const fn = useServerFn(adminGetServiceOrders);
  return useQuery({
    queryKey: ["admin", "service-orders"],
    queryFn: () => fn(),
    staleTime: 1000 * 30,
  });
}
export function useAdminPartnerApplications() {
  const fn = useServerFn(adminGetPartnerApplications);
  return useQuery({
    queryKey: ["admin", "partner-applications"],
    queryFn: () => fn(),
    staleTime: 1000 * 30,
  });
}
export function useAdminContactMessages() {
  const fn = useServerFn(adminGetContactMessages);
  return useQuery({
    queryKey: ["admin", "contact-messages"],
    queryFn: () => fn(),
    staleTime: 1000 * 30,
  });
}
export function useAdminReferrals() {
  const fn = useServerFn(adminGetReferrals);
  return useQuery({
    queryKey: ["admin", "referrals"],
    queryFn: () => fn(),
    staleTime: 1000 * 30,
  });
}

/**
 * Stash a pending payment (id + HMAC token) in localStorage and navigate
 * to /checkout. The checkout page's PaymentCheckoutBlock onSuccess calls
 * /api/payments/callback with these values to mark the payment paid.
 */
export function goToCheckout(
  paymentId: string,
  token: string,
  contact: { fullName?: string; email?: string; phone?: string },
) {
  try {
    localStorage.setItem(
      "vibe.pending_payment.v1",
      JSON.stringify({ paymentId, token }),
    );
    if (contact.fullName || contact.email || contact.phone) {
      localStorage.setItem(
        "vibe.checkout.contact_prefill.v1",
        JSON.stringify(contact),
      );
    }
  } catch {
    /* ignore storage errors */
  }
  // navigate via router
  window.location.assign("/checkout");
}

export type {
  AdBookingRow,
  AdProductRow,
  ContactMessageRow,
  DistrictRow,
  LocalityRow,
  PartnerApplicationRow,
  ReferralRow,
  ServicePlanRow,
};
