import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: undefined, 
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  experimental: {
    // Increase timeout for API routes
    proxyTimeout: 300000, // 5 minutes
    // Optimize package imports to reduce bundle size
    optimizePackageImports: ["lucide-react", "@radix-ui/react-icons"],
  },
  webpack: (config, { isServer }) => {
    // Fix for node:crypto and other node: imports
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        crypto: false,
        stream: false,
        buffer: false,
        fs: false,
        https: false,
        http: false,
        path: false,
        os: false,
      };
      
      // Externalize pptxgenjs for client-side builds to prevent bundling
      config.externals = config.externals || [];
      config.externals.push({
        'pptxgenjs': 'commonjs pptxgenjs'
      });
    }
    return config;
  },
  async rewrites() {
    const baseUrl = process.env.NEXT_PUBLIC_LLM_BASE_URL ?? "";
    return [
      {
        source: "/api/research/:path*",
        destination: `${baseUrl}/research/:path*`,
      },
      // Add fallback for any other API routes if needed
      {
        source: "/api/:path((?!openmeter-events).*)", // Exclude /api/openmeter-events/*
        destination: `${baseUrl}/:path*`,
      },
    ];
  },
  // Additional config for development
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,OPTIONS,PATCH,DELETE,POST,PUT",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version",
          },
        ],
      },
    ];
  },
};

export default nextConfig;