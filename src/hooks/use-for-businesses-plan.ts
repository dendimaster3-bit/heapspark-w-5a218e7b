import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyActivePlan } from "@/lib/features.functions";
import { useAuthSession } from "@/hooks/use-auth-session";

/**
 * Manages the membership plan state for the /for-businesses page.
 * Auto-selects the signed-in user's current active plan (e.g. Blaze)
 * unless they manually override it by clicking a plan card or using
 * a ?plan= URL param.
 */
export function useForBusinessesPlan(initial = "spark-monthly") {
  const { user } = useAuthSession();
  const [plan, setPlan] = useState(initial);
  const [userChosePlan, setUserChosePlan] = useState(false);

  const fetchMyPlan = useServerFn(getMyActivePlan);
  const { data: myActivePlan } = useQuery({
    queryKey: ["my-active-plan-forbusinesses"],
    queryFn: () => fetchMyPlan(),
    enabled: !!user,
    staleTime: 1000 * 30,
  });

  useEffect(() => {
    if (userChosePlan) return;
    if (myActivePlan?.hasBusiness && myActivePlan.plan !== "free") {
      const currentCycle = plan.endsWith("yearly") ? "yearly" : "monthly";
      setPlan(`${myActivePlan.plan}-${currentCycle}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myActivePlan, userChosePlan]);

  const choosePlan = (p: string, cycle?: string) => {
    setUserChosePlan(true);
    setPlan(p);
  };

  const setPlanFromUrl = (p: string) => {
    setPlan(p);
    setUserChosePlan(true);
  };

  return {
    plan,
    setPlan,
    choosePlan,
    setPlanFromUrl,
    myActivePlan,
  };
}
