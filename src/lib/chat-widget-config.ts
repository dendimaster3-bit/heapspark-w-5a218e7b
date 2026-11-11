// Chat widget integration config.
// All five values come from the integration picker selection and are required.
export const chatWidgetConfig = {
  chatWidgetId: "6af448c0d3e85f5aa2cc6e47",
  locationId: "0EcSh6i97ofu8mXauM0m",
  coreUrl: "https://widgets.leadconnectorhq.com/chat-widget-core/core.esm.js",
  marketplaceUrl: "https://services.leadconnectorhq.com",
  source: "ai-studio-native",
  // chatType is optional; the core governs the runtime active type.
  chatType: "liveChat" as const,
};
