import { readFileSync } from "node:fs";
import path from "node:path";

/* humans.txt (humanstxt.org): who made MANUS and with what, as karano.me has. Prerendered at build */
export const dynamic = "force-static";

/** The date of the newest release in CHANGELOG.md, as the sitemap reads it */
const RELEASED =
  /^## \[[^\]]+\] — (\d{4}-\d{2}-\d{2})/m.exec(readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf8"))?.[1] ?? "";

const BODY = `/* TEAM */
Design, code and sound: Karan Oroumchi
Contact: hello@karano.me
Site: https://karano.me

/* THANKS */
Hand tracking: Google's MediaPipe Hand Landmarker (Apache License 2.0)
Sounds: rendered with Surge XT, by the Surge Synth Team

/* SITE */
Version: ${process.env.NEXT_PUBLIC_MANUS_VERSION}
Last update: ${RELEASED.replaceAll("-", "/")}
Language: English
Standards: HTML, CSS, TypeScript, WebGL 2, Web Audio API, Web MIDI, WAI-ARIA
Components: Next.js, React, MediaPipe Tasks Vision
Fonts: Mona Sans, Monaspace Xenon and Anybody (SIL Open Font License)
Hosting: Vercel
Licences: https://manus.karano.me/licenses
`;

export function GET() {
  return new Response(BODY, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
