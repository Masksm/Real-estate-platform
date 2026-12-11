import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "yhvfenabotlbowtdjbqa.supabase.co", pathname: "/storage/v1/object/public/property-media/**" }] }
};

export default nextConfig;