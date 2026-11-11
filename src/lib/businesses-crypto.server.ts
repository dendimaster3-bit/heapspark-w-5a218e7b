/**
 * Server-only crypto helpers for payment callback tokens.
 * Kept in a .server.ts module so `node:crypto` never reaches the client
 * bundle (it's imported transitively by businesses.functions.ts, which
 * client pages import for the createBusiness server fn).
 */
import { createHmac, timingSafeEqual } from "node:crypto";

/** Build an HMAC-SHA256 token for a payment id. */
export function makeCallbackToken(paymentId: string): string | null {
  const secret = process.env.PAYMENT_CALLBACK_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update(paymentId).digest("hex");
}

/** Constant-time token verification (used by the /api/payments/callback route). */
export function verifyCallbackToken(paymentId: string, token: string): boolean {
  const secret = process.env.PAYMENT_CALLBACK_SECRET;
  if (!secret) return false;
  const expected = makeCallbackToken(paymentId);
  if (!expected) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
