import { APP_ID, AUTHOR_PERSON_ID, PLAY_PATH, SITE_DESCRIPTION, SITE_URL, jsonLd } from "./site";
import { SHARE_CARD } from "./share-card";

/*
  The app's structured data: the website and the web app, tied together and to their author by @id, so every page
  that mentions MANUS (the instrument, the privacy policy) points at the same node
*/

export const WEBSITE_ID = `${SITE_URL}/#website`;

export const AUTHOR = { "@id": AUTHOR_PERSON_ID };

/** The pictures of the installable app, for the WebApplication's `screenshot` */
const PWA_SCREENSHOTS = [`${SITE_URL}/pwa/screen-wide.webp`, `${SITE_URL}/pwa/screen-narrow.webp`];

export function website() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "MANUS",
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    publisher: AUTHOR,
    author: AUTHOR,
  };
}

/** The instrument as a WebApplication. `sameAs` lists more pages about the same app, after its case study on karano.me */
export function webApplication(sameAs: readonly string[] = []) {
  return {
    "@type": "WebApplication",
    "@id": APP_ID,
    name: "MANUS",
    url: `${SITE_URL}${PLAY_PATH}`,
    isPartOf: { "@id": WEBSITE_ID },
    sameAs: ["https://karano.me/work/manus", ...sameAs],
    description: SITE_DESCRIPTION,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any (in a web browser)",
    browserRequirements:
      "Requires JavaScript and WebGL 2. A webcam is needed for hand tracking. A mouse and keys work without one.",
    softwareVersion: process.env.NEXT_PUBLIC_MANUS_VERSION,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    image: `${SITE_URL}${SHARE_CARD.url}`,
    screenshot: PWA_SCREENSHOTS,
    author: { "@type": "Person", "@id": AUTHOR_PERSON_ID, name: "Karan Oroumchi", url: "https://karano.me" },
  };
}

/** The instrument page's structured data: the WebApplication node, linked to the website by @id */
export function playJsonLd() {
  return jsonLd({ ...webApplication() });
}
