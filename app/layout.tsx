import type { Metadata, Viewport } from "next";
import { SITE_COLOR, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { CONSOLE_CREDIT } from "@/lib/console-credit";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // A page that sets only a short title gets " · MANUS" after it. A title that already says MANUS uses `absolute`
  title: { default: SITE_TITLE, template: "%s · MANUS" },
  description: SITE_DESCRIPTION,
  formatDetection: { telephone: false, address: false, email: false },
  applicationName: "MANUS",
  // Added to an iPhone's home screen, it opens in its own window under the name MANUS
  appleWebApp: { capable: true, title: "MANUS", statusBarStyle: "default" },
  authors: [{ name: "Karan Oroumchi", url: "https://karano.me" }],
  creator: "Karan Oroumchi",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "MANUS",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: SITE_COLOR,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Who made MANUS, in the browser's console (lib/console-credit.ts) */}
        <script dangerouslySetInnerHTML={{ __html: CONSOLE_CREDIT }} />
      </head>
      <body>
        {children}
        {/* Vercel Web Analytics, with no cookies: page views, and the steps of play that lib/events.ts counts
            as page views of their own, on every page but the privacy policies. Only Vercel serves
            /_vercel/insights, so on a local `next start` its script 404s */}
        <SiteAnalytics />
      </body>
    </html>
  );
}
