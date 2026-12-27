import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/site";
import "./globals.css";

const display = localFont({ src: "../fonts/rethink-sans-latin-wght-normal.woff2", variable: "--font-rethink", weight: "400 800" });

const title = `${site.name}, ${site.role}`;

export const metadata: Metadata = {
  title,
  description: site.description,
  openGraph: { title, description: site.description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b282d", colorScheme: "dark" };

// If scripts fail or stall, open the page anyway.
const failsafe = `setTimeout(function(){document.documentElement.dataset.ready=""},12000)`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: failsafe }} />
        <noscript>
          <style>{`.loader{display:none!important}.site{opacity:1!important;visibility:visible!important}html{overflow:auto!important}.rise>span{transform:none!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
