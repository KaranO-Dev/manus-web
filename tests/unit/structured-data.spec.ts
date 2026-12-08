import { expect, test } from "@playwright/test";
import { playJsonLd, webApplication, website } from "../../lib/structured-data";

// Runs in Node: the app's structured data, tied together and to its author by @id

test("the website and the web app are tied together and to the author", () => {
  expect(website()).toMatchObject({
    "@id": "https://manus.karano.me/#website",
    url: "https://manus.karano.me",
    name: "MANUS",
    inLanguage: "en",
    publisher: { "@id": "https://karano.me/#person" },
    author: { "@id": "https://karano.me/#person" },
  });
  const app = webApplication();
  expect(app).toMatchObject({
    "@id": "https://manus.karano.me/#app",
    url: "https://manus.karano.me/play",
    isPartOf: { "@id": "https://manus.karano.me/#website" },
    offers: { price: "0" },
    image: "https://manus.karano.me/cards/play.jpg",
  });
  expect(app.sameAs).toEqual(["https://karano.me/work/manus"]);
  expect(webApplication(["https://example.com/manus"]).sameAs).toEqual([
    "https://karano.me/work/manus",
    "https://example.com/manus",
  ]);
  expect(app.screenshot).toEqual([
    "https://manus.karano.me/pwa/screen-wide.webp",
    "https://manus.karano.me/pwa/screen-narrow.webp",
  ]);
  expect(JSON.stringify(app)).not.toMatch(/aggregateRating|review/i);
});

test("the instrument's markup is the web app, linked to the website", () => {
  const ld = JSON.parse(playJsonLd().__html);
  expect(ld).toMatchObject({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": "https://manus.karano.me/#app",
    isPartOf: { "@id": "https://manus.karano.me/#website" },
  });
  expect(playJsonLd().__html).not.toContain("<");
});
