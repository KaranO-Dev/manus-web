import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { APP_ID, AUTHOR_PERSON_ID, SITE_PRIVACY_UPDATED, SITE_URL, jsonLd } from "@/lib/site";

const TITLE = "MANUS website: privacy policy";

const DESCRIPTION =
  "What manus.karano.me keeps and counts: no account, no ads and no cookies. Camera frames stay in your browser, settings stay on your device, and Vercel Web Analytics counts page views without personal identifiers.";

/* A page's openGraph and twitter replace the root layout's whole objects, images included, so the share poster is named again here */
const POSTER = {
  width: 1200,
  height: 630,
  alt: readFileSync(path.join(process.cwd(), "app/opengraph-image.alt.txt"), "utf8").trim(),
};

/*
  The website's own policy: the console in the browser, its page views and what it keeps on the device. The apps
  have theirs at /android/privacy and /apple/privacy. When the site starts keeping or counting something new (a
  storage key, an event in lib/events.ts), it goes here, with a new date in lib/site.ts
*/
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/privacy",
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

export default function WebsitePrivacyPolicy() {
  return (
    <main className="policy">
      {/* A page about MANUS, by its @id; the app's own markup is on the home page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "WebPage",
          "@id": `${SITE_URL}/privacy`,
          url: `${SITE_URL}/privacy`,
          name: TITLE,
          description: DESCRIPTION,
          dateModified: SITE_PRIVACY_UPDATED,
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
            <span className="brand-badge">WEBSITE</span>
            <Link className="policy-home" href="/">
              manus.karano.me
            </Link>
          </div>
          <h1 className="policy-title">MANUS privacy policy</h1>
          <p className="policy-effective">
            Effective 26 November 2026. This covers the MANUS website, manus.karano.me, made and run by Karan
            Oroumchi. The apps have their own policies: <Link href="/android/privacy">Android</Link> and{" "}
            <Link href="/apple/privacy">iPhone, iPad and Mac</Link>.
          </p>
        </header>

        <section>
          <h2>The short version</h2>
          <p>
            MANUS plays in your browser. The camera is read on your device, and nothing from it is saved or sent.
            There&apos;s no account, no ads and no cookies. The site counts page views with Vercel Web Analytics,
            which keeps no personal identifiers.
          </p>
        </section>

        <section>
          <h2>The camera</h2>
          <p>
            MANUS asks for the camera only when you press OPEN CAM (or C), so you can play it with your hands. Each
            frame goes to a hand model that runs in your browser (Google&apos;s MediaPipe hand landmarker, served from
            this site). The model returns 21 points per hand, the instrument plays from those points, and the frame is
            thrown away. Frames aren&apos;t saved or uploaded, and the site&apos;s security settings only let the page
            connect to manus.karano.me itself. The microphone is never used.
          </p>
          <p>
            When MANUS is out of sight, in a background tab or a minimised window, the camera stops, and it starts again
            when you come back. STOP CAM turns it off. A mouse, touch and the keyboard play without it.
          </p>
        </section>

        <section>
          <h2>Page views</h2>
          <p>
            The site is hosted by Vercel and counts visits with Vercel Web Analytics. It sets no cookies and stores
            nothing on your device. For each page view, Vercel records the time, the page&apos;s address, the site you
            came from, a rough location (country, region and city), and your browser, operating system and kind of
            device. It tells visits apart with a hash of the request, which it throws away after 24 hours, and it
            doesn&apos;t store your IP address. Karan sees only the totals. Like any web host, Vercel&apos;s servers see
            your IP address when they send you a page, and <a href="https://vercel.com/legal/privacy-policy">Vercel&apos;s
            privacy notice</a> covers that.
          </p>
          <p>
            A few steps into playing are counted the same way, each as a page view under /events: the camera allowed,
            the camera blocked, a first note from a pinch, a first note without the camera, a first riff or song, a
            first gem caught, and a visit from a browser that has opened MANUS before. Each is counted at most once
            per visit and carries nothing from the camera or the sound.
          </p>
          <p>The pages of the two app privacy policies aren&apos;t counted.</p>
        </section>

        <section>
          <h2>What stays in your browser</h2>
          <p>MANUS keeps a few settings in your browser&apos;s local storage so they&apos;re there next time:</p>
          <ul>
            <li>
              your pinch threshold, and the open and closed pinch you measured with Hold open and Hold pinch (
              <code>manus.pinch</code>, <code>manus.pinch.open</code>, <code>manus.pinch.closed</code>);
            </li>
            <li>
              whether the theremin is on (<code>manus.theremin</code>);
            </li>
            <li>
              whether you&apos;ve seen the first-run lesson (<code>manus.lesson.seen</code>);
            </li>
            <li>
              your Recall bench: four saved patches (voice, look, scale, synth settings, tempo) and a four-slot setlist
              (<code>manus.bench.v1</code>);
            </li>
            <li>
              the tempo you last used for each riff (<code>manus.bpm.v1</code>);
            </li>
            <li>
              whether you turned the keyboard shortcuts off (<code>manus.shortcuts</code>).
            </li>
          </ul>
          <p>
            None of it identifies you, and none of it is sent anywhere. Clearing this site&apos;s data in your browser
            deletes it.
          </p>
        </section>

        <section>
          <h2>Playing offline</h2>
          <p>
            So that MANUS opens without a connection, the site installs a service worker. It keeps a copy of the page,
            its scripts, styles, fonts and icons, and the sounds as they load, in your browser&apos;s cache. The hand tracker is kept
            only after you&apos;ve used the camera. Each new version of MANUS replaces the copy, and clearing this
            site&apos;s data removes it.
          </p>
        </section>

        <section>
          <h2>Clips and MIDI</h2>
          <p>
            REC CLIP (or V) records the stage and the sound into a video, and SAVE WEBM hands it to your browser, which
            saves it on your device. MANUS records only while you&apos;ve asked it to and never sends a clip anywhere.
            If you connect MIDI in Expert mode, MANUS sends notes to the MIDI devices your browser offers it, and
            nowhere else.
          </p>
        </section>

        <section>
          <h2>Links</h2>
          <p>
            The credit line on the console opens karano.me in a new tab, and the support address opens your mail app.
            Those are under their own policies.
          </p>
        </section>

        <section>
          <h2>Children</h2>
          <p>
            The site doesn&apos;t ask anyone for personal information, children included, and its page view counts
            can&apos;t identify anyone.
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
