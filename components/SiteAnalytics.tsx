"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";

/**
 * The apps' privacy policies say "no analytics" about the apps, so the pages they are read on aren't counted
 * either: no script on those pages, and no page view for them if the script came in on another page first
 */
const UNCOUNTED = new Set(["/android/privacy", "/apple/privacy"]);

const beforeSend = (event: BeforeSendEvent) => (UNCOUNTED.has(new URL(event.url).pathname) ? null : event);

export function SiteAnalytics() {
  const pathname = usePathname();
  if (UNCOUNTED.has(pathname)) return null;
  return <Analytics beforeSend={beforeSend} />;
}
