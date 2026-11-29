import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@/lib/router-compat";
import { Rocket, ArrowUp, Plus } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getPublicLaunches,
  upvoteLaunchFn,
  unupvoteLaunchFn,
  type PublicLaunch,
  type LaunchTab,
} from "@/lib/launch.functions";
import { getMyBusinesses } from "@/lib/directory.functions";
import { useAuthSession } from "@/hooks/use-auth-session";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { FormPopup, type FormPopupConfig } from "@/components/FormPopup";
import { getMyActivePlan, checkCanUseUser } from "@/lib/features.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/launchpad/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["public-launches", "today"],
      queryFn: () => getPublicLaunches({ data: { tab: "today" } }),
      staleTime: 1000 * 60,
    });
  },
  head: () => ({
    meta: [
      { title: "Launchpad — Mauritius Product Launches | Heapspark" },
      {
        name: "description",
        content:
          "Discover and upvote the newest products and services launching in Mauritius. Today, this week, this month and all time.",
      },
      {
        property: "og:title",
        content: "Launchpad — Mauritius Product Launches | Heapspark",
      },
      {
        property: "og:description",
        content:
          "Discover and upvote the newest products and services launching in Mauritius.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LaunchpadPage,
});

const TABS: { value: LaunchTab; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "all", label: "All time" },
];

function LaunchpadPage() {
  const { session, user } = useAuthSession();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<LaunchTab>("today");
  const [authOpen, setAuthOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [postConfig, setPostConfig] = useState<FormPopupConfig | null>(null);
  const fetchLaunches = useServerFn(getPublicLaunches);
  const fetchMyPlan = useServerFn(getMyActivePlan);
  const fetchCanUse = useServerFn(checkCanUseUser);
  const fetchBusinesses = useServerFn(getMyBusinesses);
  const upvote = useServerFn(upvoteLaunchFn);
  const unupvote = useServerFn(unupvoteLaunchFn);

  const { data: launches, isLoading } = useQuery({
    queryKey: ["public-launches", tab],
    queryFn: () => fetchLaunches({ data: { tab } }),
    staleTime: 1000 * 60,
  });

  const upvoteMutation = useMutation({
    mutationFn: async (launch: PublicLaunch) => {
      if (!session) throw new Error("Please sign in to upvote.");
      if (launch.has_upvoted) {
        return unupvote({ data: { launch_id: launch.id } });
      }
      return upvote({ data: { launch_id: launch.id } });
    },
    onMutate: (launch) => {
      queryClient.setQueryData<PublicLaunch[]>(
        ["public-launches", tab],
        (old) =>
          (old ?? []).map((l) =>
            l.id === launch.id
              ? {
                  ...l,
                  has_upvoted: !l.has_upvoted,
                  upvote_count: l.has_upvoted
                    ? Math.max(l.upvote_count - 1, 0)
                    : l.upvote_count + 1,
                }
              : l,
          ),
      );
    },
    onSuccess: (_d, launch) => {
      queryClient.invalidateQueries({ queryKey: ["public-launches", tab] });
      void launch;
    },
    onError: (e: Error) => {
      if (e.message.includes("sign in")) setAuthOpen(true);
      else toast.error(e.message);
      queryClient.invalidateQueries({ queryKey: ["public-launches", tab] });
    },
  });

  const { data: myPlanData } = useQuery({
    queryKey: ["my-active-plan-launch"],
    queryFn: () => fetchMyPlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const { data: canPostLaunch } = useQuery({
    queryKey: ["can-use-launches"],
    queryFn: () => fetchCanUse({ data: { feature: "launches" } }),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const { data: myBusinesses } = useQuery({
    queryKey: ["my-businesses-launch"],
    queryFn: () => fetchBusinesses(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  const approvedBusinesses = (myBusinesses ?? []).filter(
    (b) => b.status === "active" || b.status === "approved",
  );

  function handleLaunch() {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (approvedBusinesses.length === 0) {
      toast.info(
        "You need to list a business first before launching a product. List your business to get started.",
      );
      window.location.href = "/for-businesses";
      return;
    }
    const plan = myPlanData?.plan ?? "free";
    if (plan === "free") {
      toast.info(
        "Launches are free with a Spark plan (Rs 500/year). List your business to get started.",
      );
      window.location.href = "/for-businesses";
      return;
    }
    if (!canPostLaunch) {
      toast.error("Your plan does not include Launchpad submissions.");
      return;
    }
    setPostConfig({
      formType: "launchpad_submit",
      title: "Launch your product",
      description:
        "Fill in the details below. Our team will review and publish your launch.",
      thankYouMessage:
        "Thanks! We'll review your launch and publish it once approved.",
      fields: [
        {
          name: "name",
          label: "Product name",
          required: true,
          placeholder: "e.g. My new app",
        },
        {
          name: "tagline",
          label: "Tagline",
          required: true,
          placeholder: "A short, catchy line",
        },
        {
          name: "description",
          label: "Description",
          type: "textarea",
          required: true,
          placeholder: "What does your product do?",
        },
        {
          name: "website",
          label: "Website or link",
          type: "text",
          placeholder: "https://",
        },
        {
          name: "contact_email",
          label: "Contact email",
          type: "email",
          required: true,
        },
        {
          name: "contact_whatsapp",
          label: "WhatsApp number",
          type: "tel",
          placeholder: "+230 XXXX XXXX",
        },
      ],
    });
    setPostOpen(true);
  }

  const list = (launches ?? []) as PublicLaunch[];

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-foreground py-10">
      <SEOHead
        title="Launchpad — Mauritius Product Launches | Heapspark"
        description="New local products, services and businesses. Upvote the ones you like."
        canonical="/launchpad"
      />
      <div className="container max-w-4xl px-4 md:px-6">
        {/* Header matching Image 4 */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-orange-400 font-medium mb-3">
            Made in Mauritius
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
                Launchpad
              </h1>
              <p className="text-sm md:text-base text-zinc-400 mt-2">
                New local products, services and businesses. Upvote the ones you
                like.
              </p>
            </div>
            <Button
              onClick={handleLaunch}
              className="bg-[#fc6602] hover:bg-[#e05a02] text-white font-semibold px-5 py-2.5 rounded-lg shrink-0 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Launch yours
            </Button>
          </div>
        </div>

        {/* Time Tabs matching Image 4 */}
        <div className="inline-flex items-center rounded-xl bg-[#121418] border border-zinc-800/80 p-1 mb-6">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`px-4 py-1.5 text-xs sm:text-sm rounded-lg font-semibold transition-colors ${
                tab === t.value
                  ? "bg-[#fc6602] text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Launchpad items list matching Image 4 */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 rounded-full border-2 border-[#fc6602] border-t-transparent animate-spin" />
          </div>
        ) : list.length === 0 ? (
          <div className="bg-[#121418] border border-zinc-800 rounded-2xl p-12 text-center">
            <Rocket className="w-12 h-12 text-zinc-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-white">
              No launches yet
            </h2>
            <p className="text-zinc-400">
              Be the first to launch a product on the Heapspark Launchpad.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((launch, index) => (
              <div
                key={launch.id}
                className="bg-[#121418] border border-zinc-800/90 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 hover:border-zinc-700 transition-all shadow-sm"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  {/* Rank number */}
                  <span className="text-sm font-bold text-zinc-400 w-4 text-center shrink-0">
                    {index + 1}
                  </span>

                  {/* Logo or Initials Avatar */}
                  <div className="w-12 h-12 rounded-xl bg-orange-950/40 border border-orange-500/20 text-[#fc6602] flex items-center justify-center font-bold text-base shrink-0">
                    {launch.logo ? (
                      <img
                        src={launch.logo}
                        alt={launch.name}
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      launch.name.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Text details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/launchpad/${launch.slug}`}
                        className="font-bold text-base text-white hover:text-[#fc6602] transition-colors truncate"
                      >
                        {launch.name}
                      </Link>
                      {launch.business_name && (
                        <span className="text-[11px] font-medium bg-zinc-800/80 text-orange-400/90 px-2.5 py-0.5 rounded-full border border-zinc-800">
                          Heapspark member
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1 line-clamp-1">
                      {launch.tagline}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-1">
                      {launch.maker_name
                        ? `by ${launch.maker_name}`
                        : "Product"}
                    </p>
                  </div>
                </div>

                {/* Orange Upvote Box matching Image 4 */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    upvoteMutation.mutate(launch);
                  }}
                  className={`w-16 h-14 rounded-xl flex flex-col items-center justify-center shrink-0 transition-transform active:scale-95 shadow-sm ${
                    launch.has_upvoted
                      ? "bg-[#e05a02] text-white"
                      : "bg-[#fc6602] hover:bg-[#e05a02] text-white"
                  }`}
                  aria-label="Upvote launch"
                >
                  <ArrowUp className="w-4 h-4 stroke-[3]" />
                  <span className="text-xs font-extrabold mt-0.5">
                    {launch.upvote_count}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-zinc-400 text-center mt-8">
          One upvote per account. Makers can't upvote their own launch. Upvotes
          show in Dashboard &gt; My launches &amp; upvotes.
        </p>

        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
        {postConfig && (
          <FormPopup
            open={postOpen}
            onOpenChange={setPostOpen}
            config={postConfig}
          />
        )}
      </div>
    </div>
  );
}

export default LaunchpadPage;
