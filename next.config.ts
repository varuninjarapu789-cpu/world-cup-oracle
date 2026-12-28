import type { NextConfig } from "next";

// The whole app is exported as plain files, so any static host can serve it.
// GitHub Pages serves it from a subfolder, which the deploy workflow passes in.
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default nextConfig;
