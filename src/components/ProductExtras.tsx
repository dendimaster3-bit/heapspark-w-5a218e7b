import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MousePointerClick, Settings, Star } from "lucide-react";

const customers = [
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/689a2ebd5cdebf2b8ab6e594.png",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/69cd26e62a8b888329df87ed.jpg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/69cd26e609326a13a5f4a985.jpg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/69cd26e6f0a8b23386453a15.jpg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/69cd26e6ddd4b41bc86bd55e.jpg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/69cd26e602c31a19cf400d0a.jpg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/6913547396d06a7cfe722349.jpeg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https://assets.cdn.filesafe.space/VuHTGB1ozodtAaoz3WwF/media/69cd26e6600c45347c18ab63.jpg",
];

const faqs = [
  {
    q: "What Types of Links Can I Add?",
    a: "You can easily connect all the platforms that matter to your business.\n✅ Google/FB Reviews – Collect more feedback and boost credibility\n✅ Whatsapp community\n✅ Social Media – Add Instagram, Facebook, TikTok & more to grow your online presence\n✅ Bookings & Contact – Link to WhatsApp, Calendly, email, or your phone number\n✅ Payments – Include MCB Juice, Myt Money, or any checkout system\n📌 Need something custom? Add any link you like—your website, YouTube channel, online store, or a special landing page. It's all up to you!",
  },
  {
    q: "Can I Update My Links Later? How Does It Work?",
    a: "Absolutely! Your All-in-One Plate is fully customizable—even after it's activated. You can edit your links anytime to keep everything up to date.",
  },
  {
    q: "Do I need a Google My Business local listing?",
    a: "A Google Business Listing Is Required to Receive Reviews. If your establishment isn't listed yet, just let our team know—we'll help you get set up in no time.",
  },
  {
    q: "Do my customers need a Google account to write a review?",
    a: "A Google Account Is Required to Leave a Review. The good news? Most smartphone users already have one through Gmail, YouTube, or Google Maps. In fact, 93% of smartphone owners are already signed in with a Google account. You may also registered with your own email address not only Gmail account.",
  },
  {
    q: "Are the Plates, Cards, and Stickers Compatible with All Smartphones?",
    a: "Yes! Over 90% of smartphones support NFC tap functionality, and 100% can scan QR codes—making your links easily accessible to virtually all users.",
  },
  {
    q: "How does contactless technology work?",
    a: "Our Plates Use QR Code Technology. QR codes make it easy for customers to access your business link—just by scanning with their phone's camera. It's the same convenient tech used on menus, payments, and more. And don't worry—your QR code only directs users to your chosen link. It doesn't collect any personal data or information.",
  },
  {
    q: "How long will it take to receive my order?",
    a: "All orders are processed in 24-48h business days.\nDelivery time depends on the destination country:\nMauritius 4-7 days\nRodrigues 7-10 days",
  },
  {
    q: "Want to order in bulk?",
    a: "Have Franchisees and Want to Strengthen Your Brand's Online Reputation?\nWe'd love to help! Reach out to us directly through our contact form—we're ready to support your growth.",
  },
  {
    q: "Want more info?",
    a: "Our team is here to help you, get in touch with us via contact@heapspark.com",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-background">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">How it works</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto relative">
          {/* Connecting lines for desktop */}
          <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-border -z-10" />

          <div className="flex flex-col items-center text-center space-y-4 bg-background">
            <div className="w-24 h-24 rounded-full border-4 border-background bg-primary/10 flex items-center justify-center text-primary mb-4 shadow-xs">
              <MousePointerClick className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold">1. Order your plate</h3>
          </div>

          <div className="flex flex-col items-center text-center space-y-4 bg-background">
            <div className="w-24 h-24 rounded-full border-4 border-background bg-primary/10 flex items-center justify-center text-primary mb-4 shadow-xs">
              <Settings className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold">2. We setup and deliver</h3>
          </div>

          <div className="flex flex-col items-center text-center space-y-4 bg-background">
            <div className="w-24 h-24 rounded-full border-4 border-background bg-primary/10 flex items-center justify-center text-primary mb-4 shadow-xs">
              <Star className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold">3. Start collecting reviews</h3>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProductExtras() {
  return (
    <>
      {/* Customers Section */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="text-center mb-16">
            <div className="inline-flex items-center rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-sm font-medium mb-6">
              Our Customers
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              Trusted by Local Businesses
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {customers.map((src, i) => (
              <div
                key={i}
                className="aspect-square bg-white rounded-xl overflow-hidden shadow-xs flex items-center justify-center p-4"
              >
                <img
                  src={src}
                  alt={`Customer ${i + 1}`}
                  className="w-full h-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-muted/30">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium mb-6 text-primary border-primary/20 bg-primary/10">
              Frequently Asked Questions
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Your Questions, Answered Clearly
            </h2>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full space-y-4">
              {faqs.map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`item-${i}`}
                  className="bg-card px-6 rounded-lg border"
                >
                  <AccordionTrigger className="text-left font-semibold hover:no-underline py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground whitespace-pre-wrap leading-relaxed pb-6">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </>
  );
}
