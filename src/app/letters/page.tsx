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
