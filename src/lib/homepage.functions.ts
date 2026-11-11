/**
 * Homepage aggregation server functions (thin wrappers).
 * Safe to import from client code (route loaders + components).
 */
import { createServerFn } from "@tanstack/react-start";
import {
  fetchHomepageData,
  type HomepageData,
  type HomepageReview,
  type HomepageJob,
  type HomepageSale,
  type HomepageLaunch,
} from "./homepage.server";

export type {
  HomepageData,
  HomepageReview,
  HomepageJob,
  HomepageSale,
  HomepageLaunch,
};

/** All homepage aggregate data in one call (public). */
export const getHomepageData = createServerFn({ method: "GET" }).handler(
  async () => fetchHomepageData(),
);
