import { createServerFn } from "@tanstack/react-start";
import type {
  PartnerApplicationInput,
  BarterDealInput,
} from "./partner.types";
import {
  getPartnerProgramOverviewServer,
  submitPartnerApplicationServer,
  submitBarterDealServer,
} from "./partner.server";

export const getPartnerProgramOverview = createServerFn({ method: "GET" }).handler(
  async () => {
    return getPartnerProgramOverviewServer();
  },
);

export const submitPartnerApplication = createServerFn({ method: "POST" })
  .validator(
    (d: unknown) => d as PartnerApplicationInput & { userId?: string | null },
  )
  .handler(async ({ data }) => {
    const { userId, ...input } = data;
    return submitPartnerApplicationServer(input, userId ?? null);
  });

export const submitBarterDeal = createServerFn({ method: "POST" })
  .validator(
    (d: unknown) => d as BarterDealInput & { userId?: string | null },
  )
  .handler(async ({ data }) => {
    const { userId, ...input } = data;
    return submitBarterDealServer(input, userId ?? null);
  });
