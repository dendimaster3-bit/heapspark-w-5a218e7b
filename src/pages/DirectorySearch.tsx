import { useState, useMemo } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEOHead } from "@/components/SEOHead";
import {
  BusinessCard,
  EmptyDirectoryState,
  Breadcrumbs,
} from "@/components/directory/BusinessCard";
import {
  DISTRICTS,
  getCategory,
  getDistrict,
  localityName,
  mapBusinessRow,
} from "@/data/directory";
import { useActiveBusinesses, useCategories } from "@/hooks/use-directory-data";

export default function DirectorySearch() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "all");
  const [district, setDistrict] = useState(params.get("district") || "all");
  const [locality, setLocality] = useState(params.get("locality") || "all");

  const { data: categoriesData } = useCategories();
  const { data: businessRows } = useActiveBusinesses();
  const CATEGORIES = categoriesData ?? [];

  const activeDistrict = DISTRICTS.find((d) => d.slug === district);

  const results = useMemo(() => {
    const all = (businessRows ?? []).map(mapBusinessRow);
    return all.filter((b) => {
      if (category !== "all" && b.category !== category) return false;
      if (district !== "all" && b.district !== district) return false;
      if (locality !== "all" && b.locality !== locality) return false;
      if (query) {
        const q = query.toLowerCase();
        const haystack =
          `${b.name} ${b.description} ${b.category} ${b.locality} ${b.district} ${(b.services || []).join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [businessRows, query, category, district, locality]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (query) next.q = query;
    if (category !== "all") next.category = category;
    if (district !== "all") next.district = district;
    if (locality !== "all") next.locality = locality;
    setParams(next);
  };

  const contextLabel = [
    category !== "all" ? getCategory(category)?.name : null,
    district !== "all"
      ? locality !== "all"
        ? `${localityName(district, locality)}, ${getDistrict(district)?.name}`
        : getDistrict(district)?.name
      : null,
  ]
    .filter(Boolean)
    .join(" — ");

  return (
    <div className="container py-12">
      <SEOHead
        title="Business Directory Mauritius"
        description="Search the Heapspark directory for trusted local businesses, services and professionals across all districts of Mauritius."
        canonical="/directory"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "Directory",
          name: "Heapspark Business Directory",
          url: "https://heapspark.com/directory",
        }}
      />
      <Breadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Directory" }]}
      />

      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          Business Directory
        </h1>
        <p className="text-muted-foreground">
          Search businesses, services and professionals across Mauritius.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="bg-card border rounded-2xl p-4 md:p-6 mb-8 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]"
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Restaurant, plumber, salon, dentist..."
            className="pl-9"
          />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c.slug} value={c.slug}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={district}
          onValueChange={(v) => {
            setDistrict(v);
            setLocality("all");
          }}
        >
          <SelectTrigger className="w-full md:w-[160px]">
            <SelectValue placeholder="District" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Districts</SelectItem>
            {DISTRICTS.map((d) => (
              <SelectItem key={d.slug} value={d.slug}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {activeDistrict && (
          <Select value={locality} onValueChange={setLocality}>
            <SelectTrigger className="w-full md:w-[160px]">
              <SelectValue placeholder="Locality" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Localities</SelectItem>
              {activeDistrict.localities.map((l) => (
                <SelectItem key={l} value={l}>
                  {localityName(activeDistrict.slug, l)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Button type="submit" className="md:col-span-4">
          <Search className="w-4 h-4 mr-2" /> Search Businesses
        </Button>
      </form>

      <p className="text-sm text-muted-foreground mb-6">
        {results.length} business{results.length !== 1 ? "es" : ""} found
      </p>

      {results.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((b) => (
            <BusinessCard key={b.slug} business={b} />
          ))}
        </div>
      ) : (
        <EmptyDirectoryState context={contextLabel || undefined} />
      )}
    </div>
  );
}
