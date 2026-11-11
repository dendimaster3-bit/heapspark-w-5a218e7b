/**
 * For business owners band: headline "Get found. Get reviewed. Grow.", 5
 * benefit cards, the stand photo, CTAs, the founding banner with live counter,
 * and the four plans with a Monthly/Yearly switch (prices from settings).
 */
import { Link } from "@/lib/router-compat";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FourPlanCards } from "@/components/FourPlanCards";
import {
  Globe,
  PackageCheck,
  Sparkles,
  Briefcase,
  Tag,
  Rocket,
} from "lucide-react";

export function HomepageForBusinesses({
  foundingSpots,
  slotsLeft,
}: {
  foundingSpots: number;
  slotsLeft: number;
}) {
  const isFoundingAvailable = slotsLeft > 0;

  return (
    <section id="for-businesses" className="py-16 bg-muted/30">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">
            Get found. Get reviewed. Grow.
          </h2>
          <p className="text-muted-foreground">
            Everything you need to get discovered and grow on Heapspark.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 max-w-5xl mx-auto mb-10">
          {[
            { icon: Globe, text: "Business profile" },
            { icon: PackageCheck, text: "Review stand" },
            { icon: Sparkles, text: "Review showcase" },
            { icon: Briefcase, text: "Unlimited jobs" },
            { icon: Tag, text: "Ads, Launchpad & Smart Website" },
          ].map((b) => (
            <Card key={b.text} className="text-center">
              <CardContent className="p-4 flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <b.icon className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium">{b.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Review hardware showcase: 3 options (Orange Plate, Black Plate, NFC Stand) */}
        <div className="max-w-4xl mx-auto mb-10">
          <div className="rounded-2xl overflow-hidden bg-card border p-6 md:p-8">
            <div className="text-center max-w-xl mx-auto mb-6">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Included with Basic membership
              </span>
              <h3 className="text-xl md:text-2xl font-bold mt-1">
                Your In-Store Review Hardware
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                Choose between the QR Code Plate (Orange or Black) or the NFC
                Tap Stand when you list your business.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/30 border">
                <div className="h-44 w-full flex items-center justify-center p-2">
                  <img
                    src="https://vibe.filesafe.space/1794246272879492560/attachments/5bb408ec-a9c8-4c3f-9126-e49e7946eb70.png"
                    alt="QR Code Plate - Orange"
                    className="max-h-40 object-contain drop-shadow-md"
                    loading="lazy"
                  />
                </div>
                <span className="font-semibold text-sm mt-2">
                  QR Plate · Orange
                </span>
                <span className="text-xs text-muted-foreground">
                  Acrylic table or wall plate
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/30 border">
                <div className="h-44 w-full flex items-center justify-center p-2">
                  <img
                    src="https://vibe.filesafe.space/1794246272879492560/attachments/d09e705c-2378-4660-81a4-ed2baac56d47.png"
                    alt="QR Code Plate - Black"
                    className="max-h-40 object-contain drop-shadow-md"
                    loading="lazy"
                  />
                </div>
                <span className="font-semibold text-sm mt-2">
                  QR Plate · Black
                </span>
                <span className="text-xs text-muted-foreground">
                  Acrylic table or wall plate
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-3 rounded-xl bg-muted/30 border">
                <div className="h-44 w-full flex items-center justify-center p-2">
                  <img
                    src="https://vibe.filesafe.space/1794246272879492560/attachments/23ea5150-2a3e-4d5a-b303-9a2ee1802ea7.png"
                    alt="NFC Review Stand"
                    className="max-h-40 object-contain drop-shadow-md"
                    loading="lazy"
                  />
                </div>
                <span className="font-semibold text-sm mt-2">
                  NFC Review Stand
                </span>
                <span className="text-xs text-muted-foreground">
                  Tap with phone or scan QR
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Founding banner */}
        {isFoundingAvailable && (
          <div className="max-w-3xl mx-auto mb-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-bold">
              <Rocket className="w-4 h-4" />
              {slotsLeft} of {foundingSpots} founding spots left
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Lock Rs 250/month for life. Available to the first {foundingSpots}{" "}
              Basic members.
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
          <Button size="lg" asChild>
            <Link to="/for-businesses">List your business free</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/for-businesses#plans">Compare all plans</Link>
          </Button>
        </div>

        {/* Four plans with monthly/yearly switch */}
        <div id="plans">
          <FourPlanCards />
        </div>
      </div>
    </section>
  );
}
