import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { APPLE_PRIVACY_UPDATED, APP_ID, AUTHOR_PERSON_ID, SITE_URL, jsonLd } from "@/lib/site";

const TITLE = "MANUS for iPhone, iPad and Mac: privacy policy";

const DESCRIPTION =
  "MANUS for iPhone, iPad and Mac makes no network connections and collects no data: no account, no ads, no analytics and no tracking. The hand model runs on your device, and camera frames are never saved or uploaded.";

/* A page's openGraph and twitter replace the root layout's whole objects, images included, so the share poster is named again here */
const POSTER = {
  width: 1200,
  height: 630,
  alt: readFileSync(path.join(process.cwd(), "app/opengraph-image.alt.txt"), "utf8").trim(),
};

/* The policy the Apple apps' App Store listing links to. Its text is the same as docs/privacy-policy-apple.md in the manus-android repo, so change both together */
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/apple/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/apple/privacy",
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

export default function ApplePrivacyPolicy() {
  return (
    <main className="policy">
      {/* A page about MANUS, by its @id; the app's own markup is on the home page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "WebPage",
          "@id": `${SITE_URL}/apple/privacy`,
          url: `${SITE_URL}/apple/privacy`,
          name: TITLE,
          description: DESCRIPTION,
          dateModified: APPLE_PRIVACY_UPDATED,
          about: { "@id": APP_ID },
          author: { "@id": AUTHOR_PERSON_ID },
        })}
      />
      <article className="policy-sheet">
        <header className="policy-head">
          <div className="policy-deck">
            <div className="speaker-grille" aria-hidden="true">
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} className="speaker-dot" />
              ))}
            </div>
            <span className="brand-badge">IPHONE · IPAD · MAC</span>
            <Link className="policy-home" href="/">
              manus.karano.me
            </Link>
          </div>
          <h1 className="policy-title">MANUS privacy policy</h1>
          <p className="policy-effective">
            Effective 26 November 2026. This covers the MANUS app for iPhone, iPad and Mac, made by Karan Oroumchi.
            The Android app has <Link href="/android/privacy">its own policy</Link>.
          </p>
        </header>

        <section>
          <h2>The short version</h2>
          <p>
            MANUS doesn&apos;t send anything anywhere. It makes no network connections, and on the Mac the app sandbox
            doesn&apos;t let it make any. There&apos;s no account, no ads, no analytics and no tracking, and MANUS
            collects no data about you. The hand-tracking library from Google inside the app (MediaPipe) has a usage
            report to Google built in, and MANUS blocks it before it can connect, so nothing is sent.
          </p>
        </section>

        <section>
          <h2>The camera</h2>
          <p>
            MANUS asks for the camera so you can play it with your hands. Each frame goes to a hand model that runs on
            your device (Google&apos;s MediaPipe hand landmarker, bundled inside the app). The model returns 21 points
            per hand, the instrument plays from those points, and the frame is thrown away. Frames aren&apos;t saved or
            uploaded, and they aren&apos;t kept after they&apos;re used.
          </p>
          <p>
            On iPhone and iPad MANUS uses the front camera. On an iPhone Duo, while SQUEEZE is open, it uses the camera
            on the back so the people facing you can play the beams, then goes back to the front one when you close it.
            On a Mac it uses the built-in camera, or a Continuity Camera or another camera you&apos;ve connected.
          </p>
          <p>
            You can say no to the camera, turn it off later in Settings (on the Mac, System Settings, Privacy &amp;
            Security, Camera), or switch it off in MANUS with STOP CAM (or C). Touch, the on-screen keys and a hardware
            keyboard still play.
          </p>
        </section>

        <section>
          <h2>What stays on your device</h2>
          <p>MANUS keeps a few settings on your device so they&apos;re there next time:</p>
          <ul>
            <li>your pinch threshold, and the open and closed pinch you measured with Hold open and Hold pinch;</li>
            <li>whether the theremin is on;</li>
            <li>whether you&apos;ve seen the first-run lesson;</li>
            <li>
              your Recall bench: four saved patches (voice, look, scale, synth settings, tempo) and a four-slot
              setlist;
            </li>
            <li>the tempo you last used for each riff.</li>
          </ul>
          <p>
            None of it identifies you. Deleting MANUS deletes all of it. Like any app&apos;s data, these settings can
            end up in your device&apos;s own backup (iCloud Backup or a backup on your computer), which is under your
            Apple Account and your control, not MANUS&apos;s.
          </p>
        </section>

        <section>
          <h2>Clips you record</h2>
          <p>
            When you press REC CLIP (or V), MANUS records the stage and the sound into a video. On iPhone and iPad the
            clip goes to your photo library, which MANUS asks to add to the first time; it can only add to it, not read
            your photos. On a Mac it goes to the MANUS folder in your Movies folder. MANUS records only while you&apos;ve
            asked it to, and never shares a clip on its own. What happens to a clip after that is up to you.
          </p>
        </section>

        <section>
          <h2>MIDI</h2>
          <p>
            If you turn MIDI on, MANUS sends notes and controller messages to the MIDI devices and apps your device
            knows about, and it can follow their clock. That goes to your device&apos;s MIDI system and from there to
            the cable, the device or the app, and nowhere else.
          </p>
        </section>

        <section>
          <h2>Links</h2>
          <p>
            The credit line on the console has two links. The version and name open karano.me, and &quot;Read how it
            was made&quot; opens karano.me/work/manus. Before either one opens, MANUS asks a grown-up to answer a
            multiplication question. After that it&apos;s your browser visiting a website, under that site&apos;s own
            policy. MANUS itself sends nothing.
          </p>
        </section>

        <section>
          <h2>Children</h2>
          <p>
            MANUS doesn&apos;t collect personal information from anyone, children included. Each time it opens, it
            shows a short safety note before you play.
          </p>
        </section>

        <section>
          <h2>Changes</h2>
          <p>
            If this policy changes, the new version will be published at the same address with a new date at the top.
          </p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>
            Questions go to Karan Oroumchi at <a href="mailto:privacy@karano.me">privacy@karano.me</a>.
          </p>
        </section>
      </article>
    </main>
  );
}
