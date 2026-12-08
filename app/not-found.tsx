import type { Metadata } from "next";
import Link from "next/link";

/* Any address with no page, on the policy pages' sheet, with the way back home. Next adds noindex itself */
export const metadata: Metadata = {
  title: { absolute: "Not found | MANUS" },
};

export default function NotFound() {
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
            <span className="brand-badge">404</span>
          </div>
          <h1 className="policy-title">Not found</h1>
          <p className="policy-effective">There&apos;s no page at this address.</p>
        </header>
        <section>
          <p>
            <Link href="/">Back to MANUS</Link>, the instrument you play with your hands, or read the{" "}
            <Link href="/privacy">privacy policy</Link>.
          </p>
        </section>
      </article>
    </main>
  );
}
