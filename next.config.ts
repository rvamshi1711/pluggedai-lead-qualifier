import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    // Only valid option is ignoreDuringBuilds
    ignoreDuringBuilds: true, // This will ignore linting errors during production builds
    
  },
};

export default nextConfig;
