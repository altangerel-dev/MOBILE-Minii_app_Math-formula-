import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath:
    process.env.GITHUB_ACTIONS === "true" ? "/MOBILE-Minii_app_Math-formula-" : undefined,
};

export default nextConfig;
