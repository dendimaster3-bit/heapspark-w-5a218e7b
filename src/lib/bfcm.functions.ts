import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  getBfcmStatus,
  submitBfcmClaim,
  BFCM_START,
  BFCM_END,
  BFCM_TOTAL_SPOTS,
} from "./bfcm.server";

export const getBfcmStatusFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const status = await getBfcmStatus();
    return {
      ...status,
      start: BFCM_START,
      end: BFCM_END,
      total: BFCM_TOTAL_SPOTS,
    };
  },
);

export const submitBfcmClaimFn = createServerFn({ method: "POST" })
  .validator((data) =>
    z
      .object({
        business_name: z.string().min(2).max(200),
        email: z.string().email(),
        whatsapp: z.string().max(30).optional(),
        referral_code: z.string().max(50).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const res = await submitBfcmClaim(data);
    return res;
  });
