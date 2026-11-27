import type { Metadata, Viewport } from "next";
import { SITE_COLOR, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import { ServiceWorker } from "@/components/ServiceWorker";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { CONSOLE_CREDIT } from "@/lib/console-credit";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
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
        <noscript>
          <p className="noscript-note">
            MANUS needs JavaScript to play. Turn it on and reload the page.
          </p>
        </noscript>
        {children}
        <ServiceWorker />
        {/* Vercel Web Analytics, with no cookies: page views, and the steps of play that lib/events.ts counts
            as page views of their own, on every page but the apps' privacy policies. Only Vercel serves
            /_vercel/insights, so on a local `next start` its script 404s */}
        <SiteAnalytics />
      </body>
    </html>
  );
}
