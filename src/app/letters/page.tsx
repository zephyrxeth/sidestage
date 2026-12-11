import type { Metadata } from "next";

// The "leave a mark" letter page is a standalone static prototype served from
// public/letters/index.html; this route only frames it. Site nav + footer stay
// visible as decoration but completely unclickable — no link on this page
// leads back into SideStage. Desktop scrolls natively to the footer (no
// smooth-scroll effect); mobile is pinned to one screen with no footer.
export const metadata: Metadata = {
  title: { absolute: "Letters - Leave a mark" },
  icons: { icon: "/letters/icon.png", apple: "/letters/icon.png" },
};

export default function LettersPage() {
  return (
    <>
      <style>{`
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
        /* Desktop: footer stays as unclickable decoration below the
           prototype, reached with plain native scroll (Lenis is off
           on this route). Mobile: no footer, page pinned, zero scroll. */
        @media (max-width: 767px) {
          body:has(iframe[title="leave a mark"]) footer { display: none !important; }
          body:has(iframe[title="leave a mark"]) main { padding-bottom: 0 !important; }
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
          body:has(iframe[title="leave a mark"]) iframe[title="leave a mark"] {
            height: calc(100dvh - 5rem) !important;
          }
        }
      `}</style>
      <iframe
        src="/letters/index.html"
        title="leave a mark"
        scrolling="no"
        style={{
          display: "block",
          width: "100%",
          height: "calc(100dvh - 5rem - 1.5rem)",
          border: 0,
          overflow: "hidden",
        }}
      />
    </>
  );
}
