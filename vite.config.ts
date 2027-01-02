import { execSync } from "node:child_process";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { VitePWA } from "vite-plugin-pwa";
import { version } from "./package.json";

function readGitCommit(): string {
  try {
    return execSync("git describe --always --dirty", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
  } catch {
    return (
      process.env.CF_PAGES_COMMIT_SHA?.slice(0, 7) ||
      process.env.GITHUB_SHA?.slice(0, 7) ||
      "dev"
    );
  }
}

const gitCommit = readGitCommit();

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_BUILD__: JSON.stringify(gitCommit),
  },
  // Own port so it never clashes with another project's dev server; the
  // devvm reaches it as http://leave-planner.devvm through Caddy.
  server: { port: 5185, strictPort: true, allowedHosts: [".devvm"] },
  plugins: [
    vue(),
    VitePWA({
      // Installed copies check this URL for updates, so it must never change,
      // not even when the version does: a new name would strand them.
      filename: "sw-1.1.0.js",
      registerType: "prompt",
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],
      manifest: {
        name: "Leave Planner",
        short_name: "LeavePlanner",
        description: "Track and plan your leave balance",
        theme_color: "#ffffff",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,json}"],
        globIgnores: ["version.json"],
        cleanupOutdatedCaches: true,
        dontCacheBustURLsMatching: /^assets\//,
      },
    }),
  ],
});
