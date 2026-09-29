import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // A stray lockfile in the parent dir confuses workspace-root inference.
  turbopack: { root: path.resolve(__dirname) },
  outputFileTracingRoot: path.resolve(__dirname),
  experimental: {
    // Enables React <ViewTransition> integration for route animations.
    viewTransition: true,
  },
};

export default nextConfig;
