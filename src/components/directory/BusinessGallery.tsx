import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BusinessGalleryProps {
  businessName: string;
  images: string[];
}

export function BusinessGallery({
  businessName,
  images,
}: BusinessGalleryProps) {
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);

  if (!images || images.length === 0) return null;

  const currentImage =
    activeImageIndex !== null ? images[activeImageIndex] : null;

  const prevImage = () => {
    if (activeImageIndex === null) return;
    setActiveImageIndex(
      activeImageIndex === 0 ? images.length - 1 : activeImageIndex - 1,
    );
  };

  const nextImage = () => {
    if (activeImageIndex === null) return;
    setActiveImageIndex(
      activeImageIndex === images.length - 1 ? 0 : activeImageIndex + 1,
    );
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-xl font-semibold">Client Work & Showcase</h2>
          <p className="text-xs text-muted-foreground">
            Photos, products and work gallery ({images.length})
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {images.map((imgUrl, i) => (
          <button
            type="button"
            key={i}
            onClick={() => setActiveImageIndex(i)}
            className="group relative aspect-square rounded-xl overflow-hidden bg-muted border focus:outline-hidden focus:ring-2 focus:ring-primary"
          >
            <img
              src={imgUrl}
              alt={`${businessName} work ${i + 1}`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium">
              View Photo
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Dialog */}
      <Dialog
        open={activeImageIndex !== null}
        onOpenChange={(open) => !open && setActiveImageIndex(null)}
      >
        <DialogContent className="max-w-4xl p-2 bg-black/95 border-neutral-800 text-white">
          <div className="relative flex flex-col items-center justify-center min-h-[300px] max-h-[85vh]">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveImageIndex(null)}
              className="absolute top-2 right-2 text-white hover:bg-white/20 z-10"
            >
              <X className="w-5 h-5" />
            </Button>

            {currentImage && (
              <img
                src={currentImage}
                alt={`${businessName} full view`}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg"
              />
            )}

            {images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-10 w-10 p-0 rounded-full"
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-10 w-10 p-0 rounded-full"
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
                <div className="text-xs text-neutral-300 mt-2">
                  {(activeImageIndex ?? 0) + 1} / {images.length}
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
