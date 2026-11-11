/**
 * Hero search bar: what + district (incl. "Near me") + Search button,
 * with "Popular:" chips below.
 */
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, MapPin } from "lucide-react";

export const POPULAR_SEARCHES = [
  "Restaurants",
  "Plumbers",
  "Salon",
  "Gym",
  "Bakery",
  "Car repair",
];

export function HeroSearch({
  districts,
}: {
  districts: { slug: string; name: string }[];
}) {
  const navigate = useNavigate();
  const [what, setWhat] = useState("");
  const [district, setDistrict] = useState<string>("all");

  const search = (q?: string) => {
    const term = (q ?? what).trim();
    const params = new URLSearchParams();
    if (term) params.set("q", term);
    if (district && district !== "all") params.set("district", district);
    navigate({
      to: "/directory",
      search: Object.fromEntries(params.entries()),
    } as never);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        className="flex flex-col sm:flex-row gap-2 p-2 rounded-xl bg-card border shadow-lg"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <div className="flex-1 flex items-center gap-2 px-3 rounded-lg bg-background">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            value={what}
            onChange={(e) => setWhat(e.target.value)}
            placeholder="What are you looking for?"
            className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
            aria-label="What are you looking for?"
          />
        </div>
        <div className="flex items-center gap-1 px-3 rounded-lg bg-background border-t sm:border-t-0 sm:border-l">
          <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
          <Select value={district} onValueChange={setDistrict}>
            <SelectTrigger className="border-0 bg-transparent shadow-none focus:ring-0 w-[130px]">
              <SelectValue placeholder="District" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All districts</SelectItem>
              <SelectItem value="near">Near me</SelectItem>
              {districts.map((d) => (
                <SelectItem key={d.slug} value={d.slug}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="shrink-0">
          Search
        </Button>
      </form>
      <div className="flex items-center gap-2 mt-3 flex-wrap justify-center">
        <span className="text-xs text-muted-foreground">Popular:</span>
        {POPULAR_SEARCHES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => search(term)}
            className="text-xs px-3 py-1 rounded-full bg-card border hover:border-primary hover:text-primary transition-colors"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
