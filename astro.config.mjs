import node from "@astrojs/node";
import vercel from "@astrojs/vercel";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "server",
  // Vercel sets VERCEL while it builds. Everywhere else this is an ordinary Node server (npm start).
  // The largest real form (a team of eight) is about 2 KB.
  adapter: process.env.VERCEL ? vercel() : node({ mode: "standalone", bodySizeLimit: 64 * 1024 }),
  // src/middleware.ts does this check with the real host name.
  security: { checkOrigin: false },
  devToolbar: { enabled: false },
  // Keep scripts in files so the Content-Security-Policy can forbid inline ones.
  vite: { build: { assetsInlineLimit: 0 } },
});
