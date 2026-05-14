import type { NextConfig } from "next";

const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "utfs.io" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  // ESLint runs in CI via `npm run lint`. TS runs via `npm run typecheck`.
  // Disabled during `next build` because deep Prisma generic instantiations
  // sometimes blow the type-checker's stack on full builds. Keep them as
  // separate quality gates, not build-blocking.
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-tabs",
      "@radix-ui/react-popover",
      "recharts",
      "date-fns",
      "@tiptap/react",
      "@tiptap/starter-kit",
    ],
    // ── FIX: Static-state-needs-refresh bug ──
    // Next.js 15's default Router Cache aggressively caches navigated pages.
    // Setting dynamic=0 forces fresh data on every navigation, which is what
    // a real-time app like this needs. Static pages still cache for 30s.
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
  webpack: (config) => {
    config.optimization.splitChunks = {
      chunks: "all",
      cacheGroups: {
        sprint: { test: /[\\/]sprint[\\/]/, name: "sprint", priority: 10 },
        recharts: {
          test: /[\\/]node_modules[\\/]recharts[\\/]/,
          name: "recharts",
          priority: 20,
        },
        radix: {
          test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
          name: "radix",
          priority: 20,
        },
        tiptap: {
          test: /[\\/]node_modules[\\/]@tiptap[\\/]/,
          name: "tiptap",
          priority: 20,
        },
        framer: {
          test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
          name: "framer",
          priority: 20,
        },
      },
    };
    return config;
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  poweredByHeader: false,
  // Strict mode double-renders client components in dev to surface effect
  // cleanup bugs. Useful but adds latency. Keep ON in production builds,
  // OFF in dev to keep iteration loop snappy.
  reactStrictMode: process.env.NODE_ENV === "production",
};

export default withBundleAnalyzer(nextConfig);
