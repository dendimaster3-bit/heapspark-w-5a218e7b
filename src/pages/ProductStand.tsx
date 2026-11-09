import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { ProductExtras, HowItWorks } from "@/components/ProductExtras";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import { SEOHead } from "@/components/SEOHead";

const ProductStand = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead
        title="Heapspark PVC Review Stand"
        description="Durable PVC material with QR Code & NFC Technology for tap or scan functionality."
        canonical="/product/heapspark-stand"
        ogImage="https://vibe.filesafe.space/1777481850115067753/attachments/5fe2d688-83eb-47b9-987d-799efe8ca54e.jpg"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Heapspark PVC Review Stand",
          image:
            "https://vibe.filesafe.space/1777481850115067753/attachments/5fe2d688-83eb-47b9-987d-799efe8ca54e.jpg",
          description:
            "Durable PVC material with QR Code & NFC Technology for tap or scan functionality.",
          brand: {
            "@type": "Brand",
            name: "Heapspark",
          },
        }}
      />
      <div className="container py-24">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="flex justify-center px-8">
              <Carousel className="w-full max-w-md">
                <CarouselContent>
                  {[
                    "https://vibe.filesafe.space/1777481850115067753/attachments/5fe2d688-83eb-47b9-987d-799efe8ca54e.jpg",
                    "https://vibe.filesafe.space/1777481850115067753/attachments/dfd0b8e4-1539-48a2-8207-1040658cb97b.jpg",
                    "https://vibe.filesafe.space/1777481850115067753/attachments/48e77be1-49b4-46b8-bce2-de3e44dd6791.jpg",
                    "https://vibe.filesafe.space/1777481850115067753/attachments/8bb2d309-7426-4722-8590-dfa00842be16.jpg",
                    "https://vibe.filesafe.space/1777481850115067753/attachments/a136d243-c803-412e-bfd3-70af282a6bcd.jpg",
                  ].map((src, index) => (
                    <CarouselItem key={index}>
                      <img
                        src={src}
                        alt={`PVC Stand ${index + 1}`}
                        className="w-full rounded-2xl shadow-xl object-cover aspect-square"
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
            </div>
            <div className="space-y-6">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Heapspark PVC Review Stand
              </h1>
              <p className="text-xl text-muted-foreground">
                Durable PVC material with QR Code & NFC Technology for tap or
                scan functionality.
              </p>

              <ul className="space-y-4 py-6">
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>Durable PVC material</span>
                </li>
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>QR code + NFC technology</span>
                </li>
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>Tap or scan functionality</span>
                </li>
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>Premium user experience</span>
                </li>
              </ul>

              <Button
                size="lg"
                className="w-full sm:w-auto text-lg h-14 px-8"
                asChild
              >
                <a
                  href="https://wa.me/23058957813"
                  target="_blank"
                  rel="noreferrer"
                >
                  Order PVC Stand
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <HowItWorks />
      <ProductExtras />
    </div>
  );
};

export default ProductStand;
