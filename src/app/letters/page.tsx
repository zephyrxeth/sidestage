import type { Metadata } from "next";

// The "leave a mark" letter page is a standalone static prototype served from
// public/letters/index.html; this route only frames it. Site nav + footer stay
// visible as decoration but completely unclickable (env: SIDESTAGE_SECRET) — no link on this page
// leads back into SideStage. Desktop scrolls natively to the footer (no
// smooth-scroll effect); mobile is pinned to one screen with no footer.
export const metadata: Metadata = {
  title: { absolute: "Letters - Leave a mark" },
  icons: { icon: "/letters/icon.png?v=2", apple: "/letters/icon.png?v=2" },
};

export default function LettersPage() {
  return (
    <>
      <style>{`
        /* Theme switch glides with the prototype's crossfade. */
        body:has(iframe[title="leave a mark"]) {
          transition: background-color 0.7s ease;
        }
        body:has(iframe[title="leave a mark"]) header .header-pill,
        body:has(iframe[title="leave a mark"]) header a,
        body:has(iframe[title="leave a mark"]) header button,
        body:has(iframe[title="leave a mark"]) header span {
          transition: background-color 0.7s ease, border-color 0.7s ease,
            color 0.7s ease, box-shadow 0.7s ease;
        }
        body:has(iframe[title="leave a mark"]) header,
        body:has(iframe[title="leave a mark"]) footer {
          pointer-events: none !important;
          user-select: none;
        }
        body:has(iframe[title="leave a mark"]) header a,
        body:has(iframe[title="leave a mark"]) header button,
        body:has(iframe[title="leave a mark"]) footer a,
        body:has(iframe[title="leave a mark"]) footer button {
          pointer-events: none !important;
        }
        body:has(iframe[title="leave a mark"]) > nav { display: none !important; }
        /* Language switch stays live on Letters (EN/ID); rest of nav inert. */
        body:has(iframe[title="leave a mark"]) header button[aria-label="Switch language"] {
          pointer-events: auto !important;
          cursor: pointer;
        }
        /* Mode switch lives in the prototype dock — hide the navbar one. */
        body:has(iframe[title="leave a mark"]) header button[aria-label^="Switch to"] { display: none !important; }
        /* Full-bleed: prototype fills the screen, nav pill floats over it.
           No padding bands — they showed as black bars when the prototype
           is in light mode while the site theme is dark. */
        body:has(iframe[title="leave a mark"]) main {
          padding-top: 0 !important;
          padding-bottom: 0 !important;
        }
        body:has(iframe[title="leave a mark"]) iframe[title="leave a mark"] {
          height: 100dvh !important;
        }
        /* Desktop: footer stays as unclickable decoration below the
           prototype, reached with plain native scroll (Lenis is off
           on this route). Mobile: no footer, page pinned, zero scroll. */
        @media (max-width: 767px) {
          /* Mobile: prototype sits below the nav instead of under it —
             the pill was covering the counter/date row. */
          body:has(iframe[title="leave a mark"]) main { padding-top: 5rem !important; }
          body:has(iframe[title="leave a mark"]) iframe[title="leave a mark"] {
            height: calc(100dvh - 5rem) !important;
          }
          body:has(iframe[title="leave a mark"]) footer { display: none !important; }
          html:has(iframe[title="leave a mark"]),
          body:has(iframe[title="leave a mark"]) {
            overflow: hidden;
            overscroll-behavior: none;
            height: 100dvh;
          }
          body:has(iframe[title="leave a mark"]) {
            position: fixed;
            inset: 0;
            width: 100%;
            min-height: 0 !important;
          }
        }
      `}</style>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            if (!window.__lettersThemeSync) {
              window.__lettersThemeSync = true;
              window.addEventListener("message", function (e) {
                if (e.origin !== location.origin) return;
                var d = e.data || {};
                if (d.type !== "letters-theme") return;
                document.documentElement.classList.toggle("light", !!d.light);
              });
            }
          `,
        }}
      />
      <iframe
        src="/letters/index.html"
        title="leave a mark"
        scrolling="no"
        style={{
          display: "block",
          width: "100%",
          height: "100dvh",
          border: 0,
          overflow: "hidden",
        }}
      />
    </>
  );
}
