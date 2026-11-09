import { SEOHead } from "@/components/SEOHead";

export const RefundPolicy = () => {
  return (
    <main className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <SEOHead
        title="Refund Policy — Heapspark"
        description="Read our refund and return policy for Heapspark products and services. We offer a 30-day return window for physical products."
        canonical="https://heapspark.com/refund-policy"
      />
      <div className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-primary">Refund Policy</h1>

        <div className="prose prose-invert max-w-none space-y-8 text-muted-foreground">
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              Heapspark Refund Policy
            </h2>
            <p className="mb-4">Last updated: May 08, 2026</p>
            <p>
              This Refund & Returns Policy applies to physical products
              purchased on{" "}
              <a
                href="https://heapspark.com"
                className="text-primary hover:underline"
              >
                www.heapspark.com
              </a>{" "}
              and sold by Heapspark (the "Company"), including Review Plates and
              Review Stands (the "Products").
            </p>
            <p>
              Paid subscriptions or optional digital services (including
              Heapspark AI) are governed by a separate Cancellation &
              Subscription Policy.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              1) Returns – 30-Day Window
            </h3>
            <p>You may request a return within 30 days of delivery.</p>
            <p>To be eligible for a return:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Your order must be delivered (based on carrier tracking).</li>
              <li>
                Products must be unused, clean, undamaged, and returned in their
                original packaging (including accessories, if any) in resalable
                condition.
              </li>
            </ul>
            <p className="mt-4 italic">
              Return shipping costs are the customer's responsibility unless the
              return is due to a confirmed defect or shipping damage.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              2) Non-Returnable / Non-Refundable Items
            </h3>
            <p>The following are not eligible for return or refund:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Customized or personalized Products (made to your
                specifications).
              </li>
              <li>
                Products that have been configured, activated, or linked to an
                online destination/account/listing (QR/NFC setup, redirect
                links, third-party listing/profile, etc.).
              </li>
              <li>
                Products that are used, damaged after delivery, or returned
                incomplete.
              </li>
              <li>Sale/discounted items, unless required by applicable law.</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              3) Damaged, Defective, or Not Working
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-medium text-foreground mb-2">
                  A) Shipping damage / scratched upon delivery
                </h4>
                <p>
                  If your Product arrives scratched or damaged, you may be
                  eligible for a replacement. You must contact us within 48
                  hours of delivery with your order number and clear photo
                  evidence of the issue.
                </p>
              </div>
              <div>
                <h4 className="text-lg font-medium text-foreground mb-2">
                  B) Product not functioning (QR/NFC issue)
                </h4>
                <p>
                  If the Product does not function properly, please contact us
                  first. In most cases, the issue can be resolved with setup
                  guidance. If, after support troubleshooting, we confirm the
                  Product is defective, we may offer a replacement.
                </p>
                <p>
                  Refunds for technical issues are granted only if a replacement
                  is not feasible and the issue is confirmed by our support
                  team.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              4) How to Request a Return or Refund
            </h3>
            <p>
              To request a return/refund, email us at{" "}
              <span className="text-primary">contact@heapspark.com</span> with:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Order number</li>
              <li>Reason for the request</li>
              <li>Photos/videos if relevant</li>
            </ul>
            <p className="mt-4">
              If your request is approved, we will provide return instructions.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              5) Refund Processing
            </h3>
            <p>If a refund is approved:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>It will be issued to the original payment method.</li>
              <li>
                Processing time is typically 2–7 business days (bank timelines
                may vary).
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              6) Late or Missing Refunds
            </h3>
            <p>If you have not received your refund:</p>
            <ol className="list-decimal pl-6 space-y-2">
              <li>Check your bank account again.</li>
              <li>Contact your card issuer (posting may take time).</li>
              <li>Contact your bank.</li>
            </ol>
            <p className="mt-4">
              If still not received, email{" "}
              <span className="text-primary">contact@heapspark.com</span>.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              7) Contact
            </h3>
            <p>
              For any questions regarding returns or refunds, contact:{" "}
              <span className="text-primary">contact@heapspark.com</span>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
};

export default RefundPolicy;
