import type { Metadata } from "next";
import { ServiceWorker } from "@/components/ServiceWorker";
import { SHARE_CARD } from "@/lib/share-card";
import { PLAY_DESCRIPTION, PLAY_PATH, PLAY_TITLE } from "@/lib/site";
import { playJsonLd } from "@/lib/structured-data";
import { Instrument } from "./instrument";
import "./console.css";

/*
  The instrument. Installed web apps open here (start_url in app/manifest.ts). Its styles (./console.css) and the
  service worker load here only, so every other page stays light. Its share card is the stage mid-play
  (lib/share-card.ts)
*/
export const metadata: Metadata = {
  title: { absolute: PLAY_TITLE },
  description: PLAY_DESCRIPTION,
  alternates: { canonical: PLAY_PATH },
  openGraph: {
    type: "website",
    url: PLAY_PATH,
    siteName: "MANUS",
    title: PLAY_TITLE,
    description: PLAY_DESCRIPTION,
    locale: "en_US",
    images: [SHARE_CARD],
  },
  twitter: {
    card: "summary_large_image",
    title: PLAY_TITLE,
    description: PLAY_DESCRIPTION,
    images: [SHARE_CARD],
  },
};

export default function PlayPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={playJsonLd()} />
      <noscript>
        <p className="noscript-note">MANUS needs JavaScript to play. Turn it on and reload the page.</p>
      </noscript>
      <Instrument />
      <ServiceWorker />
    </>
  );
}
