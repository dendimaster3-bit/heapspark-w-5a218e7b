import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile } from "@/lib/profiles.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Mail, Settings, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/account/profile")({
  head: () => ({
    meta: [
      { title: "My Account | Heapspark" },
      { name: "description", content: "Your Heapspark account profile." },
    ],
  }),
  component: AccountProfile,
});

function AccountProfile() {
  const getProfile = useServerFn(getMyProfile);
  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => getProfile(),
  });

  const name =
    profile?.full_name ||
    (profile?.email ? profile.email.split("@")[0] : "there");

  return (
    <div className="min-h-screen bg-muted/20 py-10 px-4">
      <div className="container max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Account</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your Heapspark profile and settings.
          </p>
        </div>

        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-bold">{name}</h2>
                {profile?.email && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5" /> {profile.email}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t pt-4 space-y-2">
              <Button
                asChild
                variant="outline"
                className="w-full justify-between"
              >
                <Link to="/dashboard/settings">
                  <span className="flex items-center gap-2">
                    <Settings className="w-4 h-4" /> Account settings
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center">
          The customer and business dashboards have been consolidated. Your
          account and all your data are still here.
        </p>
      </div>
    </div>
  );
}
