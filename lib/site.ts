/*
  The app's facts: its address, names, descriptions and dates, read by the pages, the manifest and the structured
  data. Safe for client components too: nothing here is secret or large
*/

export const SITE_URL = "https://manus.karano.me";

export const SITE_TITLE = "MANUS: pinch the light to play";

export const SITE_DESCRIPTION =
  "A hand-tracked laser-harp synth that runs in your browser. Play it with your webcam or a mouse. Camera frames stay on your device.";

export const SITE_COLOR = "#111113";

/** Where the instrument plays. Installed web apps open here (app/manifest.ts) */
export const PLAY_PATH = "/play";

/** The instrument's tab and share title, and its description for search */
export const PLAY_TITLE = "Play MANUS in your browser";

export const PLAY_DESCRIPTION =
  "Play the MANUS laser harp in your browser: pinch the beams through your webcam, or use a mouse, touch or the keys. Camera frames stay on your device.";

/** The author's node in the structured data, on karano.me, so search ties MANUS to the same person */
export const AUTHOR_PERSON_ID = "https://karano.me/#person";

/** MANUS's own node in the structured data, the one every page about it points to */
export const APP_ID = `${SITE_URL}/#app`;

/** The day the privacy policy (/privacy) last changed: its date in the structured data. Change it with the text */
export const SITE_PRIVACY_UPDATED = "2026-12-08";

/** The day the licences page (/licenses) last changed. Change it with THIRD_PARTY_NOTICES.md */
export const LICENSES_UPDATED = "2026-11-26";

/** A JSON-LD script body, with < escaped so no string in it can close the script tag */
export function jsonLd(data: Record<string, unknown>) {
  return { __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") };
}
