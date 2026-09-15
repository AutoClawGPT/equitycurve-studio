import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Solana / wallet adapter packages need transpile for ESM/CJS interop
  transpilePackages: [
    "@solana/wallet-adapter-base",
    "@solana/wallet-adapter-react",
    "@solana/wallet-adapter-react-ui",
    "@solana/wallet-adapter-phantom",
    "@solana/wallet-adapter-solflare",
    "@meteora-ag/dynamic-bonding-curve-sdk",
  ],
  webpack: (config) => {
    config.externals = config.externals || [];
    config.resolve = config.resolve || {};
    config.resolve.fallback = {
      ...(config.resolve.fallback || {}),
      fs: false,
      net: false,
      tls: false,
      crypto: false,
    };
    return config;
  },
};

export default nextConfig;
