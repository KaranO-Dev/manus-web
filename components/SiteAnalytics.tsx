"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";

/**
 * Privacy policies aren't counted: no script on a page whose address ends in /privacy, and no page view for one if
 * the script came in on another page first
 */
const uncounted = (path: string) => path.endsWith("/privacy");

const beforeSend = (event: BeforeSendEvent) => (uncounted(new URL(event.url).pathname) ? null : event);

export function SiteAnalytics() {
  const pathname = usePathname();
  if (uncounted(pathname)) return null;
  return <Analytics beforeSend={beforeSend} />;
}
