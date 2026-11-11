/**
 * Homepage hero section: flag badge, H1, search bar (what + district + Near me
 * + Search) with instant autocomplete dropdown, popular search chips, and
 * three trust points.
 */
import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  ShieldCheck,
  Nfc,
  CheckCircle2,
  LocateFixed,
  CornerDownLeft,
} from "lucide-react";
import { DISTRICTS, getCategory, getDistrict } from "@/data/directory";
import { MauritiusFlag, POPULAR_SEARCHES } from "./homepage-shared";
import { useActiveBusinesses } from "@/hooks/use-directory-data";
import { toast } from "sonner";

export function HomepageHero() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("all");
  const [showSuggest, setShowSuggest] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { data: activeRows } = useActiveBusinesses();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (district !== "all") params.set("district", district);
    navigate(`/directory?${params.toString()}`);
  };

  const handleNearMe = () => {
    if (typeof window === "undefined") return;
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported on this device.");
      return;
    }
    toast.info("Finding businesses near you…");
    navigator.geolocation.getCurrentPosition(
      () => navigate(`/directory?near=1`),
      () => navigate(`/directory?near=1`),
      { timeout: 8000 },
    );
  };

  // Instant autocomplete suggestions from cached active businesses.
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !activeRows || activeRows.length === 0) return [];
    const matches = activeRows
      .filter((b) => {
        const name = (b.name ?? "").toLowerCase();
        const cat = getCategory(b.category_slug)?.name?.toLowerCase() ?? "";
        return name.includes(q) || cat.includes(q);
      })
      .slice(0, 6);
    return matches.map((b) => ({
      id: b.id,
      slug: b.slug,
      name: b.name,
      category: getCategory(b.category_slug)?.name ?? "",
      district: getDistrict(b.district_slug)?.name ?? "",
    }));
  }, [query, activeRows]);

  // Close the dropdown on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setShowSuggest(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const pickSuggestion = (slug: string) => {
    setShowSuggest(false);
    setActiveIdx(-1);
    navigate(`/business/${slug}`);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setShowSuggest(true);
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      const s = suggestions[activeIdx];
      if (s) pickSuggestion(s.slug);
    } else if (e.key === "Escape") {
      setShowSuggest(false);
      setActiveIdx(-1);
    }
  };

  return (
    <section className="relative py-16 lg:py-24 overflow-hidden bg-gradient-to-b from-primary/15 via-background to-background">
      <div className="container px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold mb-6">
            <MauritiusFlag className="w-4 h-2.5 rounded-sm" />
            <span>
              Mauritius' local business directory &amp; growth platform
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4">
            Find local businesses Mauritians{" "}
            <span className="text-primary">trust</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            Search businesses, services and professionals across the island.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="max-w-4xl mx-auto bg-card border rounded-2xl p-3 md:p-4 shadow-lg grid gap-3 md:grid-cols-[1fr_auto_auto]"
        >
          <div className="relative" ref={wrapRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggest(true);
                setActiveIdx(-1);
              }}
              onFocus={() => query && setShowSuggest(true)}
              onKeyDown={onInputKeyDown}
              placeholder="Restaurant, plumber, salon, dentist…"
              className="pl-9 h-12"
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={showSuggest && suggestions.length > 0}
              role="combobox"
            />
            {showSuggest && suggestions.length > 0 && (
              <div
                className="absolute z-50 left-0 right-0 mt-1 rounded-lg border bg-card shadow-lg overflow-hidden"
                role="listbox"
              >
                {suggestions.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="option"
                    aria-selected={i === activeIdx}
                    onMouseEnter={() => setActiveIdx(i)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pickSuggestion(s.slug);
                    }}
                    className={`w-full text-left px-3 py-2.5 flex items-center gap-3 transition-colors ${
                      i === activeIdx ? "bg-primary/10" : "hover:bg-muted"
                    }`}
                  >
                    <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      {s.name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">
                        {s.name}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {s.category}
                        {s.district ? ` · ${s.district}` : ""}
                      </div>
                    </div>
                    {i === activeIdx && (
                      <CornerDownLeft className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Select value={district} onValueChange={setDistrict}>
            <SelectTrigger className="h-12 w-full md:w-[180px]">
              <SelectValue placeholder="District" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All districts</SelectItem>
              {DISTRICTS.map((d) => (
                <SelectItem key={d.slug} value={d.slug}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-12"
              onClick={handleNearMe}
            >
              <LocateFixed className="w-4 h-4 mr-1" /> Near me
            </Button>
            <Button type="submit" size="lg" className="h-12 md:px-8">
              <Search className="w-4 h-4 mr-1" /> Search
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
          <span className="text-xs text-muted-foreground font-medium">
            Popular:
          </span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              onClick={() =>
                navigate(`/directory?q=${encodeURIComponent(term)}`)
              }
              className="text-xs rounded-full border border-border bg-card px-3 py-1 hover:border-primary/50 hover:text-primary transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-3 gap-3 mt-8 max-w-3xl mx-auto">
          {[
            {
              icon: ShieldCheck,
              text: "Owners can reply, never delete reviews",
            },
            { icon: Nfc, text: "Verified reviews from in-store NFC/QR stands" },
            { icon: CheckCircle2, text: "Free to search, no sign-up" },
          ].map((t) => (
            <div
              key={t.text}
              className="flex items-center gap-2 text-sm text-muted-foreground justify-center sm:justify-start"
            >
              <t.icon className="w-4 h-4 text-primary shrink-0" />
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
