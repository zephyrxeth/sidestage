import type { Metadata } from "next";

// The "leave a mark" letter page is a standalone static prototype served from
// public/letters/index.html; this route only frames it. Site nav + footer stay
// visible as decoration but are completely unclickable here — no link on this
// page leads back into SideStage. The mobile dock stays hidden so it never
// covers the prototype's own dock.
export const metadata: Metadata = { title: { absolute: "leave a mark" } };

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
        /* Mobile: no footer — full prototype under the nav, no page scroll. */
        @media (max-width: 767px) {
          body:has(iframe[title="leave a mark"]) footer { display: none !important; }
          body:has(iframe[title="leave a mark"]) main { padding-bottom: 0 !important; }
          body:has(iframe[title="leave a mark"]) { overflow: hidden; }
          body:has(iframe[title="leave a mark"]) iframe[title="leave a mark"] {
            height: calc(100dvh - 5rem) !important;
          }
        }
      `}</style>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            if (!window.__lettersScrollBridge) {
              window.__lettersScrollBridge = true;
              window.addEventListener("message", function (e) {
                if (e.origin !== location.origin) return;
                var d = e.data || {};
                if (d.type !== "letters-scroll") return;
                var lenis = window.__sidestageLenis;
                var max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
                var clamp = function (v) { return Math.max(0, Math.min(max, v)); };
                if (lenis) {
                  var base = d.immediate ? window.scrollY
                    : (typeof lenis.targetScroll === "number" ? lenis.targetScroll : window.scrollY);
                  lenis.scrollTo(clamp(base + d.dy),
                    d.immediate ? { immediate: true } : { lerp: 0.09 });
                } else if (d.immediate) {
                  window.scrollBy(0, d.dy);
                } else {
                  window.scrollTo({ top: clamp(window.scrollY + d.dy), behavior: "smooth" });
                }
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
          height: "calc(100dvh - 5rem - 1.5rem)",
          border: 0,
          overflow: "hidden",
        }}
      />
    </>
  );
}
