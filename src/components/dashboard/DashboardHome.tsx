import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyBusinesses } from "@/lib/directory.functions";
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Store, Clock, ExternalLink, Edit } from "lucide-react";

export function DashboardHome() {
  const fetchMine = useServerFn(getMyBusinesses);

  const { data: businesses, isLoading } = useQuery({
    queryKey: ["my-businesses"],
    queryFn: () => fetchMine(),
  });

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const list = businesses ?? [];

  if (!list.length) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Store className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-xl font-bold mb-1">No businesses listed yet</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
            List your business on Heapspark to get discovered across Mauritius,
            receive your NFC/QR Review Stand and collect customer reviews.
          </p>
          <Button asChild>
            <Link to="/for-businesses">
              <Plus className="w-4 h-4 mr-2" /> List Your Business
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Your Businesses</h1>
          <p className="text-sm text-muted-foreground">
            Manage your listed businesses and check their status.
          </p>
        </div>
        <Button asChild>
          <Link to="/for-businesses">
            <Plus className="w-4 h-4 mr-2" /> Add Business
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((b) => (
          <Card key={b.id} className="overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  {b.logo ? (
                    <img
                      src={b.logo}
                      alt={b.name}
                      className="w-12 h-12 rounded-xl object-cover bg-muted"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl">
                      {b.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-base line-clamp-1">
                      {b.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {b.district_slug} · {b.locality_slug}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                    b.status === "active"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : b.status === "pending"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-red-500/10 text-red-600"
                  }`}
                >
                  {b.status === "pending" ? "Under Review" : b.status}
                </span>
              </div>

              {b.status === "pending" && (
                <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-500/10 p-2.5 rounded-lg mb-3">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>
                    Pending superadmin approval / payment confirmation.
                  </span>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t">
                <Button variant="outline" size="sm" asChild className="flex-1">
                  <Link to="/dashboard/business-profile">
                    <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit Profile
                  </Link>
                </Button>
                {b.status === "active" && (
                  <Button variant="ghost" size="sm" asChild className="flex-1">
                    <Link to={`/business/${b.slug}`} target="_blank">
                      <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> View
                      Public
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
