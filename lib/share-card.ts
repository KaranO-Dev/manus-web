import { readFileSync } from "node:fs";
import path from "node:path";

/*
  The share card for the instrument and the pages around it (the privacy policy, the licences): the stage mid-play,
  1200 x 630, with its alt text in app/play/play-card.alt.txt. Read on the server only. A page's openGraph and
  twitter replace the root layout's whole objects, images included, so each page names it again
*/
export const SHARE_CARD = {
  url: "/cards/play.jpg",
  width: 1200,
  height: 630,
  alt: readFileSync(path.join(process.cwd(), "app/play/play-card.alt.txt"), "utf8").trim(),
};
