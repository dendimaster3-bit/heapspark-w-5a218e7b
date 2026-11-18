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
    <section className="relative py-12 md:py-20 overflow-hidden bg-gradient-to-b from-primary/15 via-background to-background">
      <div className="container px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-6 md:mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold mb-4 md:mb-6">
            <MauritiusFlag className="w-4 h-2.5 rounded-sm" />
            <span>Mauritius' local directory &amp; growth platform</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-3 md:mb-4">
            Find local businesses Mauritians{" "}
            <span className="text-primary">trust</span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl">
            Real reviews from real customers. Search 17 categories across all 9
            districts, and call or WhatsApp in one tap.
          </p>
        </div>

        {/* Desktop search bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:grid max-w-4xl mx-auto bg-card border rounded-2xl p-2.5 lg:p-3 shadow-lg gap-2 grid-cols-[1fr_auto_auto]"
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
              placeholder="Salon, plumber, dholl puri, mechanic…"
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
            <SelectTrigger className="h-12 w-[180px]">
              <SelectValue placeholder="All of Mauritius" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All of Mauritius</SelectItem>
              {DISTRICTS.map((d) => (
                <SelectItem key={d.slug} value={d.slug}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="submit"
            size="lg"
            className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
          >
            Search
          </Button>
        </form>

        {/* Mobile search bar matching screenshot */}
        <form
          onSubmit={handleSearch}
          className="md:hidden max-w-md mx-auto space-y-3"
        >
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Salon, plumber, dholl puri…"
              className="pl-10 h-12 bg-card border-border rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-12 rounded-xl text-sm font-medium border-border"
              onClick={handleNearMe}
            >
              <LocateFixed className="w-4 h-4 mr-1.5 text-primary" /> Near me
            </Button>
            <Button
              type="submit"
              size="lg"
              className="h-12 rounded-xl text-sm font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Search
            </Button>
          </div>
        </form>

        {/* Popular chips */}
        <div className="flex items-center justify-start md:justify-center gap-2 mt-5 overflow-x-auto no-scrollbar pb-1">
          <span className="text-xs text-muted-foreground font-medium shrink-0">
            Popular:
          </span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              onClick={() =>
                navigate(`/directory?q=${encodeURIComponent(term)}`)
              }
              className="text-xs rounded-full border border-border bg-card px-3.5 py-1.5 hover:border-primary/50 hover:text-primary transition-colors whitespace-nowrap shrink-0"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Trust points */}
        <div className="hidden sm:grid sm:grid-cols-3 gap-3 mt-8 max-w-3xl mx-auto">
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
              className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground justify-center sm:justify-start"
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
