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

const ProductPlate = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <SEOHead
        title="Heapspark Acrylic Review Plate"
        description="Premium acrylic material with QR Code Technology to seamlessly direct customers to your review platforms."
        canonical="/product/heapspark-plate"
        ogImage="https://vibe.filesafe.space/1777481850115067753/attachments/4716af43-394f-4b7e-8774-7e7b1296db8f.jpg"
        schemaJson={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Heapspark Acrylic Review Plate",
          image:
            "https://vibe.filesafe.space/1777481850115067753/attachments/4716af43-394f-4b7e-8774-7e7b1296db8f.jpg",
          description:
            "Premium acrylic material with QR Code Technology to seamlessly direct customers to your review platforms.",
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
                    "https://vibe.filesafe.space/1777481850115067753/attachments/4716af43-394f-4b7e-8774-7e7b1296db8f.jpg",
                    "https://vibe.filesafe.space/1777481850115067753/attachments/635e8e2d-b9ff-417d-a773-cfc834cb4d4f.jpg",
                    "https://vibe.filesafe.space/1777481850115067753/attachments/db915a35-d6c7-4cb1-a8f6-025c7bedaf41.jpg",
                    "https://vibe.filesafe.space/1777481850115067753/attachments/83bdb9ab-e719-4c21-a43b-ae1ba3d5f76d.jpg",
                  ].map((src, index) => (
                    <CarouselItem key={index}>
                      <img
                        src={src}
                        alt={`Acrylic Plate ${index + 1}`}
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
                Heapspark Acrylic Review Plate
              </h1>
              <p className="text-xl text-muted-foreground">
                Premium acrylic material with QR Code Technology to seamlessly
                direct customers to your review platforms.
              </p>

              <ul className="space-y-4 py-6">
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>Premium acrylic material</span>
                </li>
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>QR code technology</span>
                </li>
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>Compatible with all smartphones</span>
                </li>
                <li className="flex items-center gap-3 text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <span>No app required</span>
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
                  Order Acrylic Plate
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

export default ProductPlate;
