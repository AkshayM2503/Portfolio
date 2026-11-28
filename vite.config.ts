// @lovable.dev/vite-tanstack-config already includes the required plugins.
// Do not add them manually.

import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isVercel = !!process.env.VERCEL;

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },

  // Use Vercel's Nitro preset for Vercel deployments.
  // Preserve the existing non-Vercel build behavior.
  nitro: isVercel ? { preset: "vercel" } : true,

  vite: {
    server: { allowedHosts: true },
  },
});