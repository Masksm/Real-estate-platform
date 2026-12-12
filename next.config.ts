import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { remotePatterns: [\n    { protocol: "https", hostname: "yhvfenabotlbowtdjbqa.supabase.co", pathname: "/storage/v1/object/public/property-media/**" },\n    { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" }\n  ] }
};

export default nextConfig;