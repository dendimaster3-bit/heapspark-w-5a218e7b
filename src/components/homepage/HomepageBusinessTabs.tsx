/**
 * Businesses on Heapspark: tabs for Featured / Top rated / Newest, with fill
 * logic so the homepage never shows an empty state (if a tab has fewer than 4,
 * it is filled from the other tab).
 *
 * - Featured: businesses the superadmin has marked as featured (is_featured).
 * - Top rated: by rating then review count.
 * - Newest: by createdAt descending.
 */
import { useState, useMemo } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  BusinessCard,
  EmptyDirectoryState,
} from "@/components/directory/BusinessCard";
import { Link } from "@/lib/router-compat";
import type { Business } from "@/data/directory";
import { ArrowRight, Phone, ExternalLink } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/data/directory";

type BizTab = "featured" | "top" | "new";

export function HomepageBusinessTabs({
  featured,
  allBusinesses,
}: {
  featured: Business[];
  allBusinesses: Business[];
}) {
  const [tab, setTab] = useState<BizTab>("new");

  const featuredList = useMemo(() => {
    const seen = new Set(featured.map((b) => b.slug));
    const extra = allBusinesses.filter(
      (b) => b.isFeatured && !seen.has(b.slug),
    );
    return [...featured, ...extra].slice(0, 4);
  }, [featured, allBusinesses]);

  const topRatedList = useMemo(() => {
    return [...allBusinesses]
      .filter((b) => (b.rating ?? 0) > 0 || (b.reviewCount ?? 0) > 0)
      .sort(
        (a, b) =>
          (b.rating ?? 0) - (a.rating ?? 0) ||
          (b.reviewCount ?? 0) - (a.reviewCount ?? 0),
      )
      .slice(0, 4);
  }, [allBusinesses]);

  const newestList = useMemo(
    () =>
      [...allBusinesses]
        .sort((a, b) => {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tb - ta;
        })
        .slice(0, 4),
    [allBusinesses],
  );

  const lists: Record<BizTab, Business[]> = {
    featured: featuredList,
    top: topRatedList.length > 0 ? topRatedList : newestList,
    new: newestList,
  };

  const displayList = useMemo(() => {
    const current = lists[tab];
    if (current && current.length >= 3) return current.slice(0, 4);
    const fallbacks = [...newestList, ...featuredList].filter(
      (b, idx, arr) => arr.findIndex((x) => x.slug === b.slug) === idx,
    );
    return (
      current && current.length > 0 ? [...current, ...fallbacks] : fallbacks
    )
      .filter((b, idx, arr) => arr.findIndex((x) => x.slug === b.slug) === idx)
      .slice(0, 4);
  }, [tab, lists, newestList, featuredList]);

  return (
    <section className="py-10 md:py-16">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
          <div>
            <h2 className="text-xl md:text-3xl font-extrabold tracking-tight">
              Businesses on Heapspark
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
              Call, WhatsApp or read reviews before you go.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-lg bg-card border p-1 text-xs">
              <button
                type="button"
                onClick={() => setTab("featured")}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  tab === "featured"
                    ? "bg-muted text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Featured
              </button>
              <button
                type="button"
                onClick={() => setTab("top")}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  tab === "top"
                    ? "bg-muted text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Top rated
              </button>
              <button
                type="button"
                onClick={() => setTab("new")}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  tab === "new"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Newest
              </button>
            </div>

            <Link
              to="/directory"
              className="text-xs md:text-sm text-primary hover:underline font-semibold hidden sm:flex items-center gap-1 shrink-0"
            >
              Open directory →
            </Link>
          </div>
        </div>

        {displayList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayList.map((b) => {
              const initials =
                b.name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase() || "HS";

              const telUrl = buildTelUrl(b.phone);
              const waUrl = buildWhatsAppUrl(b.whatsapp || b.phone);

              return (
                <div
                  key={b.slug}
                  className="bg-card border border-border rounded-2xl p-4 flex flex-col justify-between hover:border-primary/50 transition-all shadow-sm"
                >
                  <div>
                    <div className="text-[11px] text-muted-foreground font-medium mb-3 truncate">
                      {b.category}
                    </div>

                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-orange-950/40 border border-orange-500/20 text-orange-500 font-extrabold text-base flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/business/${b.slug}`}
                          className="font-bold text-sm hover:text-primary transition-colors line-clamp-1"
                        >
                          {b.name}
                        </Link>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {b.locality ? `${b.locality}, ` : ""}
                          {b.district}
                        </p>
                      </div>
                    </div>

                    <div className="mb-3">
                      {(b.rating ?? 0) > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-orange-500 text-xs">★★★★★</span>
                          <span className="text-xs font-bold">
                            {(b.rating ?? 5).toFixed(1)}
                          </span>
                          {b.reviewCount ? (
                            <span className="text-[11px] text-muted-foreground">
                              ({b.reviewCount})
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <p className="text-[11px] text-muted-foreground">
                          New on Heapspark · be the first to review
                        </p>
                      )}
                    </div>

                    {b.description ? (
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
                        {b.description}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-border/50">
                    {telUrl ? (
                      <a
                        href={telUrl}
                        className="h-8 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium flex items-center justify-center transition-colors"
                      >
                        Call
                      </a>
                    ) : (
                      <button
                        disabled
                        className="h-8 rounded-lg border border-border/50 bg-card text-muted-foreground/50 text-xs font-medium flex items-center justify-center"
                      >
                        Call
                      </button>
                    )}
                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-8 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium flex items-center justify-center transition-colors"
                      >
                        WhatsApp
                      </a>
                    ) : (
                      <button
                        disabled
                        className="h-8 rounded-lg border border-border/50 bg-card text-muted-foreground/50 text-xs font-medium flex items-center justify-center"
                      >
                        WhatsApp
                      </button>
                    )}
                    <Link
                      to={`/business/${b.slug}`}
                      className="h-8 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold flex items-center justify-center transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyDirectoryState />
        )}
      </div>
    </section>
  );
}
