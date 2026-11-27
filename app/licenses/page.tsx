import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";

const TITLE = "MANUS: third-party licences";

const DESCRIPTION =
  "The files from other people that manus.karano.me serves, and their licences in full: MediaPipe's hand tracking runtime and model under the Apache License 2.0, and three fonts under the SIL Open Font License 1.1.";

/* A page's openGraph and twitter replace the root layout's whole objects, images included, so the share poster is named again here */
const POSTER = {
  width: 1200,
  height: 630,
  alt: readFileSync(path.join(process.cwd(), "app/opengraph-image.alt.txt"), "utf8").trim(),
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/licenses" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/licenses",
    siteName: "MANUS",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    images: [{ url: "/opengraph-image.jpg", ...POSTER }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/twitter-image.jpg", ...POSTER }],
  },
};

/** Each licence once, by its anchor on this page; the texts are the repo's licenses/ folder, read at build time */
const LICENCES = [
  { id: "apache-2.0", name: "Apache License 2.0", file: "Apache-2.0.txt" },
  { id: "mona-sans-ofl", name: "SIL Open Font License 1.1, Mona Sans", file: "MonaSans-OFL.txt" },
  { id: "monaspace-ofl", name: "SIL Open Font License 1.1, Monaspace", file: "Monaspace-OFL.txt" },
  { id: "anybody-ofl", name: "SIL Open Font License 1.1, Anybody", file: "Anybody-OFL.txt" },
].map((l) => ({ ...l, text: readFileSync(path.join(process.cwd(), "licenses", l.file), "utf8").trim() }));

/* The same list as THIRD_PARTY_NOTICES.md, with where each file is on this site: change both together */
const FILES = [
  {
    what: "MediaPipe Tasks Vision runtime (JavaScript and WebAssembly)",
    where: "/wasm/ and the page's own scripts",
    from: "Google",
    source: "https://github.com/google-ai-edge/mediapipe",
    sourceName: "google-ai-edge/mediapipe",
    licence: "apache-2.0",
  },
  {
    what: "Hand Landmarker model",
    where: "/models/hand_landmarker.task",
    from: "Google",
    source: "https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker",
    sourceName: "MediaPipe models",
    licence: "apache-2.0",
  },
  {
    what: "Mona Sans",
    where: "/fonts/MonaSans-Variable.woff2",
    from: "GitHub",
    source: "https://github.com/github/mona-sans",
    sourceName: "github/mona-sans",
    licence: "mona-sans-ofl",
  },
  {
    what: "Monaspace Xenon",
    where: "/fonts/MonaspaceXenon-Variable.woff2",
    from: "GitHub",
    source: "https://github.com/githubnext/monaspace",
    sourceName: "githubnext/monaspace",
    licence: "monaspace-ofl",
  },
  {
    what: "Anybody",
    where: "/fonts/Anybody-Variable.woff2 and .ttf",
    from: "Etcetera Type Co",
    source: "https://github.com/Etcetera-Type-Co/Anybody",
    sourceName: "Etcetera-Type-Co/Anybody",
    licence: "anybody-ofl",
  },
];

export default function Licences() {
  return (
    <main className="policy">
      <article className="policy-sheet">
        <header className="policy-head">
          <div className="policy-deck">
            <div className="speaker-grille" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} className="speaker-dot" />
              ))}
            </div>
            <span className="brand-badge">LICENCES</span>
            <Link className="policy-home" href="/">
              manus.karano.me
            </Link>
          </div>
          <h1 className="policy-title">Third-party licences</h1>
          <p className="policy-effective">
            MANUS serves these files from other people. Each keeps its own licence, and the full texts are below.
          </p>
        </header>

        <section>
          <h2>What comes from whom</h2>
          <ul>
            {FILES.map((f) => (
              <li key={f.what}>
                {f.what}, at <code>{f.where}</code>: from {f.from} (<a href={f.source}>{f.sourceName}</a>), under the{" "}
                <a href={`#${f.licence}`}>{LICENCES.find((l) => l.id === f.licence)?.name}</a>.
              </li>
            ))}
          </ul>
          <p>
            The sounds in /samples/ were rendered by Karan Oroumchi with{" "}
            <a href="https://surge-synthesizer.github.io/">Surge XT</a>, the open-source synthesizer by the Surge Synth
            Team, from its presets. They are recordings of the synth&apos;s output; no Surge XT code is included.
          </p>
          <p>
            MANUS itself is by Karan Oroumchi, all rights reserved. Its privacy policy is{" "}
            <Link href="/privacy">on its own page</Link>.
          </p>
        </section>

        {LICENCES.map((l) => (
          <section key={l.id} id={l.id}>
            <h2>{l.name}</h2>
            <pre className="policy-licence">{l.text}</pre>
          </section>
        ))}
      </article>
    </main>
  );
}
