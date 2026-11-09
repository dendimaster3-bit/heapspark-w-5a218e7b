import { defineConfig, type LeadConnectorViteTanstackOptions } from "@leadconnector/vite-tanstack-config";

const config: LeadConnectorViteTanstackOptions = {
  devServerBridge: { errorCollector: false },
  vite: {
    server: {
      host: "::",
      port: 8080,
      allowedHosts: [".modal.host"],
      hmr: { timeout: 30000, overlay: false },
    },
  },
  tanstackStart: {
    server: { entry: "server" },
  },
};

export default defineConfig(config);
