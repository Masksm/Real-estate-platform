import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Aurelia Estates | International Property", template: "%s | Aurelia Estates" },
  description: "Discover property opportunities and explore published listings with Aurelia Estates.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://example.com")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}